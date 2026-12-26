use laravel::http::{Next, middleware};
use laravel::prelude::*;

/// Reserved for future middleware. Kept so the official skeleton layout stays intact.
#[middleware]
pub async fn example_middleware(request: Request, next: Next) -> Response {
    next.run(request).await
}
