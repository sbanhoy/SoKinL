// Nhóm tiêu chí a-retention — Retention & Vault (Zero Mac mini).
// Hợp đồng số học: 90 tiêu chí = 48 P0 + 30 P1 + 12 P2 (xem CONTRACT trong qc-criteria.mjs).
// Mỗi tiêu chí: { prio, title, probe, ref } — KHÔNG khai id/group, assembler gán.
// Nguyên tắc đo: "Zero Mac mini" đo bằng du -sk thư mục project sau purge = 0 KB.
// Spec đã chốt KHÔNG có trường bytesOnServerDisk, nên tiêu chí nào cần số liệu thì đo bằng du.
//
// Probe hành vi dùng kind "node" gọi diagnose(name) bên dưới: hàm chạy thao tác thật trên
// ephemeral-vault.mjs rồi trả { ok, evidence } có số liệu cụ thể, nên khi FAIL evidence đọc được
// (engine qc-probes.mjs lấy đúng evidence này). Mọi thư mục thử đều nằm trong sandbox
// /tmp/qc1000-a-* hoặc project tiền tố qc1000-*, không đụng project thật của người dùng.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(HERE, "../../../..");

const VAULT = "sokinl-ai/app/tools/ephemeral-vault.mjs";
const SERVER = "sokinl-ai/app/server.mjs";
const MCP = "sokinl-ai/app/mcp-server.mjs";
const PROJECTS = "sokinl-ai/app/projects.mjs";
const CLIENT_VAULT = "sokinl-ai/web/client-vault.js";
const STATE = "sokinl-ai/data/ephemeral.json";
const SELF = "sokinl-ai/app/tools/qc-criteria/a-retention.mjs";

const VAULT_ABS = path.resolve(REPO_ROOT, VAULT);
const STATE_ABS = path.resolve(REPO_ROOT, STATE);

// ---------------------------------------------------------------- helpers
const file = (ref, match, count = 1) => ({ kind: "file", path: ref, match, count });

const http = (p, expect, opts = {}) => {
  const probe = { kind: "http", path: p, method: opts.method || "GET", expect };
  if (opts.body !== undefined) probe.body = opts.body;
  if (opts.pick !== undefined) probe.pick = opts.pick;
  return probe;
};

const check = (name) => ({ kind: "node", module: SELF, fn: "diagnose", args: [name] });

const compose = (...probes) => ({ kind: "compose", probes });

