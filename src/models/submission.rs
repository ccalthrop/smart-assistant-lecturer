use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Assignment, AuditLog, RubricScore, User, UserRole};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum SubmissionStatus {
    Pending,
    Grading,
    Graded,
    Validated,
    Failed,
}

#[model]
pub struct Submission {
    pub id: u64,
    pub assignment_id: u64,
    pub student_id: Option<u64>,
    pub nim: String,
    pub student_name: String,
    pub file_path: Option<String>,
    pub raw_answer_text: String,
    pub ai_score: Option<f64>,
    pub final_score: Option<f64>,
    #[default]
    pub status: SubmissionStatus,
    pub cot_log: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub assignment: BelongsTo<Assignment>,
    #[belongs_to]
    pub student: BelongsTo<Option<User>>,
    #[has_many]
    pub rubric_scores: HasMany<RubricScore>,
    #[has_many]
    pub audit_logs: HasMany<AuditLog>,
}

pub struct SubmissionPolicy;

#[policy]
impl SubmissionPolicy {
    pub async fn view(user: &User, submission: &Submission) -> laravel::Result<bool> {
        if user.role == UserRole::Admin || submission.student_id == Some(user.id) {
            return Ok(true);
        }

        let Some(assignment) = Assignment::find(submission.assignment_id).await? else {
            return Ok(false);
        };

        Ok(assignment.educator_id == user.id)
    }

    pub async fn override_score(user: &User, submission: &Submission) -> laravel::Result<bool> {
        if user.role == UserRole::Admin {
            return Ok(true);
        }

        let Some(assignment) = Assignment::find(submission.assignment_id).await? else {
            return Ok(false);
        };

        Ok(assignment.educator_id == user.id)
    }
}

#[factory(Submission)]
pub struct SubmissionFactory;

impl SubmissionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Submission> {
        create!(Submission {
            assignment: Assignment::factory(),
            nim: format!("230{}", fake.number(10_000_i64..=99_999)),
            student_name: fake.name(),
            raw_answer_text: fake.paragraph(),
            status: SubmissionStatus::Pending,
        })
    }

    pub fn graded(self, score: f64) -> Self {
        self.state(move |submission, _| {
            submission
                .ai_score(score)
                .final_score(score)
                .status(SubmissionStatus::Graded)
        })
    }
}
