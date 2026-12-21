use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{User, UserRole};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum BillingCycle {
    Monthly,
    Yearly,
    OneTime,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PaymentStatus {
    Pending,
    Paid,
    Failed,
    Expired,
}

#[model]
pub struct PaymentOrder {
    pub id: u64,
    pub invoice_number: String,
    pub user_id: Option<u64>,
    pub buyer_name: String,
    pub buyer_email: String,
    pub institution: Option<String>,
    pub plan_id: String,
    #[default]
    pub billing_cycle: BillingCycle,
    pub amount_idr: i64,
    #[default]
    pub provider: String,
    pub payment_url: Option<String>,
    #[default]
    pub status: PaymentStatus,
    pub paid_at: Option<Timestamp>,
    pub raw_webhook: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<Option<User>>,
}

pub struct PaymentOrderPolicy;

#[policy]
impl PaymentOrderPolicy {
    pub fn view(user: &User, order: &PaymentOrder) -> bool {
        order.user_id == Some(user.id)
            || order.buyer_email.eq_ignore_ascii_case(&user.email)
            || user.role == UserRole::Admin
    }
}

#[factory(PaymentOrder)]
pub struct PaymentOrderFactory;

impl PaymentOrderFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<PaymentOrder> {
        create!(PaymentOrder {
            invoice_number: format!("EVL-{}", fake.unique().number(100_000_i64..=999_999)),
            buyer_name: fake.name(),
            buyer_email: fake.email(),
            plan_id: "pro",
            billing_cycle: BillingCycle::Monthly,
            amount_idr: 79_000,
            provider: "doku",
            status: PaymentStatus::Pending,
        })
    }

    pub fn paid(self) -> Self {
        self.state(|order, _| order.status(PaymentStatus::Paid).paid_at(laravel::now()))
    }
}
