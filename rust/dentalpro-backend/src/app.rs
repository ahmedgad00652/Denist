use laravel::foundation::ApplicationBuilder;
use laravel::{Application, model};

use crate::http::middleware::example_middleware;
use crate::models::User;
use crate::routes;

laravel::db::migrations!(fn migrations = "database/migrations");

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(migrations())
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                // DentalPro API routes are mounted on the `web` group on purpose:
                // the SPA on the same origin uses the encrypted session cookie and
                // CSRF protection. `api` routes are stateless and cannot log in.
                .web(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            middleware.web(|web| {
                web.append(example_middleware);
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
