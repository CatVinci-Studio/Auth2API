<p align="center">
  <img src="assets/icon.png" alt="Auth2API" width="120" height="120" />
</p>

<h1 align="center">Auth2API</h1>

<p align="center">
  <strong>把 ChatGPT 订阅转成 OpenAI 兼容 API 的命令行工具。</strong><br>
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

Auth2API 是单个无头 CLI，适合本机、服务器和脚本使用。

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

```bash
auth2api login          # 打开浏览器登录
auth2api keys new zed   # 生成 key，复制它
auth2api serve          # http://127.0.0.1:8787/v1
```

然后把 OpenAI 兼容客户端指过来：

```bash
export OPENAI_BASE_URL=http://127.0.0.1:8787/v1
export OPENAI_API_KEY=sk-a2a-...
```

## 许可

MIT。
