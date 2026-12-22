use laravel::auth::Auth;
use laravel::head::{self, Head};
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::storage;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::{Deserialize, Serialize};

use crate::jobs::GradeSubmission;
use crate::models::{Assignment, AssignmentQuestion, RubricScore, Submission, SubmissionStatus, User};
use crate::support::document_parser;

#[laravel::query]
pub struct PortalQuery {
    pub tugas: Option<u64>,
}

#[derive(Deserialize)]
struct QuestionAnswerEntry {
    position: i64,
    answer: String,
}

#[laravel::input(fills = Submission)]
#[validate(anyone)]
pub struct StoreSubmissionInput {
    #[validate(min_value(1))]
    pub assignment_id: u64,
    #[validate(required, max_length(64))]
    pub nim: String,
    #[validate(required, max_length(120))]
    pub student_name: String,
    #[fill(skip)]
    #[validate(max_length(40000))]
    pub answer_text: Option<String>,
    #[fill(skip)]
    #[validate(max_length(60000))]
    pub question_answers: Option<String>,
    #[fill(skip)]
    #[validate(one_of(["id", "en"]))]
    pub locale: Option<String>,
    #[fill(skip)]
    #[validate(
        extensions(
            "txt", "md", "sql", "py", "js", "ts", "tsx", "jsx", "rs", "java", "c", "cpp", "h", "csv", "json", "pdf",
            "docx"
        ),
        max_kilobytes(12288)
    )]
    pub file: Option<UploadedFile>,
}

#[derive(Serialize)]
struct PublicQuestion {
    id: u64,
    position: i64,
    prompt: String,
    weight: i64,
    rubric_names: Vec<String>,
}

#[derive(Serialize)]
struct PublicAssignment {
    id: u64,
    course_code: Option<String>,
    title: String,
    question: String,
    due_date: Option<Timestamp>,
    rubric_count: usize,
    rubric_names: Vec<String>,
    questions: Vec<PublicQuestion>,
}

pub async fn index(auth: Auth<User>, Query(query): Query<PortalQuery>) -> laravel::Result<Page> {
    render_portal(auth, query, "id").await
}

pub async fn index_en(auth: Auth<User>, Query(query): Query<PortalQuery>) -> laravel::Result<Page> {
    render_portal(auth, query, "en").await
}

async fn render_portal(auth: Auth<User>, query: PortalQuery, locale: &'static str) -> laravel::Result<Page> {
    let page_title = if locale == "en" {
        "Student Submission Portal"
    } else {
        "Portal Pengumpulan Pelajar"
    };
    head::merge(Head::new().title(page_title));

    let user = auth.user().await?;
    let assignments = Assignment::query()
        .filter(Assignment::is_active.eq(true))
        .with(Assignment::rubrics)
        .with(Assignment::questions)
        .order_by(Assignment::id.desc())
        .get()
        .await?;

    let public_assignments: Vec<PublicAssignment> = assignments.into_iter().map(to_public_assignment).collect();

    let selected_id = query
        .tugas
        .filter(|id| public_assignments.iter().any(|a| a.id == *id))
        .or_else(|| public_assignments.first().map(|a| a.id));

    Ok(inertia::render(
        "workspace/StudentPortal",
        props! {
            user => user,
            assignments => public_assignments,
            selectedAssignmentId => selected_id,
            locale => locale,
        },
    ))
}

pub async fn store(auth: Auth<User>, Valid(mut input): Valid<StoreSubmissionInput>) -> laravel::Result<Redirect> {
    let Some(assignment) = Assignment::query()
        .filter(Assignment::id.eq(input.assignment_id) & Assignment::is_active.eq(true))
        .first()
        .await?
    else {
        invalid!(assignment_id => "Tugas tidak ditemukan atau sudah tidak aktif.");
    };

    let mut stored_file_path: Option<String> = None;
    let mut extracted_text = String::new();

    if let Some(uploaded) = input.file.take() {
        let original_name = uploaded.client_name().to_string();
        let safe_ext = original_name.rsplit('.').next().unwrap_or("txt").to_ascii_lowercase();
        let bytes = uploaded.bytes().await?;

        let parsed = match document_parser::extract_text_from_bytes(&bytes, &original_name) {
            Ok(text) => text,
            Err(err) => {
                invalid!(file => err.to_string());
            }
        };

        let storage_key = format!("submissions/{}.{safe_ext}", laravel::str::uuid());
        storage::put(&storage_key, bytes).await?;
        stored_file_path = Some(storage_key);
        extracted_text = parsed;
    }

    let structured_answer = format_question_answers(input.question_answers.as_deref());
    let typed_answer = if !structured_answer.is_empty() {
        structured_answer
    } else {
        input.answer_text.as_deref().unwrap_or("").trim().to_string()
    };

    let combined_answer = match (extracted_text.is_empty(), typed_answer.is_empty()) {
        (true, true) => {
            invalid!(answer_text => "Tuliskan jawaban atau unggah berkas dokumen jawaban.");
        }
        (false, true) => extracted_text,
        (true, false) => typed_answer,
        (false, false) => format!("{typed_answer}\n\n[Lampiran Berkas]\n{extracted_text}"),
    };

    let student_id = auth.id().await?;
    let submission = create!(Submission {
        assignment_id: assignment.id,
        student_id,
        file_path: stored_file_path,
        raw_answer_text: combined_answer,
        status: SubmissionStatus::Pending,
        ..&input
    })
    .await?;

    GradeSubmission {
        submission_id: submission.id,
    }
    .dispatch()
    .await?;

    if input.locale.as_deref() == Some("en") {
        return Ok(redirect!(show_en, &submission));
    }

    Ok(redirect!(show, &submission))
}

