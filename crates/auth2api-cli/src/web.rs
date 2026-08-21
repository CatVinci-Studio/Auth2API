//! Browser-based control panel served by the CLI on loopback.

use auth2api_core::{auth, config, keys, stats, Config, Server};
use axum::extract::{Json, State};
use axum::http::{HeaderMap, StatusCode};
use axum::middleware::Next;
use axum::response::{Html, IntoResponse, Response};
use axum::routing::{get, post};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine as _};
use rand::RngCore;
use serde::{Deserialize, Serialize};
use serde_json::json;
use std::sync::Arc;
use tokio::sync::Mutex;

const INDEX: &str = include_str!("../../../web/index.html");
const SCRIPT: &str = include_str!("../../../web/app.js");
const STYLE: &str = include_str!("../../../web/style.css");
const ICON: &[u8] = include_bytes!("../../../assets/icon.png");
const TOKEN_HEADER: &str = "x-auth2api-control";

#[derive(Clone)]
struct WebState(Arc<WebInner>);

struct WebInner {
    api: Mutex<Option<Server>>,
    login: Mutex<()>,
    token: String,
    allowed_hosts: Vec<String>,
}

#[derive(Serialize)]
struct Account {
    email: Option<String>,
    account_id: String,
    plan: Option<String>,
}

#[derive(Serialize)]
struct AppStatus {
    signed_in: bool,
    account: Option<Account>,
    running: bool,
    address: Option<String>,
    host: String,
    port: u16,
    models: Vec<String>,
    default_model: String,
    proxy: String,
    open_to_anyone: bool,
    open_host: bool,
    lan_addrs: Vec<LanAddr>,
}

#[derive(Serialize)]
struct LanAddr {
    iface: String,
    ip: String,
}

#[derive(Serialize)]
struct KeyRow {
    id: String,
    name: String,
    secret: String,
    masked: String,
    created_at: i64,
    revoked: bool,
    requests: u64,
    total_tokens: u64,
    last_used: Option<String>,
}

#[derive(Deserialize)]
struct StartRequest {
    port: u16,
    open: bool,
}

#[derive(Deserialize)]
struct IdRequest {
    id: String,
}

#[derive(Deserialize)]
struct CreateKeyRequest {
    #[serde(default)]
    name: String,
}

#[derive(Deserialize)]
struct RenameRequest {
    id: String,
    name: String,
}

#[derive(Deserialize)]
struct UsageRequest {
    hours: Option<i64>,
}

#[derive(Deserialize)]
struct SettingsRequest {
    port: Option<u16>,
    default_model: Option<String>,
    proxy: Option<String>,
}

type WebResult<T> = Result<Json<T>, WebError>;

struct WebError(String);

impl From<String> for WebError {
    fn from(value: String) -> Self {
        Self(value)
    }
}

impl IntoResponse for WebError {
    fn into_response(self) -> Response {
        (
            StatusCode::BAD_REQUEST,
            Json(json!({"error": {"message": self.0}})),
        )
            .into_response()
    }
}

fn random_token() -> String {
    let mut bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut bytes);
    URL_SAFE_NO_PAD.encode(bytes)
}

fn is_tunnel(name: &str) -> bool {
    const TUNNELS: [&str; 7] = ["utun", "tun", "tap", "ppp", "ipsec", "wg", "zt"];
    TUNNELS.iter().any(|prefix| name.starts_with(prefix))
}

fn lan_addrs() -> Vec<LanAddr> {
    let Ok(interfaces) = if_addrs::get_if_addrs() else {
        return Vec::new();
    };
    let mut found: Vec<(u8, LanAddr)> = interfaces
        .into_iter()
        .filter(|interface| !interface.is_loopback() && !is_tunnel(&interface.name))
        .filter_map(|interface| match interface.addr.ip() {
            std::net::IpAddr::V4(ip) if !ip.is_link_local() => Some((
                u8::from(
                    !["en", "et", "wl"]
                        .iter()
                        .any(|prefix| interface.name.starts_with(prefix)),
                ),
                LanAddr {
                    iface: interface.name,
                    ip: ip.to_string(),
                },
            )),
            _ => None,
        })
        .collect();
    found.sort_by_key(|(rank, _)| *rank);
    found.into_iter().map(|(_, address)| address).collect()
}

