use app::http::handlers::{dosen, mahasiswa};
use app::jobs::GradeSubmission;
use app::models::{
    Assignment, AuditAction, AuditLog, CreditWallet, PlanId, Rubric, RubricScore, Submission, SubmissionStatus, User,
};
use laravel::http::client::Attachment;
use laravel::model::create;
use laravel::testing::prelude::*;
use laravel::{queue, storage};
use serde_json::json;

#[laravel::test]
async fn educator_creates_assignment_with_100_percent_rubric_and_hits_free_cap(
    app: Application,
) -> laravel::Result<()> {
    let educator = User::factory().create().await?;
    create!(CreditWallet {
        user_id: educator.id,
        plan_id: PlanId::Free,
        monthly_quota: 120,
        monthly_used: 0,
        payg_credits: 0,
    })
    .await?;

    // Reject rubric total != 100
    app.post("/dosen/buat-tugas")
        .acting_as(&educator)
        .from("/dosen/buat-tugas")
        .json(json!({
            "course_code": "IF-101",
            "title": "Tugas Salah Bobot",
            "question": "Jelaskan normalisasi.",
            "rubrics": [
                { "aspect_name": "Konsep", "weight": 40, "description": "A" },
                { "aspect_name": "Contoh", "weight": 40, "description": "B" }
            ]
        }))
        .await
        .assert_status(422)
        .assert_invalid(&["rubrics"]);

    // Valid assignment creation
    let res = app
        .post("/dosen/buat-tugas")
        .acting_as(&educator)
        .from("/dosen/buat-tugas")
        .json(json!({
            "course_code": "IF-204",
            "title": "Normalisasi 3NF",
            "question": "Uraikan langkah 1NF hingga 3NF.",
            "reference_context": "Hilangkan transitive dependency.",
            "rubrics": [
                { "aspect_name": "1NF & 2NF", "weight": 40, "description": "Kunci primer tepat." },
                { "aspect_name": "3NF", "weight": 60, "description": "Tidak ada dependensi transitif." }
            ]
        }))
        .await;
    res.assert_redirect_to_route(dosen::index, ());

    let created = Assignment::query()
        .filter(Assignment::educator_id.eq(educator.id))
        .first_or_fail()
        .await?;
    let rubrics = Rubric::query()
        .filter(Rubric::assignment_id.eq(created.id))
        .get()
        .await?;
    assert_eq!(rubrics.len(), 2);

    // Fill remaining 2 active slots on Free tier (total 3 active)
    Assignment::factory()
        .for_(Assignment::educator, &educator)
        .count(2)
        .create()
        .await?;

    // 4th active assignment must be rejected
    app.post("/dosen/buat-tugas")
        .acting_as(&educator)
        .from("/dosen/buat-tugas")
        .json(json!({
            "course_code": "IF-300",
            "title": "Tugas Keempat",
            "question": "Soal keempat.",
            "rubrics": [{ "aspect_name": "Inti", "weight": 100, "description": "Utama." }]
        }))
        .await
        .assert_status(422)
        .assert_invalid(&["title"]);

    // Archiving one assignment frees a slot on Free tier
    app.post(format!("/dosen/tugas/{}/status", created.id))
        .acting_as(&educator)
        .from("/dosen")
        .await
        .assert_redirect_back();

    let archived = Assignment::find_or_fail(created.id).await?;
    assert!(!archived.is_active);

    app.post("/dosen/buat-tugas")
        .acting_as(&educator)
        .from("/dosen/buat-tugas")
        .json(json!({
            "course_code": "IF-300",
            "title": "Tugas Pengganti",
            "question": "Soal pengganti.",
            "rubrics": [{ "aspect_name": "Inti", "weight": 100, "description": "Utama." }]
        }))
        .await
        .assert_redirect_to_route(dosen::index, ());

    Ok(())
}

