# Skill Usage

Vendored Agent Skills live in `.agents/skills/` (23 skills). Their sources and commit hashes are pinned in `tooling/skills-lock.json` (generated from `tooling/skills-sources.json` by `tooling/generate-skills-lock.mjs`). Audit details are in `docs/SKILLS_AUDIT.md`.

The original request was to install the selected GitHub Agent Skills and use them. Because the `codex` CLI and `npx skills` flow were not available on the authoring machine, the skill folders were cloned from their GitHub repositories and copied into `.agents/skills/` with their license files. No skill was modified except the removals listed in the audit.

## How each skill was applied

| Skill | Where it guided the work |
| --- | --- |
| `backend-patterns` | Handler structure, separation of concerns, transaction boundaries, idempotency keys, outbox pattern. |
| `coding-standards` | Small handler helpers (`common.rs`), explicit naming, no silent failures. |
| `tdd-workflow` | Test file `tests/dentalpro.rs` written around real HTTP flows (setup, role boundaries, payment idempotency, refund limits, visit closing). Tests are written but not yet run. |
| `security-review` | Role checks on every handler, private channels only, CSRF/session design, immutable money rows, secret file permissions, no secrets in the browser. |
| `verification-loop` | Separate "ran" and "not run" sections in `TEST_REPORT.md`; ran typecheck and build after edits. |
| `e2e-testing` | LAN smoke test script `Test-LanRealtime.ps1` (health, login, channel auth, guest denial). |
| `frontend-patterns` | Typed API client, retry-once CSRF handling, keeping the existing React structure. |
| `ui-ux-pro-max` / `frontend-design` | Kept the existing design system; the login and first-run setup forms reuse the existing login CSS classes. (The search CLI was not run: Python is not available.) |
| `react-best-practices` | No new global state; API calls in effects with cancellation; explicit loading and error states. |
| `web-design-guidelines` | Accessible labels, error roles, button labels kept from the existing UI. |
| `react-native-guidelines` | Expo app structure, SecureStore for secrets, no secrets in AsyncStorage, explicit offline states. |
| `expo-overview`, `expo-project-structure`, `expo-router`, `expo-data-fetching`, `expo-web-to-native`, `expo-upgrade`, `expo-animation`, `expo-design-system` | Expo Router file layout, typed routes, focus-based data reload, shared UI primitives, simple motion-free screens. |
| `rust-best-practices`, `rust-review` | Literal SQL in `db::query!`, explicit error handling with `?` and `abort`, `Decimal` for money, no `unwrap` on request data where an error response is possible. |
| `postgres-best-practices` | `NUMERIC` money, exclusion constraints, partial unique index, triggers, views, indexes on lookup columns, advisory locks for code allocation and serialized money writes. |

## Notes

- Skills are vendored, not fetched at runtime; the offline bundle copies `.agents/skills` and `tooling/skills-lock.json`.
- The skill files are development references only and are not part of the running clinic application.