function sandbox() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "qc1000-a-"));
}
function put(p, n) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, Buffer.alloc(n || 16, 7));
}
function duKb(target) {
  const r = spawnSync("du", ["-sk", target], { encoding: "utf8" });
  if (r.status !== 0) return 0;
  return Number(String(r.stdout).trim().split(/\s+/)[0]) || 0;
}
function rmrf(target) {
  try {
    fs.rmSync(target, { recursive: true, force: true });
  } catch {}
}
function listDirs(target) {
  try {
    return fs.readdirSync(target, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {
    return [];
  }
}
// Junk = thư mục qc1000 còn lại quá lâu. Dùng tuổi để không kết tội project mà
// thành viên khác đang chạy kiểm định song song (vừa tạo trong vài phút).
const STALE_MS = 10 * 60 * 1000;
function staleDirs(target, prefix = "qc1000-") {
  const out = [];
  let entries = [];
  try {
    entries = fs.readdirSync(target, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const d of entries) {
    if (!d.isDirectory() || !d.name.startsWith(prefix)) continue;
    let st = null;
    try {
      st = fs.statSync(path.join(target, d.name));
    } catch {}
    const ageMs = st ? Date.now() - st.mtimeMs : STALE_MS;
    if (ageMs >= STALE_MS) out.push(`${d.name} (${Math.round(ageMs / 60000)} phút)`);
  }
  return out;
}
function readStateFile(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return { projects: [] };
  }
}
async function loadVault() {
  return import(`${pathToFileURL(VAULT_ABS).href}?v=${Date.now()}${Math.random()}`);
}
function copyVault() {
  const sb = sandbox();
  const mp = path.join(sb, "app", "tools", "ephemeral-vault.mjs");
  fs.mkdirSync(path.dirname(mp), { recursive: true });
  fs.copyFileSync(VAULT_ABS, mp);
  return { sb, mp };
}
async function loadCopy(mp) {
  return import(`${pathToFileURL(mp).href}?v=${Date.now()}${Math.random()}`);
}
function stateOf(sb) {
  return path.join(sb, "data", "ephemeral.json");
}
function writeState(sb, entries) {
  fs.mkdirSync(path.join(sb, "data"), { recursive: true });
  fs.writeFileSync(stateOf(sb), JSON.stringify({ updatedAt: new Date().toISOString(), ttlMs: 7200000, projects: entries }, null, 2));
}

const pass = (evidence) => ({ ok: true, evidence });
const fail = (evidence) => ({ ok: false, evidence });

// ---------------------------------------------------------------- hành vi thật (probe kind node)
const CHECKS = {
  async "purge-removes"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const dir = path.join(sb, "qc1000-purge-that");
      put(path.join(dir, "data", "intake.json"), 2048);
      put(path.join(dir, "out", "versions", "v1.mp4"), 4096);
      v.purgeProjectFromServerDisk("qc1000-purge-that", sb);
      if (fs.existsSync(dir)) return fail(`còn thư mục ${path.basename(dir)} sau purge`);
      return pass("purge xoá hẳn thư mục qc1000-purge-that, existsSync = false");
    } finally {
      rmrf(sb);
    }
  },

  async "purge-result"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      put(path.join(sb, "qc1000-co-dl", "data", "plan.json"), 4096);
      const res = v.purgeProjectFromServerDisk("qc1000-co-dl", sb);
      if (!res || res.ok !== true || res.purged !== true) return fail(`kết quả purge: ${JSON.stringify(res && { ok: res.ok, purged: res.purged, error: res.error })}`);
      return pass("purge trả ok = true, purged = true cho project có dữ liệu");
    } finally {
      rmrf(sb);
    }
  },

  async "purge-idempotent"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      put(path.join(sb, "qc1000-lan-hai", "data", "plan.json"), 512);
      const first = v.purgeProjectFromServerDisk("qc1000-lan-hai", sb);
      const second = v.purgeProjectFromServerDisk("qc1000-lan-hai", sb);
      if (first?.purged !== true) return fail(`lần đầu purged = ${first?.purged}, cần true`);
      if (second?.ok !== true || second?.purged !== false) return fail(`lần hai ok = ${second?.ok}, purged = ${second?.purged}, cần ok true và purged false`);
      return pass("gọi purge hai lần: lần đầu purged true, lần hai ok true purged false");
    } finally {
      rmrf(sb);
    }
  },

  async "purge-empty-id"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const res = v.purgeProjectFromServerDisk("", sb);
      if (!res || res.ok !== false || res.error !== "Invalid projectId") return fail(`id rỗng trả ${JSON.stringify(res)}, cần ok false và error Invalid projectId`);
      return pass("id rỗng bị từ chối với error Invalid projectId");
    } finally {
      rmrf(sb);
    }
  },

  async "purge-all-symbols"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const res = v.purgeProjectFromServerDisk("///", sb);
      const left = listDirs(sb);
      if (!res || res.ok !== false) return fail(`id "///" trả ${JSON.stringify(res)}, cần ok false`);
      if (left.length !== 0) return fail(`id "///" để lại ${left.length} thư mục: ${left.join(", ")}`);
      return pass('id "///" bị lọc thành rỗng, trả ok false và không tạo thư mục nào');
    } finally {
      rmrf(sb);
    }
  },

  async "purge-no-traversal"() {
    const v = await loadVault();
    const sb = sandbox();
    const sentinel = path.join(path.dirname(sb), `qc1000-sentinel-${process.pid}`);
    try {
      put(path.join(sentinel, "data", "giu-lai.json"), 128);
      v.purgeProjectFromServerDisk(`../${path.basename(sentinel)}`, sb);
      if (!fs.existsSync(sentinel)) return fail(`purge với id "../${path.basename(sentinel)}" đã xoá thư mục ngoài sandbox`);
      return pass("purge với id chứa ../ không xoá thư mục nằm ngoài sandbox");
    } finally {
      rmrf(sentinel);
      rmrf(sb);
    }
  },

  async "purge-keep-sibling"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      put(path.join(sb, "qc1000-giu-lai", "data", "plan.json"), 1024);
      put(path.join(sb, "qc1000-xoa-di", "data", "plan.json"), 1024);
      v.purgeProjectFromServerDisk("qc1000-xoa-di", sb);
      if (!fs.existsSync(path.join(sb, "qc1000-giu-lai"))) return fail("purge xoá nhầm project qc1000-giu-lai cùng vùng đệm");
      if (fs.existsSync(path.join(sb, "qc1000-xoa-di"))) return fail("project qc1000-xoa-di vẫn còn sau purge");
      return pass("chỉ qc1000-xoa-di bị xoá, qc1000-giu-lai còn nguyên");
    } finally {
      rmrf(sb);
    }
  },

  async "purge-du-zero"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const dir = path.join(sb, "qc1000-do-dung");
      put(path.join(dir, "out", "versions", "v1.mp4"), 131072);
      const before = duKb(dir);
      v.purgeProjectFromServerDisk("qc1000-do-dung", sb);
      const after = duKb(dir);
      if (before <= 0) return fail(`du -sk trước purge = ${before} KB, phép đo vô nghĩa`);
      if (after !== 0) return fail(`du -sk sau purge = ${after} KB, cần 0 KB`);
      return pass(`du -sk: ${before} KB trước purge, 0 KB sau purge`);
    } finally {
      rmrf(sb);
    }
  },

  async "purge-big-file"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const dir = path.join(sb, "qc1000-tep-lon");
      put(path.join(dir, "assets", "raw", "clip.bin"), 2 * 1024 * 1024);
      v.purgeProjectFromServerDisk("qc1000-tep-lon", sb);
      if (fs.existsSync(dir)) return fail(`còn thư mục ${path.basename(dir)} chứa tệp 2 MB sau purge`);
      return pass("purge xoá hết tệp 2 MB nằm trong assets/raw");
    } finally {
      rmrf(sb);
    }
  },

  async "purge-safeid"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      put(path.join(sb, "qc1000abc", "data", "plan.json"), 256);
      const res = v.purgeProjectFromServerDisk("qc1000 abc!", sb);
      if (!res || res.projectId !== "qc1000abc") return fail(`projectId trả về ${JSON.stringify(res?.projectId)}, cần safeId qc1000abc`);
      if (fs.existsSync(path.join(sb, "qc1000abc"))) return fail("thư mục qc1000abc vẫn còn sau purge");
      return pass('id "qc1000 abc!" lọc thành qc1000abc, xoá đúng thư mục và trả projectId = qc1000abc');
    } finally {
      rmrf(sb);
    }
  },

  async "purge-missing-workspace"() {
    const v = await loadVault();
    let thrown = null;
    let res = null;
    try {
      res = v.purgeProjectFromServerDisk("qc1000-thieu-workspace");
    } catch (err) {
      thrown = err;
    }
    if (thrown) return fail(`purge ném ${thrown.name}: ${thrown.message} khi thiếu workspaceDir, cần trả ok false`);
    if (!res || res.ok !== false) return fail(`purge thiếu workspaceDir trả ${JSON.stringify(res)}, cần ok false`);
    return pass("purge thiếu workspaceDir trả ok false có kiểm soát");
  },

  async "purge-empty-dir"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const dir = path.join(sb, "qc1000-rong");
      fs.mkdirSync(dir, { recursive: true });
      const res = v.purgeProjectFromServerDisk("qc1000-rong", sb);
      if (!res || res.purged !== true) return fail(`thư mục rỗng trả purged = ${res?.purged}, cần true`);
      if (fs.existsSync(dir)) return fail("thư mục rỗng vẫn còn sau purge");
      return pass("thư mục project rỗng vẫn được purge với purged = true");
    } finally {
      rmrf(sb);
    }
  },

  async "sweep-expired"() {
    const { sb, mp } = copyVault();
    try {
      const ws = path.join(sb, "projects");
      put(path.join(ws, "qc1000-het-han", "data", "plan.json"), 2048);
      writeState(sb, [{ projectId: "qc1000-het-han", projectDir: path.join(ws, "qc1000-het-han"), touchedAt: 1, expiresAt: Date.now() - 1000 }]);
      const v = await loadCopy(mp);
      const out = v.sweepExpiredEphemeralProjects(ws);
      if (!out || out.purgedCount !== 1) return fail(`sweep trả purgedCount = ${out?.purgedCount}, cần 1 (purgedIds: ${JSON.stringify(out?.purgedIds)})`);
      if (fs.existsSync(path.join(ws, "qc1000-het-han"))) return fail("project qc1000-het-han hết hạn vẫn còn sau sweep");
      return pass("sweep dọn 1 project qc1000 hết hạn, purgedCount = 1");
    } finally {
      rmrf(sb);
    }
  },

  async "sweep-keeps-alive"() {
    const { sb, mp } = copyVault();
    try {
      const ws = path.join(sb, "projects");
      put(path.join(ws, "qc1000-con-han", "data", "plan.json"), 1024);
      writeState(sb, [{ projectId: "qc1000-con-han", projectDir: path.join(ws, "qc1000-con-han"), touchedAt: Date.now(), expiresAt: Date.now() + 3600000 }]);
      const v = await loadCopy(mp);
      const out = v.sweepExpiredEphemeralProjects(ws);
      if (out.purgedCount !== 0) return fail(`sweep dọn nhầm ${out.purgedCount} project còn hạn TTL`);
      if (!fs.existsSync(path.join(ws, "qc1000-con-han"))) return fail("project còn hạn TTL bị xoá nhầm");
      return pass("sweep giữ nguyên project còn hạn TTL, purgedCount = 0");
    } finally {
      rmrf(sb);
    }
  },

  async "sweep-clears-registry"() {
    const { sb, mp } = copyVault();
    try {
      const ws = path.join(sb, "projects");
      put(path.join(ws, "qc1000-sweep-so", "data", "plan.json"), 1024);
      writeState(sb, [{ projectId: "qc1000-sweep-so", projectDir: path.join(ws, "qc1000-sweep-so"), touchedAt: 1, expiresAt: Date.now() - 1000 }]);
      const v = await loadCopy(mp);
      v.sweepExpiredEphemeralProjects(ws);
      const raw = readStateFile(stateOf(sb));
      const left = (raw.projects || []).map((p) => String(p.projectId || "")).filter((id) => id.startsWith("qc1000-"));
      if (left.length) return fail(`sổ ephemeral sau sweep còn ${left.length} id qc1000: ${left.join(", ")}`);
      return pass("sau sweep, data/ephemeral.json không còn id qc1000- nào");
    } finally {
      rmrf(sb);
    }
  },

  async "sweep-missing-dir"() {
    const { sb, mp } = copyVault();
    try {
      const ws = path.join(sb, "projects");
      writeState(sb, [{ projectId: "qc1000-da-mat", projectDir: path.join(ws, "qc1000-da-mat"), touchedAt: 1, expiresAt: Date.now() - 1000 }]);
      const v = await loadCopy(mp);
      const out = v.sweepExpiredEphemeralProjects(ws);
      if (!out || typeof out.purgedCount !== "number") return fail(`sweep trả ${JSON.stringify(out)}, cần object có purgedCount`);
      return pass(`sweep chịu được thư mục đã mất, purgedCount = ${out.purgedCount}`);
    } finally {
      rmrf(sb);
    }
  },

  async "registry-no-dangling"() {
    // Chỉ kết tội entry đã cũ: trong lúc 8 nhóm chạy song song, một project vừa bị dọn
    // có thể còn trong sổ vài phút. Quá 15 phút mà vẫn trỏ thư mục mất thì là rác thật.
    const GRACE_MS = 15 * 60 * 1000;
    const raw = readStateFile(STATE_ABS);
    const now = Date.now();
    const bad = (raw.projects || []).filter((p) => {
      if (!p || !p.projectDir) return false;
      if (fs.existsSync(p.projectDir)) return false;
      const touched = Number(p.touchedAt) || 0;
      return !touched || now - touched >= GRACE_MS;
    });
    const fresh = (raw.projects || []).length - (raw.projects || []).filter((p) => p && p.projectDir && !fs.existsSync(p.projectDir)).length;
    if (bad.length) return fail(`sổ ephemeral trỏ ${bad.length} thư mục đã mất quá 15 phút: ${bad.map((p) => `${p.projectId} -> ${p.projectDir}`).join(", ")}`);
    return pass(`sổ ephemeral có ${(raw.projects || []).length} project, ${fresh} project còn thư mục, không entry cũ nào trỏ thư mục đã mất`);
  },

  async "purge-clears-disk-registry"() {
    const { sb, mp } = copyVault();
    try {
      const ws = path.join(sb, "projects");
      put(path.join(ws, "qc1000-so-purge", "data", "plan.json"), 512);
      const v = await loadCopy(mp);
      v.registerEphemeralProject("qc1000-so-purge", path.join(ws, "qc1000-so-purge"), 60000);
      const before = (readStateFile(stateOf(sb)).projects || []).map((p) => p.projectId);
      if (!before.includes("qc1000-so-purge")) return fail("registerEphemeralProject không ghi id vào sổ trên đĩa");
      v.purgeProjectFromServerDisk("qc1000-so-purge", ws);
      const left = (readStateFile(stateOf(sb)).projects || []).map((p) => p.projectId);
      if (left.includes("qc1000-so-purge")) return fail("sau purge, sổ trên đĩa vẫn còn id qc1000-so-purge");
      return pass("register ghi id vào sổ, purge gỡ đúng id đó khỏi sổ trên đĩa");
    } finally {
      rmrf(sb);
    }
  },

  async "registry-no-a-probe"() {
    const raw = readStateFile(STATE_ABS);
    const mine = new Set(["qc1000-import-probe", "qc1000-goi-hai-lan", "qc1000-khong-ton-tai"]);
    const left = (raw.projects || []).map((p) => String(p.projectId || "")).filter((id) => mine.has(id));
    if (left.length) return fail(`sổ ephemeral thật còn ${left.length} id của nhóm A: ${left.join(", ")}`);
    return pass(`sổ ephemeral thật không còn id nào của nhóm A (${[...mine].join(", ")})`);
  },

  async "import-probe-clean"() {
    const v = await loadVault();
    const id = "qc1000-import-probe";
    const dir = path.join(REPO_ROOT, id);
    v.purgeProjectFromServerDisk(id, REPO_ROOT);
    const raw = readStateFile(STATE_ABS);
    const left = (raw.projects || []).map((p) => String(p.projectId || "")).filter((pid) => pid === id);
    if (fs.existsSync(dir)) return fail(`còn thư mục ${id} trên Mac mini sau khi purge`);
    if (left.length) return fail(`sổ ephemeral còn id ${id} sau khi purge`);
    return pass(`import rồi purge: không còn thư mục ${id}, sổ ephemeral không còn id này`);
  },

  async "restore-rejects-invalid"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      let thrown = null;
      try {
        v.restoreProjectFromClientSnapshot(null, sb);
      } catch (err) {
        thrown = err;
      }
      if (!thrown) return fail("restoreProjectFromClientSnapshot(null) không ném lỗi, gói rác sẽ được nhận");
      if (!/không hợp lệ/i.test(thrown.message)) return fail(`thông điệp lỗi không nói gói không hợp lệ: "${thrown.message}"`);
      return pass(`gói rỗng bị từ chối: "${thrown.message}"`);
    } finally {
      rmrf(sb);
    }
  },

  async "du-before-after"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const dir = path.join(sb, "qc1000-do-truoc-sau");
      put(path.join(dir, "data", "plan.json"), 65536);
      const before = duKb(dir);
      v.purgeProjectFromServerDisk("qc1000-do-truoc-sau", sb);
      const after = duKb(dir);
      if (before <= 0) return fail(`du -sk trước purge = ${before} KB, cần lớn hơn 0`);
      if (after !== 0) return fail(`du -sk sau purge = ${after} KB, cần 0 KB`);
      return pass(`du -sk trước purge ${before} KB, sau purge 0 KB`);
    } finally {
      rmrf(sb);
    }
  },

  async "du-256kb"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const dir = path.join(sb, "qc1000-256kb");
      put(path.join(dir, "out", "versions", "v1.mp4"), 256 * 1024);
      const before = duKb(dir);
      v.purgeProjectFromServerDisk("qc1000-256kb", sb);
      const after = duKb(dir);
      if (before < 250) return fail(`du -sk trước purge = ${before} KB, cần ít nhất 250 KB để phép đo có nghĩa`);
      if (after !== 0) return fail(`du -sk sau purge = ${after} KB, cần 0 KB`);
      return pass(`project 256 KB: du -sk ${before} KB -> ${after} KB sau purge`);
    } finally {
      rmrf(sb);
    }
  },

  async "du-three-files"() {
    const v = await loadVault();
    const sb = sandbox();
    try {
      const dir = path.join(sb, "qc1000-ba-tep");
      for (const name of ["a.bin", "b.bin", "c.bin"]) put(path.join(dir, "assets", "raw", name), 100 * 1024);
      const before = duKb(dir);
      v.purgeProjectFromServerDisk("qc1000-ba-tep", sb);
      const after = duKb(dir);
      if (before < 300) return fail(`du -sk trước purge = ${before} KB, cần ít nhất 300 KB`);
      if (after !== 0) return fail(`du -sk sau purge = ${after} KB, cần 0 KB`);
      return pass(`3 tệp 100 KB: du -sk ${before} KB -> 0 KB sau purge`);
    } finally {
      rmrf(sb);
    }
  },

  async "tmp-no-qc1000-zip"() {
    const names = fs.readdirSync("/tmp").filter((n) => /^qc1000-.*\.sokinl-project\.zip$/.test(n));
    const stale = names.filter((n) => {
      let st = null;
      try {
        st = fs.statSync(path.join("/tmp", n));
      } catch {}
      return st ? Date.now() - st.mtimeMs >= STALE_MS : true;
    });
    if (stale.length) return fail(`/tmp còn ${stale.length} gói zip qc1000 bị bỏ quên: ${stale.join(", ")}`);
    return pass(`/tmp không còn gói zip qc1000 bị bỏ quên (${names.length} gói đang được dùng)`);
  },

  async "export-route-zip-clean"() {
    // Chấm ở TẦNG ROUTE, không đòi thư viện tự xoá zip: thư viện phải trả zipPath để
    // streamFileWithRange gửi đi (server.mjs:2690-2692). Rò rỉ thật là sau khi response
    // xong mà gói tạm vẫn nằm trên /tmp của Mac mini.
    const base = String(process.env.QC_BASE_URL || "http://127.0.0.1:4317").replace(/\/+$/, "");
    const id = "qc1000-export-route";
    const tmpZip = path.join("/tmp", `${id}.sokinl-project.zip`);
    const v = await loadVault();
    try {
      v.purgeProjectFromServerDisk(id, REPO_ROOT);
      rmrf(tmpZip);
      const imp = await fetch(`${base}/api/vault/import`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ snapshot: { projectId: id, intake: { prompt: "qc1000 kiem tra export route" } } }),
      });
      if (imp.status !== 201) return fail(`import ${id} trả HTTP ${imp.status}, cần 201 để dựng project thử`);
      const res = await fetch(`${base}/api/vault/export/${id}.zip`);
      const bytes = Buffer.from(await res.arrayBuffer());
      const type = String(res.headers.get("content-type") || "");
      if (res.status !== 200) return fail(`GET /api/vault/export/${id}.zip trả HTTP ${res.status}, cần 200`);
      if (!/zip/i.test(type)) return fail(`Content-Type của gói export là "${type}", cần application/zip`);
      if (bytes.length === 0) return fail("gói export trả 0 byte, trình duyệt không lưu được");
      if (fs.existsSync(tmpZip)) {
        const kb = duKb(tmpZip);
        return fail(`route export gửi xong vẫn còn ${path.basename(tmpZip)} (${kb} KB) trên /tmp của Mac mini`);
      }
      return pass(`export 200 ${type} ${bytes.length} byte, /tmp không còn gói zip sau khi response xong`);
    } finally {
      rmrf(tmpZip);
      v.purgeProjectFromServerDisk(id, REPO_ROOT);
    }
  },

  async "workspace-no-qc1000"() {
    const left = staleDirs(REPO_ROOT);
    if (left.length) return fail(`gốc workspace còn ${left.length} thư mục qc1000 bị bỏ quên: ${left.join(", ")}`);
    return pass("gốc workspace không còn thư mục qc1000 bị bỏ quên quá 10 phút");
  },

  async "kits-no-qc1000"() {
    const left = staleDirs(path.join(REPO_ROOT, "kits"));
    if (left.length) return fail(`thư mục kits còn ${left.length} thư mục qc1000 bị bỏ quên: ${left.join(", ")}`);
    return pass("thư mục kits không còn thư mục qc1000 bị bỏ quên");
  },

  async "purge-zip-tmp"() {
    const { sb, mp } = copyVault();
    const ws = path.join(sb, "projects");
    const id = "qc1000-purge-zip-tmp";
    const tmpZip = path.join("/tmp", `${id}.sokinl-project.zip`);
    try {
      put(path.join(ws, id, "data", "plan.json"), 1024);
      const v = await loadCopy(mp);
      v.createPortableProjectZip(id, ws);
      v.purgeProjectFromServerDisk(id, ws);
      if (fs.existsSync(tmpZip)) return fail(`purge xoá project nhưng còn gói ${path.basename(tmpZip)} (${duKb(tmpZip)} KB) trong /tmp`);
      return pass("purge dọn cả gói zip /tmp của chính project");
    } finally {
      rmrf(tmpZip);
      rmrf(sb);
    }
  },
};

