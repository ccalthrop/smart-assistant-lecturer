use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("rubric_scores", |table| {
            table.id();
            table.foreign_id("submission_id").constrained().cascade_on_delete();
            table.string("aspect_name");
            table.float("score");
            table.text("feedback_text");
            table.timestamps();

            table.index(["submission_id"]);
        })
        .await
}
