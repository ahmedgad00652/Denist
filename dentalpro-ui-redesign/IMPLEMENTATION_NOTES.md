# Dental Clinic workspace — implementation notes

## Updated in this edit

- Added persistent appointment and treatment-plan state using browser local storage.
- Added tab-to-tab updates using `BroadcastChannel`, with a local-storage event fallback.
- Rebuilt the Appointments screen as a date-aware schedule board with a seven-day quick strip and a date picker.
- Added appointment editing/rescheduling: change date, time, visit type, and status; cancel a booking; and automatically move the calendar to the rescheduled date.
- Added conflict checks for duplicate clinic date/time slots. Cancelled appointments no longer reserve the slot.
- Retained desktop drag-and-drop rescheduling; mobile users can use the Edit / reschedule form instead.
- Added an appointment queue for the selected date, status changes, day summaries, and a quick new-booking action.
- Added a global search overlay for patient names, IDs, phones, emails, medical-history/allergy text, appointment IDs/treatments/dates/times/statuses, and the active treatment plan. Keyboard shortcut: Ctrl/Cmd + K.
- Added a dedicated **Doctor Workspace** navigation page with a patient queue, selected-patient chairside summary, medical-history/allergy reminder, clinical-note editor, visit progression actions, dental-chart navigation, and treatment-plan handoff.
- Clinical notes in this prototype are saved to local browser storage per patient on the current device. They are not server records and are not shared to another computer or phone.
- Doctor handoff updates the treatment-plan state to Sent to reception and moves the appointment to Plan sent in the shared local browser state.
- Kept the dedicated Reception dashboard with arrivals, patient queue, check-in/waiting actions, registration, treatment collection shortcuts, and checklist.
- Kept the treatment total, minimum deposit, paid amount, and outstanding balance calculation; consultation fee remains separate.
- Added responsive layouts, subtle entrance/hover feedback, chairside banner animation, reschedule modal transitions, and reduced-motion support.

## Workflow notes

- Appointment date, time, visit type, and status are stored with each appointment. The schedule blocks a second non-cancelled appointment from using the same clinic date/time. This is a single-resource demo rule; a multi-chair clinic should extend the conflict key to include chair/room/doctor.
- Reception check-in/waiting actions, doctor visit progression, plan handoff, and appointment edits use the same in-browser appointment/treatment state.
- Global search is a client-side search over records already loaded into this prototype. It is not a server-wide search index.
- The patient chart and dental chart are still prototype screens with sample data. Clinical notes are not a substitute for a validated electronic medical record.

## Important scope boundary

This ZIP remains a **frontend prototype**. Appointment and treatment-plan state synchronize only across tabs/windows using the same browser origin/profile. Clinical notes are local to the current browser device. This does not synchronize separate computers, phones, or different browser profiles. The Doctor/Reception switch is a workspace preview, not authentication or server-enforced authorization.

For production, connect these workflows to a backend API and shared database. Enforce role permissions, date/time overlap checks, resource assignment, receipt uniqueness, idempotency keys, append-only financial records, audit logs, backups, and private real-time channels on the server. Do not store real patient or payment data in this browser-only prototype.

## Verification

- The updated `App.tsx` passed TypeScript TSX transpilation with zero syntax diagnostics.
- A focused TypeScript check of the edited app module passed using temporary local React/Lucide declarations because the dependency packages were not available.
- `npm ci` was attempted, but dependency installation timed out; therefore a complete Vite production build and in-browser runtime test were not completed.

## Run locally

```bash
npm install
npm run dev
```

## Clinical visit history and follow-up scheduling (latest update)

- Replaced the single patient-level notes field with a structured visit record: patient complaint, examination findings, diagnosis/assessment, treatment performed in the current session, and the next clinical step.
- Each saved session is a separate immutable-by-identity timeline entry. The current in-progress entry is updated by its own visit ID; starting another appointment creates a new entry, preserving prior sessions.
- Added a patient-specific longitudinal timeline showing the date/time, visit number, complaint, examination, diagnosis, treatment performed, outcome, next step, and linked next appointment.
- Added two explicit end-of-session decisions: **Treatment completed** closes the course and marks the appointment Completed; **Continue treatment** marks the current appointment Follow-up needed and stores a recommendation starting five calendar days later.
- The doctor does not choose the final follow-up time. A receptionist-only queue appears in **Appointments → Next-session requests**; reception selects a real available date/time, then the new appointment ID/date/time is linked back to the corresponding visit timeline entry.
- Prototype appointment slots are displayed at 30-minute increments from 09:00 AM to 05:30 PM. Slot conflicts are checked against active appointment start times. Configure clinic opening days, session durations, dentists, chairs, and rooms in a real scheduling backend before production.
- Visit history is persisted to browser localStorage and shared between tabs under the same browser origin/profile through BroadcastChannel. It is still not a server-backed clinical record and does not synchronize across separate devices.
- Real patient/medical data must not be used in this browser-only prototype. Production requires authenticated server-side records, audit history, role permissions, backups, and validated medical-record retention controls.


## Doctor absence and patient notification (latest update)

- Added a **Doctor Availability** management screen. The receptionist records a doctor and inclusive absence date range with a reason.
- On save, active appointments in the range are flagged **Needs reschedule** and each affected patient gets an individual follow-up case with the original appointment, phone number, new-booking state, and call status.
- The receptionist selects a replacement date and time from unbooked slots after the absence. A new appointment is created and the old appointment is preserved as **Rescheduled**.
- Each patient case includes a `tel:` call link, a **Called & notified** checkbox, a **No answer · Try again** action, call-attempt count, last-attempt time, and successful-notification timestamp. An absence is considered handled only when every affected patient has a replacement booking and is marked Contacted.
- New bookings, manual rescheduling, drag/drop, and status changes are blocked on dates when the doctor is recorded absent. The appointment calendar displays an unavailability banner for those dates.
- Absence records and call cases are stored in localStorage and synchronized between tabs under the same browser origin/profile. The phone link only opens the device's dialer; it does not detect whether the call was answered. The receptionist must mark notification completion manually after speaking with the patient.
- The current demo has one default doctor (`Dr. Ahmed Mansour`). Multi-doctor calendars, working-hour rules, per-procedure duration, SMS/WhatsApp sending, actual telephony integration, and server-side shared state are not implemented.
