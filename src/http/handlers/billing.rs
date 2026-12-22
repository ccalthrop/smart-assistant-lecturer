use laravel::auth::Authenticated;
use laravel::config::Section as ConfigSection;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::time::Timestamp;
use serde::Serialize;

use crate::config::services::Doku;
use crate::models::{BillingCycle, PaymentOrder, PaymentStatus, User};
use crate::support::wallet;

#[derive(Serialize)]
struct OrderSummary {
    id: u64,
    invoice_number: String,
    plan_id: String,
    billing_cycle: BillingCycle,
    amount_idr: i64,
    status: PaymentStatus,
    payment_url: Option<String>,
    created_at: Timestamp,
    paid_at: Option<Timestamp>,
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    doku: ConfigSection<Doku>,
) -> laravel::Result<Page> {
    head::merge(Head::new().title("Kuota & Paket"));

    let credit_wallet = wallet::ensure_wallet(&user).await?;
    let email = user.email.to_lowercase();

    let orders: Vec<OrderSummary> = PaymentOrder::query()
        .filter(PaymentOrder::user_id.eq(user.id) | PaymentOrder::buyer_email.eq(email))
        .order_by(PaymentOrder::id.desc())
        .limit(20)
        .get()
        .await?
        .into_iter()
        .map(|order| OrderSummary {
            id: order.id,
            invoice_number: order.invoice_number,
            plan_id: order.plan_id,
            billing_cycle: order.billing_cycle,
            amount_idr: order.amount_idr,
            status: order.status,
            payment_url: order.payment_url,
            created_at: order.created_at,
            paid_at: order.paid_at,
        })
        .collect();

    Ok(inertia::render(
        "workspace/Billing",
        props! {
            user => &user,
            wallet => credit_wallet.summary(),
            orders,
            isSandbox => !doku.is_production(),
        },
    ))
}
