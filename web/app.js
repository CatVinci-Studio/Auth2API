// Auth2API browser control panel. It is embedded in the CLI binary and talks
// only to the loopback control server that served this page.

const controlToken = document.querySelector('meta[name="auth2api-control-token"]').content;
const $ = (id) => document.getElementById(id);

const messages = {
  en: {
    "gate.eyebrow": "LOCAL OPENAI-COMPATIBLE API", "gate.copy": "Sign in with your ChatGPT account, then manage the local API, client keys, models, and usage from this browser page.", "gate.login": "Sign in with ChatGPT", "gate.privacy": "The control panel and credentials stay on this machine.",
    "header.subtitle": "Local control panel", "header.logout": "Sign out", "header.account": "ChatGPT account", "unit.tokens": "tokens", "unit.requests": "requests", "guide.start": "Start the API", "guide.startHelp": "Use the service button below.", "guide.key": "Create an access key", "guide.keyHelp": "Recommended locally and required for LAN access.", "guide.connect": "Connect your client", "guide.connectHelp": "Copy the base URL and access key.",
    "service.eyebrow": "SERVICE", "service.title": "OpenAI-compatible API", "service.copy": "Start the API and copy its base URL into your editor, SDK, or application.", "service.network": "Network access", "service.local": "This machine", "service.lan": "Local network", "service.port": "API port", "service.portHelp": "Changing this while running restarts the API.", "service.baseUrl": "Base URL", "service.copyUrl": "Copy URL",
    "keys.eyebrow": "ACCESS", "keys.title": "Access keys", "keys.copy": "Give each editor, device, or integration its own key. You can then revoke one client without affecting the others.", "keys.new": "+ New key", "keys.name": "Name", "keys.key": "Key", "keys.usage": "Usage", "keys.actions": "Actions", "keys.note": "With no keys, loopback requests are accepted without authentication. Sharing on the local network always requires at least one active key.",
    "settings.eyebrow": "SETTINGS", "settings.title": "Model and network", "settings.copy": "Choose the model used by default and, only when needed, a network proxy.", "settings.model": "Model used by default", "settings.modelHelp": "Used when a client does not choose an available model.", "settings.proxy": "Network proxy (optional)", "settings.proxyPlaceholder": "Example: http://127.0.0.1:7890", "settings.proxyHelp": "Leave this empty unless your network requires a proxy to reach ChatGPT.", "settings.persist": "These choices are remembered for future launches.", "settings.save": "Save changes",
    "usage.eyebrow": "USAGE", "usage.title": "Requests and tokens", "usage.copy": "Local accounting from completed API requests. Equivalent cost is a comparison, not a charge.", "usage.range": "Time range", "usage.all": "All time", "usage.day": "Last 24 hours", "usage.week": "Last 7 days", "usage.month": "Last 30 days", "usage.reset": "Reset usage", "usage.byDay": "Tokens by day", "usage.byHour": "Tokens by hour of day",
    "state.running": "Running", "state.stopped": "Stopped", "state.start": "Start API", "state.stop": "Stop API", "state.noKey": "No client key required", "state.keyRequired": "Client API key required", "state.model": "Default model: {model}",
    "scope.localHelp": "Only applications on this computer can connect.", "scope.lanHelp": "Other devices can connect through {host}. An active client API key is required.", "scope.noAddress": "Network mode is selected, but no reachable local network address was found.",
    "key.empty": "No client keys yet. Local applications can currently connect without authentication.", "key.copy": "Copy full key", "key.revoked": "Key revoked", "key.revoke": "Revoke key but keep its usage history", "key.delete": "Permanently delete key", "key.rename": "Double-click to rename", "key.placeholder": "Key name", "key.revokeConfirm": "Revoke “{name}”? Existing clients using it will stop working.", "key.deleteConfirm": "Permanently delete “{name}”? Its historical usage will lose this name.",
    "stats.total": "Total tokens", "stats.input": "Input tokens", "stats.output": "Output tokens", "stats.cost": "Equivalent API cost", "stats.requests": "{requests} requests · {failed} failed", "stats.cached": "{tokens} cached", "stats.reasoning": "{tokens} reasoning", "stats.byKey": "Usage by client key", "stats.byModel": "Usage by model", "stats.noPrice": "No prices set in config.toml", "stats.costHint": "Equivalent list price, not a charge", "stats.req": "{requests} req", "stats.resetConfirm": "Delete the complete local usage log? This cannot be undone.",
    "common.collapse": "Collapse section", "common.expand": "Expand section", "common.copyFirst": "Start the API before copying its URL"
  },
  zh: {
    "gate.eyebrow": "本地 OPENAI 兼容 API", "gate.copy": "登录 ChatGPT 账号，然后在这个网页中管理本地 API、客户端密钥、模型和用量。", "gate.login": "使用 ChatGPT 登录", "gate.privacy": "控制台和凭证始终保存在这台设备上。",
    "header.subtitle": "本地控制台", "header.logout": "退出登录", "header.account": "ChatGPT 账号", "unit.tokens": "Token", "unit.requests": "个请求", "guide.start": "启动 API", "guide.startHelp": "使用下方的服务开关。", "guide.key": "创建访问密钥", "guide.keyHelp": "本机使用时建议创建，局域网访问时必须创建。", "guide.connect": "连接客户端", "guide.connectHelp": "复制基础地址和访问密钥。",
    "service.eyebrow": "服务", "service.title": "OpenAI 兼容 API", "service.copy": "启动 API，然后将基础地址复制到编辑器、SDK 或其他应用中。", "service.network": "访问范围", "service.local": "仅本机", "service.lan": "局域网", "service.port": "API 端口", "service.portHelp": "运行时修改端口会自动重启 API。", "service.baseUrl": "基础地址", "service.copyUrl": "复制地址",
    "keys.eyebrow": "访问控制", "keys.title": "访问密钥", "keys.copy": "为每个编辑器、设备或集成单独创建密钥。撤销某个客户端时不会影响其他客户端。", "keys.new": "+ 新建密钥", "keys.name": "名称", "keys.key": "密钥", "keys.usage": "用量", "keys.actions": "操作", "keys.note": "没有密钥时，本机请求可以匿名访问；开放到局域网时必须至少存在一个有效密钥。",
    "settings.eyebrow": "设置", "settings.title": "模型与网络", "settings.copy": "选择默认使用的模型；只有网络需要时才填写代理。", "settings.model": "默认使用的模型", "settings.modelHelp": "客户端没有选择可用模型时使用这里的模型。", "settings.proxy": "网络代理（可选）", "settings.proxyPlaceholder": "例如：http://127.0.0.1:7890", "settings.proxyHelp": "除非当前网络需要通过代理连接 ChatGPT，否则请保持为空。", "settings.persist": "这些选择会在下次启动时继续使用。", "settings.save": "保存修改",
    "usage.eyebrow": "用量", "usage.title": "请求与 Token", "usage.copy": "统计已完成的本地 API 请求。等价成本仅用于比较，并非实际扣费。", "usage.range": "时间范围", "usage.all": "全部时间", "usage.day": "最近 24 小时", "usage.week": "最近 7 天", "usage.month": "最近 30 天", "usage.reset": "清空用量", "usage.byDay": "每日 Token", "usage.byHour": "一天内各时段 Token",
    "state.running": "运行中", "state.stopped": "已停止", "state.start": "启动 API", "state.stop": "停止 API", "state.noKey": "客户端无需密钥", "state.keyRequired": "客户端必须提供 API 密钥", "state.model": "默认模型：{model}",
    "scope.localHelp": "只有这台电脑上的应用可以连接。", "scope.lanHelp": "其他设备可通过 {host} 连接，并且必须提供有效的客户端 API 密钥。", "scope.noAddress": "已选择局域网模式，但没有找到可访问的本地网络地址。",
    "key.empty": "还没有客户端密钥，本机应用目前可以不经认证直接连接。", "key.copy": "复制完整密钥", "key.revoked": "密钥已撤销", "key.revoke": "撤销密钥但保留历史用量", "key.delete": "永久删除密钥", "key.rename": "双击重命名", "key.placeholder": "密钥名称", "key.revokeConfirm": "确定撤销“{name}”吗？正在使用它的客户端将立即无法访问。", "key.deleteConfirm": "确定永久删除“{name}”吗？历史用量将失去这个名称。",
    "stats.total": "Token 总量", "stats.input": "输入 Token", "stats.output": "输出 Token", "stats.cost": "等价 API 成本", "stats.requests": "{requests} 个请求 · {failed} 个失败", "stats.cached": "{tokens} 已缓存", "stats.reasoning": "{tokens} 推理", "stats.byKey": "按客户端密钥", "stats.byModel": "按模型", "stats.noPrice": "config.toml 中尚未设置价格", "stats.costHint": "等价目录价格，并非实际扣费", "stats.req": "{requests} 个请求", "stats.resetConfirm": "确定删除全部本地用量记录吗？此操作无法撤销。",
    "common.collapse": "折叠区域", "common.expand": "展开区域", "common.copyFirst": "请先启动 API 再复制地址"
  }
};