export const BEHAVIOR_CHECKS = Object.keys(CHECKS);

/** Chạy một phép kiểm hành vi, luôn trả { ok, evidence } đọc được (không ném). */
export async function diagnose(name) {
  const fn = CHECKS[String(name || "")];
  if (!fn) return fail(`không có phép kiểm hành vi tên "${name}"`);
  try {
    return await fn();
  } catch (err) {
    return fail(`phép kiểm "${name}" ném ${err?.name}: ${err?.message}`);
  }
}

// ---------------------------------------------------------------- F1. purgeProjectFromServerDisk (source)
const F1 = [
  { prio: "P0", title: "ephemeral-vault.mjs xuất hàm purgeProjectFromServerDisk để xoá project khỏi ổ đĩa Mac mini", probe: file(VAULT, String.raw`export function purgeProjectFromServerDisk`), ref: VAULT },
  { prio: "P0", title: "purge lọc projectId qua whitelist chữ số chữ cái gạch dưới gạch ngang trước khi ghép đường dẫn", probe: file(VAULT, String.raw`replace\(/\[\^a-zA-Z0-9_-\]/g, ""\)`, 4), ref: VAULT },
  { prio: "P1", title: "purge ghép thư mục đích bằng path.join giữa workspaceDir và id đã lọc", probe: file(VAULT, String.raw`const targetDir = path\.join\(workspaceDir, safeId\);`), ref: VAULT },
  { prio: "P0", title: "purge gỡ project khỏi sổ ephemeral trong bộ nhớ rồi ghi lại sổ xuống đĩa ngay", probe: file(VAULT, String.raw`ephemeralRegistry\.delete\(safeId\);\s*persistRegistryToDisk\(\);`), ref: VAULT },
  { prio: "P0", title: "purge xoá thư mục project bằng fs.rmSync đệ quy và force, không chỉ xoá một tệp", probe: file(VAULT, String.raw`fs\.rmSync\(targetDir, \{ recursive: true, force: true \}\);`), ref: VAULT },
  { prio: "P0", title: "purge trả purged true khi đã xoá thật thư mục trên Mac mini", probe: file(VAULT, String.raw`purged: true`), ref: VAULT },
  { prio: "P0", title: "purge trả purged false khi project vốn không còn trên Mac mini", probe: file(VAULT, String.raw`purged: false`), ref: VAULT },
  { prio: "P1", title: "purge từ chối projectId rỗng bằng lỗi Invalid projectId thay vì xoá bừa", probe: file(VAULT, String.raw`error: "Invalid projectId"`), ref: VAULT },
  { prio: "P1", title: "purge trả ok false kèm error thay vì ném lỗi ra ngoài khi xoá thất bại", probe: file(VAULT, String.raw`return \{ ok: false, error: err\.message \};`), ref: VAULT },
  { prio: "P1", title: "purge chỉ xoá khi fs.existsSync thấy thư mục project trong khối try", probe: file(VAULT, String.raw`try \{\s*if \(fs\.existsSync\(targetDir\)\)`), ref: VAULT },
  { prio: "P2", title: "thông điệp purge nói rõ đã giải phóng 100% dung lượng project trên Mac mini", probe: file(VAULT, String.raw`Đã giải phóng 100% dung lượng project trên Mac mini`), ref: VAULT },
  { prio: "P2", title: "thông điệp purge khi không còn bản tạm ghi Project không còn lưu trên Mac mini", probe: file(VAULT, String.raw`Project không còn lưu trên Mac mini`), ref: VAULT },
];

