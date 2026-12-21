use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("rubrics", |table| {
            table.id();
            table.foreign_id("assignment_id").constrained().cascade_on_delete();
            table.string("aspect_name");
            table.integer("weight");
            table.text("description").nullable();
            table.timestamps();

            table.index(["assignment_id"]);
        })
        .await
}