#[laravel::test]
async fn dosen_dashboard_csv_export_and_validation_enforce_isolation(app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let intruder = User::factory().create().await?;

    let assignment = Assignment::factory()
        .for_(Assignment::educator, &owner)
        .state(|a, _| a.course_code("EKO-101").title("Elastisitas"))
        .create()
        .await?;

    create!(Rubric {
        assignment_id: assignment.id,
        aspect_name: "Konsep",
        weight: 50,
        description: "Definisi",
    })
    .await?;
    create!(Rubric {
        assignment_id: assignment.id,
        aspect_name: "Analisis",
        weight: 50,
        description: "Penerapan",
    })
    .await?;

    let submission = Submission::factory()
        .for_(Submission::assignment, &assignment)
        .graded(75.0)
        .state(|s, _| s.nim("23001").student_name("=SUM(1,2) Ani"))
        .create()
        .await?;

    create!(RubricScore {
        submission_id: submission.id,
        aspect_name: "Konsep",
        score: 100.0,
        feedback_text: "Bagus.",
    })
    .await?;
    create!(RubricScore {
        submission_id: submission.id,
        aspect_name: "Analisis",
        score: 50.0,
        feedback_text: "Perlu contoh.",
    })
    .await?;

    // Intruder gets 404 on validation page and POST
    app.get(format!("/dosen/validasi/{}", submission.id))
        .acting_as(&intruder)
        .await
        .assert_not_found();

    app.post(format!("/dosen/validasi/{}", submission.id))
        .acting_as(&intruder)
        .json(json!({ "action": "approve" }))
        .await
        .assert_not_found();

    // Owner CSV export contains BOM, escapes formula injection, and omits intruder data
    let csv_res = app
        .get(format!("/dosen/ekspor?tugas={}", assignment.id))
        .acting_as(&owner)
        .await;
    csv_res.assert_ok();
    let csv_text = csv_res.text();
    assert!(csv_text.starts_with('\u{FEFF}'));
    assert!(csv_text.contains("'=SUM(1,2) Ani"));

    let validation_url = format!("/dosen/validasi/{}", submission.id);

    // Owner overrides scores and creates audit log
    app.post(&validation_url)
        .acting_as(&owner)
        .from(&validation_url)
        .json(json!({
            "action": "override",
            "reason": "Contoh empiris sudah relevan.",
            "rubric_scores": [
                { "aspect_name": "Konsep", "score": 100, "feedback_text": "Sangat tepat." },
                { "aspect_name": "Analisis", "score": 100, "feedback_text": "Analisis lengkap." }
            ]
        }))
        .await
        .assert_redirect_back();

    let updated = Submission::find_or_fail(submission.id).await?;
    assert_eq!(updated.status, SubmissionStatus::Validated);
    assert_eq!(updated.final_score, Some(100.0));

    let logs = AuditLog::query()
        .filter(AuditLog::submission_id.eq(submission.id))
        .get()
        .await?;
    assert_eq!(logs.len(), 1);
    assert_eq!(logs[0].action, AuditAction::Override);
    assert_eq!(logs[0].previous_score, Some(75.0));
    assert_eq!(logs[0].new_score, 100.0);

    // Approve action records approve audit entry
    app.post(&validation_url)
        .acting_as(&owner)
        .from(&validation_url)
        .json(json!({ "action": "approve", "reason": "Final disetujui." }))
        .await
        .assert_redirect_back();

    let logs_after = AuditLog::query()
        .filter(AuditLog::submission_id.eq(submission.id))
        .order_by(AuditLog::id.desc())
        .get()
        .await?;
    assert_eq!(logs_after.len(), 2);
    assert_eq!(logs_after[0].action, AuditAction::Approve);

    Ok(())
}

#[laravel::test]
async fn student_portal_accepts_public_upload_dispatches_job_and_renders_result(
    app: Application,
) -> laravel::Result<()> {
    let queue = queue::fake();
    let _disk = storage::fake("local")?;

    let educator = User::factory().create().await?;
    let assignment = Assignment::factory()
        .for_(Assignment::educator, &educator)
        .state(|a, _| a.title("Tugas SQL").reference_context("RAHASIA KUNCI DOSEN"))
        .create()
        .await?;

    // Unauthenticated portal pre-selects ?tugas={id} and never leaks reference_context
    let portal = app.get(format!("/mahasiswa?tugas={}", assignment.id)).await;
    portal
        .assert_ok()
        .assert_inertia()
        .component("workspace/StudentPortal")
        .equals("selectedAssignmentId", assignment.id);
    portal.assert_dont_see("RAHASIA KUNCI DOSEN");

    // Empty text and no file fails validation
    app.post("/mahasiswa")
        .from("/mahasiswa")
        .form([
            ("assignment_id", assignment.id.to_string()),
            ("nim", "23012345".to_string()),
            ("student_name", "Raka Pratama".to_string()),
            ("answer_text", "".to_string()),
        ])
        .await
        .assert_redirect_back_with_errors(&["answer_text"]);

    // Multipart upload succeeds, extracts file text, dispatches GradeSubmission, redirects to result
    let res = app
        .post("/mahasiswa")
        .from("/mahasiswa")
        .form([
            ("assignment_id", assignment.id.to_string()),
            ("nim", "23012345".to_string()),
            ("student_name", "Raka Pratama".to_string()),
        ])
        .attach(
            "file",
            Attachment::from_data(b"SELECT * FROM prodi;".to_vec(), "jawaban.sql"),
        )
        .await;

    let submission = Submission::query()
        .filter(Submission::assignment_id.eq(assignment.id))
        .first_or_fail()
        .await?;

    res.assert_redirect_to_route(mahasiswa::show, &submission);
    assert_eq!(submission.raw_answer_text, "SELECT * FROM prodi;");
    assert!(submission.file_path.is_some());

    queue.assert_pushed_where::<GradeSubmission>(|job| job.submission_id == submission.id);

    let result_page = app.get(format!("/mahasiswa/hasil/{}", submission.id)).await;
    result_page
        .assert_ok()
        .assert_inertia()
        .component("workspace/StudentResult");
    result_page.assert_dont_see("RAHASIA KUNCI DOSEN");

    Ok(())
}

