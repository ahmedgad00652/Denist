# ADR 0005: Offline deployment kit with a verifiable manifest

## Status

Accepted

## Context

The clinic network must run with no internet access at runtime. Installation happens on a Mini PC that may also have no internet access, so everything must be prepared on an online PC.

## Decision

- `Prepare-Online.ps1` performs all network work: `cargo vendor` + offline release build, `npm ci` + typecheck + build, Docker image export, copying docs/scripts/skills, and writing `manifest.sha256`.
- The bundle contains the backend binary, vendored crates, `.cargo/config.toml`, static SPA build, Docker image tar, deployment files, and scripts.
- `Install-Offline.ps1` verifies files against the manifest, loads Docker images, generates unique secrets on the server, writes environment files, restricts NTFS permissions, and configures the hosts file and firewall.
- The SPA has no CDN or remote font/script references; runtime config is a same-origin `realtime-config.json`.
- Frontend `npm install` was performed to create `package-lock.json`; `pusher-js` is a direct dependency.

## Consequences

- No runtime download is needed on the clinic LAN.
- The online preparation PC needs Rust 1.99+, Node.js, npm, and Docker.
- The bundle manifest detects corruption during copy; it is not a code signature.
