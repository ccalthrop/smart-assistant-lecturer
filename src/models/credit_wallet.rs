use laravel::auth::policy;
use laravel::model::{BelongsTo, Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use crate::models::{User, UserRole};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PlanId {
    Free,
    Pro,
    Team,
}

#[model]
pub struct CreditWallet {
    pub id: u64,
    pub user_id: u64,
    #[default]
    pub plan_id: PlanId,
    #[default]
    pub monthly_quota: i64,
    #[default]
    pub monthly_used: i64,
    pub period_resets_at: Option<Timestamp>,
    #[default]
    pub payg_credits: i64,
    pub payg_expires_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
}

impl CreditWallet {
    pub fn remaining_monthly(&self) -> i64 {
        (self.monthly_quota - self.monthly_used).max(0)
    }

    pub fn total_remaining(&self) -> i64 {
        self.remaining_monthly() + self.payg_credits.max(0)
    }

    pub fn quota_for_plan(plan: PlanId) -> i64 {
        match plan {
            PlanId::Free => 120,
            PlanId::Pro => 500,
            PlanId::Team => 2500,
        }
    }
}

pub struct CreditWalletPolicy;

#[policy]
impl CreditWalletPolicy {
    pub fn view(user: &User, wallet: &CreditWallet) -> bool {
        wallet.user_id == user.id || user.role == UserRole::Admin
    }
}

#[factory(CreditWallet)]
pub struct CreditWalletFactory;

impl CreditWalletFactory {
    fn definition(_fake: &mut Faker) -> impl IntoCreate<CreditWallet> {
        create!(CreditWallet {
            user: User::factory(),
            plan_id: PlanId::Free,
            monthly_quota: 120,
            monthly_used: 0,
            payg_credits: 0,
        })
    }

    pub fn pro(self) -> Self {
        self.state(|wallet, _| wallet.plan_id(PlanId::Pro).monthly_quota(500))
    }

    pub fn team(self) -> Self {
        self.state(|wallet, _| wallet.plan_id(PlanId::Team).monthly_quota(2500))
    }
}
