use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{AssignmentQuestion, Classroom, Rubric, Submission, User, UserRole};

#[model]
pub struct Assignment {
    pub id: u64,
    pub educator_id: u64,
    pub classroom_id: Option<u64>,
    pub course_code: Option<String>,
    pub title: String,
    pub question: String,
    pub reference_context: Option<String>,
    #[default]
    pub llm_model: String,
    pub due_date: Option<Timestamp>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub educator: BelongsTo<User>,
    #[belongs_to]
    pub classroom: BelongsTo<Option<Classroom>>,
    #[has_many]
    pub questions: HasMany<AssignmentQuestion>,
    #[has_many]
    pub rubrics: HasMany<Rubric>,
    #[has_many]
    pub submissions: HasMany<Submission>,
}

pub struct AssignmentPolicy;

#[policy]
impl AssignmentPolicy {
    pub fn view(user: &User, assignment: &Assignment) -> bool {
        assignment.educator_id == user.id || user.role == UserRole::Admin
    }

    pub fn update(user: &User, assignment: &Assignment) -> bool {
        assignment.educator_id == user.id || user.role == UserRole::Admin
    }

    pub fn delete(user: &User, assignment: &Assignment) -> bool {
        assignment.educator_id == user.id || user.role == UserRole::Admin
    }
}

#[factory(Assignment)]
pub struct AssignmentFactory;

impl AssignmentFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Assignment> {
        create!(Assignment {
            educator: User::factory(),
            course_code: format!("IF-{}", fake.number(100_i64..=499)),
            title: fake.sentence(),
            question: fake.paragraph(),
            llm_model: "llama-3.3-70b-versatile",
            is_active: true,
        })
    }
}
