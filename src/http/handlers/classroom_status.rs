use laravel::auth::Authenticated;
use laravel::model::update;
use laravel::prelude::*;

use crate::models::{Classroom, ClassroomPolicy, User};

pub async fn store(Authenticated(user): Authenticated<User>, mut classroom: Classroom) -> laravel::Result<Redirect> {
    if !user.can(ClassroomPolicy::update, &classroom).await? {
        return Err(laravel::abort(404));
    }

    let next_archived = !classroom.is_archived;
    update!(classroom {
        is_archived: next_archived
    })
    .await?;

    Ok(Redirect::back())
}
