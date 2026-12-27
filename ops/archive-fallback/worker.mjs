// Scheduled only. GitHub owns retry eligibility, concurrency and backup handling.
const repo = "FrostByllzebub/zeauddin-ahmed-archive";
const workflow = 470459470;
const base = "https://api.github.com/repos/" + repo + "/actions/workflows/" + workflow;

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
    console.log(await check(env.GH_DISPATCH_TOKEN));
  },
};

export default worker;