fn status_of(server: &Option<Server>) -> Result<AppStatus, String> {
    let config = config::load()?;
    let credential = auth::load()?;
    Ok(AppStatus {
        signed_in: credential.is_some(),
        account: credential.map(|credential| Account {
            email: credential.email,
            account_id: credential.account_id,
            plan: credential.plan,
        }),
        running: server.is_some(),
        address: server.as_ref().map(|server| server.addr.to_string()),
        open_to_anyone: !keys::has_any_active(&config)?,
        open_host: !matches!(config.host.as_str(), "127.0.0.1" | "::1" | "localhost"),
        lan_addrs: lan_addrs(),
        host: config.host.clone(),
        port: config.port,
        models: config.models.clone(),
        default_model: config.default_model.clone(),
        proxy: config.proxy.clone(),
    })
}

async fn loopback_host(
    State(state): State<WebState>,
    headers: HeaderMap,
    request: axum::extract::Request,
    next: Next,
) -> Response {
    let host = headers.get("host").and_then(|value| value.to_str().ok());
    if !state
        .0
        .allowed_hosts
        .iter()
        .any(|allowed| Some(allowed.as_str()) == host)
    {
        return StatusCode::FORBIDDEN.into_response();
    }
    next.run(request).await
}

async fn control_auth(
    State(state): State<WebState>,
    headers: HeaderMap,
    request: axum::extract::Request,
    next: Next,
) -> Response {
    let supplied = headers
        .get(TOKEN_HEADER)
        .and_then(|value| value.to_str().ok());
    if supplied != Some(state.0.token.as_str()) {
        return StatusCode::FORBIDDEN.into_response();
    }
    next.run(request).await
}

async fn index(State(state): State<WebState>) -> impl IntoResponse {
    (
        [
            ("cache-control", "no-store"),
            (
                "content-security-policy",
                "default-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'",
            ),
        ],
        Html(INDEX.replace("__CONTROL_TOKEN__", &state.0.token)),
    )
}

async fn script() -> impl IntoResponse {
    (
        [
            ("content-type", "text/javascript; charset=utf-8"),
            ("cache-control", "no-store"),
        ],
        SCRIPT,
    )
}

async fn style() -> impl IntoResponse {
    (
        [
            ("content-type", "text/css; charset=utf-8"),
            ("cache-control", "no-store"),
        ],
        STYLE,
    )
}

async fn icon() -> impl IntoResponse {
    (
        [("content-type", "image/png"), ("cache-control", "no-store")],
        ICON,
    )
}

async fn status(State(state): State<WebState>) -> WebResult<AppStatus> {
    let api = state.0.api.lock().await;
    Ok(Json(status_of(&api)?))
}

async fn login(State(state): State<WebState>) -> WebResult<serde_json::Value> {
    let _guard = state.0.login.lock().await;
    auth::login().await?;
    Ok(Json(json!(null)))
}

async fn logout(State(state): State<WebState>) -> WebResult<AppStatus> {
    auth::logout()?;
    let api = state.0.api.lock().await;
    Ok(Json(status_of(&api)?))
}

async fn start(
    State(state): State<WebState>,
    Json(request): Json<StartRequest>,
) -> WebResult<AppStatus> {
    let mut api = state.0.api.lock().await;
    if api.is_some() {
        return Err(WebError("the server is already running".to_string()));
    }
    let mut config = config::load()?;
    config.port = request.port;
    config.host = if request.open { "0.0.0.0" } else { "127.0.0.1" }.to_string();
    config::save(&config)?;
    *api = Some(auth2api_core::serve(config).await?);
    Ok(Json(status_of(&api)?))
}

async fn stop(State(state): State<WebState>) -> WebResult<AppStatus> {
    let server = state.0.api.lock().await.take();
    if let Some(server) = server {
        server.stop().await;
    }
    let api = state.0.api.lock().await;
    Ok(Json(status_of(&api)?))
}

async fn usage(Json(request): Json<UsageRequest>) -> WebResult<stats::Report> {
    let config = config::load()?;
    Ok(Json(stats::report(
        &stats::read_all()?,
        &config.pricing,
        request.hours,
    )))
}

async fn usage_reset() -> WebResult<serde_json::Value> {
    stats::reset()?;
    Ok(Json(json!(null)))
}

async fn list_keys() -> WebResult<Vec<KeyRow>> {
    let config = config::load()?;
    let report = stats::report(&stats::read_all()?, &config.pricing, None);
    Ok(Json(
        keys::load()?
            .keys
            .into_iter()
            .map(|key| {
                let usage = report.by_key.iter().find(|bucket| bucket.key == key.id);
                KeyRow {
                    masked: key.masked(),
                    requests: usage.map(|bucket| bucket.requests).unwrap_or(0),
                    total_tokens: usage.map(|bucket| bucket.total_tokens).unwrap_or(0),
                    last_used: usage.and_then(|bucket| bucket.last_used.clone()),
                    id: key.id,
                    name: key.name,
                    secret: key.secret,
                    created_at: key.created_at,
                    revoked: key.revoked,
                }
            })
            .collect(),
    ))
}