let locale = localStorage.getItem("auth2api-language") || (navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en");
const num = (n) => (n ?? 0).toLocaleString(locale === "zh" ? "zh-CN" : "en-US");
const t = (key, vars = {}) => Object.entries(vars).reduce((text, [name, value]) => text.replace(`{${name}}`, value), messages[locale][key] || messages.en[key] || key);

/// Tokens are the unit that matters here, and they run to seven digits - so
/// they are shown compact everywhere except tooltips, which keep the exact
/// figure.
function tok(n) {
  n = n ?? 0;
  if (n < 1000) return String(n);
  if (n < 1e6) return `${(n / 1e3).toFixed(n < 1e4 ? 1 : 0)}k`;
  return `${(n / 1e6).toFixed(2)}M`;
}

let state = null;

function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  for (const child of [].concat(children)) if (child != null) node.append(child);
  return node;
}

function svg(path) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  node.setAttribute("viewBox", "0 0 24 24");
  node.innerHTML = path;
  return node;
}

/// Keep actionable backend errors visible in the page instead of sending
/// users to the terminal or browser developer tools.
function fail(error) {
  const node = $("error");
  if (!error) {
    node.hidden = true;
    return;
  }
  node.textContent = String(error);
  node.hidden = false;
}

async function call(command, args = {}) {
  try {
    const response = await fetch(`/control/${command}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-auth2api-control": controlToken,
      },
      body: JSON.stringify(args),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new Error(body?.error?.message || `Request failed (${response.status})`);
    fail(null);
    return body;
  } catch (error) {
    fail(error);
    throw error;
  }
}

function flash(button) {
  button.classList.add("is-done");
  setTimeout(() => button.classList.remove("is-done"), 900);
}

function copy(text, button) {
  navigator.clipboard.writeText(text).then(() => flash(button));
}

function applyLanguage() {
  document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = t(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.placeholder = t(node.dataset.i18nPlaceholder);
  });
  document.querySelectorAll(".language-select").forEach((select) => {
    select.value = locale;
  });
  document.querySelectorAll("[data-collapse]").forEach((button) => {
    const collapsed = button.closest(".section").classList.contains("is-collapsed");
    button.title = t(collapsed ? "common.expand" : "common.collapse");
    button.setAttribute("aria-label", button.title);
  });
  if (state) {
    render(state);
    if (state.signed_in) renderStats();
  }
}

// --- status ----------------------------------------------------------------

function render(next) {
  state = next;

  $("gate").hidden = next.signed_in;
  $("app").hidden = !next.signed_in;
  if (!next.signed_in) return;

  const accountName = next.account?.email || next.account?.account_id || t("header.account");
  const accountMeta = [next.account?.plan, next.account?.email ? next.account?.account_id : null]
    .filter(Boolean)
    .join(" · ");
  $("account-primary").textContent = accountName;
  $("account-details").textContent = accountMeta;

  $("btn-power").classList.toggle("is-on", next.running);
  $("btn-power").title = t(next.running ? "state.stop" : "state.start");
  $("power-label").textContent = t(next.running ? "state.stop" : "state.start");
  $("service-state").textContent = t(next.running ? "state.running" : "state.stopped");
  $("service-state").classList.toggle("is-on", next.running);

  // Never overwrite a field mid-edit; the address stays editable while the
  // server runs, and committing a change restarts it on the new one.
  if (document.activeElement !== $("port")) $("port").value = next.port;
  if (document.activeElement !== $("default-model")) {
    $("default-model").replaceChildren(
      ...next.models.map((model) => el("option", { value: model, textContent: model }))
    );
    $("default-model").value = next.default_model;
  }
  if (document.activeElement !== $("proxy")) $("proxy").value = next.proxy || "";
  $("port-display").textContent = next.port;
  $("auth-state").textContent = t(next.open_to_anyone ? "state.noKey" : "state.keyRequired");
  $("model-state").textContent = t("state.model", { model: next.default_model });

  renderScope(next.open_host, next);

  $("btn-url").title = next.running ? `${t("service.copyUrl")}: ${baseUrl(next)}` : t("common.copyFirst");
  $("btn-url").disabled = !next.running;
}

/// `0.0.0.0` is what the socket binds, not an address anyone can dial, so a
/// shared server advertises a real interface instead.
function reachableHost(status, shared) {
  if (!shared) return "127.0.0.1";
  return status?.lan_addrs?.[0]?.ip || "0.0.0.0";
}

function baseUrl(status) {
  const host = reachableHost(status, status.open_host);
  return `http://${host}:${status.port}/v1`;
}

function renderScope(shared, status) {
  $("scope-local").classList.toggle("is-active", !shared);
  $("scope-net").classList.toggle("is-active", shared);

  const host = reachableHost(status, shared);
  $("host").textContent = host;
  $("host").classList.toggle("is-open", shared);

  $("scope-help").textContent = shared
    ? status?.lan_addrs?.length
      ? t("scope.lanHelp", { host })
      : t("scope.noAddress")
    : t("scope.localHelp");

  const others = (status?.lan_addrs || []).slice(1);
  $("scope-net").title = shared
    ? status?.lan_addrs?.length
      ? `Shared on this network as ${host} (${status.lan_addrs[0].iface})` +
        (others.length ? `\nalso: ${others.map((a) => `${a.ip} (${a.iface})`).join(", ")}` : "")
      : "Shared, but no reachable network address was found"
    : "Share on this network - needs an API key";
}

async function refresh() {
  render(await call("status"));
}

// --- keys ------------------------------------------------------------------

function keyRow(key) {
  const copyBtn = el("button", {
    className: "icon",
    title: t("key.copy"),
    onclick: () => copy(key.secret, copyBtn),
  });
  copyBtn.append(svg('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>'));

  const revokeBtn = el("button", {
    className: "icon",
    title: t(key.revoked ? "key.revoked" : "key.revoke"),
    disabled: key.revoked,
    onclick: async () => {
      if (!confirm(t("key.revokeConfirm", { name: key.name }))) return;
      await call("revoke_key", { id: key.id });
      await renderKeys();
      await refresh();
    },
  });
  revokeBtn.append(svg('<path d="M12 3l8 4v5c0 5-3.4 8-8 9-4.6-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/>'));

  const deleteBtn = el("button", {
    className: "icon icon-danger",
    title: t("key.delete"),
    onclick: async () => {
      if (!confirm(t("key.deleteConfirm", { name: key.name }))) return;
      await call("delete_key", { id: key.id });
      await renderKeys();
      await refresh();
    },
  });
  deleteBtn.append(svg('<path d="M4 7h16"/><path d="M9 7V5h6v2"/><path d="M6 7l1 13h10l1-13"/>'));

  const name = el("span", { className: "name", textContent: key.name, title: t("key.rename") });
  name.ondblclick = () => startRename(key, name);

  return el("div", { className: `key${key.revoked ? " is-revoked" : ""}` }, [
    name,
    el("span", { className: "abbr", textContent: key.masked.replace("sk-a2a-", "") }),
    el("span", {
      className: "tok",
      textContent: tok(key.total_tokens),
      title: `${num(key.total_tokens)} ${t("unit.tokens")} · ${num(key.requests)} ${t("unit.requests")}`,
    }),
    el("span", { className: "actions" }, [copyBtn, revokeBtn, deleteBtn]),
  ]);
}

/// Swaps a name label for an input in place. Committing renames the key;
/// Escape or clicking away puts the label back untouched.
function startRename(key, label) {
  const input = el("input", { className: "rename", value: key.name });
  let settled = false;
  const done = async (commit) => {
    if (settled) return;
    settled = true;
    const name = input.value.trim();
    if (commit && name && name !== key.name) {
      await call("rename_key", { id: key.id, name });
    }
    renderKeys();
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter") done(true);
    if (e.key === "Escape") done(false);
  };
  input.onblur = () => done(true);
  label.replaceWith(input);
  input.focus();
  input.select();
}

/// Adds an unnamed row at the top and focuses it, so creating a key and
/// naming it are one gesture rather than a form that lives on screen forever.
function startCreate() {
  const input = el("input", { className: "rename", placeholder: t("key.placeholder") });
  const row = el("div", { className: "key" }, [
    input,
    el("span", { className: "abbr" }),
    el("span", { className: "tok" }),
    el("span", { className: "actions" }),
  ]);
  let settled = false;
  const done = async (commit) => {
    if (settled) return;
    settled = true;
    if (commit) {
      await call("create_key", { name: input.value.trim() });
      await refresh();
    }
    renderKeys();
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter") done(true);
    if (e.key === "Escape") done(false);
  };
  input.onblur = () => done(false);
  $("key-list").prepend(row);
  input.focus();
}

async function renderKeys() {
  const keys = await call("list_keys");
  $("key-list").replaceChildren(
    ...(keys.length ? keys.map(keyRow) : [el("div", { className: "empty-keys", textContent: t("key.empty") })])
  );
}

// --- stats -----------------------------------------------------------------

const PALETTE = ["--c1", "--c2", "--c3", "--c4", "--c5", "--c6"];

/// Draws one bucket per column with time on the x axis, oldest at the left.
/// `labelEvery` thins the axis so the ticks stay readable at any width.
function plot(target, axisTarget, buckets, labelOf, labelEvery, hue) {
  $(target).style.setProperty("--bar", `var(${hue})`);
  const max = Math.max(0, ...buckets.map((b) => b.total_tokens));
  $(target).replaceChildren(
    ...buckets.map((bucket) => {
      const bar = el("div", { className: "bar" });
      bar.style.height = max === 0 ? "0%" : `${(bucket.total_tokens / max) * 100}%`;
      if (bucket.total_tokens > 0) bar.classList.add("tiny");
      return el(
        "div",
        {
          className: "col",
          title: `${labelOf(bucket)} · ${num(bucket.total_tokens)} ${t("unit.tokens")} · ${num(bucket.requests)} ${t("unit.requests")}`,
        },
        bar
      );
    })
  );
  $(axisTarget).replaceChildren(
    ...buckets.map((bucket, i) =>
      el("span", { textContent: i % labelEvery === 0 ? labelOf(bucket) : "" })
    )
  );
}

function tile(k, v, sub, title) {
  return el("div", { className: "tile", title: title || "" }, [
    el("div", { className: "k", textContent: k }),
    el("div", { className: "v", textContent: v }),
    el("div", { className: "s", textContent: sub || "" }),
  ]);
}

function split(target, heading, buckets, labelOf) {
  const rows = [...buckets]
    .sort((a, b) => b.total_tokens - a.total_tokens)
    .slice(0, 6)
    .map((bucket, i) => {
      const swatch = el("span", { className: "swatch" });
      swatch.style.setProperty("--bar", `var(${PALETTE[i % PALETTE.length]})`);
      return el("div", { className: "line", title: `${num(bucket.total_tokens)} ${t("unit.tokens")}` }, [
        swatch,
        el("b", { textContent: labelOf(bucket) }),
        el("span", { textContent: tok(bucket.total_tokens) }),
      ]);
    });
  $(target).replaceChildren(el("h3", { textContent: heading }), ...rows);
}

async function renderStats() {
  const hours = $("window").value;
  const report = await call("usage", { hours: hours ? Number(hours) : null });
  const t = report.totals;

  $("tiles").replaceChildren(
    tile(t("stats.total"), tok(t.total_tokens), t("stats.requests", { requests: num(t.requests), failed: num(t.failed) })),
    tile(t("stats.input"), tok(t.prompt_tokens), t("stats.cached", { tokens: tok(t.cached_tokens) })),
    tile(t("stats.output"), tok(t.completion_tokens), t("stats.reasoning", { tokens: tok(t.reasoning_tokens) })),
    tile(
      t("stats.cost"),
      t.estimated_cost_usd == null ? "—" : `$${t.estimated_cost_usd.toFixed(2)}`,
      t("stats.req", { requests: num(t.requests) }),
      // A subscription bills a flat monthly fee, so this is a comparison the
      // user opted into by pricing models in config.toml - never a charge.
      t.estimated_cost_usd == null
        ? t("stats.noPrice")
        : t("stats.costHint")
    )
  );

  const days = report.by_day.slice(-30);
  plot("chart-days", "axis-days", days, (b) => b.key.slice(5), days.length > 14 ? 5 : 2, "--c1");
  plot("chart-hours", "axis-hours", report.by_hour_of_day, (b) => `${b.key}`, 3, "--c2");

  split("split-keys", t("stats.byKey"), report.by_key, (b) => b.label || b.key);
  split("split-models", t("stats.byModel"), report.by_model, (b) => b.key);
}

// --- wiring ----------------------------------------------------------------

$("btn-login").onclick = async (e) => {
  e.target.disabled = true;
  try {
    await call("login");
    await refresh();
    await Promise.all([renderKeys(), renderStats()]);
  } finally {
    e.target.disabled = false;
  }
};

$("btn-logout").onclick = async () => render(await call("logout"));

async function startServer() {
  render(
    await call("start", {
      port: Number($("port").value),
      open: $("scope-net").classList.contains("is-active"),
    })
  );
}

$("btn-power").onclick = async (e) => {
  e.currentTarget.disabled = true;
  try {
    if (state?.running) render(await call("stop"));
    else await startServer();
  } catch {
    // The message is already on screen; leave the button usable to retry.
  } finally {
    e.currentTarget.disabled = false;
  }
};

/// Applies an address change. A running server is rebound rather than left on
/// the old address, because a field that accepts an edit and then ignores it
/// is worse than one that refuses it.
async function applyAddress() {
  if (!state?.running) return;
  try {
    await call("stop");
    await startServer();
  } catch {
    // `start` refuses to expose the subscription with no API key. The reason
    // is on screen; reflect that the server is now stopped.
    await refresh();
  }
}

async function setScope(shared) {
  renderScope(shared, state);
  await applyAddress();
}

$("scope-local").onclick = () => setScope(false);
$("scope-net").onclick = () => setScope(true);

$("btn-url").onclick = (e) => {
  if (state?.running) copy(baseUrl(state), e.currentTarget);
};

$("port").onchange = async () => {
  if (state?.running) return applyAddress();
  await call("save_settings", { port: Number($("port").value) });
  await refresh();
};

$("btn-save-settings").onclick = async (e) => {
  e.currentTarget.disabled = true;
  try {
    await call("save_settings", {
      default_model: $("default-model").value,
      proxy: $("proxy").value.trim(),
    });
    flash(e.currentTarget);
    await refresh();
  } finally {
    e.currentTarget.disabled = false;
  }
};

$("btn-new-key").onclick = startCreate;
$("window").onchange = renderStats;

document.querySelectorAll(".language-select").forEach((select) => {
  select.onchange = () => {
    locale = select.value;
    localStorage.setItem("auth2api-language", locale);
    applyLanguage();
  };
});

document.querySelectorAll("[data-collapse]").forEach((button) => {
  const name = button.dataset.collapse;
  const section = button.closest(".section");
  const collapsed = localStorage.getItem(`auth2api-section-${name}`) === "collapsed";
  section.classList.toggle("is-collapsed", collapsed);
  button.setAttribute("aria-expanded", String(!collapsed));
  button.onclick = () => {
    const next = !section.classList.contains("is-collapsed");
    section.classList.toggle("is-collapsed", next);
    button.setAttribute("aria-expanded", String(!next));
    button.title = t(next ? "common.expand" : "common.collapse");
    button.setAttribute("aria-label", button.title);
    localStorage.setItem(`auth2api-section-${name}`, next ? "collapsed" : "expanded");
  };
});

$("btn-reset").onclick = async () => {
  if (!confirm(t("stats.resetConfirm"))) return;
  await call("usage_reset");
  await Promise.all([renderStats(), renderKeys()]);
};

applyLanguage();
refresh().then(() => {
  if (state?.signed_in) return Promise.all([renderKeys(), renderStats()]);
});
