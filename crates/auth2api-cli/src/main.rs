//! The Auth2API terminal shell. Run with no command it signs in (once) and
//! serves the API; the subcommands manage keys and read the numbers.
//! Everything here is presentation - the behaviour lives in `auth2api-core`;
//! this crate only parses commands and renders output.

mod render;

use auth2api_core::{auth, config, keys, stats, Config};
use clap::{Parser, Subcommand};

#[derive(Parser)]
#[command(
    name = "auth2api",
    version,
    about = "Sign in with a ChatGPT account and serve it as a local OpenAI-compatible API"
)]
#[command(args_conflicts_with_subcommands = true)]
struct Cli {
    #[command(subcommand)]
    command: Option<Command>,
    /// With no command: sign in if needed, then run the API server.
    #[command(flatten)]
    serve: ServeArgs,
}

#[derive(Subcommand)]
enum Command {
    /// Sign in with ChatGPT in your browser.
    Login,
    /// Forget the stored ChatGPT credential.
    Logout,
    /// Show who is signed in and where the files live.
    Status,
    /// The older spelling of running the server, kept so existing scripts
    /// and service files keep working: serves without ever opening a browser.
    #[command(hide = true)]
    Serve(ServeArgs),
    /// Print the guide written for AI agents (endpoints, limits, setup).
    Guide,
    /// List the API keys clients must present; `keys new` adds one.
    Keys {
        #[command(subcommand)]
        action: Option<KeyAction>,
    },
    /// Show token usage and when the server gets used.
    Stats(StatsArgs),
}

#[derive(Subcommand)]
enum KeyAction {
    /// List every key, with how much each one has used.
    List,
    /// Mint a new key and print it.
    New {
        /// A label to recognise it by later, e.g. "zed" or "phone".
        name: Option<String>,
    },
    /// Remove a key; it stops working immediately.
    Delete { id: String },
}

#[derive(clap::Args, Default)]
struct ServeArgs {
    /// Address to bind. Anything other than loopback also requires an API key.
    #[arg(long)]
    host: Option<String>,
    /// Port to listen on (default 8787).
    #[arg(long)]
    port: Option<u16>,
    /// Upstream proxy URL (http://, https://, socks5://).
    #[arg(long)]
    proxy: Option<String>,
    /// Model used when a client requests one this login cannot serve.
    #[arg(long)]
    model: Option<String>,
}

#[derive(clap::Args)]
struct StatsArgs {
    /// Only count the last N hours. Omit for everything on record.
    #[arg(long)]
    hours: Option<i64>,
    /// Print the raw report as JSON.
    #[arg(long)]
    json: bool,
}

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "auth2api_core=warn,tower_http=warn".into()),
        )
        .with_target(false)
        .init();

    let cli = Cli::parse();
    let result = match cli.command {
        Some(Command::Login) => cmd_login().await,
        Some(Command::Logout) => cmd_logout(),
        Some(Command::Status) => cmd_status(),
        Some(Command::Keys { action }) => cmd_keys(action),
        Some(Command::Stats(args)) => cmd_stats(args),
        Some(Command::Serve(args)) => cmd_serve(args).await,
        Some(Command::Guide) => {
            print!("{AI_GUIDE}");
            Ok(())
        }
        None => cmd_start(cli.serve).await,
    };

    if let Err(message) = result {
        eprintln!("\nerror: {message}");
        std::process::exit(1);
    }
}

fn apply_overrides(mut config: Config, args: &ServeArgs) -> Config {
    if let Some(host) = &args.host {
        config.host = host.clone();
    }
    if let Some(port) = args.port {
        config.port = port;
    }
    if let Some(proxy) = &args.proxy {
        config.proxy = proxy.clone();
    }
    if let Some(model) = &args.model {
        config.default_model = model.clone();
    }
    config
}

/// The guide for AI agents, embedded so `auth2api guide` works offline and
/// always matches the binary that printed it.
const AI_GUIDE: &str = include_str!("../../../llms.txt");

async fn login_and_report() -> Result<(), String> {
    let cred = auth::login().await?;
    println!("\nSigned in.");
    if let Some(email) = &cred.email {
        println!("  account : {email}");
    }
    println!("  id      : {}", cred.account_id);
    if let Some(plan) = &cred.plan {
        println!("  plan    : {plan}");
    }
    println!("  stored  : {}", auth::auth_path()?.display());
    Ok(())
}

async fn cmd_login() -> Result<(), String> {
    login_and_report().await?;
    println!("\nRun `auth2api` to start the local API.");
    Ok(())
}

/// The whole product in one command: sign in if there is no credential yet,
/// then serve.
async fn cmd_start(args: ServeArgs) -> Result<(), String> {
    if auth::load()?.is_none() {
        // The proxy has to be in place before the token exchange, not just
        // before serving - a user who needs one needs it for the login too.
        let config = apply_overrides(config::load()?, &args);
        auth2api_core::upstream::http::set_proxy(Some(config.proxy))?;
        login_and_report().await?;
        println!();
    }
    cmd_serve(args).await
}

fn cmd_logout() -> Result<(), String> {
    if auth::logout()? {
        println!("Signed out - the stored credential was deleted.");
    } else {
        println!("Not signed in; nothing to do.");
    }
    Ok(())
}

