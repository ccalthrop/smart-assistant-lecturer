use laravel::auth::Authenticated;
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::invalid;

use crate::models::{Assignment, AssignmentPolicy, FREE_ACTIVE_ASSIGNMENT_CAP, PlanId, User};
use crate::support::wallet;

pub async fn store(Authenticated(user): Authenticated<User>, mut assignment: Assignment) -> laravel::Result<Redirect> {
    if !user.can(AssignmentPolicy::update, &assignment).await? {
        return Err(laravel::abort(404));
    }

    if !assignment.is_active {
        let credit_wallet = wallet::ensure_wallet(&user).await?;
        if credit_wallet.plan_id == PlanId::Free {
            let active_count = Assignment::query()
                .filter(Assignment::educator_id.eq(user.id) & Assignment::is_active.eq(true))
                .count()
                .await?;
            if active_count >= FREE_ACTIVE_ASSIGNMENT_CAP as u64 {
                invalid!(
                    assignment => "Paket Rintisan (Gratis) dibatasi maksimal 3 kelas/tugas aktif."
                );
            }
        }
    }

    let next_active = !assignment.is_active;
    update!(assignment { is_active: next_active }).await?;

    Ok(Redirect::back())
}
