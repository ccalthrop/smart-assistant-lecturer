use laravel::auth::Authenticated;
use laravel::prelude::*;

use crate::models::{Assignment, Submission, SubmissionStatus, User};

#[laravel::query]
pub struct ExportFilters {
    pub tugas: Option<u64>,
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ExportFilters>,
) -> laravel::Result<Response> {
    let assignments = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id))
        .get()
        .await?;

    let filtered_ids: Vec<u64> = assignments
        .iter()
        .filter(|a| filters.tugas.is_none_or(|id| a.id == id))
        .map(|a| a.id)
        .collect();

    let rows = if filtered_ids.is_empty() {
        Vec::new()
    } else {
        Submission::query()
            .filter(Submission::assignment_id.is_in(filtered_ids))
            .order_by(Submission::assignment_id.asc())
            .order_by(Submission::nim.asc())
            .get()
            .await?
    };

    // UTF-8 BOM ensures Excel decodes Indonesian characters cleanly...
    let mut csv =
        String::from("\u{FEFF}ID,Tugas,Kode Kelas,NIM/NIS,Nama Pelajar,Status,Skor AI,Skor Akhir,Diperbarui\n");

    for sub in rows {
        let Some(assignment) = assignments.iter().find(|a| a.id == sub.assignment_id) else {
            continue;
        };
        let status_label = match sub.status {
            SubmissionStatus::Pending => "pending",
            SubmissionStatus::Grading => "grading",
            SubmissionStatus::Graded => "graded",
            SubmissionStatus::Validated => "validated",
            SubmissionStatus::Failed => "failed",
        };
        let ai_score = sub.ai_score.map(|v| format!("{v:.1}")).unwrap_or_default();
        let final_score = sub.final_score.map(|v| format!("{v:.1}")).unwrap_or_default();
        let updated = sub.updated_at.format("%Y-%m-%d %H:%M");

        let line = [
            csv_cell(&sub.id.to_string()),
            csv_cell(&assignment.title),
            csv_cell(assignment.course_code.as_deref().unwrap_or("")),
            csv_cell(&sub.nim),
            csv_cell(&sub.student_name),
            csv_cell(status_label),
            csv_cell(&ai_score),
            csv_cell(&final_score),
            csv_cell(&updated),
        ]
        .join(",");
        csv.push_str(&line);
        csv.push('\n');
    }

    Ok(csv.with_headers([
        ("content-type", "text/csv; charset=utf-8"),
        ("content-disposition", "attachment; filename=\"evaliene-nilai.csv\""),
        ("cache-control", "no-store"),
    ]))
}

fn csv_cell(value: &str) -> String {
    let sanitized = if value.starts_with(['=', '+', '-', '@', '\t', '\r']) {
        format!("'{value}")
    } else {
        value.to_string()
    };

    if sanitized.contains([',', '"', '\n', '\r']) {
        format!("\"{}\"", sanitized.replace('"', "\"\""))
    } else {
        sanitized
    }
}