fn cmd_status() -> Result<(), String> {
    let config = config::load()?;
    match auth::load()? {
        Some(cred) => {
            let remaining = (cred.expires - auth::pkce::now_ms()) / 60_000;
            println!("Signed in.");
            if let Some(email) = &cred.email {
                println!("  account       : {email}");
            }
            println!("  id            : {}", cred.account_id);
            if let Some(plan) = &cred.plan {
                println!("  plan          : {plan}");
            }
            // A negative number here is normal, not a problem: the token is
            // refreshed on demand at request time.
            println!("  access token  : {remaining} min until refresh");
        }
        None => println!("Not signed in. Run `auth2api login`."),
    }

    let active = keys::load()?.keys.iter().filter(|k| !k.revoked).count();
    println!("  config        : {}", config::config_path()?.display());
    println!("  keys          : {}", keys::keys_path()?.display());
    println!("  usage log     : {}", stats::log_path()?.display());
    println!("  would bind    : http://{}:{}", config.host, config.port);
    println!(
        "  api keys      : {}",
        match (active, config.api_key.is_empty()) {
            (0, true) => "none - the server accepts any local caller".to_string(),
            (0, false) => "1 (the legacy key in config.toml)".to_string(),
            (n, true) => format!("{n} active"),
            (n, false) => format!("{n} active, plus the legacy key in config.toml"),
        }
    );
    Ok(())
}

fn cmd_keys(action: Option<KeyAction>) -> Result<(), String> {
    match action.unwrap_or(KeyAction::List) {
        KeyAction::List => {
            let store = keys::load()?;
            if store.keys.is_empty() {
                println!("No API keys yet. Create one with `auth2api keys new <name>`.");
                println!(
                    "\nUntil then the server accepts any caller that can reach it, which is \
                     only safe on 127.0.0.1."
                );
                return Ok(());
            }
            let report = stats::report(&stats::read_all()?, &config::load()?.pricing, None);
            render::key_table(&store.keys, &report);
        }
        KeyAction::New { name } => {
            let had_none = !keys::has_any_active(&config::load()?)?;
            let key = keys::create(name.as_deref().unwrap_or(""))?;
            println!("Created key \"{}\" ({})\n", key.name, key.id);
            println!("  {}\n", key.secret);
            println!("`auth2api keys` prints it again.");
            if had_none {
                // Going from zero keys to one flips the server from open to
                // authenticated, which will break any client already pointed
                // at it. Better said now than discovered as a 401.
                println!(
                    "\nNote: this was your first key, so the server now requires one. \
                     Any client already pointed at it needs this key added."
                );
            }
        }
        KeyAction::Delete { id } => {
            keys::delete(&id)?;
            println!("Deleted {id}. It no longer works.");
        }
    }
    Ok(())
}

async fn cmd_serve(args: ServeArgs) -> Result<(), String> {
    let config = apply_overrides(config::load()?, &args);

    if auth::load()?.is_none() {
        eprintln!("warning: not signed in - requests will fail until you run `auth2api login`.\n");
    }
    let open_to_all = !keys::has_any_active(&config)?;
    let model = config.default_model.clone();

    let server = auth2api_core::serve(config).await?;
    let base = format!("http://{}/v1", server.addr);
    println!("Auth2API is running. Point any OpenAI-compatible client at it:\n");
    println!("  OPENAI_BASE_URL={base}");
    if open_to_all {
        println!("  OPENAI_API_KEY=anything        (no key required on this machine)");
    } else {
        println!("  OPENAI_API_KEY=sk-a2a-...      (`auth2api keys` prints yours)");
    }
    println!("  model: {model}");
    println!("\nTry it:\n");
    println!("  curl {base}/chat/completions \\");
    if !open_to_all {
        println!("    -H 'Authorization: Bearer sk-a2a-...' \\");
    }
    println!("    -H 'Content-Type: application/json' \\");
    println!(
        "    -d '{{\"model\":\"{model}\",\"messages\":[{{\"role\":\"user\",\"content\":\"hi\"}}]}}'"
    );
    println!("\nCtrl-C to stop. `auth2api guide` prints the full reference for AI agents.");

    let _ = tokio::signal::ctrl_c().await;
    println!("\nShutting down.");
    server.stop().await;
    Ok(())
}

fn cmd_stats(args: StatsArgs) -> Result<(), String> {
    let config = config::load()?;
    let report = stats::report(&stats::read_all()?, &config.pricing, args.hours);

    if args.json {
        println!(
            "{}",
            serde_json::to_string_pretty(&report).map_err(|e| e.to_string())?
        );
        return Ok(());
    }

    if report.totals.requests == 0 {
        println!(
            "No requests recorded yet ({}).",
            stats::log_path()?.display()
        );
        return Ok(());
    }
    render::report(&report, args.hours);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cli_flags_win_over_the_config_file() {
        let config = Config {
            port: 1111,
            default_model: "from-file".into(),
            ..Default::default()
        };
        let merged = apply_overrides(
            config,
            &ServeArgs {
                port: Some(2222),
                ..Default::default()
            },
        );
        assert_eq!(merged.port, 2222);
        // Untouched flags must not clobber the file's values.
        assert_eq!(merged.default_model, "from-file");
    }
}
