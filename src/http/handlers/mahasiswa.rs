use laravel::auth::Auth;
use laravel::inertia::{self, Page, props};

use crate::models::User;

pub async fn index(auth: Auth<User>) -> laravel::Result<Page> {
    let user = auth.user().await?;

    Ok(inertia::render(
        "workspace/Placeholder",
        props! {
            workspace => "student",
            title => "Portal Pengumpulan Pelajar",
            user => user,
        },
    ))
}
