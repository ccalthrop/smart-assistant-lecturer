use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::head::{self, Head};
use laravel::inertia::{self, Inertia, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::rate_limit::Limit;

use crate::http::handlers::{dosen, mahasiswa};
use crate::models::{User, UserRole};
use crate::support::wallet;

#[laravel::input]
#[validate(anyone)]
pub struct LoginInput {
    #[transform(lowercase)]
    #[validate(required, email)]
    pub email: String,
    #[validate(required)]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct RegisterInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(bail, required, email, unique(User::email))]
    pub email: String,
    #[validate(required, password, confirmed)]
    pub password: Password,
    #[serde(default)]
    #[validate(one_of(["educator", "student"]))]
    pub role: Option<String>,
    #[validate(max_length(160))]
    pub institution: Option<String>,
    #[validate(max_length(64))]
    pub student_id_number: Option<String>,
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    head::merge(Head::new().title("Masuk"));

    inertia::render("auth/Login", props! { initialMode => "login", locale => "id" })
}

pub async fn show_register() -> Page {
    head::merge(Head::new().title("Daftar Akun"));

    inertia::render("auth/Login", props! { initialMode => "register", locale => "id" })
}

pub async fn show_login_en() -> Page {
    head::merge(Head::new().title("Sign In"));

    inertia::render("auth/Login", props! { initialMode => "login", locale => "en" })
}

pub async fn show_register_en() -> Page {
    head::merge(Head::new().title("Create Account"));

    inertia::render("auth/Login", props! { initialMode => "register", locale => "en" })
}

pub async fn login(auth: Auth<User>, Valid(form): Valid<LoginInput>) -> laravel::Result<Redirect> {
    let user = auth
        .attempt(&form.email, &form.password)
        .remember(form.remember)
        .throttle(Limit::per_minute(5))
        .await?;

    wallet::claim_paid_orders_for_user(&user).await?;

    if user.role == UserRole::Student {
        return Ok(Redirect::intended(mahasiswa::index, ()));
    }

    Ok(Redirect::intended(dosen::index, ()))
}

pub async fn register(auth: Auth<User>, Valid(form): Valid<RegisterInput>) -> laravel::Result<Redirect> {
    let role = match form.role.as_deref() {
        Some("student") => UserRole::Student,
        _ => UserRole::Educator,
    };

    let user = create!(User {
        name: form.name,
        email: form.email,
        role,
        institution: form.institution,
        student_id_number: form.student_id_number,
        password: form.password,
    })
    .await?;

    wallet::claim_paid_orders_for_user(&user).await?;
    auth.login(&user).await?;

    if user.role == UserRole::Student {
        return Ok(redirect!(mahasiswa::index));
    }

    Ok(redirect!(dosen::index))
}

pub async fn logout(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(Redirect::to("/"))
}
