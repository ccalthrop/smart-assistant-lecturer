use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("submissions", |table| {
            table.id();
            table.foreign_id("assignment_id").constrained().cascade_on_delete();
            table.foreign_id("student_id").nullable().references("users").null_on_delete();
            table.string("nim");
            table.string("student_name");
            table.string("file_path").nullable();
            table.text("raw_answer_text");
            table.float("ai_score").nullable();
            table.float("final_score").nullable();
            table.string("status").default("pending");
            table.text("cot_log").nullable();
            table.timestamps();

            table.index(["assignment_id", "status"]);
        })
        .await
}
