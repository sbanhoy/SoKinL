// Flow project storage v4: brief.json, plan.json, state.json (approvals), flow-pack/, storyboard/, clips/, out/.
// Projects live in <workspace>/flow-projects/<slug>/ unless FLOW_PROJECTS_ROOT points elsewhere (tests).
import { mkdirSync, readdirSync, readFileSync, writeFileSync, existsSync, statSync, copyFileSync, appendFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { planBrief, buildPack, buildStoryboard, toolV3Spec } from "./planner.mjs";
import { buildHandoff } from "./handoff.mjs";
import { APP_VERSION, PLAN_VERSION, DEFAULT_ASPECT, DEFAULT_MODEL, normalizeRole, normalizeModel, normalizeAspect, VIDEO_MODELS, creditRates, guardBudget } from "./config.mjs";

const APP_DIR = path.dirname(fileURLToPath(import.meta.url));
export const STUDIO_DIR = path.resolve(APP_DIR, "..");
export const WORKSPACE = path.resolve(STUDIO_DIR, "..");
export const FLOW_ROOT = process.env.FLOW_PROJECTS_ROOT
  ? path.resolve(process.env.FLOW_PROJECTS_ROOT)
  : path.join(WORKSPACE, "flow-projects");

const readJson = (p, fallback = null) => {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
};
const writeJson = (p, v) => writeFileSync(p, JSON.stringify(v, null, 2) + "\n");
const isDir = (p) => {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
};
const listFiles = (dir) => (isDir(dir) ? readdirSync(dir).filter((n) => !n.startsWith(".")) : []);

export const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "flow-project";

export function safeProjectDir(id) {
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(id)) throw Object.assign(new Error("project id không hợp lệ"), { status: 400 });
  const dir = path.join(FLOW_ROOT, id);
  if (path.dirname(dir) !== FLOW_ROOT) throw Object.assign(new Error("project ngoài flow-projects"), { status: 400 });
  if (!isDir(dir)) throw Object.assign(new Error(`không thấy project ${id}`), { status: 404 });
  return dir;
}

// creditRates is optional: leave it empty to use the default rate card.
export const DEFAULT_BRIEF = {
  title: "Video mới",
  format: "auto",
  runtime: 20,
  aspect: DEFAULT_ASPECT,
  language: "vi",
  tone: "ấm",
  model: DEFAULT_MODEL,
  budgetCredits: 0,
  creditRates: {},
  subject: "",
  location: "",
  detail: "",
  notes: "",
  refs: [],
  styleSuffix: "",
};

function normalizedRefs(refs = []) {
  return refs.map((r, i) => ({
    name: r.name || r.role || `ref${i + 1}`,
    role: normalizeRole(r.role, i === 0 ? "product" : "character"),
    path: r.path || "",
  }));
}

function readBrief(dir) {
  const raw = { ...DEFAULT_BRIEF, ...readJson(path.join(dir, "brief.json"), {}) };
  raw.model = normalizeModel(raw.model);
  raw.aspect = normalizeAspect(raw.aspect);
  raw.refs = normalizedRefs(Array.isArray(raw.refs) ? raw.refs : []);
  raw.creditRates = raw.creditRates && typeof raw.creditRates === "object" ? raw.creditRates : {};
  return raw;
}

function readState(dir) {
  return readJson(path.join(dir, "state.json"), {}) || {};
}

function patchState(dir, patch) {
  const next = { ...readState(dir), ...patch };
  writeJson(path.join(dir, "state.json"), next);
  return next;
}

function readConfig(dir) {
  return readJson(path.join(dir, "config.json"), {}) || {};
}

export function listProjects() {
  if (!isDir(FLOW_ROOT)) return [];
  return listFiles(FLOW_ROOT)
    .filter((n) => isDir(path.join(FLOW_ROOT, n)))
    .map((id) => summary(id))
    .filter(Boolean)
    .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
}

