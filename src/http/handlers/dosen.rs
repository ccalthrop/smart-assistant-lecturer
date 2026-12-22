use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{
    Assignment, AssignmentPolicy, AuditAction, AuditLog, CreditWallet, PlanId, Rubric, RubricScore, Submission,
    SubmissionPolicy, SubmissionStatus, User,
};
use crate::support::wallet;

pub const FREE_ACTIVE_ASSIGNMENT_CAP: i64 = 3;

#[derive(Serialize)]
#[laravel::query]
pub struct DosenFilters {
    pub tugas: Option<u64>,
    pub status: Option<String>,
    pub q: Option<String>,
}

#[laravel::query]
pub struct ExportFilters {
    pub tugas: Option<u64>,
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
#[validate(authenticated)]
pub struct StoreAssignmentInput {
    #[validate(max_length(40))]
    pub course_code: Option<String>,
    #[validate(required, max_length(180))]
    pub title: String,
    #[validate(required, max_length(8000))]
    pub question: String,
    #[validate(max_length(12000))]
    pub reference_context: Option<String>,
    #[validate(max_length(120))]
    pub llm_model: Option<String>,
    pub due_date: Option<String>,
    #[validate(min_items(1), max_items(12))]
    pub rubrics: Vec<RubricItemInput>,
}

#[laravel::input]
pub struct AspectOverrideInput {
    #[validate(required, max_length(120))]
    pub aspect_name: String,
    #[validate(min_value(0), max_value(100))]
    pub score: f64,
    #[validate(max_length(2000))]
    pub feedback_text: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreValidationInput {
    #[validate(required, one_of(["approve", "override"]))]
    pub action: String,
    pub final_score: Option<f64>,
    #[validate(max_length(2000))]
    pub reason: Option<String>,
    #[serde(default)]
    pub rubric_scores: Vec<AspectOverrideInput>,
}

#[derive(Serialize)]
struct WalletSummary {
    plan_id: PlanId,
    plan_label: &'static str,
    monthly_quota: i64,
    monthly_used: i64,
    payg_credits: i64,
}

#[derive(Serialize)]
struct AssignmentSummary {
    id: u64,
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

fn wallet_summary(wallet: &CreditWallet) -> WalletSummary {
    let plan_label = match wallet.plan_id {
        PlanId::Free => "Paket Rintisan (Gratis)",
        PlanId::Pro => "Paket Pengajar",
        PlanId::Team => "Paket Tim & Prodi",
    };

    WalletSummary {
        plan_id: wallet.plan_id,
        plan_label,
        monthly_quota: wallet.monthly_quota,
        monthly_used: wallet.monthly_used,
        payg_credits: wallet.payg_credits,
    }
}

fn parse_due_date(raw: Option<&str>) -> Option<Timestamp> {
    let trimmed = raw?.trim();
    if trimmed.is_empty() {
        return None;
    }

    if let Ok(ts) = trimmed.parse::<Timestamp>() {
        return Some(ts);
    }

    // Handle HTML <input type="datetime-local"> (YYYY-MM-DDTHH:MM) or date (YYYY-MM-DD).
    let normalized = if trimmed.len() == 10 {
        format!("{trimmed}T23:59:59Z")
    } else if trimmed.len() == 16 && trimmed.contains('T') {
        format!("{trimmed}:00Z")
    } else {
        return None;
    };

    normalized.parse::<Timestamp>().ok()
}

fn csv_cell(value: &str) -> String {
    let sanitized = if value.starts_with(['=', '+', '-', '@', '\t', '\r']) {
        format!("'{value}")
    } else {
        value.to_string()
    };

    if sanitized.contains([',', '"', '\n', '\r']) {
        format!("\"{}\"", sanitized.replace('"', "\"\""))
    } else {
        sanitized
    }
}

#[laravel::auth::page(home)]
pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<DosenFilters>,
) -> laravel::Result<Page> {
    let credit_wallet = wallet::ensure_wallet(&user).await?;

    let assignments = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id))
        .order_by(Assignment::id.desc())
        .get()
        .await?;

    let assignment_ids: Vec<u64> = assignments.iter().map(|a| a.id).collect();

