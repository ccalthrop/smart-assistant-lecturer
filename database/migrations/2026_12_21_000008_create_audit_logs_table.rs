use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("audit_logs", |table| {
            table.id();
            table.foreign_id("submission_id").constrained().cascade_on_delete();
            table.foreign_id("actor_id").nullable().references("users").null_on_delete();
            table.string("actor_name");
            table.string("action");
            table.float("previous_score").nullable();
            table.float("new_score");
            table.text("reason").nullable();
            table.timestamps();

            table.index(["submission_id"]);
        })
        .await
}
