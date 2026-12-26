use laravel::db;
use laravel::event::{Event, listener};

use crate::events::ClinicNotification;

/// Marks the outbox row as published after the broadcast event has been
/// handed to the broadcaster. A row that is still unpublished can be replayed
/// from `operations::outbox_replay`, and clients reconcile through the API.
#[listener]
pub async fn mark_outbox_published(event: Event<ClinicNotification>) -> laravel::Result<()> {
    if let Some(id) = event.outbox_id {
        db::query!(
            "UPDATE outbox_events
             SET published_at = now(), attempts = attempts + 1, last_error = NULL
             WHERE id = {id} AND published_at IS NULL"
        )
        .update()
        .await?;
    }

    Ok(())
}
