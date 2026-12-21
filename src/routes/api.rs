use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::doku;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));
    route.post("/doku/checkout", doku::checkout);
    route.post("/doku/notification", doku::notification);
}
