use laravel::event::Event;

/// Example only: register this module in src/events/mod.rs after generating the app.
/// Do not include patient clinical details in a broadcast payload.
#[derive(Event)]
#[event(broadcast(name = "appointment.updated", private = "clinic.user.{user_id}"))]
pub struct AppointmentUpdated {
    pub user_id: i64,
    pub appointment_id: i64,
    pub version: i64,
}