    let all_submissions = if assignment_ids.is_empty() {
        Vec::new()
    } else {
        Submission::query()
            .filter(Submission::assignment_id.is_in(assignment_ids))
            .order_by(Submission::updated_at.desc())
            .order_by(Submission::id.desc())
            .get()
            .await?
    };

    let assignment_summaries: Vec<AssignmentSummary> = assignments
        .iter()
        .map(|a| {
            let mut submission_count = 0usize;
            let mut pending_count = 0usize;
            let mut graded_count = 0usize;
            for sub in &all_submissions {
                if sub.assignment_id == a.id {
                    submission_count += 1;
                    match sub.status {
                        SubmissionStatus::Pending | SubmissionStatus::Grading => pending_count += 1,
                        SubmissionStatus::Graded | SubmissionStatus::Validated => graded_count += 1,
                        SubmissionStatus::Failed => {}
                    }
                }
            }
            AssignmentSummary {
                id: a.id,
                course_code: a.course_code.clone(),
                title: a.title.clone(),
                is_active: a.is_active,
                llm_model: a.llm_model.clone(),
                due_date: a.due_date,
                submission_count,
                pending_count,
                graded_count,
                student_url: format!("/mahasiswa?tugas={}", a.id),
            }
        })
        .collect();

    let active_assignments = assignments.iter().filter(|a| a.is_active).count();
    let pending_count = all_submissions
        .iter()
        .filter(|s| matches!(s.status, SubmissionStatus::Pending | SubmissionStatus::Grading))
        .count();
    let needs_review_count = all_submissions
        .iter()
        .filter(|s| s.status == SubmissionStatus::Graded)
        .count();
    let validated_count = all_submissions
        .iter()
        .filter(|s| s.status == SubmissionStatus::Validated)
        .count();

    let scores: Vec<f64> = all_submissions
        .iter()
        .filter_map(|s| s.final_score.or(s.ai_score))
        .collect();
    let average_score = if scores.is_empty() {
        None
    } else {
        let sum: f64 = scores.iter().sum();
        Some(((sum / scores.len() as f64) * 10.0).round() / 10.0)
    };

    let kpis = DashboardKpis {
        total_assignments: assignments.len(),
        active_assignments,
        total_submissions: all_submissions.len(),
        pending_count,
        needs_review_count,
        validated_count,
        average_score,
    };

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

    let submissions: Vec<SubmissionSummary> = all_submissions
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
                let matches_query = sub.student_name.to_lowercase().contains(q)
                    || sub.nim.to_lowercase().contains(q)
                    || assignment.title.to_lowercase().contains(q)
                    || assignment
                        .course_code
                        .as_deref()
                        .is_some_and(|c| c.to_lowercase().contains(q));
                if !matches_query {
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
        .collect();

    Ok(inertia::render(
        "workspace/DosenIndex",
        props! {
            user => &user,
            wallet => wallet_summary(&credit_wallet),
            kpis,
            assignments => assignment_summaries,
            submissions,
            filters => filters,
            freeCap => FREE_ACTIVE_ASSIGNMENT_CAP,
        },
    ))
}

pub async fn export_csv(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ExportFilters>,
) -> laravel::Result<Response> {
    let assignments = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id))
        .get()
        .await?;

    let filtered_ids: Vec<u64> = assignments
        .iter()
        .filter(|a| filters.tugas.is_none_or(|id| a.id == id))
        .map(|a| a.id)
        .collect();

    let rows = if filtered_ids.is_empty() {
        Vec::new()
    } else {
        Submission::query()
            .filter(Submission::assignment_id.is_in(filtered_ids))
            .order_by(Submission::assignment_id.asc())
            .order_by(Submission::nim.asc())
            .get()
            .await?
    };

    // UTF-8 BOM ensures Excel opens Indonesian accents cleanly.
    let mut csv =
        String::from("\u{FEFF}ID,Tugas,Kode Kelas,NIM/NIS,Nama Pelajar,Status,Skor AI,Skor Akhir,Diperbarui\n");

    for sub in rows {
        let Some(assignment) = assignments.iter().find(|a| a.id == sub.assignment_id) else {
            continue;
        };
        let status_label = match sub.status {
            SubmissionStatus::Pending => "pending",
            SubmissionStatus::Grading => "grading",
            SubmissionStatus::Graded => "graded",
            SubmissionStatus::Validated => "validated",
            SubmissionStatus::Failed => "failed",
        };
        let ai_score = sub.ai_score.map(|v| format!("{v:.1}")).unwrap_or_default();
        let final_score = sub.final_score.map(|v| format!("{v:.1}")).unwrap_or_default();
        let updated = sub.updated_at.format("%Y-%m-%d %H:%M");

        let line = [
            csv_cell(&sub.id.to_string()),
            csv_cell(&assignment.title),
            csv_cell(assignment.course_code.as_deref().unwrap_or("")),
            csv_cell(&sub.nim),
            csv_cell(&sub.student_name),
            csv_cell(status_label),
            csv_cell(&ai_score),
            csv_cell(&final_score),
            csv_cell(&updated),
        ]
        .join(",");
        csv.push_str(&line);
        csv.push('\n');
    }

    Ok(csv.with_headers([
        ("content-type", "text/csv; charset=utf-8"),
        ("content-disposition", "attachment; filename=\"evaliene-nilai.csv\""),
        ("cache-control", "no-store"),
    ]))
}

