use app::http::handlers::{auth, dosen, mahasiswa};
use app::models::{
    Assignment, AssignmentPolicy, CreditWallet, PaymentOrder, PlanId, Submission, SubmissionPolicy, User, UserRole,
};
use laravel::auth::social::{self, Provider};
use laravel::testing::prelude::*;
use serde_json::json;

#[laravel::test]
async fn guest_is_redirected_from_dosen_to_login(app: Application) -> laravel::Result<()> {
    app.get("/dosen").await.assert_redirect_to_route(auth::show_login, ());

    Ok(())
}

#[laravel::test]
async fn educator_can_register_and_receives_free_120_quota(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/daftar")
        .from("/daftar")
        .form([
            ("name", "Dr. Budi Santoso"),
            ("email", "Budi@Kampus.ac.id"),
            ("password", "rahasia12345"),
            ("password_confirmation", "rahasia12345"),
            ("role", "educator"),
            ("institution", "Institut Teknologi Bandung"),
        ])
        .await;

    response.assert_redirect_to_route(dosen::index, ());

    let user = User::query()
        .filter(User::email.eq("budi@kampus.ac.id"))
        .first_or_fail()
        .await?;

    assert_eq!(user.role, UserRole::Educator);
    assert_eq!(user.institution.as_deref(), Some("Institut Teknologi Bandung"));

    let wallet = CreditWallet::query()
        .filter(CreditWallet::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    assert_eq!(wallet.plan_id, PlanId::Free);
    assert_eq!(wallet.monthly_quota, 120);
    assert_eq!(wallet.monthly_used, 0);
    assert_eq!(wallet.payg_credits, 0);

    app.get("/dosen")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("workspace/DosenIndex")
        .has("kpis")
        .has("wallet");

    Ok(())
}

#[laravel::test]
async fn registering_claims_prepaid_pro_and_payg_orders_by_email(app: Application) -> laravel::Result<()> {
    let pro_order = PaymentOrder::factory()
        .paid()
        .state(|order, _| {
            order
                .buyer_email("prepaid@sekolah.sch.id")
                .plan_id("pro")
                .amount_idr(79_000)
        })
        .create()
        .await?;

    let payg_order = PaymentOrder::factory()
        .paid()
        .state(|order, _| {
            order
                .buyer_email("prepaid@sekolah.sch.id")
                .plan_id("payg")
                .amount_idr(29_000)
        })
        .create()
        .await?;

    let response = app
        .post("/daftar")
        .from("/daftar")
        .form([
            ("name", "Ibu Siti"),
            ("email", "prepaid@sekolah.sch.id"),
            ("password", "rahasia12345"),
            ("password_confirmation", "rahasia12345"),
            ("role", "educator"),
        ])
        .await;

    response.assert_redirect_to_route(dosen::index, ());

    let user = User::query()
        .filter(User::email.eq("prepaid@sekolah.sch.id"))
        .first_or_fail()
        .await?;

    let wallet = CreditWallet::query()
        .filter(CreditWallet::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    assert_eq!(wallet.plan_id, PlanId::Pro);
    assert_eq!(wallet.monthly_quota, 500);
    assert_eq!(wallet.payg_credits, 250);
    assert!(wallet.period_resets_at.is_some());
    assert!(wallet.payg_expires_at.is_some());

    let claimed_pro = PaymentOrder::find_or_fail(pro_order.id).await?;
    let claimed_payg = PaymentOrder::find_or_fail(payg_order.id).await?;
    assert_eq!(claimed_pro.user_id, Some(user.id));
    assert_eq!(claimed_payg.user_id, Some(user.id));

    Ok(())
}

#[laravel::test]
async fn registration_always_assigns_educator_role_ignoring_tampered_role(app: Application) -> laravel::Result<()> {
    let response = app
        .post("/daftar")
        .from("/daftar")
        .form([
            ("name", "Attacker"),
            ("email", "attacker@example.com"),
            ("password", "rahasia12345"),
            ("password_confirmation", "rahasia12345"),
            ("role", "admin"),
        ])
        .await;

    response.assert_redirect_to_route(dosen::index, ());

    let user = User::query()
        .filter(User::email.eq("attacker@example.com"))
        .first_or_fail()
        .await?;

    assert_eq!(user.role, UserRole::Educator);

    Ok(())
}

#[laravel::test]
async fn educator_can_sign_up_with_google_and_gets_120_quota(app: Application) -> laravel::Result<()> {
    let social = social::fake().with(
        Provider::GOOGLE,
        social::User::fake("google-educator-123")
            .name("Dr. Kartini")
            .verified_email("kartini@belajar.id"),
    );

    app.get("/auth/google/redirect").await.assert_redirect();
    social.assert_redirected(Provider::GOOGLE);

    let response = app.get("/auth/google/callback").await;
    response.assert_redirect_to_route(dosen::index, ());

    app.get("/dosen")
        .with_cookies_from(&response)
        .await
        .assert_ok();

    let user = User::query()
        .filter(User::email.eq("kartini@belajar.id"))
        .first_or_fail()
        .await?;

    assert_eq!(user.role, UserRole::Educator);
    assert_eq!(user.provider, Some(Provider::GOOGLE));
    assert_eq!(user.provider_id.as_deref(), Some("google-educator-123"));
    assert!(user.password.is_none());
    assert!(user.email_verified_at.is_some());

    let wallet = CreditWallet::query()
        .filter(CreditWallet::user_id.eq(user.id))
        .first_or_fail()
        .await?;

    assert_eq!(wallet.plan_id, PlanId::Free);
    assert_eq!(wallet.monthly_quota, 120);

    Ok(())
}

#[laravel::test]
async fn google_callback_handles_cancelled_and_unverified_email(app: Application) -> laravel::Result<()> {
    {
        let _social = social::fake().denied(Provider::GOOGLE);

        app.get("/auth/google/callback")
            .await
            .assert_redirect_to_route(auth::show_login, ());
    }

    {
        let _social = social::fake().with(
            Provider::GOOGLE,
            social::User::fake("google-unverified-999").unverified_email("unverified@example.com"),
        );

        app.get("/auth/google/callback")
            .await
            .assert_redirect_to_route(auth::show_login, ());

        app.assert_database_missing("users", json!({ "email": "unverified@example.com" }))
            .await;
    }

    Ok(())
}

#[laravel::test]
async fn user_can_login_redirect_by_role_logout_and_reject_invalid_password(app: Application) -> laravel::Result<()> {
    let student = User::factory()
        .student()
        .state(|u, _| u.email("siswa@kampus.ac.id"))
        .create()
        .await?;

    app.post("/masuk")
        .from("/masuk")
        .form([("email", "siswa@kampus.ac.id"), ("password", "wrong-password")])
        .await
        .assert_redirect_back_with_errors(&["email"]);

    let login_res = app
        .post("/masuk")
        .from("/masuk")
        .form([("email", "siswa@kampus.ac.id"), ("password", "password")])
        .await;

    login_res.assert_redirect_to_route(mahasiswa::index, ());

    // Wallet should be auto-provisioned on login for factory-created users too.
    app.assert_database_has("credit_wallets", json!({ "user_id": student.id }))
        .await;

    let logout_res = app.post("/keluar").acting_as(&student).await;
    logout_res.assert_redirect_to("/");

    Ok(())
}

#[laravel::test]
async fn assignment_and_submission_policies_enforce_owner_isolation(_app: Application) -> laravel::Result<()> {
    let owner = User::factory().create().await?;
    let other_educator = User::factory().create().await?;
    let student = User::factory().student().create().await?;
    let admin = User::factory().admin().create().await?;

    let assignment = Assignment::factory()
        .for_(Assignment::educator, &owner)
        .create()
        .await?;

    let submission = Submission::factory()
        .for_(Submission::assignment, &assignment)
        .for_(Submission::student, &student)
        .create()
        .await?;

    assert!(owner.can(AssignmentPolicy::update, &assignment).await?);
    assert!(!other_educator.can(AssignmentPolicy::update, &assignment).await?);
    assert!(!student.can(AssignmentPolicy::view, &assignment).await?);
    assert!(admin.can(AssignmentPolicy::delete, &assignment).await?);

    assert!(owner.can(SubmissionPolicy::view, &submission).await?);
    assert!(owner.can(SubmissionPolicy::override_score, &submission).await?);
    assert!(!other_educator.can(SubmissionPolicy::view, &submission).await?);
    assert!(student.can(SubmissionPolicy::view, &submission).await?);
    assert!(!student.can(SubmissionPolicy::override_score, &submission).await?);
    assert!(admin.can(SubmissionPolicy::override_score, &submission).await?);

    Ok(())
}