// ---------------------------------------------------------------- F2. purge behavior
const F2 = [
  { prio: "P0", title: "purge xoá thật thư mục qc1000 trong vùng đệm thử, existsSync trả false sau khi gọi", probe: check("purge-removes"), ref: VAULT },
  { prio: "P0", title: "purge trả ok true và purged true khi xoá được project thật trong vùng đệm thử", probe: check("purge-result"), ref: VAULT },
  { prio: "P0", title: "purge gọi lần hai vẫn ok true nhưng purged false, tức là idempotent không ném lỗi", probe: check("purge-idempotent"), ref: VAULT },
  { prio: "P1", title: "purge với projectId rỗng trả ok false và error Invalid projectId, không xoá gì", probe: check("purge-empty-id"), ref: VAULT },
  { prio: "P0", title: "purge với projectId toàn ký tự lạ bị lọc thành rỗng nên trả ok false, không xoá nhầm thư mục", probe: check("purge-all-symbols"), ref: VAULT },
  { prio: "P0", title: "purge với projectId chứa hai chấm và gạch chéo không xoá thư mục nằm ngoài sandbox", probe: check("purge-no-traversal"), ref: VAULT },
  { prio: "P1", title: "purge một project qc1000 không làm mất thư mục project qc1000 khác cùng vùng đệm", probe: check("purge-keep-sibling"), ref: VAULT },
  { prio: "P0", title: "du -sk thư mục project sau purge trả 0 KB, đúng định nghĩa Zero Mac mini đã chốt", probe: check("purge-du-zero"), ref: VAULT },
  { prio: "P1", title: "purge xoá được tệp lớn nằm sâu trong thư mục con của project qc1000", probe: check("purge-big-file"), ref: VAULT },
  { prio: "P1", title: "purge trả projectId đã lọc ký tự lạ chứ không trả lại id gốc của người gọi", probe: check("purge-safeid"), ref: VAULT },
  { prio: "P2", title: "purge thiếu workspaceDir trả ok false có kiểm soát thay vì ném TypeError ra ngoài", probe: check("purge-missing-workspace"), ref: VAULT },
  { prio: "P2", title: "purge thư mục project rỗng vẫn báo purged true và xoá thư mục", probe: check("purge-empty-dir"), ref: VAULT },
];

