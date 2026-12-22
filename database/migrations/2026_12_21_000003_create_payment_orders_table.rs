use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("payment_orders", |table| {
            table.id();
            table.string("invoice_number").unique();
            table.foreign_id("user_id").nullable().constrained().null_on_delete();
            table.string("buyer_name");
            table.string("buyer_email");
            table.string("institution").nullable();
            table.string("plan_id");
            table.string("billing_cycle").default("monthly");
            table.integer("amount_idr");
            table.string("provider").default("doku");
            table.text("payment_url").nullable();
            table.string("status").default("pending");
            table.timestamp("paid_at").nullable();
            table.text("raw_webhook").nullable();
            table.timestamps();

            table.index(["buyer_email", "status"]);
        })
        .await
}
