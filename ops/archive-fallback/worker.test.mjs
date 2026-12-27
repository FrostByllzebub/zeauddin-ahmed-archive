import {test} from "node:test";
import assert from "node:assert/strict";
import worker, {check} from "./worker.mjs";

const now = Date.UTC(2026, 11, 27);
const id = 470459470;
function simulate(options = {}) {
  const posts = [];
  let probes = 0, reads = 0;
  const request = async (url, opts) => {
    assert.equal(opts.redirect, "error");
    if (url === "https://zeauddinahmed.com/api/health") {
      assert.equal(opts.headers, undefined);
      probes++;
      return Response.json({ok: probes > (options.failures ?? 0), service:"archive"});
    }
    const base = "https://api.github.com/repos/FrostByllzebub/zeauddin-ahmed-archive/actions/workflows/470459470";
    assert.equal(opts.headers.Authorization, "Bearer mock");
    if (options.denied) return new Response("", {status:403});
    if (url === base) return Response.json({id, state:options.state || "active", path:".github/workflows/archive-retry.yml"});
    if (url === base + "/dispatches") {
      assert.equal(opts.method, "POST");
      posts.push(JSON.parse(opts.body));
      return new Response(null, {status:204});
    }
    assert.equal(url, base + "/runs?branch=main&per_page=3");
    reads++;
    return Response.json({workflow_runs:[{
      id:options.changed ? reads : 1, workflow_id:id, head_branch:options.branch || "main",
      status:options.status || "completed", conclusion:options.conclusion || "success",
      updated_at:new Date(now - (options.age ?? 90)*60000).toISOString(),
    }]});
  };
  return {posts, run:()=>check("mock", request, now)};
}

test("no public request handler", () => assert.equal(worker.fetch, undefined));
for (const [name, options, result] of [
  ["healthy", {age:20}, "recent"], ["grace", {age:74}, "on time"],
  ["busy", {status:"queued"}, "pending"], ["off", {state:"disabled_manually"}, "disabled"],
  ["race", {changed:true}, "changed"], ["failed recently", {conclusion:"failure",age:55}, "recent"],
  ["site failure cooldown", {failures:2,age:59}, "recent"],
]) test(name, async () => {
  const s = simulate(options);
  assert.equal(await s.run(), result);
  assert.deepEqual(s.posts, []);
});
for (const options of [{age:75},{age:61,conclusion:"failure"},{failures:1},{failures:2,age:60}]) {
  test("dispatch " + JSON.stringify(options), async () => {
    const s = simulate(options);
    assert.equal(await s.run(), "watchdog requested");
    assert.deepEqual(s.posts, [{ref:"main",inputs:{test_monitor:options.failures === 2}}]);
  });
}
for (const options of [{branch:"other"},{age:-1},{denied:true}]) {
  test("fail closed " + JSON.stringify(options), async () => {
    const s = simulate(options);
    await assert.rejects(s.run());
    assert.deepEqual(s.posts, []);
  });
}
