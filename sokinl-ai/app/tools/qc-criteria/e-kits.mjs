// Nhóm tiêu chí e-kits — xem hợp đồng số lượng trong qc-criteria.mjs (CONTRACT).
// Mỗi tiêu chí: { prio: "P0"|"P1"|"P2", title, probe: {...}, ref, readonly? }
// id do assembler gán, KHÔNG khai tay.
//
// Nhóm E = ma trận kit: 41 kit x 10 tiêu chí, sinh bằng vòng lặp từ KITS (không viết tay 410 dòng).
// Chấm trên CATALOG + RESOLVER, không chấm trên thư mục kit: kit id như "farm" không có thư mục
// cùng tên trong repo, nên mọi phép chấm đều đi qua kits.mjs / kit-playbooks-styles.mjs / theme-gate.
//
// Probe là `cli` chạy `node --input-type=module -e`: import chính module này rồi gọi `probeKit`,
// exit 0 + in "PASS ..." khi đạt, exit 1 + in "FAIL ..." khi không đạt. Mọi phép chấm ở đây chỉ đọc,
// không ghi file, không gọi mạng.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { KITS, KIT_LIST, VOICE_OPTIONAL_KITS, MUSIC_ONLY_KITS } from "../../kits.mjs";
import { buildKitStyles, buildKitPlaybooks, resolveStyleById } from "../kit-playbooks-styles.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
// ref tính từ gốc workspace (Content Creater), giống qc-criteria.mjs.
export const REPO_ROOT = path.resolve(HERE, "../../../..");
// URL tuyệt đối của chính module này, để probe `cli` không phụ thuộc cwd của runner.
const SELF_URL = import.meta.url;

const KITS_REF = "sokinl-ai/app/kits.mjs";
const RESOLVER_REF = "sokinl-ai/app/tools/kit-playbooks-styles.mjs";
const GATE_REF = "tools/kit-gate/theme-gate.mjs";
const VOICE_CATALOG_REF = "sokinl-ai/calibration/2026-10-29/p3-audio-v2/scripts/lib/vieneu-voices.json";

// Trường catalog mà MỌI kit phải khai và phải khác rỗng. Danh sách này là giao của 41/41 kit
// tại 2026-11-08 (các trường tuỳ chọn như requiredAssets/createMode/dir/voiceDefault không ép ở đây
// vì kit music-only thật sự không có giọng).
const REQUIRED_KIT_FIELDS = [
  "id", "playbook", "name", "aspect", "subtitle", "skillName", "kind", "primaryIntent",
  "languageDefault", "styleDefault", "styles", "inputs", "outputLength", "steps", "quickActions",
];

const VALID_ASPECTS = ["9:16", "16:9", "1:1"];

// ---------------- Bằng chứng G3 (mp4 + qc.json cùng nhánh) ----------------
// Luật lấy từ tools/kit-gate/theme-gate.mjs: bằng chứng phải nằm trong thư mục của chính kit
// (basename = id hoặc kết thúc bằng "-<id>"), qc.json phải ở CÙNG nhánh với mp4, verdict phải "pass".
const EVIDENCE_DIRS = ["out", "sokinl-ai/kits"];
const SKIP_DIRS = new Set(["node_modules", ".git", "work", "frames", "archive", "history"]);

let _evidenceCache = null;

function walkEvidence(dir, depth = 0, out = []) {
  if (depth > 4 || !fs.existsSync(dir)) return out;
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walkEvidence(p, depth + 1, out);
    } else {
      out.push(p);
    }
  }
  return out;
}

function evidenceFiles() {
  if (_evidenceCache) return _evidenceCache;
  _evidenceCache = EVIDENCE_DIRS.flatMap((rel) => walkEvidence(path.join(REPO_ROOT, rel)));
  return _evidenceCache;
}

function kitEvidenceRoot(file, kitId) {
  let dir = path.dirname(file);
  for (let i = 0; i < 4; i++) {
    const base = path.basename(dir);
    if (base === kitId || base.endsWith(`-${kitId}`)) return dir;
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return null;
}

function qcVerdict(file) {
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    return typeof parsed?.verdict === "string" ? parsed.verdict.toLowerCase() : "unverified";
  } catch {
    return "unreadable";
  }
}

const relOf = (file) => path.relative(REPO_ROOT, file).split(path.sep).join("/");

