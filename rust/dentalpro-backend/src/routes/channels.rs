use laravel::broadcast::Channels;
use laravel::prelude::*;

use crate::models::User;

/// Private channels only. A subscription is authorized for an active account
/// with the right role; guests and unknown channels are rejected with 403.
pub fn routes(channel: &mut Channels) {
    channel.private("clinic.dashboard", dashboard);
    channel.private("clinic.reception", reception);
    channel.private("clinic.appointments", appointments);
    channel.private("clinic.waiting-list", waiting_list);
    channel.private("clinic.patient.{patient_id}", patient);
    channel.private("clinic.inventory", inventory);
    channel.private("clinic.financial.owner", financial_owner);
    channel.private("clinic.backups", backups);
    channel.private("clinic.system-health", system_health);
}

async fn dashboard(user: Authenticated<User>) -> bool {
    user.is_staff()
}

async fn reception(user: Authenticated<User>) -> bool {
    user.is_staff()
}

async fn appointments(user: Authenticated<User>) -> bool {
    user.is_staff()
}

async fn waiting_list(user: Authenticated<User>) -> bool {
    user.is_staff()
}

async fn patient(Params(patient_id): Params<i64>, user: Authenticated<User>) -> bool {
    let _ = patient_id;
    user.is_staff()
}

async fn inventory(user: Authenticated<User>) -> bool {
    user.is_staff()
}

async fn financial_owner(user: Authenticated<User>) -> bool {
    user.is_owner() && user.is_active
}

async fn backups(user: Authenticated<User>) -> bool {
    user.is_owner() && user.is_active
}

async fn system_health(user: Authenticated<User>) -> bool {
    user.is_owner() && user.is_active
}
