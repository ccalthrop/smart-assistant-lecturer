use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::Submission;

#[model]
pub struct RubricScore {
    pub id: u64,
    pub submission_id: u64,
    pub aspect_name: String,
    pub score: f64,
    pub feedback_text: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub submission: BelongsTo<Submission>,
}

#[factory(RubricScore)]
pub struct RubricScoreFactory;

impl RubricScoreFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<RubricScore> {
        create!(RubricScore {
            submission: Submission::factory(),
            aspect_name: fake.word(),
            score: 100.0,
            feedback_text: fake.sentence(),
        })
    }
}
