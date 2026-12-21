use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Submission, User};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum AuditAction {
    Approve,
    Override,
}

#[model]
pub struct AuditLog {
    pub id: u64,
    pub submission_id: u64,
    pub actor_id: Option<u64>,
    pub actor_name: String,
    pub action: AuditAction,
    pub previous_score: Option<f64>,
    pub new_score: f64,
    pub reason: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub submission: BelongsTo<Submission>,
    #[belongs_to]
    pub actor: BelongsTo<Option<User>>,
}

#[factory(AuditLog)]
pub struct AuditLogFactory;

impl AuditLogFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<AuditLog> {
        create!(AuditLog {
            submission: Submission::factory(),
            actor_name: "Dosen Penguji",
            action: AuditAction::Approve,
            new_score: 85.0,
        })
    }
}