#[laravel::test]
async fn educator_billing_page_renders_wallet_and_own_orders(app: Application) -> laravel::Result<()> {
    let educator = User::factory().create().await?;
    let other = User::factory().create().await?;

    let educator_id = educator.id;
    let educator_email = educator.email.clone();
    let other_id = other.id;
    let other_email = other.email.clone();

    let own_order = app::models::PaymentOrder::factory()
        .paid()
        .state(move |o, _| {
            o.user_id(educator_id)
                .buyer_email(educator_email.clone())
                .invoice_number("EVL-OWN-1")
        })
        .create()
        .await?;

    app::models::PaymentOrder::factory()
        .paid()
        .state(move |o, _| {
            o.user_id(other_id)
                .buyer_email(other_email.clone())
                .invoice_number("EVL-OTHER-1")
        })
        .create()
        .await?;

    app.get("/dosen/kuota")
        .acting_as(&educator)
        .await
        .assert_ok()
        .assert_inertia()
        .component("workspace/Billing")
        .has("wallet")
        .has("orders.0")
        .missing("orders.1")
        .equals("orders.0.invoice_number", own_order.invoice_number);

    Ok(())
}

#[laravel::test]
async fn educator_can_create_inline_classroom_duplicate_assignment_and_export_semester_csv(
    app: Application,
) -> laravel::Result<()> {
    let educator = User::factory().create().await?;

    // 1. Create first assignment with inline new classroom
    let res1 = app
        .post("/dosen/buat-tugas")
        .acting_as(&educator)
        .json(json!({
            "new_classroom_name": "Basis Data IF-2A",
            "new_classroom_term": "2026/2027 Ganjil",
            "course_code": "IF-204",
            "title": "Tugas 1 Normalisasi",
            "question": "Jelaskan bentuk normal 3NF.",
            "reference_context": "Tidak ada dependensi transitif.",
            "rubrics": [
                { "aspect_name": "Konsep", "weight": 60, "description": "Akurat" },
                { "aspect_name": "Contoh", "weight": 40, "description": "Relevan" }
            ]
        }))
        .await;

    let classroom = app::models::Classroom::query()
        .filter(app::models::Classroom::educator_id.eq(educator.id))
        .first_or_fail()
        .await?;
    assert_eq!(classroom.name, "Basis Data IF-2A");
    res1.assert_redirect_to(format!("/dosen?kelas={}", classroom.id));

    let first_assignment = Assignment::query()
        .filter(Assignment::educator_id.eq(educator.id))
        .first_or_fail()
        .await?;
    assert_eq!(first_assignment.classroom_id, Some(classroom.id));

    // 2. Opening ?salin={id} prefills question + rubrics cleanly
    app.get(format!("/dosen/buat-tugas?salin={}", first_assignment.id))
        .acting_as(&educator)
        .await
        .assert_ok()
        .assert_inertia()
        .component("workspace/CreateAssignment")
        .equals("prefill.source_id", first_assignment.id)
        .equals("prefill.title", "Tugas 1 Normalisasi")
        .equals("prefill.rubrics.0.aspect_name", "Konsep");

    // 3. Create second assignment inside the same classroom
    app.post("/dosen/buat-tugas")
        .acting_as(&educator)
        .json(json!({
            "classroom_id": classroom.id,
            "title": "UTS Basis Data",
            "question": "Buat query SQL agregasi.",
            "rubrics": [{ "aspect_name": "Query", "weight": 100, "description": "" }]
        }))
        .await
        .assert_redirect_to(format!("/dosen?kelas={}", classroom.id));

    let second_assignment = Assignment::query()
        .filter(
            Assignment::educator_id.eq(educator.id) & Assignment::title.eq("UTS Basis Data"),
        )
        .first_or_fail()
        .await?;

    // 4. Add submissions for same student across both assignments -> semester CSV matrix
    Submission::factory()
        .for_(Submission::assignment, &first_assignment)
        .state(|s, _| {
            s.nim("2301001")
                .student_name("Raka Pratama")
                .final_score(80.0)
                .status(SubmissionStatus::Validated)
        })
        .create()
        .await?;

    Submission::factory()
        .for_(Submission::assignment, &second_assignment)
        .state(|s, _| {
            s.nim("2301001")
                .student_name("Raka Pratama")
                .final_score(90.0)
                .status(SubmissionStatus::Validated)
        })
        .create()
        .await?;

    let csv = app
        .get(format!("/dosen/ekspor?kelas={}", classroom.id))
        .acting_as(&educator)
        .await;
    csv.assert_ok();
    csv.assert_see("NIM/NIS,Nama Pelajar,Tugas 1 Normalisasi,UTS Basis Data,Rata-rata");
    csv.assert_see("2301001,Raka Pratama,80.0,90.0,85.0");

    // 5. Archiving classroom toggles is_archived
    app.post(format!("/dosen/kelas/{}/arsip", classroom.id))
        .acting_as(&educator)
        .await
        .assert_redirect();

    let archived = app::models::Classroom::find_or_fail(classroom.id).await?;
    assert!(archived.is_archived);

    Ok(())
}