// ---------------------------------------------------------------- F3. sweep
const F3 = [
  { prio: "P0", title: "ephemeral-vault.mjs xuất hàm sweepExpiredEphemeralProjects nhận workspaceDir", probe: file(VAULT, String.raw`export function sweepExpiredEphemeralProjects\(workspaceDir\)`), ref: VAULT },
  { prio: "P0", title: "sweep chỉ chọn project có now lớn hơn hoặc bằng expiresAt để dọn", probe: file(VAULT, String.raw`if \(now >= info\.expiresAt\)`), ref: VAULT },
  { prio: "P1", title: "sweep trả danh sách purgedIds để biết project nào vừa bị dọn", probe: file(VAULT, String.raw`const purgedIds = \[\];`), ref: VAULT },
  { prio: "P1", title: "sweep trả purgedCount đếm đúng số project vừa dọn", probe: file(VAULT, String.raw`purgedCount: purgedIds\.length`), ref: VAULT },
  { prio: "P1", title: "sweep trả sweptAt dạng ISO để ghi biên bản lần quét", probe: file(VAULT, String.raw`sweptAt: new Date\(now\)\.toISOString\(\)`), ref: VAULT },
  { prio: "P0", title: "sweep dọn thật project qc1000 đã hết hạn TTL trong vùng đệm thử", probe: check("sweep-expired"), ref: VAULT },
  { prio: "P0", title: "sweep không đụng project qc1000 còn hạn TTL", probe: check("sweep-keeps-alive"), ref: VAULT },
  { prio: "P0", title: "sweep gỡ project đã dọn khỏi sổ ephemeral.json trên đĩa", probe: check("sweep-clears-registry"), ref: VAULT },
  { prio: "P0", title: "server.mjs hẹn giờ quét sweep mỗi 5 phút bằng setInterval unref", probe: file(SERVER, String.raw`5 \* 60 \* 1000\)\.unref\(\);`), ref: SERVER },
  { prio: "P2", title: "sweep không ném lỗi khi thư mục project đã bị xoá tay trước đó", probe: check("sweep-missing-dir"), ref: VAULT },
];

