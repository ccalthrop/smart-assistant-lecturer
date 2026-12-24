use laravel::http::client;
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::config::services::Groq;
use crate::models::Rubric;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct RubricAspectOutput {
    pub aspect: String,
    pub score: f64,
    pub weight: f64,
    pub feedback: String,
    pub reasoning: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HolisticOutput {
    pub score: f64,
    pub feedback: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct GradingOutput {
    pub holistic: HolisticOutput,
    pub rubric: Vec<RubricAspectOutput>,
    pub weighted_total: f64,
    pub global_reasoning: String,
}

#[derive(Debug, Clone, PartialEq)]
pub struct ReconciledRubricScore {
    pub aspect_name: String,
    pub weight: f64,
    pub score: f64,
    pub feedback_text: String,
    pub reasoning: String,
}

/// 3-point partial credit scale (`0`, `50`, or `100`).
pub fn snap_three_point_score(raw: f64) -> f64 {
    if raw.is_nan() || raw < 25.0 {
        0.0
    } else if raw < 75.0 {
        50.0
    } else {
        100.0
    }
}

fn clamp_score(value: f64) -> f64 {
    if value.is_nan() {
        return 0.0;
    }
    let clamped = value.clamp(0.0, 100.0);
    (clamped * 100.0).round() / 100.0
}

pub fn compose_grading_prompt(
    assignment_title: &str,
    question: &str,
    reference_context: Option<&str>,
    rubrics: &[Rubric],
    student_answer: &str,
) -> String {
    let rubric_block = if rubrics.is_empty() {
        "Tidak ada rubrik khusus; evaluasi secara holistik.".to_string()
    } else {
        rubrics
            .iter()
            .enumerate()
            .map(|(idx, rubric)| {
                let desc = rubric
                    .description
                    .as_deref()
                    .filter(|s| !s.trim().is_empty())
                    .unwrap_or("Sesuai ketepatan konsep pada aspek ini.");
                format!(
                    "{}. Aspect: {}\n   Weight: {}%\n   Criteria: {}",
                    idx + 1,
                    rubric.aspect_name,
                    rubric.weight,
                    desc
                )
            })
            .collect::<Vec<_>>()
            .join("\n\n")
    };

    let safe_context = reference_context
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("Tidak ada materi referensi tambahan.");

    [
        "### [ROLE]",
        "You are a strict yet fair smart assistant lecturer (asisten evaluasi akademik) for essay, calculation, and code grading.",
        "",
        "### [TASK]",
        &format!("Evaluate the student's answer for assignment \"{assignment_title}\" using step-by-step Chain-of-Thought (CoT):"),
        "1. Compare the student's reasoning directly against the prompt, rubric criteria, and authoritative reference context.",
        "2. Use a strict 3-point partial credit scale for EVERY rubric aspect: ONLY assign 0 (salah/kosong), 50 (benar sebagian / konsep kurang lengkap), or 100 (tepat & lengkap).",
        "3. Explain each aspect's score concisely in Indonesian, followed by an overall weighted evaluation.",
        "",
        "### Area Context Grounding (Educator Authority)",
        "#### [CRITERIA] Rubrik Penilaian:",
        &rubric_block,
        "",
        "#### [CONTEXT] Konteks Akademik / Acuan Referensi:",
        safe_context,
        "",
        "#### [SOAL] Pertanyaan / Instruksi Tugas:",
        question.trim(),
        "",
        "### [INPUT_DATA] Jawaban Pelajar:",
        student_answer.trim(),
        "",
        "### [OUTPUT_FORMAT]",
        "Respond ONLY with a valid JSON object matching this schema (no markdown fences):",
        "{",
        "  \"holistic\": { \"score\": 0 | 50 | 100, \"feedback\": \"Ringkasan umpan balik berbahasa Indonesia\" },",
        "  \"rubric\": [",
        "    {",
        "      \"aspect\": \"Exact aspect name\",",
        "      \"score\": 0 | 50 | 100,",
        "      \"weight\": number,",
        "      \"feedback\": \"Umpan balik aspek berbahasa Indonesia\",",
        "      \"reasoning\": \"Alasan penilaian aspek berbasis bukti jawaban\"",
        "    }",
        "  ],",
        "  \"weighted_total\": number,",
        "  \"global_reasoning\": \"Log penalaran lengkap berbahasa Indonesia\"",
        "}",
    ]
    .join("\n")
}

fn extract_json_object(raw: &str) -> laravel::Result<&str> {
    let trimmed = raw.trim();
    if trimmed.starts_with('{') && trimmed.ends_with('}') {
        return Ok(trimmed);
    }

    if let Some(start_fence) = trimmed.find("```") {
        let after_fence = &trimmed[start_fence + 3..];
        let body_start = after_fence.find('\n').map(|pos| pos + 1).unwrap_or(0);
        let rest = &after_fence[body_start..];
        if let Some(end_fence) = rest.find("```") {
            let candidate = rest[..end_fence].trim();
            if candidate.starts_with('{') {
                return Ok(candidate);
            }
        }
    }

    if let (Some(first), Some(last)) = (trimmed.find('{'), trimmed.rfind('}'))
        && last > first
    {
        return Ok(&trimmed[first..=last]);
    }

    Err(laravel::Error::msg(
        "Respons LLM tidak mengandung objek JSON yang valid.",
    ))
}

#[derive(Deserialize)]
struct RawGradingPayload {
    holistic: Option<RawHolistic>,
    #[serde(default)]
    rubric: Vec<serde_json::Value>,
    weighted_total: Option<f64>,
    global_reasoning: Option<String>,
}

#[derive(Deserialize)]
struct RawHolistic {
    score: Option<f64>,
    feedback: Option<String>,
}

/// Parse and sanitize raw LLM output into structured `GradingOutput`, tolerating minor omissions.
pub fn parse_llm_grade(raw: &str) -> laravel::Result<GradingOutput> {
    let json_slice = extract_json_object(raw)?;
    let raw_payload: RawGradingPayload = serde_json::from_str(json_slice)
        .map_err(|err| laravel::Error::msg(format!("JSON evaluasi AI tidak valid: {err}")))?;

    let holistic_score = snap_three_point_score(raw_payload.holistic.as_ref().and_then(|h| h.score).unwrap_or(50.0));
    let holistic_feedback = raw_payload
        .holistic
        .as_ref()
        .and_then(|h| h.feedback.clone())
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| "Evaluasi otomatis selesai.".to_string());

    let mut rubric = Vec::new();
    for item in raw_payload.rubric {
        let Some(obj) = item.as_object() else {
            continue;
        };
        let Some(aspect) = obj
            .get("aspect")
            .and_then(|v| v.as_str())
            .map(str::trim)
            .filter(|s| !s.is_empty())
        else {
            continue;
        };

        let raw_score = obj.get("score").and_then(|v| v.as_f64()).unwrap_or(holistic_score);
        let weight = obj.get("weight").and_then(|v| v.as_f64()).unwrap_or(0.0);
        let feedback = obj
            .get("feedback")
            .and_then(|v| v.as_str())
            .filter(|s| !s.trim().is_empty())
            .unwrap_or("Sesuai kriteria rubrik.")
            .to_string();
        let reasoning = obj
            .get("reasoning")
            .and_then(|v| v.as_str())
            .filter(|s| !s.trim().is_empty())
            .unwrap_or(&feedback)
            .to_string();

        rubric.push(RubricAspectOutput {
            aspect: aspect.to_string(),
            score: snap_three_point_score(raw_score),
            weight: clamp_score(weight),
            feedback,
            reasoning,
        });
    }

    let global_reasoning = raw_payload
        .global_reasoning
        .filter(|s| !s.trim().is_empty())
        .unwrap_or_else(|| holistic_feedback.clone());

    let weighted_total = raw_payload.weighted_total.map(clamp_score).unwrap_or(holistic_score);

    Ok(GradingOutput {
        holistic: HolisticOutput {
            score: holistic_score,
            feedback: holistic_feedback,
        },
        rubric,
        weighted_total,
        global_reasoning,
    })
}

/// Reconcile model rubric scores against authoritative assignment rubrics using 3-point partial credit.
pub fn reconcile_rubric_scores(
    rubrics: &[Rubric],
    model_scores: &[RubricAspectOutput],
    fallback_holistic_score: f64,
) -> Vec<ReconciledRubricScore> {
    let snapped_fallback = snap_three_point_score(fallback_holistic_score);

    rubrics
        .iter()
        .map(|definition| {
            let key = definition.aspect_name.trim().to_lowercase();
            let matched = model_scores
                .iter()
                .find(|item| item.aspect.trim().to_lowercase() == key);

            match matched {
                Some(found) => ReconciledRubricScore {
                    aspect_name: definition.aspect_name.clone(),
                    weight: clamp_score(definition.weight as f64),
                    score: snap_three_point_score(found.score),
                    feedback_text: found.feedback.clone(),
                    reasoning: found.reasoning.clone(),
                },
                None => ReconciledRubricScore {
                    aspect_name: definition.aspect_name.clone(),
                    weight: clamp_score(definition.weight as f64),
                    score: snapped_fallback,
                    feedback_text: "Aspek tidak dikembalikan secara eksplisit; menggunakan skor holistik.".to_string(),
                    reasoning: "Fallback otomatis ke skor holistik berdasarkan kebijakan 3-poin.".to_string(),
                },
            }
        })
        .collect()
}

pub fn compute_weighted_total(scores: &[ReconciledRubricScore]) -> f64 {
    let total_weight: f64 = scores.iter().map(|s| s.weight).sum();
    if total_weight <= 0.0 {
        return 0.0;
    }

    let weighted_sum: f64 = scores.iter().map(|s| s.score * s.weight).sum();
    clamp_score(weighted_sum / total_weight)
}

/// Format transparent Chain-of-Thought + per-aspect justification log for `submissions.cot_log`.
pub fn format_cot_log(
    model: &str,
    holistic_feedback: &str,
    global_reasoning: &str,
    reconciled: &[ReconciledRubricScore],
) -> String {
    let aspect_notes = reconciled
        .iter()
        .map(|item| {
            format!(
                "- {} (Bobot {}% -> Skor {}): {}",
                item.aspect_name, item.weight, item.score, item.reasoning
            )
        })
        .collect::<Vec<_>>()
        .join("\n");

    format!(
        "Model: {model}\n\n[Ringkasan Umpan Balik]\n{holistic_feedback}\n\n[Penalaran CoT]\n{global_reasoning}\n\n[Rincian Rubrik 3-Poin]\n{aspect_notes}"
    )
}

const GROQ_FALLBACK_MODELS: &[&str] = &["llama-3.3-70b-versatile", "openai/gpt-oss-120b", "llama-3.1-8b-instant"];

#[derive(Debug, Clone)]
pub struct GroqGradeResult {
    pub output: GradingOutput,
    pub model_used: String,
}

#[derive(Deserialize)]
struct GroqErrorEnvelope {
    error: Option<GroqErrorDetail>,
}

#[derive(Deserialize)]
struct GroqErrorDetail {
    code: Option<String>,
    message: Option<String>,
    failed_generation: Option<String>,
}

fn build_model_chain<'a>(primary: &'a str) -> Vec<&'a str> {
    let mut chain = vec![primary];
    for &candidate in GROQ_FALLBACK_MODELS {
        if !chain.contains(&candidate) {
            chain.push(candidate);
        }
    }
    chain
}

