<p align="center">
  <img src="assets/icon.png" alt="Auth2API" width="120" height="120" />
</p>

<h1 align="center">Auth2API</h1>

<p align="center">
  <strong>一条命令，把 ChatGPT 登录变成 OpenAI 兼容 API。</strong><br>
  运行 <code>auth2api</code>，登录，得到 <code>http://127.0.0.1:8787/v1</code>。token 从订阅里出，不产生 API key 账单。
</p>

<p align="center">
  <a href="https://github.com/CatVinci-Studio/Auth2API/releases/latest"><strong>下载</strong></a> ·
  <a href="./docs/GUIDE.zh.md">文档</a> ·
  <a href="./llms.txt">给 AI 看的文档</a> ·
  <a href="./README.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/CatVinci-Studio/Auth2API/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/CatVinci-Studio/Auth2API"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows%20%7C%20Linux-lightgrey">
  <a href="./LICENSE"><img alt="license" src="https://img.shields.io/badge/license-MIT-yellow"></a>
</p>

---

Auth2API 是单个终端程序。没有窗口，没有控制台页面，也不需要配置。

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
auth2api
```

第一次运行会打开浏览器登录 ChatGPT；登录后 API 就在 `http://127.0.0.1:8787/v1` 上，
按 Ctrl-C 停止。之后再运行不需要重新登录。把 OpenAI 兼容客户端指过来：

```bash
export OPENAI_BASE_URL=http://127.0.0.1:8787/v1
export OPENAI_API_KEY=anything
```

大多数人只需要这些。其余都是可选的：

```bash
auth2api --port 9000     # 换端口
auth2api keys new zed    # 要求 API key（共享到局域网时必须）
auth2api stats           # 查看 token 用量
auth2api serve           # 只启动服务，绝不打开浏览器（服务器用）
```

## 让 AI 来用

[`llms.txt`](./llms.txt) 是专门写给 AI 读的完整说明：接口、与官方 OpenAI API 的差异、
排错方法。`auth2api guide` 会把它打印出来，所以可以直接对你的 AI 说：

> 运行 `auth2api guide`，然后用这个本地 API 完成任务。

## 许可

MIT。
