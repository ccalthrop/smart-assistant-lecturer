use laravel::auth::Authenticated;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::{Assignment, Classroom, FREE_ACTIVE_ASSIGNMENT_CAP, Submission, SubmissionStatus, User};
use crate::support::wallet;

#[derive(Serialize)]
#[laravel::query]
pub struct DosenFilters {
    pub kelas: Option<u64>,
    pub tugas: Option<u64>,
    pub status: Option<String>,
    pub q: Option<String>,
}

#[derive(Serialize)]
struct ClassroomSummary {
    id: u64,
    name: String,
    academic_term: Option<String>,
    is_archived: bool,
    assignment_count: usize,
}

#[derive(Serialize)]
struct AssignmentSummary {
    id: u64,
    classroom_id: Option<u64>,
    classroom_name: Option<String>,
    course_code: Option<String>,
    title: String,
    is_active: bool,
    llm_model: String,
    due_date: Option<Timestamp>,
    submission_count: usize,
    pending_count: usize,
    graded_count: usize,
    student_url: String,
}

#[derive(Serialize)]
struct SubmissionSummary {
    id: u64,
    assignment_id: u64,
    assignment_title: String,
    course_code: Option<String>,
    nim: String,
    student_name: String,
    status: SubmissionStatus,
    ai_score: Option<f64>,
    final_score: Option<f64>,
    updated_at: Timestamp,
}

#[derive(Serialize)]
struct DashboardKpis {
    total_assignments: usize,
    active_assignments: usize,
    total_submissions: usize,
    pending_count: usize,
    needs_review_count: usize,
    validated_count: usize,
    average_score: Option<f64>,
}

#[laravel::auth::page(home)]
pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<DosenFilters>,
) -> laravel::Result<Page> {
    head::merge(Head::new().title("Ruang Kerja Pengajar"));

    let credit_wallet = wallet::ensure_wallet(&user).await?;
    let classrooms_raw = Classroom::query()
        .filter(Classroom::educator_id.eq(user.id))
        .order_by(Classroom::is_archived.asc())
        .order_by(Classroom::id.desc())
        .get()
        .await?;

    let all_assignments = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id))
        .order_by(Assignment::id.desc())
        .get()
        .await?;

    let classrooms: Vec<ClassroomSummary> = classrooms_raw
        .iter()
        .map(|c| ClassroomSummary {
            id: c.id,
            name: c.name.clone(),
            academic_term: c.academic_term.clone(),
            is_archived: c.is_archived,
            assignment_count: all_assignments
                .iter()
                .filter(|a| a.classroom_id == Some(c.id))
                .count(),
        })
        .collect();

    let scoped_assignments: Vec<&Assignment> = all_assignments
        .iter()
        .filter(|a| filters.kelas.is_none_or(|cid| a.classroom_id == Some(cid)))
        .collect();

    let scoped_ids: Vec<u64> = scoped_assignments.iter().map(|a| a.id).collect();
    let all_submissions = if scoped_ids.is_empty() {
        Vec::new()
    } else {
        Submission::query()
            .filter(Submission::assignment_id.is_in(scoped_ids))
            .order_by(Submission::updated_at.desc())
            .order_by(Submission::id.desc())
            .get()
            .await?
    };

    let assignment_summaries: Vec<AssignmentSummary> = scoped_assignments
        .iter()
        .map(|a| summarize_assignment(a, &classrooms_raw, &all_submissions))
        .collect();

    let kpis = build_kpis(&all_assignments, &all_submissions);
    let submissions = filter_submissions(all_submissions, &all_assignments, &filters);

    Ok(inertia::render(
        "workspace/DosenIndex",
        props! {
            user => &user,
            wallet => credit_wallet.summary(),
            kpis,
            classrooms,
            assignments => assignment_summaries,
            submissions,
            filters => filters,
            freeCap => FREE_ACTIVE_ASSIGNMENT_CAP,
        },
    ))
}

