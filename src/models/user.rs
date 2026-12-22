use laravel::auth::social::Provider;
use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, HasMany, HasOne, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{Assignment, Classroom, CreditWallet, PaymentOrder};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum UserRole {
    Educator,
    Student,
    Admin,
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    #[default]
    pub role: UserRole,
    pub institution: Option<String>,
    pub student_id_number: Option<String>,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: Option<PasswordHash>,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub provider: Option<Provider>,
    pub provider_id: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[has_one]
    pub credit_wallet: HasOne<Option<CreditWallet>>,
    #[has_many(foreign_key = "educator_id")]
    pub assignments: HasMany<Assignment>,
    #[has_many(foreign_key = "educator_id")]
    pub classrooms: HasMany<Classroom>,
    #[has_many]
    pub payment_orders: HasMany<PaymentOrder>,
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            role: UserRole::Educator,
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn student(self) -> Self {
        self.state(|user, _| user.role(UserRole::Student))
    }

    pub fn admin(self) -> Self {
        self.state(|user, _| user.role(UserRole::Admin))
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