fn format_question_answers(raw: Option<&str>) -> String {
    let Some(json_str) = raw.map(str::trim).filter(|s| !s.is_empty()) else {
        return String::new();
    };
    let Ok(entries) = serde_json::from_str::<Vec<QuestionAnswerEntry>>(json_str) else {
        return String::new();
    };

    entries
        .into_iter()
        .filter_map(|entry| {
            let trimmed = entry.answer.trim();
            if trimmed.is_empty() {
                None
            } else {
                Some(format!("[Soal {}]\n{trimmed}", entry.position))
            }
        })
        .collect::<Vec<_>>()
        .join("\n\n")
}

pub async fn show(auth: Auth<User>, submission: Submission) -> laravel::Result<Page> {
    render_result(auth, submission, "id").await
}

pub async fn show_en(auth: Auth<User>, submission: Submission) -> laravel::Result<Page> {
    render_result(auth, submission, "en").await
}

async fn render_result(auth: Auth<User>, submission: Submission, locale: &'static str) -> laravel::Result<Page> {
    let page_title = if locale == "en" {
        format!("Evaluation Result #{}", submission.id)
    } else {
        format!("Hasil Evaluasi #{}", submission.id)
    };
    head::merge(Head::new().title(page_title));

    let assignment = Assignment::query()
        .with(Assignment::rubrics)
        .with(Assignment::questions)
        .find_or_fail(submission.assignment_id)
        .await?;
    let rubric_scores = RubricScore::query()
        .filter(RubricScore::submission_id.eq(submission.id))
        .order_by(RubricScore::id.asc())
        .get()
        .await?;
    let user = auth.user().await?;

    Ok(inertia::render(
        "workspace/StudentResult",
        props! {
            user => user,
            locale => locale,
            assignment => to_public_assignment(assignment),
            submission => props! {
                id => submission.id,
                assignment_id => submission.assignment_id,
                nim => submission.nim,
                student_name => submission.student_name,
                status => submission.status,
                ai_score => submission.ai_score,
                final_score => submission.final_score,
                raw_answer_text => submission.raw_answer_text,
                cot_log => submission.cot_log,
                created_at => submission.created_at,
                updated_at => submission.updated_at,
            },
            rubricScores => rubric_scores,
        },
    ))
}

fn to_public_assignment(assignment: Assignment) -> PublicAssignment {
    let rubric_names: Vec<String> = assignment.rubrics.iter().map(|r| r.aspect_name.clone()).collect();
    let mut sorted_questions: Vec<&AssignmentQuestion> = assignment.questions.iter().collect();
    sorted_questions.sort_by_key(|q| (q.position, q.id));

    let questions: Vec<PublicQuestion> = sorted_questions
        .into_iter()
        .map(|q| {
            let prefix = format!("S{} · ", q.position);
            let q_rubrics = assignment
                .rubrics
                .iter()
                .filter(|r| r.question_id == Some(q.id))
                .map(|r| {
                    r.aspect_name
                        .strip_prefix(&prefix)
                        .unwrap_or(&r.aspect_name)
                        .to_string()
                })
                .collect();

            PublicQuestion {
                id: q.id,
                position: q.position,
                prompt: q.prompt.clone(),
                weight: q.weight,
                rubric_names: q_rubrics,
            }
        })
        .collect();

    PublicAssignment {
        id: assignment.id,
        course_code: assignment.course_code,
        title: assignment.title,
        question: assignment.question,
        due_date: assignment.due_date,
        rubric_count: rubric_names.len(),
        rubric_names,
        questions,
    }
}
