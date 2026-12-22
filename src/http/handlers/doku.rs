use laravel::config::Section as ConfigSection;
use laravel::http::{StatusCode, client};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::ValidRequest;
use serde_json::json;

use crate::config::services::Doku;
use crate::models::{PaymentOrder, PaymentStatus, User};
use crate::support::{doku as doku_support, wallet};

#[laravel::input]
#[validate(anyone)]
pub struct DokuCheckoutInput {
    #[validate(required, one_of(["pro", "team", "payg"]))]
    #[serde(rename = "planId")]
    pub plan_id: String,
    #[serde(rename = "planName")]
    pub plan_name: Option<String>,
    #[serde(rename = "billingCycle")]
    pub billing_cycle: Option<String>,
    #[validate(min_value(1))]
    pub amount: i64,
    #[validate(required, max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(160))]
    pub email: String,
    #[validate(max_length(160))]
    pub institution: Option<String>,
}

pub async fn checkout(doku: ConfigSection<Doku>, valid: ValidRequest<DokuCheckoutInput>) -> laravel::Result<Response> {
    let (input, request) = valid.into_parts();
    let Some((billing_cycle, authoritative_amount, line_item_label)) =
        doku_support::resolve_plan_pricing(&input.plan_id, input.billing_cycle.as_deref(), input.amount)
    else {
        return Ok((
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Paket yang dipilih tidak valid." })),
        )
            .into_response());
    };

    let invoice_number = format!("EVL-{}", laravel::now().timestamp().as_millisecond());
    let is_sandbox = !doku.is_production();

    let client_id = doku.client_id.as_deref().map(str::trim).unwrap_or("");
    let secret_key = doku.secret_key.as_deref().map(str::trim).unwrap_or("");

    if client_id.is_empty() || secret_key.is_empty() {
        return Ok(Json(json!({
            "configured": false,
            "invoiceNumber": invoice_number,
            "isSandbox": is_sandbox,
        }))
        .into_response());
    }

    let request_target = "/checkout/v1/payment";
    let base_url = if is_sandbox {
        "https://api-sandbox.doku.com"
    } else {
        "https://api.doku.com"
    };

    let app_origin = request
        .header("origin")
        .filter(|value| !value.trim().is_empty())
        .map(str::to_string)
        .unwrap_or_else(|| laravel::config().app.url.trim_end_matches('/').to_string());

    let customer_id: String = input
        .email
        .chars()
        .filter(|ch| ch.is_ascii_alphanumeric())
        .take(32)
        .collect();

    let item_name = input
        .plan_name
        .as_deref()
        .map(|name| format!("Evaliene - {name}"))
        .unwrap_or_else(|| line_item_label.to_string());

    let payload = json!({
        "order": {
            "amount": authoritative_amount,
            "invoice_number": invoice_number,
            "currency": "IDR",
            "callback_url": format!("{app_origin}/checkout?status=success&invoice={invoice_number}"),
            "callback_url_cancel": format!("{app_origin}/checkout?status=cancelled&invoice={invoice_number}"),
            "line_items": [
                {
                    "name": doku_support::sanitize_doku_text(&item_name, "Evaliene Plan").chars().take(64).collect::<String>(),
                    "price": authoritative_amount,
                    "quantity": 1,
                }
            ]
        },
        "payment": {
            "payment_due_date": 60
        },
        "customer": {
            "id": if customer_id.is_empty() { "customer".to_string() } else { customer_id },
            "name": doku_support::sanitize_doku_text(&input.name, "Customer").chars().take(50).collect::<String>(),
            "email": input.email,
        }
    });

    let raw_body = payload.to_string();
    let request_id = laravel::str::uuid().to_string();
    let timestamp = laravel::now().timestamp().format("%Y-%m-%dT%H:%M:%SZ");
    let signature = doku_support::sign_request(
        client_id,
        &request_id,
        &timestamp,
        request_target,
        &raw_body,
        secret_key,
    )?;

    let doku_res = client::post(format!("{base_url}{request_target}"))
        .header("Client-Id", client_id)
        .header("Request-Id", &request_id)
        .header("Request-Timestamp", &timestamp)
        .header("Signature", &signature)
        .body(raw_body, "application/json")
        .await?;

    let status = doku_res.status();
    let data: serde_json::Value = doku_res.json().unwrap_or_else(|_| json!({}));

    if !status.is_success() {
        let error_msg = data
            .pointer("/error/message")
            .and_then(|v| v.as_str())
            .or_else(|| data.pointer("/message/0").and_then(|v| v.as_str()))
            .unwrap_or("Gagal membuat sesi pembayaran DOKU.");

        return Ok((
            status,
            Json(json!({
                "error": error_msg,
                "details": data,
            })),
        )
            .into_response());
    }

    let Some(payment_url) = data.pointer("/response/payment/url").and_then(|v| v.as_str()) else {
        return Ok((
            StatusCode::BAD_GATEWAY,
            Json(json!({ "error": "URL pembayaran DOKU tidak ditemukan pada respons." })),
        )
            .into_response());
    };

    let matched_user_id = User::query()
        .filter(User::email.eq(&input.email))
        .first()
        .await?
        .map(|user| user.id);

    let _order = create!(PaymentOrder {
        invoice_number: invoice_number.clone(),
        user_id: matched_user_id,
        buyer_name: input.name,
        buyer_email: input.email,
        institution: input.institution,
        plan_id: input.plan_id,
        billing_cycle: billing_cycle,
        amount_idr: authoritative_amount,
        provider: "doku",
        payment_url: payment_url,
        status: PaymentStatus::Pending,
    })
    .await?;

    Ok(Json(json!({
        "configured": true,
        "invoiceNumber": invoice_number,
        "paymentUrl": payment_url,
        "isSandbox": is_sandbox,
    }))
    .into_response())
}

