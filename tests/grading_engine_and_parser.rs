use std::io::{Cursor, Write};

use app::jobs::GradeSubmission;
use app::models::{Assignment, CreditWallet, Rubric, RubricScore, Submission, SubmissionStatus, User};
use app::support::document_parser::extract_text_from_bytes;
use app::support::grading::{compute_weighted_total, parse_llm_grade, reconcile_rubric_scores, snap_three_point_score};
use laravel::http::{Method, client};
use laravel::model::{create, update};
use laravel::testing::prelude::*;
use lopdf::{
    Dictionary, Document, Object, Stream,
    content::{Content, Operation},
};
use serde_json::json;
use zip::ZipWriter;
use zip::write::SimpleFileOptions;

fn app_with_groq() -> Application {
    app::testing::configure()
        .with_envs([
            ("GROQ_API_KEY", "gsk_test_key"),
            ("GROQ_MODEL", "llama-3.3-70b-versatile"),
            ("GROQ_BASE_URL", "https://api.groq.com/openai/v1"),
        ])
        .create()
}

fn build_test_docx(xml: &str) -> Vec<u8> {
    let mut cursor = Cursor::new(Vec::new());
    {
        let mut zip = ZipWriter::new(&mut cursor);
        zip.start_file("word/document.xml", SimpleFileOptions::default())
            .expect("docx zip entry");
        zip.write_all(xml.as_bytes()).expect("docx write");
        zip.finish().expect("docx finish");
    }
    cursor.into_inner()
}

fn build_test_pdf(line: &str) -> Vec<u8> {
    let mut doc = Document::with_version("1.5");
    let pages_id = doc.new_object_id();
    let font_id = doc.add_object(Dictionary::from_iter([
        ("Type", Object::Name(b"Font".to_vec())),
        ("Subtype", Object::Name(b"Type1".to_vec())),
        ("BaseFont", Object::Name(b"Helvetica".to_vec())),
    ]));
    let resources_id = doc.add_object(Dictionary::from_iter([(
        "Font",
        Object::Dictionary(Dictionary::from_iter([("F1", Object::Reference(font_id))])),
    )]));
    let content = Content {
        operations: vec![
            Operation::new("BT", vec![]),
            Operation::new("Tf", vec![Object::Name(b"F1".to_vec()), Object::Integer(12)]),
            Operation::new("Td", vec![Object::Integer(72), Object::Integer(720)]),
            Operation::new("Tj", vec![Object::string_literal(line)]),
            Operation::new("ET", vec![]),
        ],
    };
    let content_id = doc.add_object(Stream::new(Dictionary::new(), content.encode().expect("pdf content")));
    let page_id = doc.add_object(Dictionary::from_iter([
        ("Type", Object::Name(b"Page".to_vec())),
        ("Parent", Object::Reference(pages_id)),
        (
            "MediaBox",
            Object::Array(vec![0.into(), 0.into(), 612.into(), 792.into()]),
        ),
        ("Resources", Object::Reference(resources_id)),
        ("Contents", Object::Reference(content_id)),
    ]));
    doc.objects.insert(
        pages_id,
        Object::Dictionary(Dictionary::from_iter([
            ("Type", Object::Name(b"Pages".to_vec())),
            ("Kids", Object::Array(vec![Object::Reference(page_id)])),
            ("Count", Object::Integer(1)),
        ])),
    );
    let catalog_id = doc.add_object(Dictionary::from_iter([
        ("Type", Object::Name(b"Catalog".to_vec())),
        ("Pages", Object::Reference(pages_id)),
    ]));
    doc.trailer.set("Root", catalog_id);

    let mut out = Vec::new();
    doc.save_to(&mut out).expect("save pdf");
    out
}

#[test]
fn document_parser_extracts_code_docx_and_pdf() {
    let sql = b"SELECT id, nama FROM mahasiswa;\0\n";
    let sql_text = extract_text_from_bytes(sql, "jawaban.sql").expect("sql extract");
    assert_eq!(sql_text, "SELECT id, nama FROM mahasiswa;");

    let docx_bytes = build_test_docx(
        r#"<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
        <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
            <w:body>
                <w:p><w:r><w:t>Hukum Newton I &amp; II</w:t></w:r></w:p>
                <w:p><w:r><w:t>F = m * a</w:t></w:r></w:p>
            </w:body>
        </w:document>"#,
    );
    let docx_text = extract_text_from_bytes(&docx_bytes, "tugas.docx").expect("docx extract");
    assert!(docx_text.contains("Hukum Newton I & II"));
    assert!(docx_text.contains("F = m * a"));

    let pdf_bytes = build_test_pdf("Normalisasi Basis Data 3NF");
    let pdf_text = extract_text_from_bytes(&pdf_bytes, "jawaban.pdf").expect("pdf extract");
    assert!(pdf_text.contains("Normalisasi Basis Data 3NF"));

    assert!(extract_text_from_bytes(b"binary", "malware.exe").is_err());
}