async fn create_key(Json(request): Json<CreateKeyRequest>) -> WebResult<serde_json::Value> {
    Ok(Json(json!({"secret": keys::create(&request.name)?.secret})))
}

async fn revoke_key(Json(request): Json<IdRequest>) -> WebResult<serde_json::Value> {
    keys::revoke(&request.id)?;
    Ok(Json(json!(null)))
}

async fn delete_key(Json(request): Json<IdRequest>) -> WebResult<serde_json::Value> {
    keys::delete(&request.id)?;
    Ok(Json(json!(null)))
}

async fn rename_key(Json(request): Json<RenameRequest>) -> WebResult<serde_json::Value> {
    keys::rename(&request.id, &request.name)?;
    Ok(Json(json!(null)))
}

async fn save_settings(Json(request): Json<SettingsRequest>) -> WebResult<Config> {
    let mut config = config::load()?;
    if let Some(port) = request.port {
        config.port = port;
    }
    if let Some(model) = request.default_model {
        config.default_model = model;
    }
    if let Some(proxy) = request.proxy {
        config.proxy = proxy;
    }
    config::save(&config)?;
    Ok(Json(config))
}

fn router(state: WebState) -> axum::Router {
    let control = axum::Router::new()
        .route("/status", post(status))
        .route("/login", post(login))
        .route("/logout", post(logout))
        .route("/start", post(start))
        .route("/stop", post(stop))
        .route("/usage", post(usage))
        .route("/usage_reset", post(usage_reset))
        .route("/list_keys", post(list_keys))
        .route("/create_key", post(create_key))
        .route("/revoke_key", post(revoke_key))
        .route("/delete_key", post(delete_key))
        .route("/rename_key", post(rename_key))
        .route("/save_settings", post(save_settings))
        .layer(axum::middleware::from_fn_with_state(
            state.clone(),
            control_auth,
        ));

    axum::Router::new()
        .route("/", get(index))
        .route("/app.js", get(script))
        .route("/style.css", get(style))
        .route("/icon.png", get(icon))
        .nest("/control", control)
        .layer(axum::middleware::from_fn_with_state(
            state.clone(),
            loopback_host,
        ))
        .with_state(state)
}

pub async fn run(port: u16, no_open: bool) -> Result<(), String> {
    let address = format!("127.0.0.1:{port}");
    let listener = tokio::net::TcpListener::bind(&address)
        .await
        .map_err(|error| format!("cannot bind control panel to {address}: {error}"))?;
    let address = listener.local_addr().map_err(|error| error.to_string())?;
    let state = WebState(Arc::new(WebInner {
        api: Mutex::new(None),
        login: Mutex::new(()),
        token: random_token(),
        allowed_hosts: vec![address.to_string(), format!("localhost:{}", address.port())],
    }));
    let url = format!("http://{address}");
    println!("Auth2API control panel: {url}");
    if !no_open && open::that(&url).is_err() {
        println!("Open the URL above in your browser.");
    }

    axum::serve(listener, router(state.clone()))
        .with_graceful_shutdown(async {
            let _ = tokio::signal::ctrl_c().await;
        })
        .await
        .map_err(|error| error.to_string())?;

    if let Some(server) = state.0.api.lock().await.take() {
        server.stop().await;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::Body;
    use axum::http::Request;
    use tower::ServiceExt;

    fn test_state() -> WebState {
        WebState(Arc::new(WebInner {
            api: Mutex::new(None),
            login: Mutex::new(()),
            token: "test-control-token".to_string(),
            allowed_hosts: vec!["127.0.0.1:8790".to_string()],
        }))
    }

    #[tokio::test]
    async fn panel_is_loopback_host_only() {
        let response = router(test_state())
            .oneshot(
                Request::builder()
                    .uri("/")
                    .header("host", "attacker.example")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::FORBIDDEN);
    }

    #[tokio::test]
    async fn control_routes_require_the_page_token() {
        let response = router(test_state())
            .oneshot(
                Request::builder()
                    .method("POST")
                    .uri("/control/status")
                    .header("host", "127.0.0.1:8790")
                    .header("content-type", "application/json")
                    .body(Body::from("{}"))
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::FORBIDDEN);
    }

    #[tokio::test]
    async fn panel_embeds_the_token_and_a_strict_csp() {
        let response = router(test_state())
            .oneshot(
                Request::builder()
                    .uri("/")
                    .header("host", "127.0.0.1:8790")
                    .body(Body::empty())
                    .unwrap(),
            )
            .await
            .unwrap();
        assert_eq!(response.status(), StatusCode::OK);
        assert!(response.headers().get("content-security-policy").is_some());
    }
}