pub async fn notification(doku: ConfigSection<Doku>, request: Request) -> laravel::Result<Response> {
    let raw_bytes = request.content().or_abort(400)?;
    let raw_body = std::str::from_utf8(raw_bytes).ok().or_abort(400)?;
    let secret_key = doku.secret_key.as_deref().map(str::trim).unwrap_or("");

    if !secret_key.is_empty() {
        let client_id = request.header("client-id").unwrap_or("");
        let request_id = request.header("request-id").unwrap_or("");
        let timestamp = request.header("request-timestamp").unwrap_or("");
        let signature = request.header("signature").unwrap_or("");

        let valid = doku_support::verify_signature(
            client_id,
            request_id,
            timestamp,
            "/api/doku/notification",
            raw_body,
            signature,
            secret_key,
        );

        if !valid {
            return Ok((StatusCode::UNAUTHORIZED, Json(json!({ "error": "Invalid signature" }))).into_response());
        }
    }

    let Ok(payload) = serde_json::from_str::<serde_json::Value>(raw_body) else {
        return Ok((
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Invalid JSON payload" })),
        )
            .into_response());
    };

    let Some(invoice_number) = payload.pointer("/order/invoice_number").and_then(|v| v.as_str()) else {
        return Ok((
            StatusCode::BAD_REQUEST,
            Json(json!({ "error": "Missing invoice_number" })),
        )
            .into_response());
    };

    let tx_status = payload
        .pointer("/transaction/status")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_uppercase();

    let mapped_status = match tx_status.as_str() {
        "SUCCESS" => PaymentStatus::Paid,
        "EXPIRED" => PaymentStatus::Expired,
        "FAILED" => PaymentStatus::Failed,
        _ => PaymentStatus::Pending,
    };

    if let Some(mut order) = PaymentOrder::query()
        .filter(PaymentOrder::invoice_number.eq(invoice_number))
        .first()
        .await?
    {
        let already_paid = order.status == PaymentStatus::Paid;

        let resolved_user_id = if let Some(uid) = order.user_id {
            Some(uid)
        } else {
            User::query()
                .filter(User::email.eq(order.buyer_email.trim().to_lowercase()))
                .first()
                .await?
                .map(|user| user.id)
        };

        let paid_at = if mapped_status == PaymentStatus::Paid {
            order.paid_at.or_else(|| Some(laravel::now().into()))
        } else {
            order.paid_at
        };

        update!(order {
            user_id: resolved_user_id,
            status: mapped_status,
            paid_at: paid_at,
            raw_webhook: Some(raw_body.to_string()),
        })
        .await?;

        if mapped_status == PaymentStatus::Paid
            && !already_paid
            && let Some(uid) = resolved_user_id
            && let Some(user) = User::find(uid).await?
        {
            let credit_wallet = wallet::ensure_wallet(&user).await?;
            let _updated = wallet::apply_paid_order(credit_wallet, &order).await?;
        }
    }

    Ok(Json(json!({
        "received": true,
        "invoiceNumber": invoice_number,
        "status": mapped_status,
    }))
    .into_response())
}
