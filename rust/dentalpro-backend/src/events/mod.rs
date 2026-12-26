use laravel::broadcast::{Broadcast, Channel};
use laravel::event::Event;
use serde_json::Value;

/// Realtime notification for one committed clinic change.
///
/// The payload holds identifiers, entity version, and time only. It is
/// published to private channels only, after the database transaction commits.
/// The outbox row is written in the same transaction as the business change.
#[derive(Event, Clone)]
#[event(broadcast)]
pub struct ClinicNotification {
    pub event_name: String,
    pub channels: Vec<String>,
    pub payload: Value,
    pub outbox_id: Option<i64>,
}

impl Broadcast for ClinicNotification {
    fn broadcast_on(&self) -> laravel::Result<Vec<Channel>> {
        let mut channels = Vec::with_capacity(self.channels.len());
        for name in &self.channels {
            channels.push(Channel::private(name.clone())?);
        }
        Ok(channels)
    }

    fn broadcast_as(&self) -> &str {
        &self.event_name
    }

    fn broadcast_with(&self) -> laravel::Result<Value> {
        Ok(self.payload.clone())
    }
}
