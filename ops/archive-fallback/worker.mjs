// Scheduled only. GitHub owns retry eligibility, concurrency and backup handling.
const repo = "FrostByllzebub/zeauddin-ahmed-archive";
const workflow = 470459470;
const base = "https://api.github.com/repos/" + repo + "/actions/workflows/" + workflow;

// Each scheduled invocation exchanges an app JWT for a repository-scoped token.
// Never persist or log the JWT, the installation token or GitHub response bodies.
const repoId = 1380061618;
const encode = bytes => btoa(String.fromCharCode(...bytes))
  .replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
const jsonPart = value => encode(new TextEncoder().encode(JSON.stringify(value)));

export async function installationToken(secret, request = fetch, now = Date.now()) {
  if (!secret) throw Error("Missing archive app credentials");
  let client, key;
  try {
    ({client, key} = JSON.parse(secret));
    if (!client || typeof client !== "string") throw Error();
    key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(key), c => c.charCodeAt(0)),
      {name:"RSASSA-PKCS1-v1_5", hash:"SHA-256"}, false, ["sign"]);
  } catch {
    throw Error("Invalid archive app credentials");
  }
  const seconds = Math.floor(now / 1000);
  const payload = jsonPart({alg:"RS256", typ:"JWT"}) + "." +
    jsonPart({iss:client, iat:seconds - 60, exp:seconds + 300});
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(payload));
  const headers = {
    Authorization:"Bearer " + payload + "." + encode(new Uint8Array(sig)),
    "User-Agent":"zea-archive-fallback", Accept:"application/vnd.github+json",
    "Content-Type":"application/json", "Cache-Control":"no-cache",
  };
  async function app(path, body) {
    const response = await request("https://api.github.com" + path, {
      method:body ? "POST" : "GET", headers, redirect:"error",
      signal:AbortSignal.timeout(10000), body:body && JSON.stringify(body),
    });
    if (!response.ok) throw Error("App authorization HTTP " + response.status);
    return response.json();
  }
  const install = await app("/repos/" + repo + "/installation");
  if (install.account?.id !== 323008317 || install.repository_selection !== "selected" ||
      !Number.isSafeInteger(install.id) || install.suspended_at || install.permissions?.actions !== "write") {
    throw Error("Check archive app installation");
  }
  const grant = await app("/app/installations/" + install.id + "/access_tokens", {
    repository_ids:[repoId], permissions:{actions:"write"},
  });
  if (!grant.token || !(Date.parse(grant.expires_at) > now + 60000) ||
      grant.permissions?.actions !== "write" ||
      Object.keys(grant.permissions).some(k => k !== "actions" && k !== "metadata") ||
      grant.repositories?.length !== 1 || grant.repositories[0].id !== repoId) {
    throw Error("Unexpected archive token scope or lifetime");
  }
  return grant.token;
}

async function healthy(request) {
  try {
    const response = await request("https://zeauddinahmed.com/api/health", {
      redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return false;
    const body = await response.json();
    return body.ok === true && body.service === "archive";
  } catch {
    return false;
  }
}

export async function check(token, request = fetch, now = Date.now()) {
  const site = await healthy(request) || await healthy(request);
  console.log(site ? "site healthy" : "site probe failed twice");
  if (typeof token === "function") token = await token();
  if (!token) throw Error("Missing dispatch secret");
  const api = async (suffix, body) => {
    const response = await request(base + suffix, {
      method: body ? "POST" : "GET",
      redirect: "error", signal: AbortSignal.timeout(10000),
      headers: {
        Authorization: "Bearer " + token, "User-Agent": "zea-archive-fallback",
        Accept: "application/vnd.github+json", "Content-Type": "application/json",
        "Cache-Control": "no-cache",
      },
      body: body && JSON.stringify(body),
    });
    if (!response.ok) throw Error("Workflow API HTTP " + response.status);
    if (!body) return response.json();
  };
  const flow = await api("");
  if (flow.id !== workflow || flow.path !== ".github/workflows/archive-retry.yml") {
    throw Error("Unexpected workflow");
  }
  if (flow.state !== "active") return "disabled";
  const inspect = async () => {
    const {workflow_runs: runs} = await api("/runs?branch=main&per_page=3");
    if (!runs?.length || runs.some(r => r.workflow_id !== workflow || r.head_branch !== "main")) {
      throw Error("Invalid history");
    }
    if (runs.some(r => r.status !== "completed")) return "pending";
    const age = now - Date.parse(runs[0].updated_at);
    if (!Number.isFinite(age) || age < 0) throw Error("Invalid time");
    // One cooldown for all dispatches, including manual and unsuccessful attempts.
    if (age < 60 * 60000) return "recent";
    if (site && runs[0].conclusion === "success" && age < 75 * 60000) return "on time";
    return runs[0];
  };
  const last = await inspect();
  if (typeof last === "string") return last;
  const fresh = await inspect();
  if (fresh.id !== last.id || fresh.updated_at !== last.updated_at) return "changed";
  // Never force a backup. A failed site probe requests independent confirmation.
  await api("/dispatches", {ref:"main", inputs:{test_monitor:!site}});
  return "watchdog requested";
}

const worker = {
  async scheduled(_event, env) {
    console.log(await check(() => installationToken(env.ARCHIVE_APP)));
  },
};

export default worker;
