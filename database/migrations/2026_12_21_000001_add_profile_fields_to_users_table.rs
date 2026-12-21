use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.string("role").default("educator");
            table.string("institution").nullable();
            table.string("student_id_number").nullable();
        })
        .await
}