pub async fn create_assignment(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let credit_wallet = wallet::ensure_wallet(&user).await?;
    let active_count = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id) & Assignment::is_active.eq(true))
        .count()
        .await?;

    Ok(inertia::render(
        "workspace/CreateAssignment",
        props! {
            user => &user,
            wallet => wallet_summary(&credit_wallet),
            activeCount => active_count,
            freeCap => FREE_ACTIVE_ASSIGNMENT_CAP,
        },
    ))
}

pub async fn store_assignment(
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
                title => "Paket Rintisan (Gratis) dibatasi maksimal 3 kelas/tugas aktif. Nonaktifkan tugas lama atau tingkatkan paket."
            );
        }
    }

    let total_weight: i64 = input.rubrics.iter().map(|r| r.weight).sum();
    if total_weight != 100 {
        invalid!(
            rubrics => format!("Total bobot rubrik harus tepat 100% (saat ini {total_weight}%).")
        );
    }

    let llm_model = input
        .llm_model
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("llama-3.3-70b-versatile")
        .to_string();

    let due_date = parse_due_date(input.due_date.as_deref());

    let assignment = create!(Assignment {
        educator_id: user.id,
        course_code: input.course_code,
        title: input.title,
        question: input.question,
        reference_context: input.reference_context,
        llm_model,
        due_date,
        is_active: true,
    })
    .await?;

    for item in input.rubrics {
        create!(Rubric {
            assignment_id: assignment.id,
            aspect_name: item.aspect_name.trim().to_string(),
            weight: item.weight,
            description: item.description,
        })
        .await?;
    }

    Ok(redirect!(index))
}

pub async fn toggle_assignment(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<u64>,
) -> laravel::Result<Redirect> {
    let mut assignment = Assignment::find(id).await?.or_abort(404)?;
    if !user.can(AssignmentPolicy::update, &assignment).await? {
        return Err(laravel::abort(404));
    }

    if !assignment.is_active {
        let credit_wallet = wallet::ensure_wallet(&user).await?;
        if credit_wallet.plan_id == PlanId::Free {
            let active_count = Assignment::query()
                .filter(Assignment::educator_id.eq(user.id) & Assignment::is_active.eq(true))
                .count()
                .await?;
            if active_count >= FREE_ACTIVE_ASSIGNMENT_CAP as u64 {
                invalid!(
                    assignment => "Paket Rintisan (Gratis) dibatasi maksimal 3 kelas/tugas aktif."
                );
            }
        }
    }

    let next_active = !assignment.is_active;
    update!(assignment { is_active: next_active }).await?;

    Ok(Redirect::back())
}

