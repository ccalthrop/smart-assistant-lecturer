use laravel::auth::Authenticated;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::time::Timestamp;
use laravel::validation::invalid;

use crate::http::handlers::dosen;
use crate::models::{Assignment, FREE_ACTIVE_ASSIGNMENT_CAP, PlanId, Rubric, User};
use crate::support::wallet;

#[laravel::input]
pub struct RubricItemInput {
    #[validate(required, max_length(120))]
    pub aspect_name: String,
    #[validate(min_value(1), max_value(100))]
    pub weight: i64,
    #[validate(max_length(500))]
    pub description: Option<String>,
}

#[laravel::input(fills = Assignment)]
#[validate(authenticated)]
pub struct StoreAssignmentInput {
    #[validate(max_length(40))]
    pub course_code: Option<String>,
    #[validate(required, max_length(180))]
    pub title: String,
    #[validate(required, max_length(8000))]
    pub question: String,
    #[validate(max_length(12000))]
    pub reference_context: Option<String>,
    #[fill(skip)]
    #[validate(max_length(120))]
    pub llm_model: Option<String>,
    #[fill(skip)]
    pub due_date: Option<String>,
    #[fill(skip)]
    #[validate(min_items(1), max_items(12))]
    pub rubrics: Vec<RubricItemInput>,
}

pub async fn create(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    head::merge(Head::new().title("Buat Tugas & Rubrik"));

    let credit_wallet = wallet::ensure_wallet(&user).await?;
    let active_count = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id) & Assignment::is_active.eq(true))
        .count()
        .await?;

    Ok(inertia::render(
        "workspace/CreateAssignment",
        props! {
            user => &user,
            wallet => credit_wallet.summary(),
            activeCount => active_count,
            freeCap => FREE_ACTIVE_ASSIGNMENT_CAP,
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<StoreAssignmentInput>,
) -> laravel::Result<Redirect> {
    let credit_wallet = wallet::ensure_wallet(&user).await?;

    if credit_wallet.plan_id == PlanId::Free {
        let active_count = Assignment::query()
            .filter(Assignment::educator_id.eq(user.id) & Assignment::is_active.eq(true))
            .count()
            .await?;

        if active_count >= FREE_ACTIVE_ASSIGNMENT_CAP as u64 {
            invalid!(
                title => "Paket Rintisan (Gratis) dibatasi maksimal 3 kelas/tugas aktif. Nonaktifkan tugas lama atau tingkatkan paket."
            );
        }
    }

    let total_weight: i64 = input.rubrics.iter().map(|r| r.weight).sum();
    if total_weight != 100 {
        invalid!(
            rubrics => format!("Total bobot rubrik harus tepat 100% (saat ini {total_weight}%).")
        );
    }

    let llm_model = input
        .llm_model
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .unwrap_or("llama-3.3-70b-versatile")
        .to_string();
    let due_date = parse_due_date(input.due_date.as_deref());

    let assignment = create!(Assignment {
        educator_id: user.id,
        llm_model,
        due_date,
        is_active: true,
        ..&input
    })
    .await?;

    for item in input.rubrics {
        create!(Rubric {
            assignment_id: assignment.id,
            aspect_name: item.aspect_name.trim().to_string(),
            weight: item.weight,
            description: item.description,
        })
        .await?;
    }

    Ok(redirect!(dosen::index))
}

fn parse_due_date(raw: Option<&str>) -> Option<Timestamp> {
    let trimmed = raw?.trim();
    if trimmed.is_empty() {
        return None;
    }

    if let Ok(ts) = trimmed.parse::<Timestamp>() {
        return Some(ts);
    }

    let normalized = if trimmed.len() == 10 {
        format!("{trimmed}T23:59:59Z")
    } else if trimmed.len() == 16 && trimmed.contains('T') {
        format!("{trimmed}:00Z")
    } else {
        return None;
    };

    normalized.parse::<Timestamp>().ok()
}
