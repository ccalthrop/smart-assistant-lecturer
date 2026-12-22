use laravel::auth::Auth;
use laravel::auth::social::{self, Provider};
use laravel::hash::PasswordHash;
use laravel::model::{create, update};
use laravel::prelude::*;

use crate::http::handlers::{auth, dosen};
use crate::models::{User, UserRole};
use crate::support::wallet;

pub async fn redirect(Params(provider): Params<Provider>) -> laravel::Result<Redirect> {
    if provider == Provider::GOOGLE {
        return social::provider(provider)
            .with([("prompt", "select_account")])
            .redirect();
    }

    social::redirect(provider)
}

pub async fn callback(
    Params(provider): Params<Provider>,
    auth: Auth<User>,
) -> laravel::Result<Redirect> {
    let profile = match social::user(provider).await {
        Ok(profile) => profile,
        Err(social::Error::Denied) => return Ok(redirect!(auth::show_login)),
        Err(error) => return Err(error.into()),
    };

    let Some(user) = find_or_create_user(&profile).await? else {
        return Ok(redirect!(auth::show_login).with(
            "status",
            "Kami tidak dapat memverifikasi alamat email dari akun Google Anda.",
        ));
    };

    wallet::claim_paid_orders_for_user(&user).await?;
    auth.login(&user).remember(true).await?;

    Ok(Redirect::intended(dosen::index, ()))
}

async fn find_or_create_user(profile: &social::User) -> laravel::Result<Option<User>> {
    let linked = User::first_where(
        User::provider.eq(&profile.provider) & User::provider_id.eq(&profile.id),
    )
    .await?;

    if linked.is_some() {
        return Ok(linked);
    }

    let Some(email) = profile.verified_email().map(str::to_lowercase) else {
        return Ok(None);
    };

    if let Some(mut user) = User::first_where(User::email.eq(&email)).await? {
        if user.email_verified_at.is_none() {
            update!(user {
                password: None::<PasswordHash>,
                email_verified_at: laravel::now(),
            })
            .await?;
        }

        if user.provider.is_none() {
            update!(user {
                provider: &profile.provider,
                provider_id: &profile.id,
            })
            .await?;
        }

        return Ok(Some(user));
    }

    let user = create!(User {
        name: profile.name.as_deref().unwrap_or(&email),
        email: &email,
        role: UserRole::Educator,
        email_verified_at: laravel::now(),
        provider: &profile.provider,
        provider_id: &profile.id,
    })
    .await?;

    Ok(Some(user))
}
