# ADR 0001: Pin Laravel Rust beta 0.4.0

## Status

Accepted

## Context

DentalPro must use the official Laravel Rust framework. At the time of writing, Laravel Rust is a beta (0.x) and its API changes between releases. Guessing PHP Laravel APIs is not acceptable.

## Decision

- Base the backend on the official `laravel/rust` skeleton tag `v0.4.0` (commit `7ea488936809e5f708c9a137fec987337a674cbc`).
- Pin `laravel-rust = "=0.4.0"` in `Cargo.toml` and keep `Cargo.lock`.
- Verify every framework API used in handlers against the v0.4.0 documentation and source before use.
- Vendor crates with `cargo vendor` and build with `--locked --offline`.

## Consequences

- Upgrades are deliberate and must be re-tested against the full test suite.
- Handlers use raw `db::query!` SQL and `json!` responses rather than higher-level ORM patterns where the beta API is not confirmed.
- The framework requires Rust 1.99 or newer.