// ---------------------------------------------------------------- F4. registry ephemeral
const F4 = [
  { prio: "P0", title: "sổ ephemeral được ghi xuống data/ephemeral.json để sống sót qua lần restart", probe: file(VAULT, String.raw`"data", "ephemeral\.json"`), ref: VAULT },
  { prio: "P0", title: "sổ ephemeral được nạp lại từ đĩa ngay khi module được import", probe: file(VAULT, "\nloadRegistryFromDisk\\(\\);\n"), ref: VAULT },
  { prio: "P1", title: "ephemeral-vault.mjs xuất registerEphemeralProject để đánh dấu project tạm", probe: file(VAULT, String.raw`export function registerEphemeralProject`), ref: VAULT },
  { prio: "P1", title: "ephemeral-vault.mjs xuất touchEphemeralProject để gia hạn TTL khi đang sửa", probe: file(VAULT, String.raw`export function touchEphemeralProject`), ref: VAULT },
  { prio: "P0", title: "TTL mặc định của project tạm là 2 giờ theo Luật Bất Biến v12", probe: file(VAULT, String.raw`DEFAULT_EPHEMERAL_TTL_MS = 2 \* 60 \* 60 \* 1000`), ref: VAULT },
  { prio: "P1", title: "TTL đăng ký không được thấp hơn 60 giây, chặn giá trị 0 hoặc âm", probe: file(VAULT, String.raw`Math\.max\(60_000`, 2), ref: VAULT },
  { prio: "P0", title: "sổ ephemeral thật trên Mac mini không còn trỏ thư mục project đã biến mất quá 15 phút", probe: check("registry-no-dangling"), ref: STATE },
  { prio: "P0", title: "purge gỡ id qc1000 khỏi sổ ephemeral.json trên đĩa chứ không chỉ xoá thư mục", probe: check("purge-clears-disk-registry"), ref: VAULT },
  { prio: "P1", title: "sổ ephemeral thật trên Mac mini không còn id project qc1000 của nhóm A sau khi chạy", probe: check("registry-no-a-probe"), ref: STATE },
  { prio: "P2", title: "sổ ephemeral ghi kèm updatedAt và ttlMs để kiểm toán thời điểm dọn", probe: file(VAULT, String.raw`updatedAt: new Date\(\)\.toISOString\(\),\s*ttlMs: DEFAULT_EPHEMERAL_TTL_MS`), ref: VAULT },
];

