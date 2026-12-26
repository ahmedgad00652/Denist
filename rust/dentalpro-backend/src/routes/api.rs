use laravel::prelude::*;

use crate::http::handlers::{
    analytics, appointments, auth, finance, google_drive, operations, patients, system, visits,
};

/// DentalPro API v1. Mounted in `src/app.rs` through `routing.web(...)`, so
/// handlers get session cookies and CSRF protection from the `web` group.
pub fn routes(route: &mut Router) {
    route.prefix("/api/v1").group(|route| {
        // -- Public ---------------------------------------------------------
        route.get("/health", system::health);
        route.get("/setup/status", auth::setup_status);
        route.post("/setup", auth::setup);
        route.post("/login", auth::login);

        // -- Session and accounts ------------------------------------------
        route.post("/logout", auth::logout);
        route.get("/me", auth::me);
        route.get("/dashboard", system::dashboard_summary);
        route.get("/analytics/daily", analytics::daily);
        route.get("/settings", system::settings_show);
        route.patch("/settings", system::settings_update);
        route.get("/users", auth::users_index);
        route.post("/users", auth::users_store);
        route.delete("/users/{id}", auth::users_deactivate);

        // -- Patients, ledger, charges -------------------------------------
        route.get("/patients", patients::index);
        route.post("/patients", patients::store);
        route.get("/patients/{id}", patients::show);
        route.patch("/patients/{id}", patients::update);
        route.post("/patients/{id}/charges", patients::store_charge);
        route.get("/patients/{id}/ledger", patients::ledger);
        route.get("/finance/accounts", finance::accounts_index);
        route.get("/finance/transactions", finance::transactions_index);
        route.post("/patients/{id}/payments", finance::payments_store);
        route.get("/patients/{id}/contact-logs", operations::contact_logs_index);

        // -- Clinical visits, odontogram, treatment plans ------------------
        route.get("/visits", visits::all_index);
        route.patch("/visits/{id}", visits::update);
        route.get("/patients/{id}/visits", visits::index);
        route.post("/patients/{id}/visits", visits::store);
        route.post("/visits/{id}/close", visits::close);
        route.post("/visits/{id}/addenda", visits::addendum);
        route.get("/patients/{id}/chart", visits::chart_show);
        route.get("/patients/{id}/chart/history", visits::chart_history);
        route.put("/patients/{id}/chart", visits::chart_store);
        route.get("/treatment-plans", visits::plans_all);
        route.get("/patients/{id}/treatment-plans", visits::plans_index);
        route.post("/patients/{id}/treatment-plans", visits::plans_store);
        route.patch("/treatment-plans/{id}", visits::plans_update);
        route.post("/treatment-plans/{id}/invoice", visits::plans_invoice);
        route.patch("/treatment-plan-items/{id}", visits::plan_items_update);

        // -- Prescriptions, documents (metadata) ---------------------------
        route.get("/prescriptions", operations::prescriptions_all);
        route.get("/patients/{id}/prescriptions", operations::prescriptions_index);
        route.post("/patients/{id}/prescriptions", operations::prescriptions_store);
        route.post("/prescriptions/{id}/approve", operations::prescriptions_approve);
        route.get("/documents", operations::documents_all);
        route.get("/documents/{id}/download", operations::documents_download);
        route.delete("/documents/{id}", operations::documents_destroy);
        route.get("/patients/{id}/documents", operations::documents_index);
        route.post("/patients/{id}/documents", operations::documents_store);

        // -- Appointments, waiting list, absences, follow-ups --------------
        route.get("/appointments", appointments::index);
        route.get("/appointments/availability", appointments::availability);
        route.post("/appointments", appointments::store);
        route.post("/appointments/walk-in", appointments::walk_in);
        route.post("/appointments/resolve-conflict", appointments::resolve_conflict);
        route.patch("/appointments/{id}", appointments::update);
        route.post("/appointments/{id}/cancel", appointments::cancel);
        route.post("/appointments/{id}/anesthesia", appointments::record_anesthesia);
        route.get("/waitlist", appointments::waitlist_index);
        route.post("/waitlist", appointments::waitlist_store);
        route.get("/waitlist/suggestions", appointments::waitlist_suggestions);
        route.patch("/waitlist/{id}", appointments::waitlist_update);
        route.get("/absences", appointments::absences_index);
        route.post("/absences", appointments::absences_store);
        route.get("/absences/{absence_id}/cases", appointments::absence_cases_index);
        route.post("/absence-cases/{case_id}/contact", appointments::absence_case_contact);
        route.post("/absence-cases/{case_id}/replacement", appointments::absence_case_replacement);
        route.post("/absence-cases/{case_id}/book", appointments::absence_case_book);
        route.get("/follow-ups", appointments::follow_ups_index);
        route.get("/stalled-cases", appointments::stalled_cases_index);
        route.post("/follow-ups/{id}/book", appointments::follow_up_book);

        // -- Finance (owner-only reports and refunds) ----------------------
        route.post("/payments/{payment_id}/refunds", finance::refunds_store);
        route.get("/finance/summary", finance::summary);
        route.get("/finance/expenses", finance::expenses_index);
        route.post("/finance/expenses", finance::expenses_store);
        route.get("/finance/drawer", finance::drawer_preview);
        route.get("/finance/daily-report", finance::daily_report);
        route.post("/finance/withdrawals", finance::withdrawal_store);
        route.get("/finance/closings", finance::closings_index);
        route.post("/finance/closings", finance::closings_store);
        route.post("/finance/closings/{id}/review", finance::closings_review);

        // -- Recall, contact logs, lab, inventory, sterilization -----------
        route.get("/recall-tasks", operations::recall_index);
        route.post("/recall-tasks", operations::recall_store);
        route.patch("/recall-tasks/{id}", operations::recall_update);
        route.get("/contact-logs", operations::contact_logs_index);
        route.post("/contact-logs", operations::contact_logs_store);
        route.get("/lab-cases", operations::lab_index);
        route.post("/lab-cases", operations::lab_store);
        route.patch("/lab-cases/{id}", operations::lab_update);
        route.get("/inventory", operations::inventory_index);
        route.get("/inventory/movements", operations::inventory_movements_index);
        route.post("/inventory/items", operations::inventory_store_item);
        route.post("/inventory/lots", operations::inventory_store_lot);
        route.post("/inventory/lots/{lot_id}/movements", operations::inventory_movement);
        route.get("/sterilization-cycles", operations::sterilization_index);
        route.post("/sterilization-cycles", operations::sterilization_store);
        route.patch("/sterilization-cycles/{id}", operations::sterilization_update);

        // -- Owner system views --------------------------------------------
        route.get("/system/health", system::system_health);
        route.post("/system/outbox/replay", operations::outbox_replay);
        route.get("/audit-logs", system::audit_logs);
        route.get("/backups/status", google_drive::backups_status);
        route.post("/backups/run", google_drive::backups_run);
        route.get("/backups/google-drive", google_drive::drive_status);
        route.put("/backups/google-drive/config", google_drive::drive_config_update);
        route.post("/backups/google-drive/connect", google_drive::drive_connect);
        route.get("/backups/google-drive/callback", google_drive::drive_callback);
        route.post("/backups/google-drive/disconnect", google_drive::drive_disconnect);
        route.get("/backups", system::backups_index);
        route.post("/backups", system::backups_store);
        route.patch("/backups/{id}", system::backups_update);
        route.post("/backups/{id}/verify", google_drive::backups_verify);
        route.post("/backups/{id}/upload-drive", google_drive::backups_upload_drive);
    });
}
