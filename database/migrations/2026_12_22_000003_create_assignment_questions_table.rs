use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("assignment_questions", |table| {
            table.id();
            table.foreign_id("assignment_id").references("assignments").cascade_on_delete();
            table.integer("position").default(1);
            table.text("prompt");
            table.text("reference_context").nullable();
            table.integer("weight").default(100);
            table.timestamps();

            table.index(["assignment_id", "position"]);
        })
        .await?;

    tx.schema()
        .alter("rubrics", |table| {
            table
                .foreign_id("question_id")
                .nullable()
                .references("assignment_questions")
                .null_on_delete();
            table.index(["question_id"]);
        })
        .await
}
