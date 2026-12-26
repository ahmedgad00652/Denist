# ADR 0002: Publish to Sockudo through the Pusher-compatible transport

## Status

Accepted

## Context

Sockudo is the self-hosted realtime server for the clinic LAN. Its documentation mentions a `sockudo-laravel-rust` crate, but that crate is not published on crates.io, and the `@sockudo/client` 2.2.0 package has no Laravel Echo connector export.

Sockudo speaks the Pusher protocol: WebSocket at `/app/{key}` and HTTP publish at `POST /apps/{appId}/events` with Pusher-style HMAC signing.

## Decision

- Backend: use Laravel Rust's `reverb` broadcast connection (`BROADCAST_CONNECTION=reverb`), which is a Pusher-compatible HTTP publisher, pointed at Sockudo (`REVERB_HOST=127.0.0.1`, `REVERB_PORT=6001`, `REVERB_SCHEME=http`, app id/key/secret in `REVERB_*`).
- Channel authorization: `/broadcasting/auth` with the framework's private channel registry.
- Web client: Laravel Echo with the `reverb` (Pusher) connector and `pusher-js`, with `namespace: false` and leading-dot event names, connected through Caddy on `wss://dentalpro.local/app/...`.

## Consequences

- No unpublished dependency is required.
- The publish path must be verified on a real deployment with `Test-LanRealtime.ps1` and by checking `outbox_events.published_at`.
- If Sockudo is unreachable, events stay unpublished in the outbox and can be replayed by the owner.