pub async fn show_validation(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<u64>,
) -> laravel::Result<Page> {
    let submission = Submission::find(id).await?.or_abort(404)?;
    if !user.can(SubmissionPolicy::view, &submission).await? {
        return Err(laravel::abort(404));
    }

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
    let audit_logs = AuditLog::query()
        .filter(AuditLog::submission_id.eq(submission.id))
        .order_by(AuditLog::id.desc())
        .get()
        .await?;
    let credit_wallet = wallet::ensure_wallet(&user).await?;

    Ok(inertia::render(
        "workspace/ValidateSubmission",
        props! {
            user => &user,
            wallet => wallet_summary(&credit_wallet),
            submission,
            assignment,
            rubrics,
            rubricScores => rubric_scores,
            auditLogs => audit_logs,
        },
    ))
}

pub async fn store_validation(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<u64>,
    Valid(input): Valid<StoreValidationInput>,
) -> laravel::Result<Redirect> {
    let mut submission = Submission::find(id).await?.or_abort(404)?;
    if !user.can(SubmissionPolicy::override_score, &submission).await? {
        return Err(laravel::abort(404));
    }

    let previous_score = submission.final_score.or(submission.ai_score);
    let rubrics = Rubric::query()
        .filter(Rubric::assignment_id.eq(submission.assignment_id))
        .order_by(Rubric::id.asc())
        .get()
        .await?;

    let is_override = input.action == "override";

    let new_score = if is_override {
        if !input.rubric_scores.is_empty() {
            let existing_scores = RubricScore::query()
                .filter(RubricScore::submission_id.eq(submission.id))
                .get()
                .await?;

            for item in &input.rubric_scores {
                let target_score = item.score.clamp(0.0, 100.0);
                if let Some(mut row) = existing_scores
                    .iter()
                    .find(|r| r.aspect_name.eq_ignore_ascii_case(item.aspect_name.trim()))
                    .cloned()
                {
                    let next_feedback = item
                        .feedback_text
                        .as_deref()
                        .map(str::trim)
                        .filter(|s| !s.is_empty())
                        .map(str::to_string)
                        .unwrap_or(row.feedback_text.clone());

                    update!(row {
                        score: target_score,
                        feedback_text: next_feedback,
                    })
                    .await?;
                } else {
                    create!(RubricScore {
                        submission_id: submission.id,
                        aspect_name: item.aspect_name.trim().to_string(),
                        score: target_score,
                        feedback_text: item
                            .feedback_text
                            .as_deref()
                            .map(str::trim)
                            .filter(|s| !s.is_empty())
                            .unwrap_or("Penyesuaian skor manual pengajar.")
                            .to_string(),
                    })
                    .await?;
                }
            }

            if !rubrics.is_empty() {
                let total_weight: f64 = rubrics.iter().map(|r| r.weight as f64).sum();
                if total_weight > 0.0 {
                    let weighted: f64 = rubrics
                        .iter()
                        .map(|r| {
                            let matched_score = input
                                .rubric_scores
                                .iter()
                                .find(|i| i.aspect_name.eq_ignore_ascii_case(&r.aspect_name))
                                .map(|i| i.score.clamp(0.0, 100.0))
                                .unwrap_or(0.0);
                            matched_score * (r.weight as f64)
                        })
                        .sum();
                    ((weighted / total_weight) * 100.0).round() / 100.0
                } else {
                    input
                        .final_score
                        .unwrap_or(previous_score.unwrap_or(0.0))
                        .clamp(0.0, 100.0)
                }
            } else {
                input
                    .final_score
                    .unwrap_or(previous_score.unwrap_or(0.0))
                    .clamp(0.0, 100.0)
            }
        } else {
            input
                .final_score
                .unwrap_or(previous_score.unwrap_or(0.0))
                .clamp(0.0, 100.0)
        }
    } else {
        previous_score.unwrap_or(0.0).clamp(0.0, 100.0)
    };

    let audit_action = if is_override {
        AuditAction::Override
    } else {
        AuditAction::Approve
    };

    update!(submission {
        final_score: Some(new_score),
        status: SubmissionStatus::Validated,
    })
    .await?;

    create!(AuditLog {
        submission_id: submission.id,
        actor_id: Some(user.id),
        actor_name: user.name.clone(),
        action: audit_action,
        previous_score,
        new_score,
        reason: input
            .reason
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(str::to_string),
    })
    .await?;

    Ok(Redirect::back())
}
