use laravel::auth::Authenticated;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::http::handlers::dosen;
use crate::models::{
    Assignment, AssignmentQuestion, Classroom, FREE_ACTIVE_ASSIGNMENT_CAP, PlanId, Rubric, User,
};
use crate::support::wallet;

#[laravel::query]
pub struct CreateAssignmentQuery {
    pub salin: Option<u64>,
    pub kelas: Option<u64>,
}

#[derive(Serialize)]
struct ClassroomOption {
    id: u64,
    name: String,
    academic_term: Option<String>,
    is_archived: bool,
}

#[derive(Serialize)]
struct PreviousAssignmentOption {
    id: u64,
    title: String,
    course_code: Option<String>,
    classroom_name: Option<String>,
}

#[derive(Serialize)]
struct PrefillRubric {
    aspect_name: String,
    weight: i64,
    description: String,
}

#[derive(Serialize)]
struct PrefillQuestion {
    prompt: String,
    reference_context: String,
    weight: i64,
    rubrics: Vec<PrefillRubric>,
}

#[derive(Serialize)]
struct PrefillAssignment {
    source_id: u64,
    course_code: String,
    title: String,
    question: String,
    reference_context: String,
    llm_model: String,
    rubrics: Vec<PrefillRubric>,
    questions: Vec<PrefillQuestion>,
}

#[laravel::input]
pub struct RubricItemInput {
    #[validate(required, max_length(120))]
    pub aspect_name: String,
    #[validate(min_value(1), max_value(100))]
    pub weight: i64,
    #[validate(max_length(500))]
    pub description: Option<String>,
}

#[laravel::input]
pub struct QuestionItemInput {
    #[validate(required, max_length(8000))]
    pub prompt: String,
    #[validate(max_length(12000))]
    pub reference_context: Option<String>,
    #[validate(min_value(1), max_value(100))]
    pub weight: i64,
    #[serde(default)]
    #[validate(max_items(12))]
    pub rubrics: Vec<RubricItemInput>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreAssignmentInput {
    pub classroom_id: Option<u64>,
    #[validate(max_length(120))]
    pub new_classroom_name: Option<String>,
    #[validate(max_length(60))]
    pub new_classroom_term: Option<String>,
    #[validate(max_length(40))]
    pub course_code: Option<String>,
    #[validate(required, max_length(180))]
    pub title: String,
    #[validate(max_length(8000))]
    pub question: Option<String>,
    #[validate(max_length(12000))]
    pub reference_context: Option<String>,
    #[validate(max_length(120))]
    pub llm_model: Option<String>,
    pub due_date: Option<String>,
    #[serde(default)]
    #[validate(max_items(12))]
    pub rubrics: Vec<RubricItemInput>,
    #[serde(default)]
    #[validate(max_items(20))]
    pub questions: Vec<QuestionItemInput>,
}

pub async fn create(
    Authenticated(user): Authenticated<User>,
    Query(query): Query<CreateAssignmentQuery>,
) -> laravel::Result<Page> {
    head::merge(Head::new().title("Buat Tugas"));

    let credit_wallet = wallet::ensure_wallet(&user).await?;
    let active_count = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id) & Assignment::is_active.eq(true))
        .count()
        .await?;

    let classrooms_raw = Classroom::query()
        .filter(Classroom::educator_id.eq(user.id))
        .order_by(Classroom::is_archived.asc())
        .order_by(Classroom::id.desc())
        .get()
        .await?;

    let classrooms: Vec<ClassroomOption> = classrooms_raw
        .iter()
        .map(|c| ClassroomOption {
            id: c.id,
            name: c.name.clone(),
            academic_term: c.academic_term.clone(),
            is_archived: c.is_archived,
        })
        .collect();

    let previous_raw = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id))
        .order_by(Assignment::id.desc())
        .limit(25)
        .get()
        .await?;

    let previous_assignments: Vec<PreviousAssignmentOption> = previous_raw
        .iter()
        .map(|a| {
            let classroom_name = a
                .classroom_id
                .and_then(|cid| classrooms_raw.iter().find(|c| c.id == cid))
                .map(|c| c.name.clone());
            PreviousAssignmentOption {
                id: a.id,
                title: a.title.clone(),
                course_code: a.course_code.clone(),
                classroom_name,
            }
        })
        .collect();

    let prefill = match query.salin {
        Some(source_id) => load_prefill(&user, source_id).await?,
        None => None,
    };

    let selected_classroom_id = query
        .kelas
        .filter(|id| classrooms_raw.iter().any(|c| c.id == *id));

    Ok(inertia::render(
        "workspace/CreateAssignment",
        props! {
            user => &user,
            wallet => credit_wallet.summary(),
            activeCount => active_count,
            freeCap => FREE_ACTIVE_ASSIGNMENT_CAP,
            classrooms,
            previousAssignments => previous_assignments,
            prefill,
            selectedClassroomId => selected_classroom_id,
        },
    ))
}