// ---------------------------------------------------------------- F5. route POST /api/vault/purge/:id
const F5 = [
  { prio: "P0", title: "server đăng ký route POST /api/vault/purge/:id với id whitelist chữ số chữ cái", probe: file(SERVER, String.raw`vault\\/purge`), ref: SERVER },
  { prio: "P0", title: "route purge gọi purgeProjectFromServerDisk với đúng id và WORKSPACE", probe: file(SERVER, String.raw`purgeProjectFromServerDisk\(id, WORKSPACE\)`), ref: SERVER },
  { prio: "P0", title: "route purge làm mới cache danh sách project để sidebar không còn project vừa xoá", probe: file(SERVER, String.raw`purgeProjectFromServerDisk\(id, WORKSPACE\);\s*invalidateProjectList\?\.\(\);`), ref: SERVER },
  { prio: "P0", title: "route purge trả 200 khi ok và 400 khi purge thất bại", probe: file(SERVER, String.raw`json\(res, out\.ok \? 200 : 400, out\)`), ref: SERVER },
  { prio: "P0", title: "POST /api/vault/purge id không tồn tại trả 200 kèm ok true, không phải lỗi", probe: http("/api/vault/purge/qc1000-khong-ton-tai", { status: 200, equals: true }, { method: "POST", pick: "ok" }), ref: SERVER },
  { prio: "P0", title: "POST /api/vault/purge với id chứa hai chấm trả 404, chặn thoát thư mục", probe: http("/api/vault/purge/qc1000..x", { status: 404 }, { method: "POST" }), ref: SERVER },
  { prio: "P1", title: "POST /api/vault/purge với id chứa ký tự lạ bị route regex chặn và trả 404", probe: http("/api/vault/purge/qc1000%20co%20dau%20cach", { status: 404 }, { method: "POST" }), ref: SERVER },
  { prio: "P1", title: "POST /api/vault/purge trả projectId đã lọc trong JSON để client đối chiếu", probe: http("/api/vault/purge/qc1000-khong-ton-tai", { status: 200, equals: "qc1000-khong-ton-tai" }, { method: "POST", pick: "projectId" }), ref: SERVER },
  { prio: "P2", title: "POST /api/vault/purge trả message tiếng Việt nói rõ Mac mini", probe: http("/api/vault/purge/qc1000-khong-ton-tai", { status: 200, includes: "Mac mini" }, { method: "POST", pick: "message" }), ref: SERVER },
  { prio: "P2", title: "GET /api/vault/purge/:id bị từ chối 404 vì chỉ nhận POST", probe: http("/api/vault/purge/qc1000-khong-ton-tai", { status: 404 }), ref: SERVER },
];

// ---------------------------------------------------------------- F6. export / import vault
const F6 = [
  { prio: "P0", title: "server đăng ký route GET /api/vault/snapshot/:id để đóng gói dữ liệu project", probe: file(SERVER, String.raw`vault\\/snapshot`), ref: SERVER },
  { prio: "P0", title: "route snapshot gọi buildClientVaultSnapshot với id và WORKSPACE", probe: file(SERVER, String.raw`buildClientVaultSnapshot\(id, WORKSPACE\)`), ref: SERVER },
  { prio: "P0", title: "GET /api/vault/snapshot id không tồn tại trả 404 để client re-hydrate từ máy họ", probe: http("/api/vault/snapshot/qc1000-khong-ton-tai", { status: 404 }), ref: SERVER },
  { prio: "P0", title: "GET /api/vault/snapshot id không tồn tại trả ok false trong JSON lỗi", probe: http("/api/vault/snapshot/qc1000-khong-ton-tai", { status: 404, equals: false }, { pick: "ok" }), ref: SERVER },
  { prio: "P0", title: "server đăng ký route GET /api/vault/export/:id.zip để tải gói project đầy đủ", probe: file(SERVER, String.raw`vault\\/export`), ref: SERVER },
  { prio: "P0", title: "route export gọi createPortableProjectZip với id và WORKSPACE", probe: file(SERVER, String.raw`createPortableProjectZip\(id, WORKSPACE\)`), ref: SERVER },
  { prio: "P0", title: "server đăng ký route POST /api/vault/import để khôi phục gói project từ máy khách", probe: file(SERVER, String.raw`vault\\/import`), ref: SERVER },
  { prio: "P0", title: "route import gọi restoreProjectFromClientSnapshot với snapshot và WORKSPACE", probe: file(SERVER, String.raw`restoreProjectFromClientSnapshot\(snapshot, WORKSPACE\)`), ref: SERVER },
  { prio: "P0", title: "route import trả 201 kèm kết quả khôi phục cho client", probe: file(SERVER, String.raw`json\(res, 201, restored\)`), ref: SERVER },
  {
    prio: "P0",
    title: "import rồi purge qua HTTP để lại 0 tệp và 0 dòng sổ cho project qc1000 thử nghiệm",
    probe: compose(
      http("/api/vault/import", { status: 201, equals: true }, {
        method: "POST",
        pick: "ok",
        body: { snapshot: { projectId: "qc1000-import-probe", intake: { prompt: "qc1000 kiem tra import" }, plan: { title: "qc1000 import" } } },
      }),
      http("/api/vault/purge/qc1000-import-probe", { status: 200, equals: true }, { method: "POST", pick: "purged" }),
      check("import-probe-clean"),
    ),
    ref: SERVER,
  },
  { prio: "P0", title: "restore ghi lại data/intake.json khi khôi phục project từ gói của người dùng", probe: file(VAULT, String.raw`"data", "intake\.json"`), ref: VAULT },
  { prio: "P0", title: "restore đăng ký lại project tạm để sweep dọn đúng hạn sau khi khôi phục", probe: file(VAULT, String.raw`registerEphemeralProject\(safeId, projectDir\)`), ref: VAULT },
  { prio: "P0", title: "restore từ chối gói dữ liệu không hợp lệ bằng lỗi tiếng Việt rõ ràng", probe: check("restore-rejects-invalid"), ref: VAULT },
  { prio: "P0", title: "snapshot client vault khai schema sokinl.client-vault.v2 để trình duyệt phân biệt phiên bản", probe: file(VAULT, String.raw`sokinl\.client-vault\.v2`), ref: VAULT },
  { prio: "P1", title: "snapshot khai storagePolicy client-owned-ephemeral-compute đúng triết lý lưu phía người dùng", probe: file(VAULT, String.raw`client-owned-ephemeral-compute`), ref: VAULT },
  { prio: "P1", title: "MCP tool studio_export_user_vault purge Mac mini khi purgeServerAfterExport bật", probe: file(MCP, String.raw`purgeResult = purgeProjectFromServerDisk\(projectId, WORKSPACE\)`), ref: MCP },
  { prio: "P1", title: "MCP tool studio_import_user_vault gọi restoreProjectFromClientSnapshot để re-hydrate", probe: file(MCP, String.raw`restoreProjectFromClientSnapshot\(args\.snapshot, WORKSPACE\)`), ref: MCP },
  { prio: "P1", title: "client-vault.js gọi POST /api/vault/purge ngay sau khi lưu project về máy người dùng", probe: file(CLIENT_VAULT, String.raw`vault/purge/\$\{encodeURIComponent`), ref: CLIENT_VAULT },
  { prio: "P1", title: "client-vault.js có hàm syncProjectFromServerToClient để kéo gói project từ Mac mini", probe: file(CLIENT_VAULT, String.raw`async function syncProjectFromServerToClient`), ref: CLIENT_VAULT },
  { prio: "P1", title: "ephemeral-vault.mjs xuất buildClientVaultSnapshot để đóng gói dữ liệu project", probe: file(VAULT, String.raw`export function buildClientVaultSnapshot`), ref: VAULT },
  { prio: "P1", title: "ephemeral-vault.mjs xuất createPortableProjectZip để tạo gói .sokinl-project.zip", probe: file(VAULT, String.raw`export function createPortableProjectZip`), ref: VAULT },
  { prio: "P1", title: "route export gửi tệp zip kèm tên tải về lấy từ zipInfo.filename", probe: file(SERVER, String.raw`zipInfo\.filename`), ref: SERVER },
  { prio: "P2", title: "GET /api/vault/export của project không tồn tại trả 404 thay vì 500 kèm stack", probe: http("/api/vault/export/qc1000-khong-ton-tai.zip", { status: 404 }), ref: SERVER },
  { prio: "P2", title: "gói zip xuất vault được ghi vào /tmp của máy chủ, cần dọn để giữ Zero Mac mini", probe: file(VAULT, String.raw`path\.join\("\/tmp"`), ref: VAULT },
];

