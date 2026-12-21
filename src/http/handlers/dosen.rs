use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::User;
use crate::support::wallet;

#[laravel::auth::page(home)]
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let credit_wallet = wallet::ensure_wallet(&user).await?;

    Ok(inertia::render(
        "workspace/Placeholder",
        props! {
            workspace => "educator",
            title => "Ruang Kerja Pengajar",
            user => &user,
            wallet => &credit_wallet,
        },
    ))
}
