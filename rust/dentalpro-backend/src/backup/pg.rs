//! PostgreSQL dump and temporary-database restore verification runner.
//!
//! Credentials are passed through `PGPASSWORD` in the child environment, never on
//! the command line, and every temporary verification database is dropped in cleanup.

use std::path::{Path, PathBuf};
use std::process::Command;

use serde::Serialize;
use url::Url;

use crate::backup::crypto::BackupError;

/// Parsed PostgreSQL connection parameters extracted from `DATABASE_URL`.
#[derive(Clone)]
pub struct PgConn {
    pub host: String,
    pub port: u16,
    pub user: String,
    pub password: Option<String>,
    pub database: String,
}

impl std::fmt::Debug for PgConn {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("PgConn")
            .field("host", &self.host)
            .field("port", &self.port)
            .field("user", &self.user)
            .field("password", &self.password.as_ref().map(|_| "[REDACTED]"))
            .field("database", &self.database)
            .finish()
    }
}

impl PgConn {
    /// Reads and parses `DATABASE_URL` from the environment.
    ///
    /// # Errors
    /// Returns [`BackupError::Config`] if the URL is missing or invalid.
    pub fn from_env() -> Result<Self, BackupError> {
        let raw = std::env::var("DATABASE_URL")
            .map_err(|_| BackupError::Config("DATABASE_URL is not set".to_string()))?;
        Self::parse(&raw)
    }

    /// Parses a PostgreSQL connection URL.
    ///
    /// # Errors
    /// Returns [`BackupError::Config`] if the scheme, host, or database is missing.
    pub fn parse(raw: &str) -> Result<Self, BackupError> {
        let parsed = Url::parse(raw.trim())
            .map_err(|_| BackupError::Config("invalid DATABASE_URL".to_string()))?;
        if !matches!(parsed.scheme(), "postgres" | "postgresql") {
            return Err(BackupError::Config(
                "DATABASE_URL must use postgres:// scheme".to_string(),
            ));
        }
        let host = parsed
            .host_str()
            .unwrap_or("127.0.0.1")
            .to_string();
        let port = parsed.port().unwrap_or(5432);
        let user = if parsed.username().is_empty() {
            "postgres".to_string()
        } else {
            percent_decode(parsed.username())
        };
        let password = parsed.password().map(percent_decode);
        let database = parsed.path().trim_start_matches('/').to_string();
        if database.is_empty() {
            return Err(BackupError::Config(
                "DATABASE_URL is missing database name".to_string(),
            ));
        }
        Ok(Self {
            host,
            port,
            user,
            password,
            database,
        })
    }

    fn apply_env(&self, cmd: &mut Command) {
        if let Some(pw) = &self.password {
            cmd.env("PGPASSWORD", pw);
        }
    }
}

fn percent_decode(value: &str) -> String {
    url::form_urlencoded::parse(format!("v={value}").as_bytes())
        .next()
        .map(|(_, v)| v.into_owned())
        .unwrap_or_else(|| value.to_string())
}

/// Summary returned by a non-destructive restore drill into a temporary database.
#[derive(Debug, Clone, Serialize)]
pub struct RestoreDrillReport {
    pub tables_restored: i64,
    pub patients: i64,
    pub visits: i64,
    pub payments: i64,
    pub users: i64,
    pub constraints: i64,
    pub passed: bool,
}

