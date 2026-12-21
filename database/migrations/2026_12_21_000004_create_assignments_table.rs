use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("assignments", |table| {
            table.id();
            table.foreign_id("educator_id").references("users").cascade_on_delete();
            table.string("course_code").nullable();
            table.string("title");
            table.text("question");
            table.text("reference_context").nullable();
            table.string("llm_model").default("llama-3.3-70b-versatile");
            table.timestamp("due_date").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();

            table.index(["educator_id", "is_active"]);
        })
        .await
}
