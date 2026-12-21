use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("credit_wallets", |table| {
            table.id();
            table.foreign_id("user_id").unique().constrained().cascade_on_delete();
            table.string("plan_id").default("free");
            table.integer("monthly_quota").default(120);
            table.integer("monthly_used").default(0);
            table.timestamp("period_resets_at").nullable();
            table.integer("payg_credits").default(0);
            table.timestamp("payg_expires_at").nullable();
            table.timestamps();
        })
        .await
}
