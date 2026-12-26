use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::time::Timestamp;

/// DentalPro has exactly two roles. There is no admin role.
pub const ROLE_OWNER: &str = "doctor_owner";
pub const ROLE_RECEPTION: &str = "reception";

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: u64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    #[default]
    pub role: String,
    #[default]
    pub is_active: bool,
    pub last_login_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl User {
    pub fn is_owner(&self) -> bool {
        self.role == ROLE_OWNER
    }

    pub fn is_reception(&self) -> bool {
        self.role == ROLE_RECEPTION
    }

    /// Active staff may use the clinic API. Inactive accounts are refused
    /// after login by the auth handlers and by the channel callbacks.
    pub fn is_staff(&self) -> bool {
        self.is_active && (self.is_owner() || self.is_reception())
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn owner(self) -> Self {
        self.state(|user, _| user.role(ROLE_OWNER.to_string()).is_active(true))
    }

    pub fn receptionist(self) -> Self {
        self.state(|user, _| user.role(ROLE_RECEPTION.to_string()).is_active(true))
    }

    pub fn inactive(self) -> Self {
        self.state(|user, _| user.is_active(false))
    }
}
