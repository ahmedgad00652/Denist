-- DentalPro single-clinic schema overlay. Run AFTER the official Laravel Rust migrations.
-- Test against a fresh disposable database first. PostgreSQL is the source of truth.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(24) NOT NULL DEFAULT 'reception';
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_role_allowed') THEN
    ALTER TABLE users ADD CONSTRAINT users_role_allowed CHECK (role IN ('doctor_owner','reception'));
  END IF;
END $$;
CREATE UNIQUE INDEX IF NOT EXISTS one_doctor_owner_account ON users(role) WHERE role='doctor_owner';
CREATE UNIQUE INDEX IF NOT EXISTS one_reception_account ON users(role) WHERE role='reception';

CREATE TABLE IF NOT EXISTS clinic_settings (
  singleton_id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (singleton_id=1),
  clinic_name TEXT NOT NULL,
  doctor_name TEXT NOT NULL,
  clinic_phone TEXT,
  clinic_address TEXT,
  timezone TEXT NOT NULL DEFAULT 'Africa/Cairo',
  currency CHAR(3) NOT NULL DEFAULT 'EGP' CHECK(currency='EGP'),
  consultation_fee NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(consultation_fee>=0),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by BIGINT REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS patients (
  id BIGSERIAL PRIMARY KEY,
  patient_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  normalized_phone TEXT NOT NULL,
  email TEXT,
  birth_date DATE,
  sex TEXT CHECK (sex IN ('male','female','unspecified')),
  address TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  medical_history JSONB NOT NULL DEFAULT '{}'::jsonb,
  allergies JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_by BIGINT REFERENCES users(id),
  updated_by BIGINT REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS patients_name_search ON patients USING gin (to_tsvector('simple', full_name));
CREATE INDEX IF NOT EXISTS patients_phone_idx ON patients(normalized_phone);

CREATE TABLE IF NOT EXISTS doctor_absences (
  id BIGSERIAL PRIMARY KEY,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','processed','cancelled')),
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK(ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS appointments (
  id BIGSERIAL PRIMARY KEY,
  appointment_code TEXT NOT NULL UNIQUE,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  visit_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('pending','confirmed','checked_in','waiting','in_consultation','plan_sent','payment_pending','in_treatment','follow_up_needed','needs_reschedule','rescheduled','completed','cancelled','no_show')),
  notes TEXT,
  rescheduled_from_id BIGINT REFERENCES appointments(id),
  doctor_absence_id BIGINT REFERENCES doctor_absences(id),
  created_by BIGINT NOT NULL REFERENCES users(id),
  updated_by BIGINT REFERENCES users(id),
  version BIGINT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK(ends_at > starts_at),
  EXCLUDE USING gist ((tstzrange(starts_at, ends_at, '[)')) WITH &&)
    WHERE (status NOT IN ('cancelled','needs_reschedule','no_show'))
);
CREATE INDEX IF NOT EXISTS appointments_patient_date_idx ON appointments(patient_id, starts_at DESC);
CREATE INDEX IF NOT EXISTS appointments_start_idx ON appointments(starts_at);

CREATE TABLE IF NOT EXISTS clinical_visits (
  id BIGSERIAL PRIMARY KEY,
  visit_code TEXT NOT NULL UNIQUE,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  appointment_id BIGINT REFERENCES appointments(id),
  chief_complaint TEXT,
  examination_notes TEXT,
  diagnosis TEXT,
  treatment_performed TEXT,
  next_step TEXT,
  outcome TEXT NOT NULL CHECK(outcome IN ('continue','treatment_completed','review_required')),
  recommended_follow_up_from DATE,
  closed_at TIMESTAMPTZ,
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS clinical_visits_patient_date_idx ON clinical_visits(patient_id, created_at DESC);

CREATE TABLE IF NOT EXISTS clinical_visit_addenda (
  id BIGSERIAL PRIMARY KEY,
  visit_id BIGINT NOT NULL REFERENCES clinical_visits(id),
  addendum TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS dental_chart_records (
  id BIGSERIAL PRIMARY KEY,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  visit_id BIGINT REFERENCES clinical_visits(id),
  chart_version INTEGER NOT NULL,
  chart_data JSONB NOT NULL,
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(patient_id, chart_version)
);

CREATE TABLE IF NOT EXISTS treatment_plans (
  id BIGSERIAL PRIMARY KEY,
  plan_code TEXT NOT NULL UNIQUE,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  visit_id BIGINT REFERENCES clinical_visits(id),
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','approved','in_progress','completed','cancelled')),
  subtotal NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(subtotal>=0),
  discount NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(discount>=0 AND discount<=subtotal),
  total NUMERIC(14,2) GENERATED ALWAYS AS (subtotal-discount) STORED,
  minimum_deposit_percent NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK(minimum_deposit_percent BETWEEN 0 AND 100),
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS treatment_plan_items (
  id BIGSERIAL PRIMARY KEY,
  plan_id BIGINT NOT NULL REFERENCES treatment_plans(id) ON DELETE RESTRICT,
  description TEXT NOT NULL,
  tooth_code TEXT,
  surface_code TEXT,
  quantity NUMERIC(10,2) NOT NULL DEFAULT 1 CHECK(quantity>0),
  unit_price NUMERIC(14,2) NOT NULL CHECK(unit_price>=0),
  completed_quantity NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK(completed_quantity>=0),
  status TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','in_progress','completed','cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patient_charges (
  id BIGSERIAL PRIMARY KEY,
  charge_code TEXT NOT NULL UNIQUE,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  visit_id BIGINT REFERENCES clinical_visits(id),
  appointment_id BIGINT REFERENCES appointments(id),
  treatment_plan_id BIGINT REFERENCES treatment_plans(id),
  charge_type TEXT NOT NULL CHECK(charge_type IN ('consultation','treatment','other')),
  description TEXT NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK(amount>0),
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS patient_charges_patient_idx ON patient_charges(patient_id, created_at);

CREATE TABLE IF NOT EXISTS payments (
  id BIGSERIAL PRIMARY KEY,
  receipt_number TEXT NOT NULL UNIQUE,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  amount NUMERIC(14,2) NOT NULL CHECK(amount>0),
  method TEXT NOT NULL CHECK(method IN ('cash','card','instapay','bank_transfer','wallet','other')),
  reference_number TEXT,
  status TEXT NOT NULL DEFAULT 'posted' CHECK(status IN ('posted','partially_refunded','refunded','voided')),
  notes TEXT,
  received_by BIGINT NOT NULL REFERENCES users(id),
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS payments_patient_idx ON payments(patient_id, created_at DESC);

CREATE TABLE IF NOT EXISTS payment_allocations (
  id BIGSERIAL PRIMARY KEY,
  payment_id BIGINT NOT NULL REFERENCES payments(id),
  charge_id BIGINT NOT NULL REFERENCES patient_charges(id),
  amount NUMERIC(14,2) NOT NULL CHECK(amount>0),
  UNIQUE(payment_id, charge_id)
);

CREATE TABLE IF NOT EXISTS refunds (
  id BIGSERIAL PRIMARY KEY,
  refund_number TEXT NOT NULL UNIQUE,
  original_payment_id BIGINT NOT NULL REFERENCES payments(id),
  amount NUMERIC(14,2) NOT NULL CHECK(amount>0),
  reason TEXT NOT NULL,
  approved_by BIGINT NOT NULL REFERENCES users(id),
  created_by BIGINT NOT NULL REFERENCES users(id),
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patient_ledger_entries (
  id BIGSERIAL PRIMARY KEY,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  entry_type TEXT NOT NULL CHECK(entry_type IN ('charge','payment','refund','adjustment')),
  source_table TEXT NOT NULL,
  source_id BIGINT NOT NULL,
  debit NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(debit>=0),
  credit NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(credit>=0),
  description TEXT NOT NULL,
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(source_table, source_id),
  CHECK(NOT (debit>0 AND credit>0)),
  CHECK(debit>0 OR credit>0)
);
CREATE INDEX IF NOT EXISTS patient_ledger_patient_date_idx ON patient_ledger_entries(patient_id, created_at, id);

CREATE TABLE IF NOT EXISTS finance_transactions (
  id BIGSERIAL PRIMARY KEY,
  entry_type TEXT NOT NULL CHECK(entry_type IN ('patient_payment','patient_refund','expense','other_income','adjustment')),
  source_table TEXT,
  source_id BIGINT,
  direction TEXT NOT NULL CHECK(direction IN ('in','out')),
  amount NUMERIC(14,2) NOT NULL CHECK(amount>0),
  method TEXT,
  category TEXT,
  description TEXT NOT NULL,
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by BIGINT NOT NULL REFERENCES users(id),
  UNIQUE(source_table, source_id)
);
CREATE INDEX IF NOT EXISTS finance_transactions_occurred_idx ON finance_transactions(occurred_at DESC);

CREATE TABLE IF NOT EXISTS daily_closings (
  id BIGSERIAL PRIMARY KEY,
  closing_date DATE NOT NULL UNIQUE,
  expected_cash NUMERIC(14,2) NOT NULL CHECK(expected_cash>=0),
  counted_cash NUMERIC(14,2) NOT NULL CHECK(counted_cash>=0),
  card_total NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(card_total>=0),
  instapay_total NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(instapay_total>=0),
  other_total NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(other_total>=0),
  variance NUMERIC(14,2) GENERATED ALWAYS AS (counted_cash-expected_cash) STORED,
  closed_by BIGINT NOT NULL REFERENCES users(id),
  reviewed_by BIGINT REFERENCES users(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- A closing is immutable; any later management review is recorded separately.
CREATE TABLE IF NOT EXISTS daily_closing_reviews (
  id BIGSERIAL PRIMARY KEY,
  closing_id BIGINT NOT NULL REFERENCES daily_closings(id),
  reviewed_by BIGINT NOT NULL REFERENCES users(id),
  review_status TEXT NOT NULL CHECK(review_status IN ('approved','needs_attention')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS patient_documents (
  id BIGSERIAL PRIMARY KEY,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  visit_id BIGINT REFERENCES clinical_visits(id),
  document_type TEXT NOT NULL CHECK(document_type IN ('xray','photo','pdf','consent','prescription','other')),
  original_name TEXT NOT NULL,
  private_storage_key TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK(size_bytes>=0),
  sha256 CHAR(64) NOT NULL,
  uploaded_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prescriptions (
  id BIGSERIAL PRIMARY KEY,
  prescription_code TEXT NOT NULL UNIQUE,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  visit_id BIGINT REFERENCES clinical_visits(id),
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','approved','cancelled')),
  instructions TEXT,
  approved_by BIGINT REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS prescription_items (
  id BIGSERIAL PRIMARY KEY,
  prescription_id BIGINT NOT NULL REFERENCES prescriptions(id) ON DELETE RESTRICT,
  medication TEXT NOT NULL,
  dosage TEXT NOT NULL,
  frequency TEXT,
  duration TEXT,
  instructions TEXT
);

CREATE TABLE IF NOT EXISTS recall_tasks (
  id BIGSERIAL PRIMARY KEY,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  visit_id BIGINT REFERENCES clinical_visits(id),
  due_at TIMESTAMPTZ NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','contacted','booked','completed','cancelled')),
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS contact_logs (
  id BIGSERIAL PRIMARY KEY,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  appointment_id BIGINT REFERENCES appointments(id),
  channel TEXT NOT NULL CHECK(channel IN ('phone','whatsapp','sms','other')),
  outcome TEXT NOT NULL CHECK(outcome IN ('notified','no_answer','declined','reschedule_requested')),
  notes TEXT,
  attempt_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  recorded_by BIGINT NOT NULL REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS lab_cases (
  id BIGSERIAL PRIMARY KEY,
  case_code TEXT NOT NULL UNIQUE,
  patient_id BIGINT NOT NULL REFERENCES patients(id),
  visit_id BIGINT REFERENCES clinical_visits(id),
  lab_name TEXT NOT NULL,
  work_type TEXT NOT NULL,
  shade TEXT,
  material TEXT,
  sent_at DATE,
  due_at DATE,
  received_at DATE,
  cost NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(cost>=0),
  status TEXT NOT NULL DEFAULT 'planned' CHECK(status IN ('planned','sent','in_progress','received','trial','delivered','cancelled')),
  notes TEXT,
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS inventory_items (
  id BIGSERIAL PRIMARY KEY,
  sku TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  unit TEXT NOT NULL,
  reorder_level NUMERIC(12,3) NOT NULL DEFAULT 0 CHECK(reorder_level>=0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS inventory_lots (
  id BIGSERIAL PRIMARY KEY,
  item_id BIGINT NOT NULL REFERENCES inventory_items(id),
  lot_number TEXT,
  expiry_date DATE,
  quantity_on_hand NUMERIC(12,3) NOT NULL DEFAULT 0 CHECK(quantity_on_hand>=0),
  unit_cost NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK(unit_cost>=0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS inventory_movements (
  id BIGSERIAL PRIMARY KEY,
  lot_id BIGINT NOT NULL REFERENCES inventory_lots(id),
  movement_type TEXT NOT NULL CHECK(movement_type IN ('receive','use','waste','adjustment')),
  quantity NUMERIC(12,3) NOT NULL CHECK(quantity>0),
  patient_id BIGINT REFERENCES patients(id),
  visit_id BIGINT REFERENCES clinical_visits(id),
  reason TEXT,
  created_by BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS sterilization_cycles (
  id BIGSERIAL PRIMARY KEY,
  cycle_code TEXT NOT NULL UNIQUE,
  machine_id TEXT NOT NULL,
  cycle_started_at TIMESTAMPTZ NOT NULL,
  cycle_ended_at TIMESTAMPTZ,
  temperature_c NUMERIC(5,2),
  pressure_kpa NUMERIC(8,2),
  indicator_result TEXT CHECK(indicator_result IN ('pass','fail','pending')),
  operator_id BIGINT NOT NULL REFERENCES users(id),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor_id BIGINT REFERENCES users(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT NOT NULL,
  before_data JSONB,
  after_data JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_logs_resource_idx ON audit_logs(resource_type, resource_id, created_at DESC);

CREATE TABLE IF NOT EXISTS backup_runs (
  id BIGSERIAL PRIMARY KEY,
  backup_code TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  file_name TEXT NOT NULL,
  sha256 CHAR(64) NOT NULL,
  destination TEXT NOT NULL CHECK(destination IN ('local_outbox','firebase')),
  status TEXT NOT NULL CHECK(status IN ('queued','uploaded','failed','restored')),
  size_bytes BIGINT NOT NULL DEFAULT 0,
  error_message TEXT
);

-- Patient ledger rows are immutable. Corrections must be new compensating entries.
CREATE OR REPLACE FUNCTION dentalpro_reject_ledger_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'Financial ledger is append-only; create a correcting entry instead.';
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS patient_ledger_immutable ON patient_ledger_entries;
CREATE TRIGGER patient_ledger_immutable BEFORE UPDATE OR DELETE ON patient_ledger_entries
FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_ledger_mutation();
DROP TRIGGER IF EXISTS finance_transactions_immutable ON finance_transactions;
CREATE TRIGGER finance_transactions_immutable BEFORE UPDATE OR DELETE ON finance_transactions
FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_ledger_mutation();
DROP TRIGGER IF EXISTS daily_closings_immutable ON daily_closings;
CREATE TRIGGER daily_closings_immutable BEFORE UPDATE OR DELETE ON daily_closings
FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_ledger_mutation();

-- No clinical record may be silently rewritten after closing; use an addendum instead.
CREATE OR REPLACE FUNCTION dentalpro_protect_closed_visit() RETURNS trigger AS $$
BEGIN
  IF OLD.closed_at IS NOT NULL THEN
    RAISE EXCEPTION 'Closed visit is immutable; add a clinical addendum instead.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS clinical_visit_closed_immutable ON clinical_visits;
CREATE TRIGGER clinical_visit_closed_immutable BEFORE UPDATE OR DELETE ON clinical_visits
FOR EACH ROW EXECUTE FUNCTION dentalpro_protect_closed_visit();

-- Prevent a refund from exceeding the original receipt total.
CREATE OR REPLACE FUNCTION dentalpro_check_refund_total() RETURNS trigger AS $$
DECLARE paid NUMERIC(14,2); refunded NUMERIC(14,2);
BEGIN
  SELECT amount INTO paid FROM payments WHERE id = NEW.original_payment_id FOR UPDATE;
  SELECT COALESCE(SUM(amount),0) INTO refunded FROM refunds WHERE original_payment_id = NEW.original_payment_id;
  IF refunded + NEW.amount > paid THEN
    RAISE EXCEPTION 'Refund exceeds remaining refundable amount on original receipt.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS refunds_within_original_payment ON refunds;
CREATE TRIGGER refunds_within_original_payment BEFORE INSERT ON refunds
FOR EACH ROW EXECUTE FUNCTION dentalpro_check_refund_total();

-- Derive payment refund status from immutable refund rows; never mutate the original payment.
CREATE OR REPLACE VIEW payment_refund_balances AS
SELECT p.id AS payment_id,
       p.amount AS original_amount,
       COALESCE(SUM(r.amount),0)::NUMERIC(14,2) AS refunded_amount,
       (p.amount - COALESCE(SUM(r.amount),0))::NUMERIC(14,2) AS refundable_remaining,
       CASE
         WHEN COALESCE(SUM(r.amount),0)=0 THEN 'posted'
         WHEN COALESCE(SUM(r.amount),0)<p.amount THEN 'partially_refunded'
         ELSE 'refunded'
       END AS derived_status
FROM payments p
LEFT JOIN refunds r ON r.original_payment_id=p.id
GROUP BY p.id, p.amount;

-- Helper view: balance is positive when patient owes the clinic, negative when credit exists.
CREATE OR REPLACE VIEW patient_balances AS
SELECT p.id AS patient_id,
       COALESCE(SUM(l.debit - l.credit),0)::NUMERIC(14,2) AS balance_egp
FROM patients p
LEFT JOIN patient_ledger_entries l ON l.patient_id=p.id
GROUP BY p.id;

-- Core source records are also append-only. Corrections require compensating records.
DROP TRIGGER IF EXISTS payments_immutable ON payments;
CREATE TRIGGER payments_immutable BEFORE UPDATE OR DELETE ON payments
FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_ledger_mutation();
DROP TRIGGER IF EXISTS refunds_immutable ON refunds;
CREATE TRIGGER refunds_immutable BEFORE UPDATE OR DELETE ON refunds
FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_ledger_mutation();
DROP TRIGGER IF EXISTS charges_immutable ON patient_charges;
CREATE TRIGGER charges_immutable BEFORE UPDATE OR DELETE ON patient_charges
FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_ledger_mutation();
DROP TRIGGER IF EXISTS payment_allocations_immutable ON payment_allocations;
CREATE TRIGGER payment_allocations_immutable BEFORE UPDATE OR DELETE ON payment_allocations
FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_ledger_mutation();

-- A single owner and a single receptionist account are enforced by partial unique indexes above.
-- Active doctor absences block appointment inserts or moves inside the absence window.
CREATE OR REPLACE FUNCTION dentalpro_reject_absence_overlap() RETURNS trigger AS $$
BEGIN
  IF NEW.status NOT IN ('cancelled','needs_reschedule','no_show') AND EXISTS (
    SELECT 1 FROM doctor_absences a
    WHERE a.status='active' AND tstzrange(a.starts_at,a.ends_at,'[)') && tstzrange(NEW.starts_at,NEW.ends_at,'[)')
  ) THEN
    RAISE EXCEPTION 'The doctor is marked absent during this appointment slot.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS appointment_absence_guard ON appointments;
CREATE TRIGGER appointment_absence_guard BEFORE INSERT OR UPDATE OF starts_at,ends_at,status ON appointments
FOR EACH ROW EXECUTE FUNCTION dentalpro_reject_absence_overlap();
