use laravel::prelude::*;
use serde_json::json;

/// API base is mounted at /api/v1 by src/app.rs.
pub fn routes(route: &mut Router) {
    route.get("/health", async || {
        Json(json!({
            "service": "dentalpro-api",
            "status": "ok",
            "version": env!("CARGO_PKG_VERSION"),
        }))
    });
}