export function summary(id) {
  try {
    const dir = safeProjectDir(id);
    const brief = readBrief(dir);
    const storedPlan = readJson(path.join(dir, "plan.json"), null);
    const plan = storedPlan && storedPlan.planVersion === PLAN_VERSION && storedPlan.credits ? storedPlan : planBrief(brief);
    const state = readState(dir);
    const clips = listFiles(path.join(dir, "clips")).filter((n) => /\.(mp4|mov|webm)$/i.test(n));
    const storyboard = listFiles(path.join(dir, "storyboard")).filter((n) => /\.(png|jpg|jpeg|webp)$/i.test(n));
    const hid = heroId(plan);
    return {
      id,
      title: brief.title || id,
      format: brief.format,
      runtime: plan.runtime || brief.runtime,
      aspect: brief.aspect,
      model: plan.model || brief.model,
      credits: plan.creditsEstimate ?? null,
      budget: brief.budgetCredits ?? 0,
      clips: clips.length,
      storyboard: storyboard.length,
      approved: Boolean(state.storyboardApprovedAt),
      hero: hid ? clips.some((n) => n === `${hid}.mp4` || n.startsWith(hid)) : false,
      hasMaster: existsSync(path.join(dir, "out", "master-9x16.mp4")),
      refs: brief.refs.length,
      updatedAt: statSafe(dir),
    };
  } catch {
    return null;
  }
}

function heroId(plan) {
  const hero = plan?.segments?.[plan.heroIndex] || plan?.segments?.[0];
  return hero?.id || "";
}

function statSafe(p) {
  try {
    return statSync(p).mtime.toISOString();
  } catch {
    return null;
  }
}

function mediaCounts(dir, plan) {
  const clips = listFiles(path.join(dir, "clips")).filter((n) => /\.(mp4|mov|webm)$/i.test(n));
  const stills = listFiles(path.join(dir, "storyboard")).filter((n) => /\.(png|jpg|jpeg|webp)$/i.test(n));
  const hero = heroId(plan);
  const heroClips = hero ? clips.filter((n) => n === `${hero}.mp4` || n.startsWith(hero)).length : 0;
  return { clips, stills, heroClips };
}

export function getProject(id) {
  const dir = safeProjectDir(id);
  const brief = readBrief(dir);
  const stored = readJson(path.join(dir, "plan.json"), null);
  const plan = stored && stored.planVersion === PLAN_VERSION && stored.credits ? stored : planBrief(brief);
  const config = readConfig(dir);
  const state = readState(dir);
  const files = [];
  for (const sub of ["flow-pack", "tool-v3", "storyboard", "clips", "out"]) {
    const full = path.join(dir, sub);
    if (!isDir(full)) continue;
    for (const name of listFiles(full)) {
      let st = null;
      try {
        st = statSync(path.join(full, name));
      } catch {}
      files.push({ name: `${sub}/${name}`, size: st?.size ?? null, mtime: st ? st.mtime.toISOString() : null });
    }
  }
  const counts = mediaCounts(dir, plan);
  const handoff = buildHandoff({
    hasBrief: Boolean(brief.title || brief.subject),
    subject: brief.subject,
    storyboardImages: counts.stills.length,
    storyboardApprovedAt: state.storyboardApprovedAt || "",
    segments: plan.segments?.length || 0,
    heroClips: counts.heroClips,
    clips: counts.clips.length,
    hasQc: existsSync(path.join(dir, "out", "clips-qc.md")),
    hasMaster: existsSync(path.join(dir, "out", "master-9x16.mp4")),
  });
  const credits = plan.credits || null;
  return {
    id,
    dir,
    brief,
    plan,
    tool: toolV3Spec(brief),
    storyboard: { ...buildStoryboard(plan), approvedAt: state.storyboardApprovedAt || "" },
    handoff,
    credits: {
      estimate: credits,
      budget: Number(brief.budgetCredits || 0),
      guard: guardBudget(credits, brief.budgetCredits || 0, { action: "generate" }),
      rates: creditRates(brief),
      log: readCreditLog(dir).slice(-20),
    },
    state: { ...state, flowProjectId: config.flowProjectId || state.flowProjectId || "" },
    files,
    hasMaster: existsSync(path.join(dir, "out", "master-9x16.mp4")),
    updatedAt: statSafe(dir),
    appVersion: APP_VERSION,
    models: VIDEO_MODELS,
  };
}