export function kitEvidence(kitId) {
  const files = evidenceFiles();
  const roots = new Set();
  for (const file of files) {
    const root = kitEvidenceRoot(file, kitId);
    if (root) roots.add(root);
  }
  const inside = files.filter((file) => [...roots].some((root) => file.startsWith(root + path.sep)));
  const mp4 = inside.find((file) => file.endsWith(".mp4")) || null;
  const mp4Root = mp4 ? [...roots].find((root) => mp4.startsWith(root + path.sep)) : null;
  const scope = mp4Root ? inside.filter((file) => file.startsWith(mp4Root + path.sep)) : inside;
  const qc = scope.find((file) => file.endsWith("qc.json")) || null;
  return { mp4, qc, verdict: qc ? qcVerdict(qc) : null, roots: [...roots] };
}

// ---------------- Giọng đọc có thật ----------------
// Voice id "có thật" = có tên trong catalogue VieNeu của repo, hoặc là voice TTS tiếng Anh
// dạng "Samantha (en-US)" (kit english-listening dùng giọng en). Nhãn nội bộ như "footage" không tính.
let _voiceCatalogue = null;

function voiceCatalogue() {
  if (_voiceCatalogue) return _voiceCatalogue;
  const names = new Set();
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, VOICE_CATALOG_REF), "utf8"));
    for (const v of parsed?.voices || []) if (v?.name) names.add(String(v.name).trim());
  } catch {
    // Không đọc được catalogue thì vẫn còn luật tên tiếng Anh; danh sách rỗng sẽ làm các kit
    // dùng giọng Việt fail, đó là fail thật chứ không phải pass giả.
  }
  _voiceCatalogue = names;
  return _voiceCatalogue;
}

