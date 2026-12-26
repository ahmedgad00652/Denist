//! Full encrypted backups (PostgreSQL + private patient files) and direct
//! Google Drive OAuth 2.0 integration.

pub mod archive;
pub mod crypto;
pub mod google_drive;
pub mod pg;
pub mod runner;