async fn load_prefill(user: &User, source_id: u64) -> laravel::Result<Option<PrefillAssignment>> {
    let Some(source) = Assignment::query()
        .filter(Assignment::id.eq(source_id) & Assignment::educator_id.eq(user.id))
        .with(Assignment::rubrics)
        .with(Assignment::questions)
        .first()
        .await?
    else {
        return Ok(None);
    };

    let flat_rubrics: Vec<PrefillRubric> = source
        .rubrics
        .iter()
        .map(|r| PrefillRubric {
            aspect_name: r.aspect_name.clone(),
            weight: r.weight,
            description: r.description.clone().unwrap_or_default(),
        })
        .collect();

    let questions: Vec<PrefillQuestion> = if source.questions.is_empty() {
        vec![PrefillQuestion {
            prompt: source.question.clone(),
            reference_context: source.reference_context.clone().unwrap_or_default(),
            weight: 100,
            rubrics: source
                .rubrics
                .iter()
                .map(|r| PrefillRubric {
                    aspect_name: r.aspect_name.clone(),
                    weight: r.weight,
                    description: r.description.clone().unwrap_or_default(),
                })
                .collect(),
        }]
    } else {
        let mut sorted: Vec<&AssignmentQuestion> = source.questions.iter().collect();
        sorted.sort_by_key(|q| (q.position, q.id));

        sorted
            .into_iter()
            .map(|q| {
                let child_rubrics: Vec<&Rubric> = source
                    .rubrics
                    .iter()
                    .filter(|r| r.question_id == Some(q.id))
                    .collect();

                let raw_weights: Vec<i64> = child_rubrics.iter().map(|r| r.weight).collect();
                let normalized = normalize_to_hundred(&raw_weights);
                let prefix = format!("S{} · ", q.position);

                let rubrics = child_rubrics
                    .into_iter()
                    .zip(normalized)
                    .map(|(r, w)| PrefillRubric {
                        aspect_name: r
                            .aspect_name
                            .strip_prefix(&prefix)
                            .unwrap_or(&r.aspect_name)
                            .to_string(),
                        weight: w,
                        description: r.description.clone().unwrap_or_default(),
                    })
                    .collect();

                PrefillQuestion {
                    prompt: q.prompt.clone(),
                    reference_context: q.reference_context.clone().unwrap_or_default(),
                    weight: q.weight,
                    rubrics,
                }
            })
            .collect()
    };

    Ok(Some(PrefillAssignment {
        source_id: source.id,
        course_code: source.course_code.unwrap_or_default(),
        title: source.title,
        question: source.question,
        reference_context: source.reference_context.unwrap_or_default(),
        llm_model: source.llm_model,
        rubrics: flat_rubrics,
        questions,
    }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreAssignmentInput>,
) -> laravel::Result<Redirect> {
    let credit_wallet = wallet::ensure_wallet(&user).await?;

    if credit_wallet.plan_id == PlanId::Free {
        let active_count = Assignment::query()
            .filter(Assignment::educator_id.eq(user.id) & Assignment::is_active.eq(true))
            .count()
            .await?;

        if active_count >= FREE_ACTIVE_ASSIGNMENT_CAP as u64 {
            invalid!(
                title => "Paket Rintisan (Gratis) dibatasi maksimal 3 tugas aktif. Arsipkan tugas lama atau tingkatkan paket."
            );
        }
    }

    let normalized_questions = normalize_questions_input(&input)?;
    let classroom_id = resolve_classroom_id(&user, &input).await?;

    let llm_model = input
        .llm_model
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("llama-3.3-70b-versatile")
        .to_string();
    let due_date = parse_due_date(input.due_date.as_deref());

    let (combined_question, combined_reference) = synthesize_assignment_texts(&normalized_questions);
    let course_code = input
        .course_code
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(str::to_string);

    let assignment = create!(Assignment {
        educator_id: user.id,
        classroom_id,
        course_code,
        title: input.title.trim().to_string(),
        question: combined_question,
        reference_context: combined_reference,
        llm_model,
        due_date,
        is_active: true,
    })
    .await?;

    let multi = normalized_questions.len() > 1;
    for (idx, q) in normalized_questions.into_iter().enumerate() {
        let position = (idx + 1) as i64;
        let saved_q = create!(AssignmentQuestion {
            assignment_id: assignment.id,
            position,
            prompt: q.prompt,
            reference_context: q.reference_context,
            weight: q.weight,
        })
        .await?;

        if q.rubrics.is_empty() {
            let label = if multi {
                format!("S{position} · Ketepatan Jawaban")
            } else {
                "Ketepatan Jawaban".to_string()
            };
            create!(Rubric {
                assignment_id: assignment.id,
                question_id: Some(saved_q.id),
                aspect_name: label,
                weight: q.weight,
                description: None::<String>,
            })
            .await?;
        } else {
            let local_weights: Vec<i64> = q.rubrics.iter().map(|r| r.weight).collect();
            let effective_weights = distribute_weight(q.weight, &local_weights);

            for (item, eff_weight) in q.rubrics.into_iter().zip(effective_weights) {
                let raw_name = item.aspect_name.trim();
                let aspect_name = if multi && !raw_name.starts_with(&format!("S{position} · ")) {
                    format!("S{position} · {raw_name}")
                } else {
                    raw_name.to_string()
                };

                create!(Rubric {
                    assignment_id: assignment.id,
                    question_id: Some(saved_q.id),
                    aspect_name,
                    weight: eff_weight,
                    description: item.description,
                })
                .await?;
            }
        }
    }

    if let Some(cid) = classroom_id {
        return Ok(Redirect::to(format!("/dosen?kelas={cid}")));
    }

    Ok(redirect!(dosen::index))
}

struct NormalizedQuestion {
    prompt: String,
    reference_context: Option<String>,
    weight: i64,
    rubrics: Vec<RubricItemInput>,
}

fn normalize_questions_input(input: &StoreAssignmentInput) -> laravel::Result<Vec<NormalizedQuestion>> {
    if !input.questions.is_empty() {
        let total_q_weight: i64 = input.questions.iter().map(|q| q.weight).sum();
        if total_q_weight != 100 {
            invalid!(
                questions => format!("Total bobot seluruh soal harus tepat 100% (saat ini {total_q_weight}%).")
            );
        }

        let mut out = Vec::with_capacity(input.questions.len());
        for (idx, q) in input.questions.iter().enumerate() {
            let prompt = q.prompt.trim().to_string();
            if prompt.is_empty() {
                invalid!(questions => format!("Pertanyaan pada Soal {} wajib diisi.", idx + 1));
            }
            if !q.rubrics.is_empty() {
                let sum: i64 = q.rubrics.iter().map(|r| r.weight).sum();
                if sum != 100 {
                    invalid!(
                        rubrics => format!("Total bobot kriteria pada Soal {} harus tepat 100% (saat ini {sum}%).", idx + 1)
                    );
                }
            }
            out.push(NormalizedQuestion {
                prompt,
                reference_context: q
                    .reference_context
                    .as_deref()
                    .map(str::trim)
                    .filter(|s| !s.is_empty())
                    .map(str::to_string),
                weight: q.weight,
                rubrics: q
                    .rubrics
                    .iter()
                    .map(|r| RubricItemInput {
                        aspect_name: r.aspect_name.clone(),
                        weight: r.weight,
                        description: r.description.clone(),
                    })
                    .collect(),
            });
        }
        return Ok(out);
    }

    // Legacy single-question submission fallback
    let prompt = input.question.as_deref().unwrap_or("").trim().to_string();
    if prompt.is_empty() {
        invalid!(question => "Instruksi soal wajib diisi.");
    }
    if input.rubrics.is_empty() {
        invalid!(rubrics => "Tambahkan minimal 1 kriteria rubrik.");
    }
    let total_weight: i64 = input.rubrics.iter().map(|r| r.weight).sum();
    if total_weight != 100 {
        invalid!(
            rubrics => format!("Total bobot rubrik harus tepat 100% (saat ini {total_weight}%).")
        );
    }

    Ok(vec![NormalizedQuestion {
        prompt,
        reference_context: input
            .reference_context
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string),
        weight: 100,
        rubrics: input
            .rubrics
            .iter()
            .map(|r| RubricItemInput {
                aspect_name: r.aspect_name.clone(),
                weight: r.weight,
                description: r.description.clone(),
            })
            .collect(),
    }])
}

fn synthesize_assignment_texts(questions: &[NormalizedQuestion]) -> (String, Option<String>) {
    if questions.len() == 1 {
        return (questions[0].prompt.clone(), questions[0].reference_context.clone());
    }

    let combined_question = questions
        .iter()
        .enumerate()
        .map(|(idx, q)| format!("Soal {} ({}%):\n{}", idx + 1, q.weight, q.prompt))
        .collect::<Vec<_>>()
        .join("\n\n");

    let ref_parts: Vec<String> = questions
        .iter()
        .enumerate()
        .filter_map(|(idx, q)| {
            q.reference_context
                .as_deref()
                .map(|ctx| format!("[Kunci Soal {}]\n{ctx}", idx + 1))
        })
        .collect();

    let combined_ref = if ref_parts.is_empty() {
        None
    } else {
        Some(ref_parts.join("\n\n"))
    };

    (combined_question, combined_ref)
}

fn distribute_weight(target_total: i64, parts: &[i64]) -> Vec<i64> {
    if parts.is_empty() {
        return Vec::new();
    }
    let sum: i64 = parts.iter().sum();
    if sum <= 0 {
        return vec![target_total / parts.len() as i64; parts.len()];
    }

    let mut exact: Vec<(usize, i64, f64)> = parts
        .iter()
        .enumerate()
        .map(|(i, &w)| {
            let raw = (w as f64) * (target_total as f64) / (sum as f64);
            let floor = raw.floor() as i64;
            (i, floor, raw - floor as f64)
        })
        .collect();

    let mut assigned: i64 = exact.iter().map(|(_, f, _)| *f).sum();
    exact.sort_by(|a, b| b.2.total_cmp(&a.2));

    let len = exact.len();
    let mut idx = 0;
    while assigned < target_total {
        exact[idx % len].1 += 1;
        assigned += 1;
        idx += 1;
    }

    exact.sort_by_key(|(i, _, _)| *i);
    exact.into_iter().map(|(_, v, _)| v.max(1)).collect()
}

fn normalize_to_hundred(parts: &[i64]) -> Vec<i64> {
    distribute_weight(100, parts)
}

async fn resolve_classroom_id(
    user: &User,
    input: &StoreAssignmentInput,
) -> laravel::Result<Option<u64>> {
    if let Some(name) = input
        .new_classroom_name
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        let term = input
            .new_classroom_term
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string);

        let classroom = create!(Classroom {
            educator_id: user.id,
            name: name.to_string(),
            academic_term: term,
            is_archived: false,
        })
        .await?;

        return Ok(Some(classroom.id));
    }

    if let Some(cid) = input.classroom_id {
        let existing = Classroom::first_where(
            Classroom::id.eq(cid) & Classroom::educator_id.eq(user.id),
        )
        .await?;
        if existing.is_none() {
            invalid!(classroom_id => "Kelas tidak ditemukan.");
        }
        return Ok(Some(cid));
    }

    Ok(None)
}

fn parse_due_date(raw: Option<&str>) -> Option<Timestamp> {
    let trimmed = raw?.trim();
    if trimmed.is_empty() {
        return None;
    }

    if let Ok(ts) = trimmed.parse::<Timestamp>() {
        return Some(ts);
    }

    let normalized = if trimmed.len() == 10 {
        format!("{trimmed}T23:59:59Z")
    } else if trimmed.len() == 16 && trimmed.contains('T') {
        format!("{trimmed}:00Z")
    } else {
        return None;
    };

    normalized.parse::<Timestamp>().ok()
}