export function createProject({ title, brief, slug, copyRefs = [] }) {
  mkdirSync(FLOW_ROOT, { recursive: true });
  let id = slugify(slug || title || "flow-project");
  let n = 2;
  while (existsSync(path.join(FLOW_ROOT, id))) id = `${slugify(slug || title || "flow-project")}-${n++}`;
  const dir = path.join(FLOW_ROOT, id);
  for (const sub of ["", "assets/refs", "flow-pack", "tool-v3", "storyboard", "clips", "out"]) {
    mkdirSync(path.join(dir, sub), { recursive: true });
  }
  const merged = { ...DEFAULT_BRIEF, ...(brief || {}), title: title || brief?.title || "Video mới" };
  merged.model = normalizeModel(merged.model);
  merged.aspect = normalizeAspect(merged.aspect);
  merged.refs = normalizedRefs(merged.refs || []);
  for (const ref of copyRefs) {
    const ext = (String(ref.source || "").split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
    const destName = `ref-${slugify(ref.name || "ref")}.${ext}`;
    const dest = path.join(dir, "assets", "refs", destName);
    copyFileSync(ref.source, dest);
    merged.refs.push({ name: ref.name, role: normalizeRole(ref.role, "character"), path: `assets/refs/${destName}` });
  }
  writeJson(path.join(dir, "brief.json"), merged);
  materialize(id);
  return summary(id);
}

export function updateBrief(id, patch) {
  const dir = safeProjectDir(id);
  const current = readBrief(dir);
  const brief = { ...current, ...patch };
  if (patch?.refs) brief.refs = normalizedRefs(patch.refs);
  brief.model = normalizeModel(brief.model);
  brief.aspect = normalizeAspect(brief.aspect);
  writeJson(path.join(dir, "brief.json"), brief);
  materialize(id);
  return getProject(id);
}

export function saveRef(id, role, name, buffer) {
  const dir = safeProjectDir(id);
  const safeName = slugify(name || role || "ref");
  const ext = (String(name || "").split(".").pop() || "png").toLowerCase().replace(/[^a-z0-9]/g, "");
  const rel = `assets/refs/${safeName}.${ext || "png"}`;
  mkdirSync(path.join(dir, "assets", "refs"), { recursive: true });
  writeFileSync(path.join(dir, rel), buffer);
  const brief = readBrief(dir);
  brief.refs = brief.refs.filter((r) => r.path !== rel);
  brief.refs.push({ name: name || safeName, role: normalizeRole(role, "product"), path: rel });
  writeJson(path.join(dir, "brief.json"), brief);
  materialize(id);
  return getProject(id);
}

export function updateRef(id, { path: rel, role, name }) {
  const dir = safeProjectDir(id);
  const brief = readBrief(dir);
  const index = brief.refs.findIndex((r) => r.path === rel);
  if (index < 0) throw Object.assign(new Error("không thấy ref"), { status: 404 });
  if (role) brief.refs[index].role = normalizeRole(role, brief.refs[index].role);
  if (name) brief.refs[index].name = String(name).slice(0, 60);
  writeJson(path.join(dir, "brief.json"), brief);
  materialize(id);
  return getProject(id);
}

export function removeRef(id, rel) {
  const dir = safeProjectDir(id);
  const brief = readBrief(dir);
  brief.refs = brief.refs.filter((r) => r.path !== rel);
  writeJson(path.join(dir, "brief.json"), brief);
  materialize(id);
  return getProject(id);
}

export function approveStoryboard(id) {
  const dir = safeProjectDir(id);
  const plan = readJson(path.join(dir, "plan.json"), null) || planBrief(readBrief(dir));
  patchState(dir, { storyboardApprovedAt: new Date().toISOString(), storyboardSegments: plan.segments?.length || 0 });
  return getProject(id);
}

export function appendCreditLog(id, entry) {
  const dir = safeProjectDir(id);
  try {
    appendFileSync(path.join(dir, "credit-log.jsonl"), JSON.stringify({ at: new Date().toISOString(), ...entry }) + "\n");
  } catch {
    /* credit log is advisory; never fail a job over it */
  }
}

export function readCreditLog(dir) {
  try {
    return readFileSync(path.join(dir, "credit-log.jsonl"), "utf8")
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line) => {
        try {
          return JSON.parse(line);
        } catch {
          return null;
        }
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

// Re-generate plan + flow-pack + tool spec from brief.json. Pure text output, no gflow calls.
export function materialize(id) {
  const dir = safeProjectDir(id);
  const brief = readBrief(dir);
  const plan = planBrief(brief);
  writeJson(path.join(dir, "plan.json"), plan);
  const project = { slug: id, flowProjectId: readConfig(dir).flowProjectId || "" };
  const pack = buildPack(brief, plan, project);
  mkdirSync(path.join(dir, "flow-pack"), { recursive: true });
  writeFileSync(path.join(dir, "flow-pack", "prompt-pack.md"), pack.md);
  writeFileSync(path.join(dir, "flow-pack", "prompt-pack.json"), pack.json);
  writeFileSync(path.join(dir, "flow-pack", "storyboard.txt"), pack.storyboard);
  writeFileSync(path.join(dir, "flow-pack", "gflow-commands.sh"), pack.commands + "\n");
  writeFileSync(path.join(dir, "flow-pack", "agent-brief.toml"), pack.agentBrief + "\n");
  const tool = toolV3Spec(brief);
  mkdirSync(path.join(dir, "tool-v3"), { recursive: true });
  writeFileSync(
    path.join(dir, "tool-v3", "tool-brief.md"),
    [
      `# ${tool.name}`,
      tool.tagline,
      "",
      "## Inputs",
      ...tool.inputs.map(([k, d, def, note]) => `- **${k}** — ${d} · mặc định: ${def} · ${note}`),
      "",
      "## Outputs",
      ...tool.outputs.map((o) => `- ${o}`),
      "",
      "## Guardrails (gate)",
      ...tool.gates.map((g, i) => `${i + 1}. ${g}`),
      "",
      "## UI",
      ...tool.ui.map((u) => `- ${u}`),
      "",
      "## Upgrade checklist",
      ...tool.upgradeChecklist.map(([a, b]) => `- [ ] ${a} → ${b}`),
      "",
    ].join("\n"),
  );
  writeFileSync(path.join(dir, "tool-v3", "agent-instructions.toml"), pack.agentBrief + "\n");
  writeFileSync(path.join(dir, "tool-v3", "schema.json"), JSON.stringify({ name: tool.name, inputs: tool.inputs.map(([id, desc, def]) => ({ id, desc, default: def })), outputs: tool.outputs, gates: tool.gates }, null, 2) + "\n");
  return getProject(id);
}

export function setFlowProjectId(id, flowProjectId) {
  const dir = safeProjectDir(id);
  const config = { ...readConfig(dir), flowProjectId };
  writeJson(path.join(dir, "config.json"), config);
  return getProject(id);
}

const ALLOWED_FILES = ["flow-pack/", "tool-v3/", "storyboard/", "clips/", "out/", "plan.json", "brief.json", "state.json", "config.json", "credit-log.jsonl", "README.md"];

export function filePath(id, rel) {
  const dir = safeProjectDir(id);
  const clean = path.normalize(rel || "").replace(/^[/\\]+/, "");
  if (clean.includes("..")) throw Object.assign(new Error("đường dẫn không hợp lệ"), { status: 400 });
  const full = path.join(dir, clean);
  if (!full.startsWith(dir + path.sep)) throw Object.assign(new Error("ngoài project"), { status: 400 });
  if (!ALLOWED_FILES.some((p) => clean === p.replace(/\/$/, "") || clean.startsWith(p))) throw Object.assign(new Error("file không cho phép"), { status: 403 });
  if (!existsSync(full)) throw Object.assign(new Error("không thấy file"), { status: 404 });
  return full;
}

export function seedDemoProject() {
  if (listProjects().length) return null;
  const boy = path.join(WORKSPACE, "ds-flow-saigon", "assets", "boy-user.jpg");
  const buffalo = path.join(WORKSPACE, "ds-flow-saigon", "assets", "buffalo-user.jpg");
  const copyRefs = [];
  if (existsSync(boy)) copyRefs.push({ source: boy, name: "boy", role: "character" });
  if (existsSync(buffalo)) copyRefs.push({ source: buffalo, name: "buffalo", role: "character" });
  return createProject({
    title: "Tuổi thơ 1993 — cậu bé và con trâu (demo v4)",
    slug: "boy-buffalo-1993",
    copyRefs,
    brief: {
      title: "Tuổi thơ 1993 — cậu bé và con trâu",
      format: "film",
      runtime: 30,
      aspect: "9:16",
      language: "vi",
      tone: "hoài niệm",
      model: "veo-fast",
      budgetCredits: 0,
      subject: "a 7-year-old Vietnamese boy with a striped polo shirt and a large dark-grey water buffalo with curved horns",
      location: "a ripe rice field at golden hour in 1993 rural Vietnam, bamboo fence, palm trees",
      detail: "keep the exact face of the boy and the exact buffalo from the references; bare feet, dust in the air",
      notes: "Demo v4: storyboard-first, auth gate, credit guard. Budget 0 = chỉ xuất prompt pack.",
    },
  });
}
