use std::collections::BTreeMap;

use laravel::auth::Authenticated;
use laravel::prelude::*;

use crate::models::{Assignment, Classroom, Submission, SubmissionStatus, User};

#[laravel::query]
pub struct ExportFilters {
    pub tugas: Option<u64>,
    pub kelas: Option<u64>,
}

pub async fn show(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<ExportFilters>,
) -> laravel::Result<Response> {
    if let Some(classroom_id) = filters.kelas {
        return export_classroom_gradebook(&user, classroom_id).await;
    }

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

async fn export_classroom_gradebook(user: &User, classroom_id: u64) -> laravel::Result<Response> {
    let Some(classroom) = Classroom::first_where(
        Classroom::id.eq(classroom_id) & Classroom::educator_id.eq(user.id),
    )
    .await?
    else {
        return Err(laravel::abort(404));
    };

    let assignments = Assignment::query()
        .filter(Assignment::educator_id.eq(user.id) & Assignment::classroom_id.eq(classroom.id))
        .order_by(Assignment::id.asc())
        .get()
        .await?;

    let assignment_ids: Vec<u64> = assignments.iter().map(|a| a.id).collect();
    let submissions = if assignment_ids.is_empty() {
        Vec::new()
    } else {
        Submission::query()
            .filter(Submission::assignment_id.is_in(assignment_ids))
            .order_by(Submission::id.asc())
            .get()
            .await?
    };

    // Group by NIM -> (student_name, map of assignment_id -> latest score)
    let mut students: BTreeMap<String, (String, BTreeMap<u64, f64>)> = BTreeMap::new();
    for sub in submissions {
        let entry = students
            .entry(sub.nim.clone())
            .or_insert_with(|| (sub.student_name.clone(), BTreeMap::new()));
        entry.0 = sub.student_name;
        if let Some(score) = sub.final_score.or(sub.ai_score) {
            entry.1.insert(sub.assignment_id, score);
        }
    }

    let mut header = vec![csv_cell("NIM/NIS"), csv_cell("Nama Pelajar")];
    for a in &assignments {
        header.push(csv_cell(&a.title));
    }
    header.push(csv_cell("Rata-rata"));

    let mut csv = String::from("\u{FEFF}");
    csv.push_str(&header.join(","));
    csv.push('\n');

    for (nim, (name, score_map)) in students {
        let mut row = vec![csv_cell(&nim), csv_cell(&name)];
        let mut sum = 0.0_f64;
        let mut count = 0usize;

        for a in &assignments {
            if let Some(score) = score_map.get(&a.id) {
                row.push(csv_cell(&format!("{score:.1}")));
                sum += *score;
                count += 1;
            } else {
                row.push(String::new());
            }
        }

        let avg = if count > 0 {
            format!("{:.1}", sum / count as f64)
        } else {
            String::new()
        };
        row.push(csv_cell(&avg));

        csv.push_str(&row.join(","));
        csv.push('\n');
    }

    Ok(csv.with_headers([
        ("content-type", "text/csv; charset=utf-8"),
        (
            "content-disposition",
            "attachment; filename=\"evaliene-rekap-kelas.csv\"",
        ),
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
