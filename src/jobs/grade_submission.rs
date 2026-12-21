use laravel::model::{create, update};
use laravel::queue::{Queueable, job};

use crate::config::services::Groq;
use crate::models::{Assignment, Rubric, RubricScore, Submission, SubmissionStatus, User};
use crate::support::{grading, wallet};

#[derive(Queueable)]
pub struct GradeSubmission {
    pub submission_id: u64,
}

#[job]
impl GradeSubmission {
    pub async fn handle(self) -> laravel::Result<()> {
        let mut submission = Submission::find_or_fail(self.submission_id).await?;

        // Preserve finalized educator validations if a job is replayed.
        if submission.status == SubmissionStatus::Validated {
            return Ok(());
        }

        let assignment = Assignment::find_or_fail(submission.assignment_id).await?;
        let educator = User::find_or_fail(assignment.educator_id).await?;
        let credit_wallet = wallet::ensure_wallet(&educator).await?;

        if !wallet::has_available_credit(&credit_wallet) {
            let msg = "Kuota koreksi pengajar habis. Tingkatkan paket atau beli kredit Pay-As-You-Go.";
            update!(submission {
                status: SubmissionStatus::Failed,
                cot_log: Some(msg.to_string()),
            })
            .await?;
            return Err(laravel::Error::msg(msg));
        }

        update!(submission {
            status: SubmissionStatus::Grading,
        })
        .await?;

        let rubrics = Rubric::query()
            .filter(Rubric::assignment_id.eq(assignment.id))
            .order_by(Rubric::id.asc())
            .get()
            .await?;

        let prompt = grading::compose_grading_prompt(
            &assignment.title,
            &assignment.question,
            assignment.reference_context.as_deref(),
            &rubrics,
            &submission.raw_answer_text,
        );

        let config = laravel::config();
        let groq = config.section::<Groq>();
        let output = match grading::grade_with_groq(&groq, Some(&assignment.llm_model), &prompt).await {
            Ok(parsed) => parsed,
            Err(err) => {
                let err_msg = err.to_string();
                update!(submission {
                    status: SubmissionStatus::Failed,
                    cot_log: Some(format!("Evaluasi AI gagal: {err_msg}")),
                })
                .await?;
                return Err(err);
            }
        };

        let (final_weighted, reconciled, cot_log) = if rubrics.is_empty() {
            let score = output.holistic.score;
            let log = grading::format_cot_log(
                &assignment.llm_model,
                &output.holistic.feedback,
                &output.global_reasoning,
                &[],
            );
            (score, Vec::new(), log)
        } else {
            let reconciled = grading::reconcile_rubric_scores(&rubrics, &output.rubric, output.holistic.score);
            let weighted = grading::compute_weighted_total(&reconciled);
            let log = grading::format_cot_log(
                &assignment.llm_model,
                &output.holistic.feedback,
                &output.global_reasoning,
                &reconciled,
            );
            (weighted, reconciled, log)
        };

        RubricScore::query()
            .filter(RubricScore::submission_id.eq(submission.id))
            .delete()
            .await?;

        for item in &reconciled {
            create!(RubricScore {
                submission_id: submission.id,
                aspect_name: item.aspect_name.clone(),
                score: item.score,
                feedback_text: item.feedback_text.clone(),
            })
            .await?;
        }

        update!(submission {
            ai_score: Some(final_weighted),
            final_score: Some(final_weighted),
            status: SubmissionStatus::Graded,
            cot_log: Some(cot_log),
        })
        .await?;

        wallet::consume_one_credit(credit_wallet).await?;

        Ok(())
    }
}
