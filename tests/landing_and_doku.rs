use app::models::{CreditWallet, PaymentOrder, PaymentStatus, PlanId, User};
use app::support::doku as doku_support;
use laravel::http::{Method, client};
use laravel::model::create;
use laravel::testing::prelude::*;
use serde_json::json;

fn app_with_doku() -> Application {
    app::testing::configure()
        .with_envs([
            ("DOKU_CLIENT_ID", "BRN-TEST-123"),
            ("DOKU_SECRET_KEY", "SK-TEST-SECRET"),
            ("DOKU_ENV", "sandbox"),
        ])
        .create()
}

fn app_without_doku() -> Application {
    app::testing::configure()
        .with_envs([("DOKU_CLIENT_ID", ""), ("DOKU_SECRET_KEY", ""), ("DOKU_ENV", "sandbox")])
        .create()
}

#[laravel::test]
async fn landing_legal_and_checkout_pages_render_with_head(app: Application) -> laravel::Result<()> {
    app.get("/")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Landing")
        .equals("locale", "id");

    app.get("/en")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Landing")
        .equals("locale", "en");

    app.get("/syarat-ketentuan")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Terms")
        .equals("locale", "id");

    app.get("/en/terms")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Terms")
        .equals("locale", "en");

    app.get("/kebijakan-privasi")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Privacy")
        .equals("locale", "id");

    app.get("/en/privacy")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Privacy")
        .equals("locale", "en");

    app.get("/checkout")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Checkout")
        .equals("locale", "id");

    app.get("/en/checkout")
        .await
        .assert_ok()
        .assert_inertia()
        .component("Checkout")
        .equals("locale", "en");

    app.get("/en/student")
        .await
        .assert_ok()
        .assert_inertia()
        .component("workspace/StudentPortal")
        .equals("locale", "en");

    app.get("/en/login")
        .await
        .assert_ok()
        .assert_inertia()
        .component("auth/Login")
        .equals("locale", "en");

    Ok(())
}

#[laravel::test(app = app_without_doku)]
async fn doku_checkout_reports_unconfigured_gracefully_when_keys_absent(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/api/doku/checkout")
        .json(json!({
            "planId": "pro",
            "planName": "Pengajar",
            "billingCycle": "monthly",
            "amount": 79000,
            "name": "Rina Kusuma",
            "email": "rina@kampus.ac.id",
            "institution": "SMAN 1 Bandung"
        }))
        .await;

    response
        .assert_ok()
        .assert_json_path("configured", false)
        .assert_json_path("isSandbox", true);

    Ok(())
}

#[laravel::test(app = app_with_doku)]
async fn doku_checkout_sanitizes_text_signs_request_and_records_order(app: Application) -> laravel::Result<()> {
    let http = client::fake().with(
        "api-sandbox.doku.com/*",
        client::response().json(json!({
            "response": {
                "payment": {
                    "url": "https://sandbox.doku.com/checkout/session/abc123"
                }
            }
        })),
    );

    let response = app
        .post("/api/doku/checkout")
        .json(json!({
            "planId": "team",
            "planName": "Tim & Prodi",
            "billingCycle": "monthly",
            "amount": 1,
            "name": "Dr. Andi & Rekan!",
            "email": "Andi@Kampus.ac.id",
            "institution": "Universitas Nusantara"
        }))
        .await;

    response
        .assert_ok()
        .assert_json_path("configured", true)
        .assert_json_path("paymentUrl", "https://sandbox.doku.com/checkout/session/abc123")
        .assert_json_path("isSandbox", true);

    http.assert_sent(|req| {
        let body = req.data();
        req.method() == Method::POST
            && req.url() == "https://api-sandbox.doku.com/checkout/v1/payment"
            && req.has_header("client-id", "BRN-TEST-123")
            && body["order"]["amount"] == 249_000
            && body["order"]["line_items"][0]["name"] == "Evaliene - Tim dan Prodi"
            && body["customer"]["name"] == "Dr. Andi dan Rekan"
    });

    let order = PaymentOrder::query()
        .filter(PaymentOrder::buyer_email.eq("andi@kampus.ac.id"))
        .first_or_fail()
        .await?;

    assert_eq!(order.plan_id, "team");
    assert_eq!(order.amount_idr, 249_000);
    assert_eq!(order.status, PaymentStatus::Pending);

    Ok(())
}

#[laravel::test(app = app_with_doku)]
async fn doku_notification_rejects_bad_signature_and_credits_wallet_idempotently(
    app: Application,
) -> laravel::Result<()> {
    let educator = User::factory()
        .state(|u, _| u.email("bayar@kampus.ac.id"))
        .create()
        .await?;

    create!(PaymentOrder {
        invoice_number: "EVL-998877",
        buyer_name: "Dosen Pembayar",
        buyer_email: "bayar@kampus.ac.id",
        plan_id: "pro",
        amount_idr: 79_000,
        provider: "doku",
        status: PaymentStatus::Pending,
    })
    .await?;

    let payload = json!({
        "order": { "invoice_number": "EVL-998877" },
        "transaction": { "status": "SUCCESS" }
    })
    .to_string();

    app.post("/api/doku/notification")
        .header("client-id", "BRN-TEST-123")
        .header("request-id", "req-bad")
        .header("request-timestamp", "2026-12-21T10:00:00Z")
        .header("signature", "HMACSHA256=invalid")
        .header("content-type", "application/json")
        .body(payload.clone())
        .await
        .assert_status(401);

    let timestamp = "2026-12-21T10:00:00Z";
    let request_id = "req-valid-001";
    let valid_sig = doku_support::sign_request(
        "BRN-TEST-123",
        request_id,
        timestamp,
        "/api/doku/notification",
        &payload,
        "SK-TEST-SECRET",
    )?;

    app.post("/api/doku/notification")
        .header("client-id", "BRN-TEST-123")
        .header("request-id", request_id)
        .header("request-timestamp", timestamp)
        .header("signature", &valid_sig)
        .header("content-type", "application/json")
        .body(payload.clone())
        .await
        .assert_ok()
        .assert_json_path("received", true)
        .assert_json_path("status", "paid");

    let order = PaymentOrder::query()
        .filter(PaymentOrder::invoice_number.eq("EVL-998877"))
        .first_or_fail()
        .await?;
    assert_eq!(order.status, PaymentStatus::Paid);
    assert_eq!(order.user_id, Some(educator.id));

    let wallet = CreditWallet::query()
        .filter(CreditWallet::user_id.eq(educator.id))
        .first_or_fail()
        .await?;
    assert_eq!(wallet.plan_id, PlanId::Pro);
    assert_eq!(wallet.monthly_quota, 500);

    // Duplicate webhook firing must remain idempotent.
    app.post("/api/doku/notification")
        .header("client-id", "BRN-TEST-123")
        .header("request-id", request_id)
        .header("request-timestamp", timestamp)
        .header("signature", &valid_sig)
        .header("content-type", "application/json")
        .body(payload)
        .await
        .assert_ok();

    Ok(())
}
