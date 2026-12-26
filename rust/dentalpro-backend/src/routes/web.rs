use laravel::prelude::*;
use serde_json::json;

/// The clinic web app is served by Caddy from static files. The backend only
/// answers `/up` (health) and this small root description.
pub fn routes(route: &mut Router) {
    route.get("/", async || {
        Json(json!({
            "service": "dentalpro-api",
            "health": "/up",
            "docs": "/api/v1/health",
        }))
    });
}