fn summarize_assignment(
    assignment: &Assignment,
    classrooms: &[Classroom],
    submissions: &[Submission],
) -> AssignmentSummary {
    let mut submission_count = 0usize;
    let mut pending_count = 0usize;
    let mut graded_count = 0usize;

    for sub in submissions.iter().filter(|s| s.assignment_id == assignment.id) {
        submission_count += 1;
        match sub.status {
            SubmissionStatus::Pending | SubmissionStatus::Grading => pending_count += 1,
            SubmissionStatus::Graded | SubmissionStatus::Validated => graded_count += 1,
            SubmissionStatus::Failed => {}
        }
    }

    let classroom_name = assignment
        .classroom_id
        .and_then(|cid| classrooms.iter().find(|c| c.id == cid))
        .map(|c| c.name.clone());

    AssignmentSummary {
        id: assignment.id,
        classroom_id: assignment.classroom_id,
        classroom_name,
        course_code: assignment.course_code.clone(),
        title: assignment.title.clone(),
        is_active: assignment.is_active,
        llm_model: assignment.llm_model.clone(),
        due_date: assignment.due_date,
        submission_count,
        pending_count,
        graded_count,
        student_url: format!("/mahasiswa?tugas={}", assignment.id),
    }
}

fn build_kpis(assignments: &[Assignment], submissions: &[Submission]) -> DashboardKpis {
    let active_assignments = assignments.iter().filter(|a| a.is_active).count();
    let pending_count = submissions
        .iter()
        .filter(|s| matches!(s.status, SubmissionStatus::Pending | SubmissionStatus::Grading))
        .count();
    let needs_review_count = submissions
        .iter()
        .filter(|s| s.status == SubmissionStatus::Graded)
        .count();
    let validated_count = submissions
        .iter()
        .filter(|s| s.status == SubmissionStatus::Validated)
        .count();

    let scores: Vec<f64> = submissions
        .iter()
        .filter_map(|s| s.final_score.or(s.ai_score))
        .collect();
    let average_score = if scores.is_empty() {
        None
    } else {
        let sum: f64 = scores.iter().sum();
        Some(((sum / scores.len() as f64) * 10.0).round() / 10.0)
    };

    DashboardKpis {
        total_assignments: assignments.len(),
        active_assignments,
        total_submissions: submissions.len(),
        pending_count,
        needs_review_count,
        validated_count,
        average_score,
    }
}

fn filter_submissions(
    submissions: Vec<Submission>,
    assignments: &[Assignment],
    filters: &DosenFilters,
) -> Vec<SubmissionSummary> {
    let status_filter = filters
        .status
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty() && *s != "all");
    let query_filter = filters
        .q
        .as_deref()
        .map(|s| s.trim().to_lowercase())
        .filter(|s| !s.is_empty());

    submissions
        .into_iter()
        .filter(|sub| filters.tugas.is_none_or(|id| sub.assignment_id == id))
        .filter(|sub| match status_filter {
            None => true,
            Some("pending") => matches!(sub.status, SubmissionStatus::Pending | SubmissionStatus::Grading),
            Some("graded") => sub.status == SubmissionStatus::Graded,
            Some("validated") => sub.status == SubmissionStatus::Validated,
            Some("failed") => sub.status == SubmissionStatus::Failed,
            Some(_) => true,
        })
        .filter_map(|sub| {
            let assignment = assignments.iter().find(|a| a.id == sub.assignment_id)?;
            if let Some(ref q) = query_filter {
                let matches = sub.student_name.to_lowercase().contains(q)
                    || sub.nim.to_lowercase().contains(q)
                    || assignment.title.to_lowercase().contains(q)
                    || assignment
                        .course_code
                        .as_deref()
                        .is_some_and(|c| c.to_lowercase().contains(q));
                if !matches {
                    return None;
                }
            }

            Some(SubmissionSummary {
                id: sub.id,
                assignment_id: sub.assignment_id,
                assignment_title: assignment.title.clone(),
                course_code: assignment.course_code.clone(),
                nim: sub.nim,
                student_name: sub.student_name,
                status: sub.status,
                ai_score: sub.ai_score,
                final_score: sub.final_score,
                updated_at: sub.updated_at,
            })
        })
        .collect()
}
