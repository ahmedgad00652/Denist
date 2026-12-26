use laravel::auth::Auth;
use laravel::db;
use laravel::hash::Password;
use laravel::model::create;
use laravel::prelude::*;
use laravel::rate_limit::Limit;
use serde_json::{Value, json};

use crate::http::handlers::common::{audit, money, public_user, require_owner};
use crate::models::{ROLE_OWNER, ROLE_RECEPTION, User};

#[laravel::input]
#[validate(anyone)]
pub struct SetupInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required, email, max_length(255))]
    pub email: String,
    #[validate(required, min_length(12), max_length(200))]
    pub password: Password,
    #[validate(required, max_length(160))]
    pub clinic_name: String,
    pub doctor_name: Option<String>,
    pub consultation_fee: Option<String>,
}

#[laravel::input]
#[validate(anyone)]
pub struct LoginInput {
    #[validate(required, email, max_length(255))]
    pub email: String,
    #[validate(required)]
    pub password: Password,
}

/// Public: tells the login page whether the one-time owner setup is still needed.
pub async fn setup_status() -> laravel::Result<Json<Value>> {
    let owners: i64 = db::query!(
        "SELECT COUNT(*)::bigint AS c FROM users WHERE role = 'doctor_owner'"
    )
    .scalar::<i64>()
    .await?
    .unwrap_or(0);
    let clinic_name: Option<String> =
        db::query!("SELECT clinic_name FROM clinic_settings WHERE id = 1")
            .scalar::<String>()
            .await?;

    Ok(Json(json!({
        "needs_setup": owners == 0,
        "clinic_name": clinic_name,
    })))
}

/// One-time first-run flow. Creates the owner doctor and clinic settings,
/// then signs the owner in. Refuses to run once an owner exists.
pub async fn setup(
    auth: Auth<User>,
    Valid(input): Valid<SetupInput>,
) -> laravel::Result<Json<Value>> {
    let name = input.name.trim().to_string();
    let email = input.email.trim().to_lowercase();
    let clinic_name = input.clinic_name.trim().to_string();
    let doctor_name = input
        .doctor_name
        .clone()
        .map(|value| value.trim().to_string())
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| name.clone());
    let fee_text = input
        .consultation_fee
        .clone()
        .unwrap_or_else(|| "0".to_string());
    let fee = money(&fee_text, "consultation_fee")?;
    let password = input.password;

    let owner = db::transaction(async |_tx| {
        db::query!("SELECT pg_advisory_xact_lock(918273)")
            .statement()
            .await?;

        let owners: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM users WHERE role = 'doctor_owner'"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if owners > 0 {
            laravel::abort!(409, "DentalPro is already set up.");
        }

        let user = create!(User {
            name: &name,
            email: &email,
            password: &password,
            role: ROLE_OWNER,
        })
        .await?;

        db::query!(
            "INSERT INTO clinic_settings (id, clinic_name, doctor_name, consultation_fee)
             VALUES (1, {clinic_name}, {doctor_name}, {fee})
             ON CONFLICT (id) DO UPDATE SET clinic_name = EXCLUDED.clinic_name,
                 doctor_name = EXCLUDED.doctor_name, consultation_fee = EXCLUDED.consultation_fee"
        )
        .insert()
        .await?;

        audit(
            &user,
            "clinic.setup",
            "clinic_settings",
            "1",
            json!({ "clinic_name": clinic_name, "doctor_name": doctor_name }),
        )
        .await?;

        Ok(user)
    })
    .await?;

    auth.login(&owner).await?;

    Ok(Json(json!({ "user": public_user(&owner) })))
}

/// Email + password login. Five attempts per minute per email and IP.
pub async fn login(auth: Auth<User>, Valid(input): Valid<LoginInput>) -> laravel::Result<Json<Value>> {
    let email = input.email.trim().to_lowercase();
    let user = auth
        .attempt(&email, &input.password)
        .throttle(Limit::per_minute(5))
        .await?;

    if !user.is_active {
        auth.logout().await?;
        laravel::abort!(403, "This account is disabled.");
    }

    let user_id = user.id as i64;
    db::query!("UPDATE users SET last_login_at = now() WHERE id = {user_id}")
        .update()
        .await?;

    Ok(Json(json!({ "user": public_user(&user) })))
}