#[laravel::test]
async fn multi_question_assignment_normalizes_rubrics_and_supports_hybrid_student_answers(
    app: Application,
) -> laravel::Result<()> {
    let _queue = queue::fake();
    let educator = User::factory().create().await?;

    // Create a 2-question assignment with per-question rubrics (40% + 60%)
    app.post("/dosen/buat-tugas")
        .acting_as(&educator)
        .json(json!({
            "title": "UTS Esai Multi-Soal",
            "questions": [
                {
                    "prompt": "Jelaskan normalisasi 3NF.",
                    "reference_context": "RAHASIA KUNCI SOAL 1",
                    "weight": 40,
                    "rubrics": [
                        { "aspect_name": "Definisi", "weight": 50, "description": "" },
                        { "aspect_name": "Contoh", "weight": 50, "description": "" }
                    ]
                },
                {
                    "prompt": "Tuliskan query agregasi SQL.",
                    "reference_context": "RAHASIA KUNCI SOAL 2",
                    "weight": 60,
                    "rubrics": [
                        { "aspect_name": "Sintaks", "weight": 100, "description": "" }
                    ]
                }
            ]
        }))
        .await
        .assert_redirect();

    let assignment = Assignment::query()
        .filter(Assignment::educator_id.eq(educator.id))
        .with(Assignment::questions)
        .with(Assignment::rubrics)
        .first_or_fail()
        .await?;

    assert_eq!(assignment.questions.len(), 2);
    assert_eq!(assignment.rubrics.len(), 3);
    let total_rubric_weight: i64 = assignment.rubrics.iter().map(|r| r.weight).sum();
    assert_eq!(total_rubric_weight, 100);

    // Public student portal receives both questions and never leaks private reference_context
    let portal = app.get(format!("/mahasiswa?tugas={}", assignment.id)).await;
    portal
        .assert_ok()
        .assert_inertia()
        .component("workspace/StudentPortal")
        .has("assignments.0.questions.1");
    portal.assert_dont_see("RAHASIA KUNCI SOAL 1");
    portal.assert_dont_see("RAHASIA KUNCI SOAL 2");

    // Student submits structured per-question answers
    app.post("/mahasiswa")
        .from("/mahasiswa")
        .form([
            ("assignment_id", assignment.id.to_string()),
            ("nim", "2309999".to_string()),
            ("student_name", "Dina Sari".to_string()),
            (
                "question_answers",
                json!([
                    { "position": 1, "answer": "3NF menghilangkan dependensi transitif." },
                    { "position": 2, "answer": "SELECT prodi, AVG(ipk) FROM mhs GROUP BY prodi;" }
                ])
                .to_string(),
            ),
        ])
        .await
        .assert_redirect();

    let sub = Submission::query()
        .filter(Submission::assignment_id.eq(assignment.id))
        .first_or_fail()
        .await?;

    assert!(sub.raw_answer_text.contains("[Soal 1]"));
    assert!(sub.raw_answer_text.contains("[Soal 2]"));

    Ok(())
}
