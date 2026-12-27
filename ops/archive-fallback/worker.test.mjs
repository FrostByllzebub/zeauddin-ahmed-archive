import {test} from "node:test";
import assert from "node:assert/strict";
import worker, {check, installationToken} from "./worker.mjs";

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

const pair = await crypto.subtle.generateKey({
  name:"RSASSA-PKCS1-v1_5", modulusLength:2048, publicExponent:new Uint8Array([1,0,1]), hash:"SHA-256",
}, true, ["sign", "verify"]);
const credentials = JSON.stringify({
  client:"test-client", key:Buffer.from(await crypto.subtle.exportKey("pkcs8", pair.privateKey)).toString("base64"),
});
function appMock({install, grant, denied} = {}) {
  let issued = 0;
  return async (url, opts) => {
    assert.equal(opts.redirect, "error");
    const [header, payload, signature] = opts.headers.Authorization.slice(7).split(".");
    assert.equal(JSON.parse(Buffer.from(header, "base64url")).alg, "RS256");
    const claims = JSON.parse(Buffer.from(payload, "base64url"));
    assert.equal(claims.iss, "test-client");
    assert.equal(claims.exp - claims.iat, 360);
    assert.ok(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", pair.publicKey,
      Buffer.from(signature, "base64url"), Buffer.from(header + "." + payload)));
    if (denied) return new Response("secret example", {status:403});
    if (opts.method === "GET") {
      assert.equal(url,"https://api.github.com/repos/FrostByllzebub/zeauddin-ahmed-archive/installation");
      return Response.json({id:42, account:{id:323008317}, repository_selection:"selected",
        permissions:{actions:"write"}, ...install});
    }
    assert.equal(url,"https://api.github.com/app/installations/42/access_tokens");
    assert.equal(opts.method, "POST");
    assert.deepEqual(JSON.parse(opts.body), {repository_ids:[1380061618],permissions:{actions:"write"}});
    return Response.json({token:"issued-" + ++issued, expires_at:new Date(now + 3600000 * issued),
      repositories:[{id:1380061618}], permissions:{actions:"write", metadata:"read"}, ...grant});
  };
}

test("renew with a new scoped grant after an hour", async () => {
  const mock = appMock();
  assert.equal(await installationToken(credentials, mock, now), "issued-1");
  assert.equal(await installationToken(credentials, mock, now + 3600000), "issued-2");
});
for (const install of [{account:{id:2}}, {repository_selection:"all"}, {suspended_at:"today"}, {permissions:{}}]) {
  test("reject unsafe installation " + JSON.stringify(install), async () => {
    await assert.rejects(installationToken(credentials, appMock({install}), now), /Check archive app/);
  });
}
for (const grant of [{repositories:[]},{repositories:[{id:3}]},{expires_at:"expired"},
  {permissions:{actions:"write",contents:"write"}},{token:""}]) {
  test("reject invalid grant " + JSON.stringify(grant), async () => {
    await assert.rejects(installationToken(credentials, appMock({grant}), now), /Unexpected archive token/);
  });
}
test("no credential fallback or error details", async () => {
  await assert.rejects(installationToken(undefined), /Missing archive/);
  await assert.rejects(installationToken("private-example"), /^Error: Invalid archive app credentials$/);
  await assert.rejects(installationToken(credentials, appMock({denied:true}), now), /^Error: App authorization HTTP 403$/);
});