/// Locates a PostgreSQL binary (`pg_dump`, `pg_restore`, or `psql`) on the host.
#[must_use]
pub fn find_pg_tool(name: &str) -> Option<PathBuf> {
    let exe_name = if cfg!(windows) {
        format!("{name}.exe")
    } else {
        name.to_string()
    };

    if let Ok(explicit) = std::env::var("DENTALPRO_PG_BIN") {
        let candidate = Path::new(explicit.trim()).join(&exe_name);
        if candidate.is_file() {
            return Some(candidate);
        }
    }

    if let Some(path_var) = std::env::var_os("PATH") {
        for dir in std::env::split_paths(&path_var) {
            let candidate = dir.join(&exe_name);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    #[cfg(windows)]
    {
        let mut candidates = Vec::new();
        if let Ok(temp) = std::env::var("TEMP") {
            candidates.push(PathBuf::from(temp).join("dp-run").join("pgsql").join("bin"));
        }
        if let Ok(local) = std::env::var("LOCALAPPDATA") {
            candidates.push(
                PathBuf::from(local)
                    .join("DentalProTools")
                    .join("pgsql")
                    .join("bin"),
            );
        }
        candidates.push(PathBuf::from(r"C:\Program Files\PostgreSQL\18\bin"));
        candidates.push(PathBuf::from(r"C:\Program Files\PostgreSQL\17\bin"));
        candidates.push(PathBuf::from(r"C:\Program Files\PostgreSQL\16\bin"));
        for dir in candidates {
            let candidate = dir.join(&exe_name);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    None
}

/// Returns whether `pg_dump`, `pg_restore`, and `psql` are all available locally.
#[must_use]
pub fn pg_tools_available() -> bool {
    find_pg_tool("pg_dump").is_some()
        && find_pg_tool("pg_restore").is_some()
        && find_pg_tool("psql").is_some()
}

/// Dumps the configured PostgreSQL database in custom format to `out_path`.
///
/// # Errors
/// Returns an error if `pg_dump` is missing or exits non-zero.
pub fn dump_database(conn: &PgConn, out_path: &Path) -> Result<(), BackupError> {
    let pg_dump = find_pg_tool("pg_dump")
        .ok_or_else(|| BackupError::DatabaseTool("pg_dump not found on server".to_string()))?;

    let mut cmd = Command::new(pg_dump);
    cmd.args([
        "-h",
        &conn.host,
        "-p",
        &conn.port.to_string(),
        "-U",
        &conn.user,
        "-d",
        &conn.database,
        "--format=custom",
        "--no-owner",
        "--no-privileges",
        "--file",
    ])
    .arg(out_path);
    conn.apply_env(&mut cmd);

    let output = cmd
        .output()
        .map_err(|e| BackupError::DatabaseTool(format!("failed to start pg_dump: {e}")))?;
    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(BackupError::DatabaseTool(format!(
            "pg_dump failed: {}",
            stderr.trim().chars().take(240).collect::<String>()
        )));
    }
    Ok(())
}

/// Runs a non-destructive restore drill into a fresh temporary database and drops
/// it unconditionally before returning.
///
/// # Errors
/// Returns an error if tools are missing, creating/restoring the temp DB fails,
/// or querying verification counts fails.
pub fn verify_restore_to_temp_db(
    conn: &PgConn,
    dump_path: &Path,
) -> Result<RestoreDrillReport, BackupError> {
    let psql = find_pg_tool("psql")
        .ok_or_else(|| BackupError::DatabaseTool("psql not found on server".to_string()))?;
    let pg_restore = find_pg_tool("pg_restore")
        .ok_or_else(|| BackupError::DatabaseTool("pg_restore not found on server".to_string()))?;

    let suffix: u32 = rand::random();
    let temp_db = format!("dentalpro_verify_{suffix:08x}");

    let run_psql = |db_name: &str, sql: &str| -> Result<String, BackupError> {
        let mut cmd = Command::new(&psql);
        cmd.args([
            "-h",
            &conn.host,
            "-p",
            &conn.port.to_string(),
            "-U",
            &conn.user,
            "-d",
            db_name,
            "-v",
            "ON_ERROR_STOP=1",
            "-t",
            "-A",
            "-c",
            sql,
        ]);
        conn.apply_env(&mut cmd);
        let output = cmd
            .output()
            .map_err(|e| BackupError::DatabaseTool(format!("failed to start psql: {e}")))?;
        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(BackupError::DatabaseTool(format!(
                "psql failed: {}",
                stderr.trim().chars().take(240).collect::<String>()
            )));
        }
        Ok(String::from_utf8_lossy(&output.stdout).trim().to_string())
    };

    run_psql("postgres", &format!("DROP DATABASE IF EXISTS \"{temp_db}\" WITH (FORCE)"))?;
    run_psql(
        "postgres",
        &format!("CREATE DATABASE \"{temp_db}\" OWNER \"{}\"", conn.user.replace('"', "")),
    )?;

    let drill_result = (|| -> Result<RestoreDrillReport, BackupError> {
        let mut cmd = Command::new(&pg_restore);
        cmd.args([
            "-h",
            &conn.host,
            "-p",
            &conn.port.to_string(),
            "-U",
            &conn.user,
            "-d",
            &temp_db,
            "--no-owner",
            "--no-privileges",
            "--exit-on-error",
        ])
        .arg(dump_path);
        conn.apply_env(&mut cmd);
        let output = cmd
            .output()
            .map_err(|e| BackupError::DatabaseTool(format!("failed to start pg_restore: {e}")))?;
        if !output.status.success() {
            let stderr = String::from_utf8_lossy(&output.stderr);
            return Err(BackupError::DatabaseTool(format!(
                "pg_restore failed: {}",
                stderr.trim().chars().take(240).collect::<String>()
            )));
        }

        let parse_count = |sql: &str| -> Result<i64, BackupError> {
            let raw = run_psql(&temp_db, sql)?;
            raw.parse::<i64>()
                .map_err(|_| BackupError::DatabaseTool(format!("unexpected count output: {raw}")))
        };

        let tables_restored = parse_count(
            "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'",
        )?;
        let patients = parse_count("SELECT COUNT(*) FROM patients").unwrap_or(0);
        let visits = parse_count("SELECT COUNT(*) FROM clinical_visits").unwrap_or(0);
        let payments = parse_count("SELECT COUNT(*) FROM payments").unwrap_or(0);
        let users = parse_count("SELECT COUNT(*) FROM users").unwrap_or(0);
        let constraints = parse_count(
            "SELECT COUNT(*) FROM pg_constraint c JOIN pg_namespace n ON n.oid = c.connamespace WHERE n.nspname = 'public' AND c.contype IN ('c', 'x')",
        )?;

        Ok(RestoreDrillReport {
            tables_restored,
            patients,
            visits,
            payments,
            users,
            constraints,
            passed: tables_restored >= 20,
        })
    })();

    // Always clean up the temporary database, even when restore fails.
    let _ = run_psql("postgres", &format!("DROP DATABASE IF EXISTS \"{temp_db}\" WITH (FORCE)"));
    drill_result
}
