use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Assignment, AssignmentQuestion};

#[model]
pub struct Rubric {
    pub id: u64,
    pub assignment_id: u64,
    pub question_id: Option<u64>,
    pub aspect_name: String,
    pub weight: i64,
    pub description: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub assignment: BelongsTo<Assignment>,
    #[belongs_to(foreign_key = "question_id")]
    pub question: BelongsTo<Option<AssignmentQuestion>>,
}

#[factory(Rubric)]
pub struct RubricFactory;

impl RubricFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Rubric> {
        create!(Rubric {
            assignment: Assignment::factory(),
            aspect_name: fake.word(),
            weight: 100,
            description: fake.sentence(),
        })
    }
}
