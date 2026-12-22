use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Assignment, Rubric};

#[model]
pub struct AssignmentQuestion {
    pub id: u64,
    pub assignment_id: u64,
    #[default]
    pub position: i64,
    pub prompt: String,
    pub reference_context: Option<String>,
    #[default]
    pub weight: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub assignment: BelongsTo<Assignment>,
    #[has_many(foreign_key = "question_id")]
    pub rubrics: HasMany<Rubric>,
}

#[factory(AssignmentQuestion)]
pub struct AssignmentQuestionFactory;

impl AssignmentQuestionFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<AssignmentQuestion> {
        create!(AssignmentQuestion {
            assignment: Assignment::factory(),
            position: 1,
            prompt: fake.paragraph(),
            weight: 100,
        })
    }
}