#[laravel::test]
async fn grading_parser_and_three_point_reconciliation_work(_app: Application) -> laravel::Result<()> {
    assert_eq!(snap_three_point_score(10.0), 0.0);
    assert_eq!(snap_three_point_score(48.0), 50.0);
    assert_eq!(snap_three_point_score(88.0), 100.0);

    let assignment = Assignment::factory().create().await?;
    let r1 = create!(Rubric {
        assignment_id: assignment.id,
        aspect_name: "Konsep Dasar",
        weight: 40,
        description: "Pemahaman konsep inti.",
    })
    .await?;
    let r2 = create!(Rubric {
        assignment_id: assignment.id,
        aspect_name: "Implementasi Query",
        weight: 30,
        description: "Sintaks SQL valid.",
    })
    .await?;
    let r3 = create!(Rubric {
        assignment_id: assignment.id,
        aspect_name: "Analisis Kompleksitas",
        weight: 30,
        description: "Evaluasi performa.",
    })
    .await?;

    let raw_llm = r#"```json
    {
      "holistic": { "score": 49, "feedback": "Cukup baik pada implementasi." },
      "rubric": [
        { "aspect": "konsep dasar", "score": 12, "weight": 40, "feedback": "Keliru.", "reasoning": "Definisi salah." },
        { "aspect": "Implementasi Query", "score": 92, "weight": 30, "feedback": "Tepat.", "reasoning": "Query akurat." }
      ],
      "weighted_total": 50,
      "global_reasoning": "Langkah evaluasi runtut."
    }
    ```"#;

    let parsed = parse_llm_grade(raw_llm)?;
    let reconciled = reconcile_rubric_scores(&[r1, r2, r3], &parsed.rubric, parsed.holistic.score);

    // 0*0.4 + 100*0.3 + 50 (fallback)*0.3 = 45.0
    assert_eq!(reconciled[0].score, 0.0);
    assert_eq!(reconciled[1].score, 100.0);
    assert_eq!(reconciled[2].score, 50.0);
    assert_eq!(compute_weighted_total(&reconciled), 45.0);

    Ok(())
}

#[laravel::test(app = app_with_groq)]
async fn grade_submission_job_grades_saves_rubrics_and_consumes_credit(app: Application) -> laravel::Result<()> {
    let educator = User::factory().create().await?;
    let _wallet = create!(CreditWallet {
        user_id: educator.id,
        monthly_quota: 120,
        monthly_used: 0,
        payg_credits: 0,
    })
    .await?;

    let assignment = Assignment::factory()
        .for_(Assignment::educator, &educator)
        .create()
        .await?;

    create!(Rubric {
        assignment_id: assignment.id,
        aspect_name: "Konsep Ekonomi",
        weight: 50,
        description: "Ketepatan teori permintaan.",
    })
    .await?;
    create!(Rubric {
        assignment_id: assignment.id,
        aspect_name: "Studi Kasus",
        weight: 50,
        description: "Penerapan contoh nyata.",
    })
    .await?;

    let submission = Submission::factory()
        .for_(Submission::assignment, &assignment)
        .state(|s, _| s.raw_answer_text("Hukum permintaan berbanding terbalik dengan harga."))
        .create()
        .await?;

    let groq_json = json!({
        "holistic": { "score": 100, "feedback": "Sangat baik dan lengkap." },
        "rubric": [
            {
                "aspect": "Konsep Ekonomi",
                "score": 100,
                "weight": 50,
                "feedback": "Konsep tepat.",
                "reasoning": "Menyebutkan relasi harga dan kuantitas dengan benar."
            },
            {
                "aspect": "Studi Kasus",
                "score": 50,
                "weight": 50,
                "feedback": "Contoh singkat.",
                "reasoning": "Studi kasus kurang mendalam."
            }
        ],
        "weighted_total": 75,
        "global_reasoning": "Jawaban memenuhi konsep utama namun studi kasus parsial."
    })
    .to_string();

    let http = client::fake().with(
        "api.groq.com/*",
        client::response().json(json!({
            "choices": [{
                "message": { "content": groq_json }
            }]
        })),
    );

    app.job(GradeSubmission {
        submission_id: submission.id,
    })
    .await
    .assert_succeeded();

    http.assert_sent(|req| {
        req.method() == Method::POST
            && req.url() == "https://api.groq.com/openai/v1/chat/completions"
            && req.data()["response_format"]["type"] == "json_object"
    });

    let updated = Submission::find_or_fail(submission.id).await?;
    assert_eq!(updated.status, SubmissionStatus::Graded);
    assert_eq!(updated.ai_score, Some(75.0));
    assert_eq!(updated.final_score, Some(75.0));
    assert!(
        updated
            .cot_log
            .as_deref()
            .is_some_and(|log| log.contains("[Penalaran CoT]"))
    );

    let scores = RubricScore::query()
        .filter(RubricScore::submission_id.eq(submission.id))
        .get()
        .await?;
    assert_eq!(scores.len(), 2);

    let updated_wallet = CreditWallet::query()
        .filter(CreditWallet::user_id.eq(educator.id))
        .first_or_fail()
        .await?;
    assert_eq!(updated_wallet.monthly_used, 1);

    Ok(())
}

#[laravel::test(app = app_with_groq)]
async fn grade_submission_falls_back_to_payg_and_blocks_when_exhausted(app: Application) -> laravel::Result<()> {
    let educator = User::factory().create().await?;
    let mut wallet = create!(CreditWallet {
        user_id: educator.id,
        monthly_quota: 120,
        monthly_used: 120,
        payg_credits: 1,
    })
    .await?;

    let assignment = Assignment::factory()
        .for_(Assignment::educator, &educator)
        .create()
        .await?;

    let sub1 = Submission::factory()
        .for_(Submission::assignment, &assignment)
        .create()
        .await?;

    let sub2 = Submission::factory()
        .for_(Submission::assignment, &assignment)
        .create()
        .await?;

    let http = client::fake().with(
        "api.groq.com/*",
        client::response().json(json!({
            "choices": [{
                "message": {
                    "content": r#"{"holistic":{"score":100,"feedback":"Bagus."},"rubric":[],"weighted_total":100,"global_reasoning":"Lengkap."}"#
                }
            }]
        })),
    );

    app.job(GradeSubmission { submission_id: sub1.id })
        .await
        .assert_succeeded();

    wallet = CreditWallet::find_or_fail(wallet.id).await?;
    assert_eq!(wallet.payg_credits, 0);

    // Second submission fails immediately because both monthly quota and PAYG credits are 0.
    app.job(GradeSubmission { submission_id: sub2.id })
        .await
        .assert_failed();

    http.assert_sent_count(1);

    let failed_sub = Submission::find_or_fail(sub2.id).await?;
    assert_eq!(failed_sub.status, SubmissionStatus::Failed);
    assert!(
        failed_sub
            .cot_log
            .as_deref()
            .is_some_and(|log| log.contains("Kuota koreksi"))
    );

    // Validated overrides are preserved without contacting Groq.
    let mut validated = Submission::factory()
        .for_(Submission::assignment, &assignment)
        .create()
        .await?;
    update!(validated {
        status: SubmissionStatus::Validated,
        final_score: Some(95.0),
    })
    .await?;

    app.job(GradeSubmission {
        submission_id: validated.id,
    })
    .await
    .assert_succeeded();

    http.assert_sent_count(1);

    Ok(())
}

#[laravel::test(app = app_with_groq)]
async fn groq_429_rate_limit_automatically_falls_back_to_next_model(app: Application) -> laravel::Result<()> {
    let educator = User::factory().create().await?;
    create!(CreditWallet {
        user_id: educator.id,
        monthly_quota: 120,
        monthly_used: 0,
        payg_credits: 0,
    })
    .await?;

    let assignment = Assignment::factory()
        .for_(Assignment::educator, &educator)
        .state(|a, _| a.llm_model("llama-3.3-70b-versatile"))
        .create()
        .await?;

    let submission = Submission::factory()
        .for_(Submission::assignment, &assignment)
        .create()
        .await?;

    let fallback_json = json!({
        "holistic": { "score": 100, "feedback": "Dinilai oleh model cadangan." },
        "rubric": [],
        "weighted_total": 100,
        "global_reasoning": "Fallback berjalan mulus."
    })
    .to_string();

    let http = client::fake().with(
        "api.groq.com/*",
        client::sequence()
            .push(client::response().status(429).header("retry-after", "2").json(json!({
                "error": {
                    "message": "Rate limit reached for model llama-3.3-70b-versatile",
                    "type": "tokens_limit_exceeded",
                    "code": "rate_limit_exceeded"
                }
            })))
            .push(client::response().json(json!({
                "choices": [{ "message": { "content": fallback_json } }]
            }))),
    );

    app.job(GradeSubmission {
        submission_id: submission.id,
    })
    .await
    .assert_succeeded();

    http.assert_sent_count(2);

    let graded = Submission::find_or_fail(submission.id).await?;
    assert_eq!(graded.status, SubmissionStatus::Graded);
    assert_eq!(graded.final_score, Some(100.0));
    assert!(
        graded
            .cot_log
            .as_deref()
            .is_some_and(|log| log.contains("Model: openai/gpt-oss-120b"))
    );

    Ok(())
}
