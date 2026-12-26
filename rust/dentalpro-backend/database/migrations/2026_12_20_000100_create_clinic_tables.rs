use laravel::db::Transaction;

/// Core DentalPro clinic schema for one clinic, one doctor-owner, and one or
/// more receptionist accounts. PostgreSQL is the only authoritative database.
pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    // ---------- Clinic settings (singleton row id = 1) ----------
    tx.schema()
        .create("clinic_settings", |table| {
            table.id();
            table.string("clinic_name");
            table.string("doctor_name");
            table.string("phone").nullable();
            table.text("address").nullable();
            table.string("timezone").default("Africa/Cairo");
            table.string("currency").default("EGP");
            table.decimal("consultation_fee", 14, 2).default(0);
            table.timestamps();
        })
        .await?;

    // ---------- Patients ----------
    tx.schema()
        .create("patients", |table| {
            table.id();
            table.string("patient_code").unique();
            table.string("full_name");
            table.string("phone");
            table.string("normalized_phone");
            table.string("email").nullable();
            table.date("birth_date").nullable();
            table.string("sex").nullable();
            table.text("address").nullable();
            table.string("emergency_contact_name").nullable();
            table.string("emergency_contact_phone").nullable();
            table.jsonb("medical_history").default("{}");
            table.jsonb("allergies").default("[]");
            table.jsonb("medications").default("[]");
            table.text("alerts").nullable();
            table.text("notes").nullable();
            table.boolean("is_archived").default(false);
            table.big_integer("created_by").nullable();
            table.big_integer("updated_by").nullable();
            table.timestamps();

            table.index("normalized_phone");
            table.index("full_name");
            table.index(["is_archived", "full_name"]);
        })
        .await?;

    // ---------- Doctor absence, appointments, waiting list ----------
    tx.schema()
        .create("doctor_absences", |table| {
            table.id();
            table.timestamp("starts_at");
            table.timestamp("ends_at");
            table.text("reason");
            table.string("status").default("active");
            table.big_integer("created_by");
            table.timestamps();

            table.index(["starts_at", "ends_at"]);
        })
        .await?;

    tx.schema()
        .create("appointments", |table| {
            table.id();
            table.string("appointment_code").unique();
            table.big_integer("patient_id");
            table.timestamp("starts_at");
            table.timestamp("ends_at");
            table.string("visit_type");
            table.string("status").default("confirmed");
            table.text("notes").nullable();
            table.big_integer("rescheduled_from_id").nullable();
            table.big_integer("doctor_absence_id").nullable();
            table.big_integer("previous_visit_id").nullable();
            table.big_integer("created_by");
            table.big_integer("updated_by").nullable();
            table.big_integer("version").default(1);
            table.string("idempotency_key").nullable().unique();
            table.timestamps();

            table.index(["patient_id", "starts_at"]);
            table.index("starts_at");
            table.index("status");
        })
        .await?;

    tx.schema()
        .create("waitlist_entries", |table| {
            table.id();
            table.big_integer("patient_id");
            table.text("reason");
            table.string("priority").default("flexible");
            table.date("preferred_date").nullable();
            table.string("preferred_time").nullable();
            table.string("phone").nullable();
            table.string("status").default("waiting");
            table.text("notes").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["status", "priority"]);
        })
        .await?;

    tx.schema()
        .create("absence_cases", |table| {
            table.id();
            table.big_integer("absence_id");
            table.big_integer("appointment_id");
            table.big_integer("patient_id");
            table.string("status").default("needs_rebooking");
            table.big_integer("new_appointment_id").nullable();
            table.timestamp("notified_at").nullable();
            table.integer("attempts").default(0);
            table.timestamp("last_attempt_at").nullable();
            table.timestamps();

            table.unique(["absence_id", "appointment_id"]);
        })
        .await?;

    tx.schema()
        .create("follow_up_requests", |table| {
            table.id();
            table.big_integer("visit_id");
            table.big_integer("patient_id");
            table.big_integer("previous_appointment_id").nullable();
            table.text("recommendation");
            table.date("earliest_date");
            table.string("status").default("pending");
            table.big_integer("booked_appointment_id").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["status", "earliest_date"]);
        })
        .await?;

    // ---------- Clinical records (append-only after closing) ----------
    tx.schema()
        .create("clinical_visits", |table| {
            table.id();
            table.string("visit_code").unique();
            table.big_integer("patient_id");
            table.big_integer("appointment_id").nullable();
            table.text("chief_complaint").nullable();
            table.text("examination").nullable();
            table.text("diagnosis").nullable();
            table.text("treatment_performed").nullable();
            table.text("teeth").nullable();
            table.text("surfaces").nullable();
            table.text("notes").nullable();
            table.text("recommendation").nullable();
            table.string("outcome").default("in_progress");
            table.date("recommended_follow_up_from").nullable();
            table.string("status").default("open");
            table.timestamp("closed_at").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["patient_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("visit_addenda", |table| {
            table.id();
            table.big_integer("visit_id");
            table.text("addendum");
            table.text("reason");
            table.big_integer("created_by");
            table.timestamps();

            table.index("visit_id");
        })
        .await?;

    tx.schema()
        .create("dental_chart_records", |table| {
            table.id();
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.integer("chart_version");
            table.jsonb("chart_data").default("{}");
            table.big_integer("created_by");
            table.timestamps();

            table.unique(["patient_id", "chart_version"]);
        })
        .await?;

    // ---------- Treatment plans and billing ----------
    tx.schema()
        .create("treatment_plans", |table| {
            table.id();
            table.string("plan_code").unique();
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.string("status").default("draft");
            table.decimal("subtotal", 14, 2).default(0);
            table.decimal("discount", 14, 2).default(0);
            table.decimal("minimum_deposit_percent", 5, 2).default(0);
            table.text("notes").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["patient_id", "status"]);
        })
        .await?;

    tx.schema()
        .create("treatment_plan_items", |table| {
            table.id();
            table.big_integer("plan_id");
            table.text("description");
            table.string("tooth_code").nullable();
            table.string("surface_code").nullable();
            table.decimal("quantity", 10, 2).default(1);
            table.decimal("unit_price", 14, 2).default(0);
            table.decimal("discount", 14, 2).default(0);
            table.decimal("completed_quantity", 10, 2).default(0);
            table.string("status").default("planned");
            table.timestamps();

            table.index("plan_id");
        })
        .await?;

    tx.schema()
        .create("patient_charges", |table| {
            table.id();
            table.string("charge_code").unique();
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.big_integer("appointment_id").nullable();
            table.big_integer("treatment_plan_id").nullable();
            table.big_integer("plan_item_id").nullable();
            table.string("charge_type");
            table.text("description");
            table.decimal("amount", 14, 2);
            table.big_integer("created_by");
            table.timestamps();

            table.index(["patient_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("payments", |table| {
            table.id();
            table.string("receipt_number").unique();
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.big_integer("treatment_plan_id").nullable();
            table.big_integer("plan_item_id").nullable();
            table.big_integer("charge_id").nullable();
            table.decimal("amount", 14, 2);
            table.string("method");
            table.string("reference_number").nullable();
            table.text("notes").nullable();
            table.big_integer("received_by");
            table.string("idempotency_key").unique();
            table.timestamps();

            table.index(["patient_id", "created_at"]);
            table.index("charge_id");
        })
        .await?;

    tx.schema()
        .create("refunds", |table| {
            table.id();
            table.string("refund_number").unique();
            table.big_integer("original_payment_id");
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.decimal("amount", 14, 2);
            table.text("reason");
            table.string("method").default("cash");
            table.big_integer("approved_by");
            table.big_integer("created_by");
            table.string("idempotency_key").unique();
            table.timestamps();

            table.index("original_payment_id");
        })
        .await?;

    tx.schema()
        .create("patient_ledger_entries", |table| {
            table.id();
            table.big_integer("patient_id");
            table.string("entry_type");
            table.string("source_table");
            table.big_integer("source_id");
            table.decimal("debit", 14, 2).default(0);
            table.decimal("credit", 14, 2).default(0);
            table.text("description");
            table.big_integer("created_by");
            table.timestamps();

            table.unique(["source_table", "source_id"]);
            table.index(["patient_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("finance_transactions", |table| {
            table.id();
            table.string("entry_type");
            table.string("source_table").nullable();
            table.big_integer("source_id").nullable();
            table.string("direction");
            table.decimal("amount", 14, 2);
            table.string("method").nullable();
            table.string("category").nullable();
            table.text("description");
            table.timestamp("occurred_at").use_current();
            table.big_integer("created_by");
            table.timestamps();

            table.unique(["source_table", "source_id"]);
            table.index("occurred_at");
        })
        .await?;

    tx.schema()
        .create("expenses", |table| {
            table.id();
            table.string("expense_code").unique();
            table.string("category");
            table.text("description");
            table.decimal("amount", 14, 2);
            table.string("method").default("cash");
            table.string("paid_to").nullable();
            table.timestamp("spent_at").use_current();
            table.big_integer("recorded_by");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("daily_closings", |table| {
            table.id();
            table.date("closing_date").unique();
            table.decimal("opening_cash", 14, 2).default(0);
            table.decimal("cash_collected", 14, 2).default(0);
            table.decimal("card_total", 14, 2).default(0);
            table.decimal("instapay_total", 14, 2).default(0);
            table.decimal("other_total", 14, 2).default(0);
            table.decimal("authorized_expenses", 14, 2).default(0);
            table.decimal("expected_cash", 14, 2).default(0);
            table.decimal("counted_cash", 14, 2).default(0);
            table.decimal("variance", 14, 2).default(0);
            table.text("notes").nullable();
            table.big_integer("closed_by");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("daily_closing_reviews", |table| {
            table.id();
            table.big_integer("closing_id");
            table.big_integer("reviewed_by");
            table.string("review_status");
            table.text("notes").nullable();
            table.timestamps();
        })
        .await?;

    // ---------- Documents, prescriptions, recall, lab ----------
    tx.schema()
        .create("patient_documents", |table| {
            table.id();
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.string("document_type");
            table.string("title");
            table.text("notes").nullable();
            table.string("original_name");
            table.string("private_storage_key").unique();
            table.string("mime_type");
            table.big_integer("size_bytes").default(0);
            table.string("sha256");
            table.big_integer("uploaded_by");
            table.timestamps();

            table.index(["patient_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("prescriptions", |table| {
            table.id();
            table.string("prescription_code").unique();
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.date("issue_date");
            table.text("diagnosis");
            table.text("general_instructions").nullable();
            table.string("status").default("draft");
            table.big_integer("approved_by").nullable();
            table.timestamp("approved_at").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["patient_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("prescription_items", |table| {
            table.id();
            table.big_integer("prescription_id");
            table.string("medication");
            table.string("dose");
            table.string("frequency");
            table.string("duration");
            table.text("instructions").nullable();
            table.timestamps();

            table.index("prescription_id");
        })
        .await?;

    tx.schema()
        .create("recall_tasks", |table| {
            table.id();
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.date("due_date");
            table.text("reason");
            table.string("priority").default("Routine");
            table.string("status").default("Due");
            table.text("notes").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["status", "due_date"]);
        })
        .await?;

    tx.schema()
        .create("contact_logs", |table| {
            table.id();
            table.big_integer("patient_id");
            table.big_integer("appointment_id").nullable();
            table.big_integer("absence_case_id").nullable();
            table.big_integer("follow_up_request_id").nullable();
            table.string("channel");
            table.string("outcome");
            table.text("notes").nullable();
            table.timestamp("attempt_at").use_current();
            table.big_integer("recorded_by");
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("lab_cases", |table| {
            table.id();
            table.string("case_code").unique();
            table.big_integer("patient_id");
            table.big_integer("visit_id").nullable();
            table.string("restoration");
            table.string("tooth");
            table.string("material").nullable();
            table.string("shade").nullable();
            table.string("lab_name");
            table.date("sent_date").nullable();
            table.date("due_date").nullable();
            table.date("received_date").nullable();
            table.string("status").default("planned");
            table.decimal("cost", 14, 2).default(0);
            table.text("notes").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["status", "due_date"]);
        })
        .await?;

    // ---------- Inventory and sterilization ----------
    tx.schema()
        .create("inventory_items", |table| {
            table.id();
            table.string("sku").unique();
            table.string("name");
            table.string("category");
            table.string("unit").default("pcs");
            table.decimal("reorder_level", 12, 3).default(0);
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("inventory_lots", |table| {
            table.id();
            table.big_integer("item_id");
            table.string("lot_number").nullable();
            table.string("supplier").nullable();
            table.date("expiry_date").nullable();
            table.decimal("quantity_on_hand", 12, 3).default(0);
            table.decimal("unit_cost", 14, 2).default(0);
            table.timestamps();

            table.index(["item_id", "expiry_date"]);
        })
        .await?;

    tx.schema()
        .create("inventory_movements", |table| {
            table.id();
            table.big_integer("lot_id");
            table.string("movement_type");
            table.decimal("quantity", 12, 3);
            table.text("reason").nullable();
            table.big_integer("patient_id").nullable();
            table.big_integer("visit_id").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["lot_id", "created_at"]);
        })
        .await?;

    tx.schema()
        .create("sterilization_cycles", |table| {
            table.id();
            table.string("cycle_code").unique();
            table.string("machine");
            table.timestamp("cycle_started_at");
            table.timestamp("cycle_ended_at").nullable();
            table.decimal("temperature_c", 5, 2).nullable();
            table.decimal("pressure_kpa", 8, 2).nullable();
            table.string("operator_name");
            table.text("load_description");
            table.string("chemical_indicator").default("pending");
            table.string("biological_indicator").default("not_required");
            table.string("result").default("pending");
            table.text("notes").nullable();
            table.big_integer("reviewed_by").nullable();
            table.timestamp("reviewed_at").nullable();
            table.big_integer("created_by");
            table.timestamps();

            table.index(["cycle_started_at"]);
        })
        .await?;

    // ---------- Governance, audit, backups, outbox ----------
    tx.schema()
        .create("audit_logs", |table| {
            table.id();
            table.big_integer("actor_id").nullable();
            table.string("actor_role").nullable();
            table.string("action");
            table.string("resource_type");
            table.string("resource_id");
            table.jsonb("before_data").nullable();
            table.jsonb("after_data").nullable();
            table.string("ip_address").nullable();
            table.timestamps();

            table.index(["resource_type", "resource_id"]);
            table.index("created_at");
        })
        .await?;

    tx.schema()
        .create("backup_runs", |table| {
            table.id();
            table.string("backup_code").unique();
            table.string("kind").default("local");
            table.string("file_name").nullable();
            table.string("sha256").nullable();
            table.string("destination").default("local_outbox");
            table.string("status").default("queued");
            table.big_integer("size_bytes").default(0);
            table.text("error_message").nullable();
            table.timestamp("uploaded_at").nullable();
            table.timestamp("verified_at").nullable();
            table.big_integer("requested_by").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("outbox_events", |table| {
            table.id();
            table.string("event_name");
            table.string("entity_type");
            table.string("entity_id");
            table.big_integer("entity_version").default(1);
            table.jsonb("channels").default("[]");
            table.jsonb("payload").default("{}");
            table.string("idempotency_key").nullable().unique();
            table.integer("attempts").default(0);
            table.timestamp("available_at").use_current();
            table.timestamp("published_at").nullable();
            table.text("last_error").nullable();
            table.timestamps();

            table.index(["published_at", "available_at"]);
        })
        .await
}