const LOCALE_VOICE_RE = /^[A-Z][\p{L} .']+ \((?:en|vi)-[A-Z]{2}\)$/u;

export function declaredVoice(kit) {
  if (!kit) return null;
  if (typeof kit.voiceDefault === "string" && kit.voiceDefault.trim()) return kit.voiceDefault.trim();
  const optional = VOICE_OPTIONAL_KITS.get(kit.id);
  if (optional && typeof optional.defaultVoice === "string" && optional.defaultVoice.trim()) return optional.defaultVoice.trim();
  return null;
}

// ---------------- Từng phép chấm ----------------
const nonEmpty = (v) =>
  v !== undefined && v !== null && !(typeof v === "string" && !v.trim()) && !(Array.isArray(v) && !v.length);

const fail = (evidence) => ({ ok: false, evidence });
const pass = (evidence) => ({ ok: true, evidence });

function checkCatalog(kit) {
  const missing = [];
  for (const field of REQUIRED_KIT_FIELDS) if (!nonEmpty(kit[field])) missing.push(field);
  if (kit.id !== String(kit.id || "").trim() || !/^[a-z0-9-]+$/.test(kit.id)) missing.push("id (dạng slug)");
  if (missing.length) return fail(`catalog thiếu hoặc rỗng ${missing.length}/${REQUIRED_KIT_FIELDS.length} trường: ${missing.join(", ")}`);
  return pass(`catalog đủ ${REQUIRED_KIT_FIELDS.length} trường bắt buộc, id "${kit.id}"`);
}

function checkStyle(kit) {
  const styles = buildKitStyles(kit.id);
  const prefix = `${kit.id}--style-`;
  const own = styles.filter((s) => typeof s?.id === "string" && s.id.startsWith(prefix) && s.id.length > prefix.length);
  if (!own.length) {
    return fail(`buildKitStyles("${kit.id}") không trả style nào có id dạng ${prefix}<short> (nhận: ${styles.map((s) => s?.id).join(", ") || "rỗng"})`);
  }
  const wrongKit = own.filter((s) => s.kitId !== kit.id);
  if (wrongKit.length) return fail(`style ${wrongKit[0].id} ghi kitId "${wrongKit[0].kitId}" thay vì "${kit.id}"`);
  return pass(`buildKitStyles("${kit.id}") trả ${own.length} style đúng dạng, ví dụ ${own[0].id}`);
}

function checkPlaybook(kit) {
  const playbooks = buildKitPlaybooks(kit.id);
  const prefix = `${kit.id}--pb-`;
  const own = playbooks.filter((p) => typeof p?.id === "string" && p.id.startsWith(prefix) && p.id.length > prefix.length);
  if (!own.length) {
    return fail(`buildKitPlaybooks("${kit.id}") không trả playbook nào có id dạng ${prefix}<short> (nhận: ${playbooks.map((p) => p?.id).join(", ") || "rỗng"})`);
  }
  const wrongKit = own.filter((p) => p.kitId !== kit.id);
  if (wrongKit.length) return fail(`playbook ${wrongKit[0].id} ghi kitId "${wrongKit[0].kitId}" thay vì "${kit.id}"`);
  return pass(`buildKitPlaybooks("${kit.id}") trả ${own.length} playbook đúng dạng, ví dụ ${own[0].id}`);
}

function checkResolve(kit) {
  const wanted = `${kit.id}--style-${kit.styleDefault}`;
  const style = resolveStyleById(wanted);
  if (!style || !style.id) return fail(`resolveStyleById("${wanted}") không trả style nào`);
  if (style.kitId !== kit.id) {
    return fail(`resolveStyleById("${wanted}") trả ${style.id} thuộc kit "${style.kitId}", tức đã rơi về kit khác`);
  }
  if (!String(style.id).startsWith(`${kit.id}--style-`)) {
    return fail(`resolveStyleById("${wanted}") trả ${style.id} sai dạng id của kit "${kit.id}"`);
  }
  return pass(`resolveStyleById("${wanted}") trả ${style.id}, đúng kit "${kit.id}"`);
}

function checkG3(kit) {
  const ev = kitEvidence(kit.id);
  if (!ev.mp4) {
    return fail(`chưa có video mẫu mp4 cho kit "${kit.id}" trong ${EVIDENCE_DIRS.join(" hoặc ")} (G3 thiếu)`);
  }
  if (!ev.qc) return fail(`có ${relOf(ev.mp4)} nhưng thiếu qc.json cùng nhánh (G3 thiếu)`);
  if (ev.verdict !== "pass") {
    return fail(`có ${relOf(ev.mp4)} + ${relOf(ev.qc)} nhưng verdict "${ev.verdict}", cần pass`);
  }
  return pass(`mp4 ${relOf(ev.mp4)} + qc.json ${relOf(ev.qc)} cùng nhánh, verdict pass`);
}

function checkVoice(kit) {
  const voice = declaredVoice(kit);
  // Kit chỉ nhạc theo thiết kế (voiceDefault null, MUSIC_ONLY_KITS): không có giọng là đúng, miễn khai rõ.
  const noVoices = !Array.isArray(kit.voices) || kit.voices.length === 0;
  if (!voice && MUSIC_ONLY_KITS.has(kit.id) && (kit.voiceDefault === null || kit.voiceDefault === "") && noVoices) {
    return pass(`kit "${kit.id}" chỉ nhạc theo thiết kế (không voiceDefault, voices rỗng)`);
  }
  if (!voice) return fail(`kit "${kit.id}" không khai voiceDefault và không có giọng tuỳ chọn nào`);
  // "footage" = giữ tiếng gốc người nói trong footage (kit footage-bum), không qua TTS.
  if (voice === "footage" && Array.isArray(kit.voices) && kit.voices.length === 1 && kit.voices[0] === "footage") {
    return pass(`kit "${kit.id}" dùng tiếng gốc của footage (không TTS)`);
  }
  if (LOCALE_VOICE_RE.test(voice)) return pass(`giọng mặc định "${voice}" là voice TTS có locale`);
  if (voiceCatalogue().has(voice)) return pass(`giọng mặc định "${voice}" có trong catalogue VieNeu (${voiceCatalogue().size} giọng)`);
  return fail(`giọng mặc định "${voice}" không có trong catalogue VieNeu và không phải voice TTS có locale`);
}

function checkAspect(kit) {
  if (!VALID_ASPECTS.includes(kit.aspect)) {
    return fail(`aspect "${kit.aspect}" không thuộc ${VALID_ASPECTS.join(" / ")}`);
  }
  return pass(`aspect "${kit.aspect}" hợp lệ`);
}

function checkInputs(kit) {
  const bad = [];
  if (!nonEmpty(kit.inputs)) bad.push("inputs");
  if (!nonEmpty(kit.steps)) bad.push("steps");
  if (bad.length) return fail(`${bad.join(" và ")} rỗng`);
  return pass(`inputs ${kit.inputs.length} mục, steps ${kit.steps.length} bước`);
}

function checkStyleDefault(kit) {
  const styles = Array.isArray(kit.styles) ? kit.styles : [];
  const ids = styles.map((s) => s?.id).filter(Boolean);
  if (!ids.includes(kit.styleDefault)) {
    return fail(`styleDefault "${kit.styleDefault}" không nằm trong styles của kit (${ids.join(", ") || "rỗng"})`);
  }
  return pass(`styleDefault "${kit.styleDefault}" nằm trong ${ids.length} styles của kit`);
}

function checkQuickActions(kit) {
  if (!Array.isArray(kit.quickActions) || !kit.quickActions.length) return fail(`quickActions rỗng cho kit "${kit.id}"`);
  const bad = kit.quickActions.filter((a) => typeof a !== "string" || !a.trim());
  if (bad.length) return fail(`quickActions có ${bad.length} mục không phải chuỗi khác rỗng`);
  return pass(`quickActions có ${kit.quickActions.length} mục`);
}

const CHECK_FNS = {
  catalog: checkCatalog,
  style: checkStyle,
  playbook: checkPlaybook,
  resolve: checkResolve,
  g3: checkG3,
  voice: checkVoice,
  aspect: checkAspect,
  inputs: checkInputs,
  styleDefault: checkStyleDefault,
  quickActions: checkQuickActions,
};

export const KIT_CHECKS = Object.keys(CHECK_FNS);

/**
 * Chấm một phép cho một kit. Trả { ok, evidence } và KHÔNG BAO GIỜ ném ra ngoài.
 * evidence một dòng, không xuống dòng, để console.log của probe `cli` chỉ in đúng 1 dòng.
 */
export function probeKit(kitId, check) {
  const oneLine = (s) => String(s).replace(/\s+/g, " ").trim();
  try {
    const kit = KITS[kitId];
    if (!kit) return { ok: false, evidence: oneLine(`không có kit "${kitId}" trong KITS`) };
    const fn = CHECK_FNS[check];
    if (!fn) {
      return { ok: false, evidence: oneLine(`không có phép chấm "${check}", hợp lệ: ${KIT_CHECKS.join("|")}`) };
    }
    const result = fn(kit);
    return { ok: !!result.ok, evidence: oneLine(result.evidence) };
  } catch (err) {
    return { ok: false, evidence: oneLine(`lỗi khi chấm ${check} của "${kitId}": ${err?.message || err}`) };
  }
}

// ---------------- Sinh 410 tiêu chí ----------------
// Mỗi tiêu chí một phép chấm riêng, title phải nêu id kit để dòng fail đọc ra là biết kit nào.
const CHECKS = [
  { check: "catalog", prio: "P0", ref: KITS_REF, title: (k) => `Kit ${k.id}: catalog khai đủ trường bắt buộc` },
  { check: "style", prio: "P0", ref: RESOLVER_REF, title: (k) => `Kit ${k.id}: buildKitStyles trả style id dạng ${k.id}--style-<short>` },
  { check: "playbook", prio: "P0", ref: RESOLVER_REF, title: (k) => `Kit ${k.id}: buildKitPlaybooks trả playbook id dạng ${k.id}--pb-<short>` },
  { check: "resolve", prio: "P0", ref: RESOLVER_REF, title: (k) => `Kit ${k.id}: resolveStyleById trả style thuộc kit này, không rơi về kit khác` },
  { check: "g3", prio: "P0", ref: GATE_REF, title: (k) => `Kit ${k.id}: G3 có video mẫu mp4 và qc.json cùng nhánh` },
  { check: "voice", prio: "P1", ref: KITS_REF, title: (k) => `Kit ${k.id}: giọng mặc định là voice id có thật` },
  { check: "aspect", prio: "P1", ref: KITS_REF, title: (k) => `Kit ${k.id}: aspect nằm trong 9:16, 16:9 hoặc 1:1` },
  { check: "inputs", prio: "P1", ref: KITS_REF, title: (k) => `Kit ${k.id}: inputs và steps không rỗng` },
  { check: "styleDefault", prio: "P1", ref: KITS_REF, title: (k) => `Kit ${k.id}: styleDefault nằm trong danh sách styles của kit` },
  { check: "quickActions", prio: "P2", ref: KITS_REF, title: (k) => `Kit ${k.id}: quickActions không rỗng` },
];

function probeFor(kitId, check) {
  const code =
    `import { probeKit } from ${JSON.stringify(SELF_URL)};` +
    `const r = probeKit(${JSON.stringify(kitId)}, ${JSON.stringify(check)});` +
    `console.log((r.ok ? "PASS " : "FAIL ") + r.evidence);` +
    `process.exitCode = r.ok ? 0 : 1;`;
  return { kind: "cli", cmd: "node", args: ["--input-type=module", "-e", code], expectExit: 0, stdoutMatch: "PASS" };
}

export const criteria = KIT_LIST.flatMap((kit) =>
  CHECKS.map((spec) => ({
    prio: spec.prio,
    title: spec.title(kit),
    probe: probeFor(kit.id, spec.check),
    ref: spec.ref,
  }))
);
