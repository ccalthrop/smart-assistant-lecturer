use laravel::auth::Auth;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::storage;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::jobs::GradeSubmission;
use crate::models::{Assignment, Rubric, RubricScore, Submission, SubmissionStatus, User};
use crate::support::document_parser;

#[laravel::query]
pub struct PortalQuery {
    pub tugas: Option<u64>,
}

#[laravel::input]
#[validate(anyone)]
pub struct StoreSubmissionInput {
    #[validate(min_value(1))]
    pub assignment_id: u64,
    #[validate(required, max_length(64))]
    pub nim: String,
    #[validate(required, max_length(120))]
    pub student_name: String,
    #[validate(max_length(40000))]
    pub answer_text: Option<String>,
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
struct PublicAssignment {
    id: u64,
    course_code: Option<String>,
    title: String,
    question: String,
    due_date: Option<Timestamp>,
    rubric_count: usize,
    rubric_names: Vec<String>,
}

pub async fn index(auth: Auth<User>, Query(query): Query<PortalQuery>) -> laravel::Result<Page> {
    let user = auth.user().await?;

    let assignments = Assignment::query()
        .filter(Assignment::is_active.eq(true))
        .order_by(Assignment::id.desc())
        .get()
        .await?;

    let mut public_assignments = Vec::with_capacity(assignments.len());
    for assignment in assignments {
        let rubrics = Rubric::query()
            .filter(Rubric::assignment_id.eq(assignment.id))
            .order_by(Rubric::id.asc())
            .get()
            .await?;

        public_assignments.push(PublicAssignment {
            id: assignment.id,
            course_code: assignment.course_code,
            title: assignment.title,
            question: assignment.question,
            due_date: assignment.due_date,
            rubric_count: rubrics.len(),
            rubric_names: rubrics.into_iter().map(|r| r.aspect_name).collect(),
        });
    }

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
        },
    ))
}

pub async fn store(auth: Auth<User>, Valid(input): Valid<StoreSubmissionInput>) -> laravel::Result<Redirect> {
    let assignment = Assignment::query()
        .filter(Assignment::id.eq(input.assignment_id) & Assignment::is_active.eq(true))
        .first()
        .await?
        .or_else(|| None);

    let Some(assignment) = assignment else {
        invalid!(assignment_id => "Tugas tidak ditemukan atau sudah tidak aktif.");
    };

    let mut stored_file_path: Option<String> = None;
    let mut extracted_text = String::new();

    if let Some(uploaded) = input.file {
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

    let typed_answer = input.answer_text.as_deref().unwrap_or("").trim();
    let combined_answer = match (extracted_text.is_empty(), typed_answer.is_empty()) {
        (true, true) => {
            invalid!(answer_text => "Tuliskan jawaban atau unggah berkas dokumen jawaban.");
        }
        (false, true) => extracted_text,
        (true, false) => typed_answer.to_string(),
        (false, false) => format!("{typed_answer}\n\n[Lampiran Berkas]\n{extracted_text}"),
    };

    let student_id = auth.id().await?;

    let submission = create!(Submission {
        assignment_id: assignment.id,
        student_id,
        nim: input.nim.trim().to_string(),
        student_name: input.student_name.trim().to_string(),
        file_path: stored_file_path,
        raw_answer_text: combined_answer,
        status: SubmissionStatus::Pending,
    })
    .await?;

    GradeSubmission {
        submission_id: submission.id,
    }
    .dispatch()
    .await?;

    Ok(redirect!(result, submission.id))
}

pub async fn result(auth: Auth<User>, Params(id): Params<u64>) -> laravel::Result<Page> {
    let submission = Submission::find(id).await?.or_abort(404)?;
    let assignment = Assignment::find_or_fail(submission.assignment_id).await?;
    let rubrics = Rubric::query()
        .filter(Rubric::assignment_id.eq(assignment.id))
        .order_by(Rubric::id.asc())
        .get()
        .await?;
    let rubric_scores = RubricScore::query()
        .filter(RubricScore::submission_id.eq(submission.id))
        .order_by(RubricScore::id.asc())
        .get()
        .await?;
    let user = auth.user().await?;

    let public_assignment = PublicAssignment {
        id: assignment.id,
        course_code: assignment.course_code,
        title: assignment.title,
        question: assignment.question,
        due_date: assignment.due_date,
        rubric_count: rubrics.len(),
        rubric_names: rubrics.into_iter().map(|r| r.aspect_name).collect(),
    };

    Ok(inertia::render(
        "workspace/StudentResult",
        props! {
            user => user,
            assignment => public_assignment,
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
