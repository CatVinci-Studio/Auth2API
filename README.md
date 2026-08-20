<p align="center">
  <img src="assets/icon.png" alt="Auth2API" width="120" height="120" />
</p>

<h1 align="center">Auth2API</h1>

<p align="center">
  <strong>A CLI with a local browser control panel that turns ChatGPT into an OpenAI-compatible API.</strong><br>
  Sign in with your account, get <code>http://127.0.0.1:8787/v1</code>. Tokens come out of the
  subscription, not an API-key bill.
</p>

<p align="center">
  <a href="https://github.com/CatVinci-Studio/Auth2API/releases/latest"><strong>Download</strong></a> ·
  <a href="./docs/GUIDE.md">Docs</a> ·
  <a href="./README.zh.md">中文</a>
</p>

<p align="center">
  <a href="https://github.com/CatVinci-Studio/Auth2API/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/CatVinci-Studio/Auth2API"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey">
  <a href="./LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-yellow"></a>
</p>

---

Auth2API is one CLI binary with an embedded local control panel. It also runs headlessly on servers and in scripts.

## Install

### Homebrew (macOS, recommended)

```bash
brew install CatVinci-Studio/tap/auth2api
```

Or tap CatVinci Studio first:

```bash
brew tap CatVinci-Studio/tap
brew install auth2api
```

> The formula will be added to
> [CatVinci-Studio/homebrew-tap](https://github.com/CatVinci-Studio/homebrew-tap)
> after the first CLI-only release is published.

### GitHub Releases

Download the archive for your platform from
[Releases](https://github.com/CatVinci-Studio/Auth2API/releases/latest):

| Platform | Archive |
|---|---|
| macOS Apple Silicon | `auth2api-macos-arm64.tar.gz` |
| macOS Intel | `auth2api-macos-x64.tar.gz` |
| Windows x64 | `auth2api-windows-x64.zip` |
| Linux x64 | `auth2api-linux-x64.tar.gz` |

Extract `auth2api` (`auth2api.exe` on Windows) into a directory in `PATH`. A
`.sha256` checksum is attached beside every archive.

### Build from source

```bash
cargo install --git https://github.com/CatVinci-Studio/Auth2API auth2api-cli
```

## Use

Run it with no arguments to open the local control panel. Sign-in, server
controls, API keys, settings, and usage all live in the browser:

```bash
auth2api                 # http://127.0.0.1:8790
auth2api web --no-open   # print the URL without opening a browser
```

The headless commands remain available for servers and scripts:

```bash
auth2api login
auth2api keys new zed
auth2api serve           # http://127.0.0.1:8787/v1
```

Then point anything OpenAI-compatible at it:

```bash
export OPENAI_BASE_URL=http://127.0.0.1:8787/v1
export OPENAI_API_KEY=sk-a2a-...
```

## License

MIT.
