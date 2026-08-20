# 发布 CLI

## 1. 准备版本

工作区版本只有一个来源：根目录 `Cargo.toml` 中的 `workspace.package.version`。
发布前执行：

```bash
cargo test --workspace --all-targets
cargo clippy --workspace --all-targets -- -D warnings
```

提交版本修改后创建与 Cargo 版本完全一致的标签：

```bash
# 例：Cargo.toml 中为 0.2.0
git tag -a v0.2.0 -m "Auth2API 0.2.0"
git push origin main v0.2.0
```

`.github/workflows/release.yml` 会：

1. 校验标签与 Cargo 版本一致；
2. 运行测试和 Clippy；
3. 构建 macOS arm64/x64、Windows x64 和 Linux x64；
4. 生成 `.tar.gz`/`.zip` 以及 SHA-256 文件；
5. 所有平台成功后公开 GitHub Release。

任一平台失败都不会发布不完整的 Release。失败后可以在 Actions 页面使用
`workflow_dispatch`，填入原标签重试，不要移动已经公开的标签。

## 2. 更新 CatVinci Studio Homebrew Tap

Auth2API 使用 `TAP_DEPLOY_KEY` 仓库 Secret，通过只授权
`CatVinci-Studio/homebrew-tap` 的独立写入 Deploy Key 更新 Formula。配置后，每次 GitHub
Release 成功发布，工作流都会自动计算 checksum 并提交 Formula。

如果没有配置该 Secret，Release 仍会正常发布，但 Homebrew 更新步骤会跳过。这时可以按下面
方式手动更新。

Formula 放在独立仓库：

```text
https://github.com/CatVinci-Studio/homebrew-tap
└── Formula/auth2api.rb
```

首个 CLI-only Release 发布后：

```bash
git clone https://github.com/CatVinci-Studio/homebrew-tap.git
cd homebrew-tap
mkdir -p Formula
cp ../Auth2API/packaging/homebrew/auth2api.rb.template Formula/auth2api.rb
```

在 GitHub Release 的 `.sha256` 文件中取得两个 macOS 压缩包的 SHA-256，将模板里的：

- `VERSION`
- `MACOS_ARM64_SHA256`
- `MACOS_X64_SHA256`

替换成真实值，然后测试：

```bash
brew install --build-from-source ./Formula/auth2api.rb
auth2api --version
brew uninstall auth2api
brew audit --strict ./Formula/auth2api.rb
```

提交并推送 tap 后，用户即可安装：

```bash
brew install CatVinci-Studio/tap/auth2api
```

使用自动化后，后续发布不需要手动改 Formula。若采用手动流程，则每次发布都要更新版本、
下载 URL 和两个 SHA-256。不要在 Release 发布前填写 checksum，因为 GitHub 上还不存在最终
压缩包。

## 3. 其他安装方式

GitHub Releases 用户解压对应文件并把二进制放入 `PATH`。有 Rust 的用户也可以执行：

```bash
cargo install --git https://github.com/CatVinci-Studio/Auth2API auth2api-cli --tag v0.2.0
```

目前没有发布到 crates.io；如果以后发布，需要先确认包名可用，并为 core/CLI 配置 crates.io
所需的版本依赖，而不能只使用 workspace path dependency。
