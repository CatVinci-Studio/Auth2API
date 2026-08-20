<p align="center">
  <img src="assets/icon.png" alt="Auth2API" width="120" height="120" />
</p>

<h1 align="center">Auth2API</h1>

<p align="center">
  <strong>一个带本地网页控制台的 CLI，把 ChatGPT 订阅转成 OpenAI 兼容 API。</strong><br>
  用账号登录，得到 <code>http://127.0.0.1:8787/v1</code>。token 从订阅里出，不产生 API key 账单。
</p>

<p align="center">
  <a href="https://github.com/CatVinci-Studio/Auth2API/releases/latest"><strong>下载</strong></a> ·
  <a href="./docs/GUIDE.zh.md">文档</a> ·
  <a href="./README.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/CatVinci-Studio/Auth2API/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/CatVinci-Studio/Auth2API"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey">
  <a href="./LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-yellow"></a>
</p>

---

Auth2API 是单个 CLI 二进制，内嵌本地网页控制台；既适合日常使用，也能在服务器和脚本中无头运行。

## 安装

### Homebrew（macOS，推荐）

```bash
brew install CatVinci-Studio/tap/auth2api
```

也可以先添加 CatVinci Studio 的 tap：

```bash
brew tap CatVinci-Studio/tap
brew install auth2api
```

> Homebrew Formula 会在首个 CLI Release 发布后加入
> [CatVinci-Studio/homebrew-tap](https://github.com/CatVinci-Studio/homebrew-tap)。

### GitHub Releases

从 [Releases](https://github.com/CatVinci-Studio/Auth2API/releases/latest) 下载对应压缩包：

| 平台 | 文件 |
|---|---|
| macOS Apple Silicon | `auth2api-macos-arm64.tar.gz` |
| macOS Intel | `auth2api-macos-x64.tar.gz` |
| Windows x64 | `auth2api-windows-x64.zip` |
| Linux x64 | `auth2api-linux-x64.tar.gz` |

解压后把 `auth2api`（Windows 为 `auth2api.exe`）放入 `PATH`。每个压缩包旁边都附有 `.sha256` 校验文件。

### 从源码安装

```bash
cargo install --git https://github.com/CatVinci-Studio/Auth2API auth2api-cli
```

## 用法

直接运行会打开本地控制台，登录、服务开关、API Key、设置和用量都可以在网页中操作：

```bash
auth2api                 # http://127.0.0.1:8790
auth2api web --no-open   # 只打印地址，不自动打开浏览器
```

服务器和脚本仍可使用纯命令行模式：

```bash
auth2api login
auth2api keys new zed
auth2api serve           # http://127.0.0.1:8787/v1
```

然后把 OpenAI 兼容客户端指过来：

```bash
export OPENAI_BASE_URL=http://127.0.0.1:8787/v1
export OPENAI_API_KEY=sk-a2a-...
```

## 许可

MIT。
