use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Debug, Clone, Section)]
pub struct Groq {
    #[env("GROQ_API_KEY")]
    pub api_key: Option<String>,
    #[env("GROQ_MODEL")]
    pub model: Option<String>,
    #[env("GROQ_BASE_URL")]
    pub base_url: Option<String>,
}

impl Groq {
    pub fn default_model(&self) -> &str {
        self.model
            .as_deref()
            .filter(|s| !s.is_empty())
            .unwrap_or("llama-3.3-70b-versatile")
    }

    pub fn endpoint(&self) -> &str {
        self.base_url
            .as_deref()
            .filter(|s| !s.is_empty())
            .unwrap_or("https://api.groq.com/openai/v1")
    }
}

#[derive(Debug, Clone, Section)]
pub struct Doku {
    #[env("DOKU_CLIENT_ID")]
    pub client_id: Option<String>,
    #[env("DOKU_SECRET_KEY")]
    pub secret_key: Option<String>,
    #[env("DOKU_ENV")]
    pub env: Option<String>,
}

impl Doku {
    pub fn is_production(&self) -> bool {
        self.env
            .as_deref()
            .is_some_and(|value| value.eq_ignore_ascii_case("production"))
    }
}