fn is_retryable_status(status_code: u16) -> bool {
    matches!(status_code, 429 | 498 | 500 | 502 | 503 | 504)
}

/// Call Groq's OpenAI-compatible Chat Completions endpoint in strict JSON mode,
/// automatically falling back across models on per-model rate limits (429),
/// Flex capacity limits (498), transient 5xx, or `json_validate_failed` (400).
pub async fn grade_with_groq(
    groq: &Groq,
    model_override: Option<&str>,
    prompt: &str,
) -> laravel::Result<GroqGradeResult> {
    let api_key = groq
        .api_key
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .ok_or_else(|| laravel::Error::msg("GROQ_API_KEY belum dikonfigurasi."))?;

    let primary = model_override
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| groq.default_model());

    let url = format!("{}/chat/completions", groq.endpoint().trim_end_matches('/'));
    let models = build_model_chain(primary);
    let mut last_error = String::new();

    for (idx, model) in models.iter().enumerate() {
        let body = json!({
            "model": model,
            "temperature": 0.2,
            "response_format": { "type": "json_object" },
            "messages": [
                { "role": "system", "content": "Return strict JSON only." },
                { "role": "user", "content": prompt },
            ]
        });

        let response = client::post(&url)
            .header("Authorization", format!("Bearer {api_key}"))
            .json(body)
            .await?;

        let status = response.status();
        let code_u16 = status.as_u16();

        if status.is_success() {
            let payload: serde_json::Value = response
                .json()
                .map_err(|err| laravel::Error::msg(format!("Gagal decode respons Groq: {err}")))?;

            let content = payload
                .pointer("/choices/0/message/content")
                .and_then(|v| v.as_str())
                .filter(|s| !s.trim().is_empty())
                .ok_or_else(|| laravel::Error::msg("Groq mengembalikan konten evaluasi kosong."))?;

            let output = parse_llm_grade(content)?;
            return Ok(GroqGradeResult {
                output,
                model_used: (*model).to_string(),
            });
        }

        let retry_after = response.header("retry-after").map(str::to_string);
        let error_text = response.text();
        let parsed_err = serde_json::from_str::<GroqErrorEnvelope>(&error_text)
            .ok()
            .and_then(|env| env.error);

        // Recover directly from Groq `json_validate_failed` (400) if `failed_generation` has salvageable JSON.
        if code_u16 == 400
            && let Some(ref detail) = parsed_err
            && detail.code.as_deref() == Some("json_validate_failed")
        {
            if let Some(ref failed_gen) = detail.failed_generation
                && let Ok(output) = parse_llm_grade(failed_gen)
            {
                return Ok(GroqGradeResult {
                    output,
                    model_used: (*model).to_string(),
                });
            }
            last_error = format!("Groq {model} json_validate_failed");
            tracing::warn!(model, "Groq json_validate_failed; trying fallback model");
            continue;
        }

        let err_code = parsed_err.as_ref().and_then(|d| d.code.as_deref()).unwrap_or("unknown");
        let err_msg = parsed_err
            .as_ref()
            .and_then(|d| d.message.as_deref())
            .unwrap_or(&error_text);

        last_error = format!("Permintaan Groq gagal ({status}, {err_code}): {err_msg}");

        // Non-retryable client/auth errors (401/403/404/other 400) fail immediately.
        if !is_retryable_status(code_u16) || idx + 1 == models.len() {
            return Err(laravel::Error::msg(last_error));
        }

        tracing::warn!(
            model,
            status = code_u16,
            err_code,
            retry_after = retry_after.as_deref().unwrap_or(""),
            next_model = models[idx + 1],
            "Groq rate-limited or transient error; switching to fallback model"
        );
    }

    Err(laravel::Error::msg(last_error))
}
