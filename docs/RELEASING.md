# Releasing the CLI

## 1. Publish a GitHub Release

The version in the root `Cargo.toml` is the single version source. Before a
release, run:

```bash
cargo test --workspace --all-targets
cargo clippy --workspace --all-targets -- -D warnings
```

Commit the version change, then create a matching tag:

```bash
# Example: Cargo.toml contains 0.2.0
git tag -a v0.2.0 -m "Auth2API 0.2.0"
git push origin main v0.2.0
```

`.github/workflows/release.yml` validates the version, tests the workspace,
builds all four targets, creates archives and SHA-256 files, and publishes the
GitHub Release only after every build succeeds. A failed run can be retried
with the manual workflow and the existing tag; do not move a published tag.

## 2. Update the CatVinci Studio Homebrew tap

Auth2API uses a `TAP_DEPLOY_KEY` repository secret backed by a dedicated
write deploy key scoped to `CatVinci-Studio/homebrew-tap`. The release workflow
then calculates the checksums and commits the formula after each successful
release. Without the secret, releasing still succeeds and the tap step is
skipped.

For a manual update, the formula belongs in the separate repository:

```text
https://github.com/CatVinci-Studio/homebrew-tap
└── Formula/auth2api.rb
```

After the first CLI-only release is public, copy
`packaging/homebrew/auth2api.rb.template` there as `Formula/auth2api.rb`.
Replace `VERSION`, `MACOS_ARM64_SHA256`, and `MACOS_X64_SHA256` with the release
version and the values from the attached checksum files. Then run:

```bash
brew install --build-from-source ./Formula/auth2api.rb
auth2api --version
brew uninstall auth2api
brew audit --strict ./Formula/auth2api.rb
```

Commit and push the tap. Users can then install with:

```bash
brew install CatVinci-Studio/tap/auth2api
```

With automation configured, subsequent releases update the formula
unattended. For manual updates, change the version, URLs, and both checksums
after every release.

## 3. Other installation paths

Release users extract the archive and place the binary in `PATH`. Rust users
can install a tagged source build directly:

```bash
cargo install --git https://github.com/CatVinci-Studio/Auth2API auth2api-cli --tag v0.2.0
```

The packages are not currently published to crates.io.
