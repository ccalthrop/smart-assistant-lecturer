use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::ToSpan;

use crate::models::{BillingCycle, CreditWallet, PaymentOrder, PaymentStatus, PlanId, User};

/// Ensure the given user has an initialized `CreditWallet` (120 free monthly quota).
pub async fn ensure_wallet(user: &User) -> laravel::Result<CreditWallet> {
    if let Some(wallet) = CreditWallet::query()
        .filter(CreditWallet::user_id.eq(user.id))
        .first()
        .await?
    {
        return Ok(wallet);
    }

    create!(CreditWallet {
        user_id: user.id,
        plan_id: PlanId::Free,
        monthly_quota: CreditWallet::quota_for_plan(PlanId::Free),
        monthly_used: 0,
        payg_credits: 0,
    })
    .await
}

/// Apply credits or tier upgrade from a paid `PaymentOrder` to the target `CreditWallet`.
pub async fn apply_paid_order(mut wallet: CreditWallet, order: &PaymentOrder) -> laravel::Result<CreditWallet> {
    let now = laravel::now();
    let cycle_duration = match order.billing_cycle {
        BillingCycle::Yearly => 365.days(),
        BillingCycle::Monthly | BillingCycle::OneTime => 30.days(),
    };

    match order.plan_id.as_str() {
        "pro" => {
            update!(wallet {
                plan_id: PlanId::Pro,
                monthly_quota: CreditWallet::quota_for_plan(PlanId::Pro),
                period_resets_at: Some(now.plus(cycle_duration)),
            })
            .await?;
        }
        "team" => {
            update!(wallet {
                plan_id: PlanId::Team,
                monthly_quota: CreditWallet::quota_for_plan(PlanId::Team),
                period_resets_at: Some(now.plus(cycle_duration)),
            })
            .await?;
        }
        "payg" => {
            let next_credits = wallet.payg_credits + 250;
            update!(wallet {
                payg_credits: next_credits,
                payg_expires_at: Some(now.plus(90.days())),
            })
            .await?;
        }
        _ => {}
    }

    Ok(wallet)
}

/// Provision the user's wallet and claim any unclaimed paid orders matching their email.
pub async fn claim_paid_orders_for_user(user: &User) -> laravel::Result<CreditWallet> {
    let mut wallet = ensure_wallet(user).await?;
    let email = user.email.trim().to_lowercase();

    let unclaimed_orders = PaymentOrder::query()
        .filter(
            PaymentOrder::buyer_email.eq(&email)
                & PaymentOrder::status.eq(PaymentStatus::Paid)
                & PaymentOrder::user_id.is_null(),
        )
        .order_by(PaymentOrder::id.asc())
        .get()
        .await?;

    for mut order in unclaimed_orders {
        wallet = apply_paid_order(wallet, &order).await?;
        update!(order { user_id: Some(user.id) }).await?;
    }

    Ok(wallet)
}

/// Check whether the wallet currently has at least 1 grading credit available.
pub fn has_available_credit(wallet: &CreditWallet) -> bool {
    if wallet.monthly_used < wallet.monthly_quota {
        return true;
    }

    if wallet.payg_credits <= 0 {
        return false;
    }

    let now: laravel::time::Timestamp = laravel::now().into();
    wallet.payg_expires_at.is_none_or(|exp| exp > now)
}

/// Deduct 1 grading credit from the educator's wallet (monthly quota first, then valid PAYG).
pub async fn consume_one_credit(mut wallet: CreditWallet) -> laravel::Result<CreditWallet> {
    if wallet.monthly_used < wallet.monthly_quota {
        let next_used = wallet.monthly_used + 1;
        update!(wallet {
            monthly_used: next_used,
        })
        .await?;
        return Ok(wallet);
    }

    let now: laravel::time::Timestamp = laravel::now().into();
    let payg_valid = wallet.payg_credits > 0 && wallet.payg_expires_at.is_none_or(|exp| exp > now);

    if payg_valid {
        let next_payg = wallet.payg_credits - 1;
        update!(wallet {
            payg_credits: next_payg,
        })
        .await?;
        return Ok(wallet);
    }

    Err(laravel::Error::msg(
        "Kuota koreksi bulanan dan kredit Pay-As-You-Go telah habis.",
    ))
}
