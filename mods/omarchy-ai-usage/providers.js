import { createHash } from "crypto";
import { platform } from "os";
import { appHome, exec, home, readTextFile } from "herdr";
import { H, DAY } from "./time.js";

// A path is absolute when it starts with / or, on Windows, a drive letter (C:\ or C:/).
const absolute = path => path.startsWith("/") || /^[A-Za-z]:[\\/]/.test(path);
const json = async path => {
  try { return JSON.parse((await readTextFile(absolute(path) ? path : `${home()}/${path}`)) ?? "null"); } catch { return null; }
};
const isoOf = ms => (ms ? new Date(ms).toISOString() : null);
const spanName = s => (s >= 7 * DAY ? "Weekly limit" : `${Math.round(s / H)}-hour limit`);
const spanShort = s => (s >= DAY ? `${Math.round(s / DAY)}d` : `${Math.round(s / H)}h`);
const win = (span, used, resetsAt, extra) => ({ short: spanShort(span), long: spanName(span), span, used: Math.round(used), resets_at: resetsAt, ...extra });

// Quota endpoints, each on the provider's own host. `creds` never leaves fetch time.
export const PROVIDERS = {
  claude: {
    name: "Claude",
    color: "#D97757",
    async usage(c) {
      const res = await fetch("https://api.anthropic.com/api/oauth/usage", {
        headers: { Authorization: `Bearer ${c.token}`, "anthropic-beta": "oauth-2025-04-20", Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const span = { session: 5 * H, weekly_all: 7 * DAY, weekly_scoped: 7 * DAY };
      if (Array.isArray(data.limits)) {
        // 5h, then the model-scoped weekly windows (named by their model alone), then the plan-wide weekly.
        const order = { session: 0, weekly_scoped: 1, weekly_all: 2 };
        return data.limits.filter(l => span[l.kind]).sort((x, y) => order[x.kind] - order[y.kind]).map(l => {
          const model = l.scope?.model?.display_name;
          const w = win(span[l.kind], l.percent, l.resets_at);
          return model ? { ...w, short: model, long: `Weekly ${model} limit`, scoped: true } : w;
        });
      }
      return [["five_hour", 5 * H], ["seven_day", 7 * DAY]]
        .filter(([k]) => typeof data[k]?.utilization === "number")
        .map(([k, s]) => win(s, data[k].utilization, data[k].resets_at));
    },
  },
  codex: {
    name: "Codex",
    color: "#7A9DFF",
    async usage(c) {
      const res = await fetch("https://chatgpt.com/backend-api/wham/usage", {
        headers: { Authorization: `Bearer ${c.token}`, "ChatGPT-Account-Id": c.account ?? "", Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rl = (await res.json()).rate_limit ?? {};
      return [rl.primary_window, rl.secondary_window].filter(w => w && typeof w.used_percent === "number")
        .map(w => win(w.limit_window_seconds * 1e3, w.used_percent, isoOf(w.reset_at * 1e3)));
    },
  },
  copilot: {
    name: "Copilot",
    color: "#a371f7",
    async usage(c) {
      const res = await fetch("https://api.github.com/copilot_internal/user", {
        headers: { Authorization: `token ${c.token}`, Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const label = { premium_interactions: "premium", chat: "chat", completions: "completions" };
      return Object.entries(data.quota_snapshots ?? {}).filter(([k, q]) => label[k] && !q.unlimited)
        .map(([k, q]) => win(30 * DAY, 100 - q.percent_remaining, data.quota_reset_date_utc,
          { short: k === "premium_interactions" ? "mo" : label[k], long: `Monthly ${label[k]} requests`, monthly: true }));
    },
  },
  // Read through `agy usage` rather than an HTTP call: see antigravityUsage.
  antigravity: { name: "Antigravity", color: "#3186FF" },
};

// Antigravity (`agy`): `agy usage --json` reports the quota its own /usage shows, run on the machine
// the pane is on, where agy keeps and renews its login. Each model group (Gemini; Claude and GPT) has a
// 5-hour and a weekly limit. The group holding the model agy is set to comes first, so the bar's two
// meters are its 5h and 7d; the popup lists the other group's too.
const AGY_SETTINGS = ".gemini/antigravity-cli/settings.json";
const AGY_SPAN = { "5h": 5 * H, weekly: 7 * DAY };
// A login shell, so agy is on PATH; its settings.json follows the usage JSON's line.
const AGY_SCRIPT = `out=$(agy usage --json) || { printf %s "$out" >&2; exit 1; }; printf "%s\\n" "$out"; cat "$HOME/${AGY_SETTINGS}" 2>/dev/null; exit 0`;

// A window no one has used yet resets at 1970-01-01, which is no reset time.
const agyReset = t => (Date.parse(t) > 0 ? t : null);

export function antigravityWindows(usage, model) {
  const groups = usage?.command?.data?.groups;
  if (!Array.isArray(groups)) throw new Error("agy usage gave no quota");
  // The groups list their models under other names than settings.json's ("Gemini 4 Argon (Medium)"
  // in "Gemini Models"), so the model's first word picks its group: Gemini, Claude or GPT.
  const family = typeof model === "string" ? model.trim().split(/[\s-]/)[0].toLowerCase() : "";
  const inUse = g => Boolean(family) && String(g?.name ?? "").toLowerCase().split(/\s+/).includes(family);
  const ordered = [...groups.filter(inUse), ...groups.filter(g => !inUse(g))];
  return ordered.flatMap((g, i) => {
    const name = String(g?.name ?? "").replace(/\s+models$/i, "").trim() || "Antigravity";
    return (Array.isArray(g?.buckets) ? g.buckets : [])
      .filter(b => AGY_SPAN[b?.window] && Number.isFinite(b.remaining_fraction))
      .sort((a, b) => AGY_SPAN[a.window] - AGY_SPAN[b.window])
      .map(b => {
        const w = win(AGY_SPAN[b.window], (1 - b.remaining_fraction) * 100, agyReset(b.reset_time));
        return { ...w, short: i ? `${w.short} ${name.split(" ")[0]}` : w.short, long: `${name} ${w.long.toLowerCase()}` };
      });
  });
}

// On a Windows Herdr, bash is WSL's, which has no agy: agy runs directly and its settings are read as a file.
async function agyOutput(machine) {
  if (!machine && platform() === "windows") {
    const r = await exec("agy", ["usage", "--json"], { timeout: 30000 });
    const settings = r?.code === 0 ? await readTextFile(`${home()}/${AGY_SETTINGS}`).catch(() => null) : null;
    return { ...r, stdout: `${(r?.stdout ?? "").trim()}\n${settings ?? ""}` };
  }
  return exec("bash", ["-lc", AGY_SCRIPT], { on: machine, timeout: 30000 });
}

async function antigravityUsage(machine) {
  const r = await agyOutput(machine);
  const out = r?.stdout ?? "";
  if (r?.code !== 0) {
    const why = (r?.stderr || out).trim().split("\n").pop();
    throw new Error(r?.code === 127 ? `agy not found${machine ? ` on ${machine}` : ""}` : `agy usage failed${why ? `: ${why}` : ""}`);
  }
  const nl = out.indexOf("\n");
  let usage, settings = null;
  try { usage = JSON.parse(nl < 0 ? out : out.slice(0, nl)); } catch { throw new Error("agy usage gave no quota"); }
  try { settings = JSON.parse(out.slice(nl + 1)); } catch { /* no settings: keep agy's group order */ }
  return antigravityWindows(usage, settings?.model);
}

// Multi-provider harnesses: which provider they use, and where their logins live.
const HARNESS = {
  pi: { auth: ".pi/agent/auth.json", pick: async () => (await json(".pi/agent/settings.json"))?.defaultProvider },
  opencode: { auth: ".local/share/opencode/auth.json", pick: async () => (await json(".config/opencode/opencode.json"))?.model?.split("/")[0] },
};
const UNDER = { anthropic: "claude", "openai-codex": "codex", openai: "codex", "github-copilot": "copilot" };

// On macOS Claude Code keeps its live login in the Keychain and refreshes it there, so
// .credentials.json can hold an expired copy. ~/.claude's item is "Claude Code-credentials"; another
// CLAUDE_CONFIG_DIR's ends in the first 8 hex digits of the SHA-256 of that path (NFC).
const keychainService = dir => (dir === `${home()}/.claude` ? "Claude Code-credentials"
  : `Claude Code-credentials-${createHash("sha256").update(dir.normalize("NFC")).digest("hex").slice(0, 8)}`);
const security = args => exec("/usr/bin/security", args, { timeout: 10e3 });

// The login JSON's claudeAiOauth, or null. A refusal, a prompt left unanswered or a broken entry
// counts as no login; nothing from the call (its output holds the token) goes into an error.
async function keychainLogin(dir) {
  if (platform() !== "macos") return null;
  try {
    const r = await security(["find-generic-password", "-s", keychainService(dir), "-w"]);
    return r.code === 0 ? JSON.parse(r.stdout)?.claudeAiOauth ?? null : null;
  } catch { return null; }
}

// Whether a profile has a login: its file, or on macOS its Keychain item. Asked without -w (the
// item's attributes, never its secret) and at most every 5 minutes per folder, since tab switches ask.
const keychainHas = new Map();
async function hasClaudeLogin(dir) {
  if (await json(`${dir}/.credentials.json`)) return true;
  if (platform() !== "macos") return false;
  const seen = keychainHas.get(dir);
  if (!seen || Date.now() - seen.at >= 5 * 60e3) {
    keychainHas.set(dir, { at: Date.now(), has: security(["find-generic-password", "-s", keychainService(dir)]).then(r => r.code === 0, () => false) });
  }
  return keychainHas.get(dir).has;
}

// Rebuilt from the plain source record each fetch, so the popup copy can refresh too.
async function creds(src) {
  const f = src.from;
  if (f.claude) {
    // Whichever of the Keychain and the file runs out later; the Keychain on a tie.
    const [chain, file] = await Promise.all([keychainLogin(f.claude), json(`${f.claude}/.credentials.json`).then(j => j?.claudeAiOauth)]);
    const o = [chain, file].filter(l => l?.accessToken).sort((a, b) => (b.expiresAt ?? 0) - (a.expiresAt ?? 0))[0];
    if (!o) throw new Error(`no Claude Code login in ${f.claude.replace(home(), "~")}`);
    return { token: o.accessToken, expires: o.expiresAt };
  }
  if (f.codex) {
    const t = (await json(".codex/auth.json"))?.tokens;
    if (!t?.access_token) throw new Error("no Codex ChatGPT login in ~/.codex");
    return { token: t.access_token, account: t.account_id };
  }
  if (f.copilot) {
    const gh = (await json(".config/github-copilot/oauth.json"))?.["https://github.com/login/oauth"]?.[0]?.accessToken;
    const apps = Object.values({ ...(await json(".config/github-copilot/hosts.json")), ...(await json(".config/github-copilot/apps.json")) });
    const token = gh ?? apps.find(a => a?.oauth_token)?.oauth_token;
    if (!token) throw new Error("no GitHub Copilot login in ~/.config/github-copilot");
    return { token };
  }
  const e = (await json(HARNESS[f.harness].auth))?.[f.entry];
  if (e?.type !== "oauth") throw new Error(`no ${f.entry} login in ${f.harness}`);
  return { token: src.provider === "copilot" ? e.refresh : e.access, account: e.accountId, expires: e.expires };
}

const claudeDirs = [".claude", ".claude-personal"];
const claudeLabel = dir => (dir.split("/").pop().replace(/^\.claude-?/, "") || "claude");

const capital = s => s[0].toUpperCase() + s.slice(1);

// settings.json's "claude_labels" ({ "~/.claude": "Work" }) names a profile outright. Otherwise its
// organization ("Flexspring"), or "Personal" for the "<email>'s Organization" a personal account
// gets, else the folder's name. ~/.claude keeps its state in ~/.claude.json, other folders inside.
async function claudeName(dir) {
  const own = (await json(`${appHome()}/settings.json`))?.claude_labels?.[dir.replace(home(), "~")];
  if (typeof own === "string" && own) return own;
  const file = dir === `${home()}/.claude` ? `${home()}/.claude.json` : `${dir}/.claude.json`;
  const text = await readTextFile(file).catch(() => null);
  let org;
  try { org = JSON.parse(text ?? "{}")?.oauthAccount?.organizationName; } catch { /* mid-write or broken: the folder's name */ }
  if (!org) return capital(claudeLabel(dir));
  return /'s Organization$/.test(org) ? "Personal" : org;
}

function labelled(v, why) {
  return { id: `none.${v.program.key}`, agent: v.program.name, label: v.program.name, icon: v.program.icon, tint: v.program.tint, note: why ?? "no usage API" };
}

export async function sourcesFor(v, claudeDirOf) {
  const key = v.program.key, agent = v.program.name;
  const icon = v.program.icon, tint = v.program.tint;
  if (key === "claude" || key === "claude-code") {
    const dir = await claudeDirOf(v.terminal);
    // No match for the terminal: ~/.claude, and another profile only when its folder has a login.
    const known = claudeDirs.map(d => `${home()}/${d}`);
    const dirs = dir ? [dir] : (await Promise.all(known.map(async (d, i) => (i === 0 || await hasClaudeLogin(d) ? d : null)))).filter(Boolean);
    return Promise.all(dirs.map(async d => ({ id: `claude.${claudeLabel(d)}`, provider: "claude", agent, label: await claudeName(d), sub: d.replace(home(), "~"), icon, tint, from: { claude: d } })));
  }
  if (key === "codex") return [{ id: "codex", provider: "codex", agent, label: "codex", sub: "ChatGPT plan", icon, tint, from: { codex: true } }];
  if (key === "copilot") return [{ id: "copilot", provider: "copilot", agent, label: "copilot", sub: "GitHub Copilot", icon, tint, from: { copilot: true } }];
  if (key === "antigravity") {
    // "<machine>/<id>" is a terminal on another machine: agy is asked there.
    const slash = v.terminal?.indexOf("/") ?? -1;
    const machine = slash > 0 ? v.terminal.slice(0, slash) : null;
    return [{ id: `antigravity.${machine ?? "local"}`, provider: "antigravity", agent, label: "agy", sub: machine ? `agy on ${machine}` : "agy", icon, tint, from: { antigravity: machine } }];
  }
  const h = HARNESS[key];
  if (!h) return [labelled(v)];
  const entry = await h.pick();
  const auth = (await json(h.auth))?.[entry];
  const provider = UNDER[entry];
  if (!provider || auth?.type !== "oauth") return [labelled(v, `${entry ?? "its provider"}: no usage API`)];
  // Same ChatGPT account as Codex's own login: share its numbers and its fresher token.
  if (provider === "codex" && auth.accountId && auth.accountId === (await json(".codex/auth.json"))?.tokens?.account_id) {
    return [{ id: "codex", provider, agent, label: key, sub: `via ${entry} (Codex login)`, icon, tint, from: { codex: true } }];
  }
  return [{ id: `${key}.${provider}`, provider, agent, label: key, sub: `via ${entry}`, icon, tint, from: { harness: key, entry } }];
}

// Shown whatever the tab holds: each of these agents this machine has a login (agy: its settings) for.
export async function alwaysSources(programs) {
  const login = { claude: () => hasClaudeLogin(`${home()}/.claude`), codex: () => json(".codex/auth.json"), antigravity: () => json(AGY_SETTINGS) };
  const out = [];
  for (const [key, has] of Object.entries(login)) {
    const program = programs.find(p => p.key === key);
    if (program && await has()) out.push(...await sourcesFor({ program }, async () => null));
  }
  return out;
}

export async function fetchUsage(src) {
  if (src.provider === "antigravity") return antigravityUsage(src.from.antigravity);
  const c = await creds(src);
  if (c.expires && c.expires < Date.now()) throw new Error(`token expired, use ${src.agent} to refresh it`);
  return PROVIDERS[src.provider].usage(c);
}
