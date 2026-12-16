import assert from "node:assert/strict";
import { isLocalAdmin, classifyPath, canAccessProject, guard } from "../owner-guard.mjs";

function makeReq({ method = "GET", url = "/", remoteAddress = "127.0.0.1", headers = {}, clientId = null } = {}) {
  return {
    method,
    url,
    headers,
    clientId,
    socket: { remoteAddress },
  };
}

function makeRes() {
  return {
    status: null,
    headers: null,
    body: null,
    parsed() {
      return this.body ? JSON.parse(this.body) : null;
    },
    writeHead(status, headers) {
      this.status = status;
      this.headers = headers;
    },
    end(body) {
      this.body = body;
    },
  };
}

const sampleIntakeMap = {
  p1: { clientId: "client-A" },
  p2: { clientId: "client-B" },
  pInternal: {},
  pNoOwner: null,
};

const deps = {
  readIntake: (id) => (id in sampleIntakeMap ? sampleIntakeMap[id] : null),
  isSampleId: (id) => /^(test5|demo|kit)-/.test(id),
};

// (a) Khách có cf-connecting-ip gọi admin routes -> 403
for (const [method, url] of [
  ["GET", "/mcp"],
  ["POST", "/api/mcp"],
  ["POST", "/api/projects/x/open"],
  ["GET", "/api/queue"],
  ["GET", "/api/jobs"],
  ["GET", "/api/preflight"],
  ["POST", "/api/projects"],
  ["POST", "/api/ideate"],
  ["POST", "/api/crawl-product"],
]) {
  const res = makeRes();
  const blocked = guard(
    makeReq({ method, url, remoteAddress: "127.0.0.1", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }),
    res,
    deps,
  );
  assert.equal(blocked, true, `Expected ${method} ${url} to be blocked for cf-connecting-ip`);
  assert.equal(res.status, 403, `Expected 403 for ${method} ${url}`);
  assert.deepEqual(res.parsed(), { ok: false, error: "forbidden" });
}

// (b) Local không header cf -> qua mọi nhánh
for (const [method, url] of [
  ["GET", "/mcp"],
  ["POST", "/api/projects/x/open"],
  ["GET", "/api/queue"],
  ["GET", "/api/projects/p2/versions"],
  ["POST", "/api/projects/kit-farm/run"],
]) {
  const res = makeRes();
  const blocked = guard(makeReq({ method, url, remoteAddress: "127.0.0.1", headers: {} }), res, deps);
  assert.equal(blocked, false, `Expected local admin ${method} ${url} to pass`);
  assert.equal(res.status, null);
}
assert.equal(isLocalAdmin(makeReq({ remoteAddress: "::1", headers: {} })), true);
assert.equal(isLocalAdmin(makeReq({ remoteAddress: "::ffff:127.0.0.1", headers: {} })), true);

