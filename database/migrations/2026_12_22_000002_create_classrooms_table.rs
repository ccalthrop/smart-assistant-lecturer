use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("classrooms", |table| {
            table.id();
            table.foreign_id("educator_id").references("users").cascade_on_delete();
            table.string("name");
            table.string("academic_term").nullable();
            table.boolean("is_archived").default(false);
            table.timestamps();

            table.index(["educator_id", "is_archived"]);
        })
        .await?;

    tx.schema()
        .alter("assignments", |table| {
            table
                .foreign_id("classroom_id")
                .nullable()
                .references("classrooms")
                .null_on_delete();
            table.index(["classroom_id"]);
        })
        .await
}
