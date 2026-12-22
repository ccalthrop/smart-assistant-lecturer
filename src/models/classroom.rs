use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, HasMany, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

use crate::models::{Assignment, User, UserRole};

#[model]
pub struct Classroom {
    pub id: u64,
    pub educator_id: u64,
    pub name: String,
    pub academic_term: Option<String>,
    #[default]
    pub is_archived: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub educator: BelongsTo<User>,
    #[has_many]
    pub assignments: HasMany<Assignment>,
}

pub struct ClassroomPolicy;

#[policy]
impl ClassroomPolicy {
    pub fn view(user: &User, classroom: &Classroom) -> bool {
        classroom.educator_id == user.id || user.role == UserRole::Admin
    }

    pub fn update(user: &User, classroom: &Classroom) -> bool {
        classroom.educator_id == user.id || user.role == UserRole::Admin
    }

    pub fn delete(user: &User, classroom: &Classroom) -> bool {
        classroom.educator_id == user.id || user.role == UserRole::Admin
    }
}

#[factory(Classroom)]
pub struct ClassroomFactory;

impl ClassroomFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Classroom> {
        create!(Classroom {
            educator: User::factory(),
            name: format!("Kelas {}", fake.word()),
            academic_term: "2026/2027 Ganjil",
            is_archived: false,
        })
    }
}