// ---------------------------------------------------------------- F7. Zero bytes bằng du -sk
const F7 = [
  { prio: "P0", title: "du -sk thư mục project có dữ liệu trước purge lớn hơn 0 và bằng 0 sau purge", probe: check("du-before-after"), ref: VAULT },
  { prio: "P0", title: "mã nguồn không bịa trường bytesOnServerDisk vì spec đã chốt đo bằng du -sk", probe: file(VAULT, String.raw`bytesOnServerDisk`, 0), ref: VAULT },
  { prio: "P0", title: "du -sk thư mục project 256 KB trước purge phải ít nhất 250 KB để phép đo có nghĩa", probe: check("du-256kb"), ref: VAULT },
  { prio: "P1", title: "du -sk giảm đúng khi purge project qc1000 có ba tệp con mỗi tệp 100 KB", probe: check("du-three-files"), ref: VAULT },
  { prio: "P1", title: "thư mục /tmp của máy chủ không còn gói zip qc1000 sót lại quá 10 phút từ lần xuất vault trước", probe: check("tmp-no-qc1000-zip"), ref: VAULT },
  { prio: "P2", title: "route GET /api/vault/export gửi đúng gói zip và không để lại gói tạm trong /tmp sau khi response xong", probe: check("export-route-zip-clean"), ref: VAULT },
];

// ---------------------------------------------------------------- F8. Zero Mac mini: không còn dấu vết qc1000-
const F8 = [
  { prio: "P0", title: "gốc workspace không còn thư mục qc1000 bị bỏ quên quá 10 phút sau khi chạy kiểm định", probe: check("workspace-no-qc1000"), ref: PROJECTS },
  { prio: "P0", title: "thư mục kits không còn thư mục qc1000 bị bỏ quên quá 10 phút", probe: check("kits-no-qc1000"), ref: PROJECTS },
  { prio: "P1", title: "GET /api/vault/snapshot 404 trả hint hướng dẫn mở lại project đã lưu trên máy", probe: http("/api/vault/snapshot/qc1000-khong-ton-tai", { status: 404, includes: "mở lại" }, { pick: "hint" }), ref: SERVER },
  { prio: "P1", title: "gói zip ghi kèm sokinl-project-manifest.json trước khi nén để khôi phục được", probe: file(VAULT, String.raw`sokinl-project-manifest\.json`, 2), ref: VAULT },
  {
    prio: "P1",
    title: "POST /api/vault/purge gọi hai lần liên tiếp đều trả 200, giữ tính idempotent qua HTTP",
    probe: compose(
      http("/api/vault/purge/qc1000-goi-hai-lan", { status: 200, equals: true }, { method: "POST", pick: "ok" }),
      http("/api/vault/purge/qc1000-goi-hai-lan", { status: 200, equals: true }, { method: "POST", pick: "ok" }),
    ),
    ref: SERVER,
  },
  { prio: "P2", title: "purge project qc1000 tự dọn luôn gói zip /tmp của chính project đó", probe: check("purge-zip-tmp"), ref: VAULT },
];

export const criteria = [...F1, ...F2, ...F3, ...F4, ...F5, ...F6, ...F7, ...F8];
