// Pure route classification and ownership guard for SoKinL AI public vs local-admin traffic.

export const LOCAL_LOOPBACK_ADDRS = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

export const PROXY_HEADERS = ["cf-connecting-ip", "cf-ray", "x-forwarded-for"];

export const ADMIN_EXACT_PATHS = new Set([
  "/mcp",
  "/api/mcp",
  "/api/preflight",
  "/api/jobs",
  "/api/queue",
  "/api/reviews",
  "/api/current-job",
  "/api/route/create",
  "/api/ideate",
  "/api/crawl-product",
]);

export const ADMIN_PREFIXES = ["/api/jobs/", "/api/queue/", "/api/reviews/"];

export const ADMIN_PROJECT_SUBPATHS = new Set([
  "open",
  "edit",
  "edit/validate",
  "facts",
  "capture",
  "stamp",
  "auto-cut",
  "scene-shotcard",
  "drive",
  "draft",
  "refine-script",
  "intake",
  "jobs",
  "current-job",
]);

export const VAULT_PREFIXES = {
  snapshot: "/api/vault/snapshot/",
  exportZip: "/api/vault/export/",
  purge: "/api/vault/purge/",
  import: "/api/vault/import",
};

export const PUBLIC_PREFIXES = [
  "/health",
  "/api/health",
  "/api/kits",
  "/api/kit-feedback",
  "/api/kit-samples",
  "/kit-samples.js",
  "/media/samples/",
  "/api/eta",
  "/api/skill-status",
  "/api/update",
  "/api/presets",
  "/api/playbooks",
  "/api/framejam/catalog",
  "/api/catalog",
  "/api/picks/active",
  "/api/schematic/",
  "/api/shotcards",
  "/api/route",
  "/api/quickstart",
];

export function isLocalAdmin(req) {
  const addr = String(req?.socket?.remoteAddress || "").trim();
  if (!LOCAL_LOOPBACK_ADDRS.has(addr)) return false;
  const headers = req?.headers || {};
  for (const h of PROXY_HEADERS) {
    if (headers[h] !== undefined && headers[h] !== "") return false;
  }
  return true;
}

export function classifyPath(method, pathname) {
  const m = String(method || "GET").toUpperCase();
  const p = String(pathname || "/");

  if (ADMIN_EXACT_PATHS.has(p)) return { group: "admin" };
  // Vá 16/12/2026: trang công khai hỏi tiến độ job của chính mình → kiểm chủ qua dự án của job.
  const jobMatch = /^\/api\/jobs\/([^/]+)(?:\/(stream|cancel))?\/?$/.exec(p);
  if (jobMatch) return { group: "job", jobId: jobMatch[1] };
  for (const prefix of ADMIN_PREFIXES) {
    if (p.startsWith(prefix)) return { group: "admin" };
  }

  if ((p === "/api/projects" || p === "/api/projects/") && m === "POST") {
    return { group: "admin" };
  }
  if (p === "/api/projects" || p === "/api/projects/") {
    return { group: "public" };
  }

  const projMatch = /^\/api\/projects\/([^/]+)(?:\/(.*))?$/.exec(p);
  if (projMatch) {
    const id = projMatch[1];
    const sub = projMatch[2] || "";
    if (sub === "raw" || sub.startsWith("raw/") || ADMIN_PROJECT_SUBPATHS.has(sub)) {
      return { group: "admin", id };
    }
    return { group: "project", id };
  }

  if (p.startsWith(VAULT_PREFIXES.snapshot)) {
    const id = p.slice(VAULT_PREFIXES.snapshot.length).replace(/\/+$/, "");
    return { group: "vault", id };
  }
  if (p.startsWith(VAULT_PREFIXES.exportZip) && p.endsWith(".zip")) {
    const id = p.slice(VAULT_PREFIXES.exportZip.length, -4);
    return { group: "vault", id };
  }
  if (p.startsWith(VAULT_PREFIXES.purge)) {
    const id = p.slice(VAULT_PREFIXES.purge.length).replace(/\/+$/, "");
    return { group: "vault", id };
  }
  if (p === VAULT_PREFIXES.import || p === `${VAULT_PREFIXES.import}/`) {
    return { group: "vault" };
  }

  return { group: "public" };
}

export function canAccessProject({ method, intake, isSample, clientId }) {
  const m = String(method || "GET").toUpperCase();
  if (intake?.clientId) {
    return Boolean(clientId && intake.clientId === clientId);
  }
  if (isSample) {
    return m === "GET" || m === "HEAD";
  }
  return false;
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

export function guard(req, res, { readIntake, isSampleId, projectOfJob } = {}) {
  if (isLocalAdmin(req)) return false;

  let pathname = "/";
  try {
    pathname = new URL(req.url || "/", "http://local").pathname;
  } catch {
    pathname = String(req.url || "/").split("?")[0];
  }

  const cls = classifyPath(req.method, pathname);
  const { group } = cls;
  let { id } = cls;

  if (group === "job") {
    id = projectOfJob ? projectOfJob(cls.jobId) : null;
    if (!id) {
      sendJson(res, 404, { ok: false, error: "not found" });
      return true;
    }
  }

  if (group === "admin") {
    sendJson(res, 403, { ok: false, error: "forbidden" });
    return true;
  }

  if (group === "project" || group === "job" || (group === "vault" && id)) {
    const isSample = isSampleId ? Boolean(isSampleId(id)) : false;
    const intake = readIntake ? readIntake(id) : null;
    if (canAccessProject({ method: req.method, intake, isSample, clientId: req.clientId })) {
      return false;
    }
    if (isSample) {
      sendJson(res, 403, { ok: false, error: "forbidden" });
      return true;
    }
    sendJson(res, 404, { ok: false, error: "not found" });
    return true;
  }

  return false;
}