// (c) Khách A GET /api/projects/p1/versions: p1 của A -> qua, p2 của B -> 404, không chủ -> 404
{
  const resOk = makeRes();
  assert.equal(
    guard(makeReq({ method: "GET", url: "/api/projects/p1/versions", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), resOk, deps),
    false,
  );

  const resOther = makeRes();
  assert.equal(
    guard(makeReq({ method: "GET", url: "/api/projects/p2/versions", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), resOther, deps),
    true,
  );
  assert.equal(resOther.status, 404);
  assert.deepEqual(resOther.parsed(), { ok: false, error: "not found" });

  const resNoOwner = makeRes();
  assert.equal(
    guard(makeReq({ method: "GET", url: "/api/projects/pInternal/versions", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), resNoOwner, deps),
    true,
  );
  assert.equal(resNoOwner.status, 404);

  const resMissing = makeRes();
  assert.equal(
    guard(makeReq({ method: "GET", url: "/api/projects/pUnknown/versions", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), resMissing, deps),
    true,
  );
  assert.equal(resMissing.status, 404);
}

// (d) Dự án mẫu: GET qua, POST /run -> 403/404
{
  const resGet = makeRes();
  assert.equal(
    guard(makeReq({ method: "GET", url: "/api/projects/kit-farm/versions", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), resGet, deps),
    false,
  );

  const resPost = makeRes();
  assert.equal(
    guard(makeReq({ method: "POST", url: "/api/projects/kit-farm/run", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), resPost, deps),
    true,
  );
  assert.ok([403, 404].includes(resPost.status), `Expected 403 or 404 for POST on sample, got ${resPost.status}`);
}

// (e) /api/kits, /health, POST /api/quickstart -> public qua
for (const [method, url] of [
  ["GET", "/api/kits"],
  ["GET", "/health"],
  ["POST", "/api/quickstart"],
  ["GET", "/api/projects"],
  ["POST", "/api/route"],
  ["GET", "/api/kit-samples"],
]) {
  const res = makeRes();
  assert.equal(
    guard(makeReq({ method, url, headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), res, deps),
    false,
    `Expected public ${method} ${url} to pass`,
  );
}

// (f) Giả x-forwarded-for từ 127.0.0.1 -> không phải admin
{
  const reqXff = makeReq({ method: "GET", url: "/mcp", remoteAddress: "127.0.0.1", headers: { "x-forwarded-for": "127.0.0.1" } });
  assert.equal(isLocalAdmin(reqXff), false);
  const res = makeRes();
  assert.equal(guard(reqXff, res, deps), true);
  assert.equal(res.status, 403);
}

// (g) Vault routes có id cũng phải kiểm chủ
{
  const resOtherSnap = makeRes();
  assert.equal(
    guard(makeReq({ method: "GET", url: "/api/vault/snapshot/p2", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), resOtherSnap, deps),
    true,
  );
  assert.equal(resOtherSnap.status, 404);

  const resOwnSnap = makeRes();
  assert.equal(
    guard(makeReq({ method: "GET", url: "/api/vault/snapshot/p1", headers: { "cf-connecting-ip": "1.2.3.4" }, clientId: "client-A" }), resOwnSnap, deps),
    false,
  );
}

// (h) Vá 16/12 (chỉ huy): trang công khai hỏi tiến độ GET /api/jobs/:id, /stream, POST /cancel.
// Job tra ra dự án; chủ dự án được, người lạ 404; job không rõ dự án 404; danh sách /api/jobs vẫn admin.
{
  const jdeps = { ...deps, projectOfJob: (jid) => ({ "job-1": "p1", "job-2": "p2" })[jid] || null };
  const ext = { "cf-connecting-ip": "1.2.3.4" };
  const run = (method, url, clientId) => { const r = makeRes(); const blocked = guard(makeReq({ method, url, headers: ext, clientId }), r, jdeps); return [blocked, r.status]; };
  assert.deepEqual(run("GET", "/api/jobs/job-1", "client-A"), [false, null]);
  assert.deepEqual(run("GET", "/api/jobs/job-1/stream", "client-A"), [false, null]);
  assert.deepEqual(run("POST", "/api/jobs/job-1/cancel", "client-A"), [false, null]);
  assert.deepEqual(run("GET", "/api/jobs/job-2", "client-A"), [true, 404]);
  assert.deepEqual(run("POST", "/api/jobs/job-2/cancel", "client-A"), [true, 404]);
  assert.deepEqual(run("GET", "/api/jobs/job-zz", "client-A"), [true, 404]);
  assert.deepEqual(run("GET", "/api/jobs", "client-A"), [true, 403]);
  assert.equal(classifyPath("GET", "/api/jobs/job-1").group, "job");
  assert.equal(classifyPath("GET", "/api/jobs/job-1").jobId, "job-1");
}

// Kiểm tra pure functions classifyPath & canAccessProject
assert.equal(classifyPath("GET", "/mcp").group, "admin");
assert.equal(classifyPath("GET", "/api/projects/p1/versions").group, "project");
assert.equal(classifyPath("GET", "/api/projects/p1/versions").id, "p1");
assert.equal(classifyPath("GET", "/api/vault/export/p1.zip").group, "vault");
assert.equal(classifyPath("GET", "/api/vault/export/p1.zip").id, "p1");
assert.equal(canAccessProject({ method: "GET", intake: { clientId: "A" }, isSample: false, clientId: "A" }), true);
assert.equal(canAccessProject({ method: "GET", intake: null, isSample: false, clientId: "A" }), false);

// GEM-41: dự án khách tên bắt đầu demo/kit/test5 vẫn chỉ thuộc về chủ (bỏ qua isSample khi có intake.clientId)
assert.equal(canAccessProject({ method: "GET", intake: { clientId: "A" }, isSample: true, clientId: "B" }), false);
assert.equal(canAccessProject({ method: "POST", intake: { clientId: "A" }, isSample: true, clientId: "A" }), true);
assert.equal(canAccessProject({ method: "GET", intake: null, isSample: true, clientId: "B" }), true);
assert.equal(canAccessProject({ method: "POST", intake: null, isSample: true, clientId: "B" }), false);
{
  const gDeps = {
    readIntake: (id) => (id === "demo-san-pham-moi" ? { clientId: "A" } : null),
    isSampleId: (id) => {
      const intake = id === "demo-san-pham-moi" ? { clientId: "A" } : null;
      if (intake?.clientId) return false;
      return /^(test5|demo|kit)-/.test(id);
    },
  };
  const ext = { "cf-connecting-ip": "1.2.3.4" };
  const rStrangerGet = makeRes();
  assert.equal(guard(makeReq({ method: "GET", url: "/api/projects/demo-san-pham-moi/versions", headers: ext, clientId: "B" }), rStrangerGet, gDeps), true);
  assert.equal(rStrangerGet.status, 404);

  const rOwnerPost = makeRes();
  assert.equal(guard(makeReq({ method: "POST", url: "/api/projects/demo-san-pham-moi/run", headers: ext, clientId: "A" }), rOwnerPost, gDeps), false);

  const rSampleGet = makeRes();
  assert.equal(guard(makeReq({ method: "GET", url: "/api/projects/kit-documentary/versions", headers: ext, clientId: "B" }), rSampleGet, gDeps), false);

  const rSamplePost = makeRes();
  assert.equal(guard(makeReq({ method: "POST", url: "/api/projects/kit-documentary/run", headers: ext, clientId: "B" }), rSamplePost, gDeps), true);
}

console.log("test-owner-guard: PASS");
