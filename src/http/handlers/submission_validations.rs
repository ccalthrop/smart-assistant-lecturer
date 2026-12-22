use laravel::auth::Authenticated;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::models::{
    Assignment, AuditAction, AuditLog, Rubric, RubricScore, Submission, SubmissionPolicy, SubmissionStatus, User,
};
use crate::support::grading::{ReconciledRubricScore, compute_weighted_total};
use crate::support::wallet;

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

pub async fn show(Authenticated(user): Authenticated<User>, submission: Submission) -> laravel::Result<Page> {
    if !user.can(SubmissionPolicy::view, &submission).await? {
        return Err(laravel::abort(404));
    }

    head::merge(Head::new().title(format!("Validasi {}", submission.student_name)));

    let assignment = Assignment::query()
        .with(Assignment::rubrics)
        .find_or_fail(submission.assignment_id)
        .await?;
    let rubrics = assignment.rubrics.to_vec();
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
            wallet => credit_wallet.summary(),
            submission,
            assignment,
            rubrics,
            rubricScores => rubric_scores,
            auditLogs => audit_logs,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    mut submission: Submission,
    Valid(input): Valid<StoreValidationInput>,
) -> laravel::Result<Redirect> {
    if !user.can(SubmissionPolicy::override_score, &submission).await? {
        return Err(laravel::abort(404));
    }

    let previous_score = submission.final_score.or(submission.ai_score);
    let is_override = input.action == "override";

    let new_score = if is_override {
        apply_aspect_overrides(&submission, &input, previous_score).await?
    } else {
        previous_score.unwrap_or(0.0).clamp(0.0, 100.0)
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
        action: if is_override {
            AuditAction::Override
        } else {
            AuditAction::Approve
        },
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

async fn apply_aspect_overrides(
    submission: &Submission,
    input: &StoreValidationInput,
    previous_score: Option<f64>,
) -> laravel::Result<f64> {
    let fallback = input
        .final_score
        .unwrap_or(previous_score.unwrap_or(0.0))
        .clamp(0.0, 100.0);

    if input.rubric_scores.is_empty() {
        return Ok(fallback);
    }

    let rubrics = Rubric::query()
        .filter(Rubric::assignment_id.eq(submission.assignment_id))
        .order_by(Rubric::id.asc())
        .get()
        .await?;
    let existing_scores = RubricScore::query()
        .filter(RubricScore::submission_id.eq(submission.id))
        .get()
        .await?;

    for item in &input.rubric_scores {
        let target_score = item.score.clamp(0.0, 100.0);
        let custom_feedback = item.feedback_text.as_deref().map(str::trim).filter(|s| !s.is_empty());

        if let Some(mut row) = existing_scores
            .iter()
            .find(|r| r.aspect_name.eq_ignore_ascii_case(item.aspect_name.trim()))
            .cloned()
        {
            let next_feedback = custom_feedback
                .map(str::to_string)
                .unwrap_or_else(|| row.feedback_text.clone());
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
                feedback_text: custom_feedback
                    .unwrap_or("Penyesuaian skor manual pengajar.")
                    .to_string(),
            })
            .await?;
        }
    }

    if rubrics.is_empty() {
        return Ok(fallback);
    }

    let reconciled: Vec<ReconciledRubricScore> = rubrics
        .iter()
        .map(|r| {
            let score = input
                .rubric_scores
                .iter()
                .find(|i| i.aspect_name.eq_ignore_ascii_case(&r.aspect_name))
                .map(|i| i.score.clamp(0.0, 100.0))
                .unwrap_or(0.0);
            ReconciledRubricScore {
                aspect_name: r.aspect_name.clone(),
                weight: r.weight as f64,
                score,
                feedback_text: String::new(),
                reasoning: String::new(),
            }
        })
        .collect();

    Ok(compute_weighted_total(&reconciled))
}