pub async fn logout(auth: Auth<User>, Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    audit(&user, "auth.logout", "user", &user.id.to_string(), json!({})).await?;
    auth.logout().await?;

    Ok(Json(json!({ "ok": true })))
}

pub async fn me(Authenticated(user): Authenticated<User>) -> Json<Value> {
    Json(json!({ "user": public_user(&user) }))
}

/// Owner-only account management. Supports one owner doctor and one or more
/// receptionist accounts for the same clinic.
#[laravel::input]
#[validate(authenticated)]
pub struct NewStaffInput {
    #[validate(required, max_length(120))]
    pub name: String,
    #[validate(required, email, max_length(255))]
    pub email: String,
    #[validate(required, min_length(12), max_length(200))]
    pub password: Password,
    #[validate(required)]
    pub role: String,
}

pub async fn users_index(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    let rows = db::query!(
        "SELECT id, name, email, role, is_active,
                to_char(last_login_at AT TIME ZONE 'UTC', 'YYYY-MM-DD\"T\"HH24:MI:SS\"Z\"') AS last_login_at
         FROM users ORDER BY id"
    )
    .select()
    .await?;

    let data: Vec<Value> = rows
        .iter()
        .map(|row| {
            json!({
                "id": row.try_get::<i64>("id").unwrap_or(0),
                "name": row.try_get::<String>("name").unwrap_or_default(),
                "email": row.try_get::<String>("email").unwrap_or_default(),
                "role": row.try_get::<String>("role").unwrap_or_default(),
                "is_active": row.try_get::<bool>("is_active").unwrap_or(false),
                "last_login_at": row.try_get::<Option<String>>("last_login_at").unwrap_or(None),
            })
        })
        .collect();

    Ok(Json(json!({ "data": data })))
}

pub async fn users_store(
    Authenticated(user): Authenticated<User>,
    Valid(input): Valid<NewStaffInput>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    if input.role != ROLE_RECEPTION {
        laravel::abort!(422, "Only receptionist accounts can be added. The owner doctor is unique.");
    }
    let name = input.name.trim().to_string();
    let email = input.email.trim().to_lowercase();
    let password = input.password;

    let created = db::transaction(async |_tx| {
        let exists: i64 = db::query!(
            "SELECT COUNT(*)::bigint AS c FROM users WHERE lower(email) = {email}"
        )
        .scalar::<i64>()
        .await?
        .unwrap_or(0);
        if exists > 0 {
            laravel::abort!(409, "An account with this email already exists.");
        }
        let staff = create!(User {
            name: &name,
            email: &email,
            password: &password,
            role: ROLE_RECEPTION,
        })
        .await?;
        audit(&user, "user.created", "user", &staff.id.to_string(), json!({ "role": ROLE_RECEPTION })).await?;
        Ok(staff)
    })
    .await?;

    Ok(Json(json!({ "user": public_user(&created) })))
}

pub async fn users_deactivate(
    Authenticated(user): Authenticated<User>,
    Params(id): Params<i64>,
) -> laravel::Result<Json<Value>> {
    require_owner(&user)?;
    if user.id as i64 == id {
        laravel::abort!(422, "You cannot disable your own owner account.");
    }
    let updated = db::query!(
        "UPDATE users SET is_active = false, remember_token = NULL, updated_at = now()
         WHERE id = {id} AND role = 'reception'"
    )
    .update()
    .await?;
    if updated == 0 {
        laravel::abort!(404, "Receptionist account not found.");
    }
    audit(&user, "user.deactivated", "user", &id.to_string(), json!({ "is_active": false })).await?;

    Ok(Json(json!({ "ok": true })))
}
