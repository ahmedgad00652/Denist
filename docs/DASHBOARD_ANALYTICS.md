# Dashboard analytics

The doctor and reception dashboards include 7, 30 and 90-day reports, comparisons
with the preceding equal-length period, collection and appointment trends,
payment-method breakdowns, appointment statuses and an accessible data table.
Operating expenses and the after-expense total appear for the doctor.
Dates use the clinic's Cairo calendar. Collections subtract patient refunds.

The new `/api/v1/analytics/daily` endpoint aggregates records in PostgreSQL.
The dashboard refreshes while visible every 15 seconds. The 90-day chart uses
weekly buckets. A compatibility notice appears with an older API, whose record
limits apply. Run `RUN_DENTALPRO.bat` when convenient to rebuild and restart
the local API with full aggregation support.

## Verification

The web typecheck and production build passed. Eight PostgreSQL integration
tests passed, including expense aggregation. The two-session Playwright day
passed for 20 synthetic patients, with EGP 7,000 collected and EGP 3,500 each
in cash and Instapay. Period switching, chart/table controls and the older-API
compatibility display were checked in Chrome.
