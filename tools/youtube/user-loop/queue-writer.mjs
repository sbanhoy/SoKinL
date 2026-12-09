// queue-writer.mjs — ghi kết quả ca vào `.agents/state/daily-publish-queue.json` đúng một cửa.
//
// Vì sao phải có cửa riêng: file queue là nguồn sự thật của cả dây chuyền 4 ca (06h · 17h · 20h ·
// 00h). Không ai được sửa tay. Mọi lần ghi ở đây đều: (1) sao lưu `tmp/queue.bak-<HHMM>.json`
// TRƯỚC khi ghi, (2) giữ nguyên các nhánh không liên quan, (3) ghi lại đúng shape đang có.
//
// `alreadyDone` cố ý chỉ tính bản do CHÍNH vòng lặp người dùng thật ghi (có `builtBy: "user-loop"`).
// Bản của Gemini hay của ca ffmpeg (không có dấu này) không được coi là "hôm nay xong rồi" —
// nếu không, đúng ngày cần dựng lại vì Gemini làm sai sẽ bị bỏ qua.

import fs from "node:fs";
import path from "node:path";
import { dateVN } from "./evidence.mjs";
import { pushHistory } from "./topic-plan.mjs";
import { internal60From } from "./rubric-score.mjs";

export const BUILT_BY = "user-loop";

const CANDIDATE_KEY = { "06h": "candidate_6h", "17h": "candidate_17h" };
const STATUS_AFTER = {
  "06h": "AWAITING_17H_PRO_AND_AB_SELECTION",
  "17h": "AWAITING_AB_SELECTION",
};

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n", "utf8");
}

/** Bản sao sâu của dữ liệu JSON; không đụng object truyền vào. */
function cloneJson(value) {
  return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

/**
 * Gốc workspace của một file queue: `<X>/.agents/state/queue.json` -> `<X>`.
 * Nhờ vậy bản sao lưu luôn nằm trong `tmp/` của ĐÚNG workspace chứa queue (kể cả queue fixture).
 */
export function workspaceRootFor(queueFile) {
  const stateDir = path.dirname(path.resolve(queueFile));
  const agentsDir = path.dirname(stateDir);
  return path.basename(agentsDir) === ".agents" ? path.dirname(agentsDir) : stateDir;
}

/** Sao lưu queue trước khi ghi: `tmp/queue.bak-<HHMM>.json` (thêm -2, -3 nếu trùng phút). */
export function backupQueue({ queueFile, root }) {
  const dir = path.join(root || workspaceRootFor(queueFile), "tmp");
  fs.mkdirSync(dir, { recursive: true });
  const hhmm = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(new Date())
    .replace(":", "");
  let file = path.join(dir, `queue.bak-${hhmm}.json`);
  let n = 2;
  while (fs.existsSync(file)) file = path.join(dir, `queue.bak-${hhmm}-${n++}.json`);
  fs.copyFileSync(queueFile, file);
  return file;
}

/**
 * Bản của user-loop cho ca này trong ngày đã có chưa?
 * @param {{ queue: any, shift: "06h"|"17h", date: string }} args
 */
export function alreadyDone({ queue, shift, date }) {
  const key = CANDIDATE_KEY[shift];
  if (!key) throw new Error(`ca "${shift}" không phải ca của vòng lặp người dùng thật`);
  const c = queue?.candidates?.[key];
  if (!c || typeof c !== "object") return false;
  if (c.builtBy !== BUILT_BY) return false;
  const day = c.builtDate || (c.builtAt ? dateVN(new Date(c.builtAt)) : null);
  return day === date;
}

/**
 * Ca này có bị ĐÓNG BĂNG không: đang chờ duyệt từ hôm trước, hoặc anh đã bỏ ngày này?
 *
 * Vì sao cần: Ngày 5 chờ duyệt mãi mà ca 06h/17h vẫn dựng lại mỗi ngày — đốt máy và token vô ích.
 * Hàm THUẦN: không đọc/ghi file, không sửa object vào.
 *
 * Luật:
 *  - `ownerDecision.action === "skip"` và `ownerDecision.dayIndex` trùng `queue.dayIndex` -> "owner_skip".
 *  - `queue.status` và `selectedWinner.status` đều `READY_FOR_20H_UPLOAD`, có `videoPath`, và ngày
 *    quyết định (`decidedAt`, theo giờ VN) TRƯỚC `date` -> "awaiting_approval".
 *  - Cùng ngày thì KHÔNG đóng băng: vẫn để 17h làm A/B.
 *  - Mọi trường hợp khác -> không đóng băng.
 *
 * @param {{ queue: any, date: string }} args
 * @returns {{ frozen: boolean, reason: string|null, videoPath: string|null }}
 */
export function awaitingUpload({ queue, date }) {
  const q = queue && typeof queue === "object" ? queue : {};
  const win = q.selectedWinner && typeof q.selectedWinner === "object" ? q.selectedWinner : null;
  const videoPath = typeof win?.videoPath === "string" && win.videoPath ? win.videoPath : null;

  const owner = q.ownerDecision;
  if (owner && typeof owner === "object" && owner.action === "skip") {
    if (Number(owner.dayIndex) === Number(q.dayIndex)) {
      return { frozen: true, reason: "owner_skip", videoPath };
    }
  }

  if (q.status === "READY_FOR_20H_UPLOAD" && win?.status === "READY_FOR_20H_UPLOAD" && videoPath) {
    const decidedAt = win.decidedAt ? new Date(win.decidedAt) : null;
    if (decidedAt && !Number.isNaN(decidedAt.getTime()) && dateVN(decidedAt) < date) {
      return { frozen: true, reason: "awaiting_approval", videoPath };
    }
  }

  return { frozen: false, reason: null, videoPath };
}

/**
 * Ghi một ứng viên vào queue.
 * @param {{ queueFile:string, shift:"06h"|"17h", entry:object, root?:string, dryRun?:boolean }} args
 */
export function writeCandidate({ queueFile, shift, entry, root, dryRun = false }) {
  const key = CANDIDATE_KEY[shift];
  if (!key) throw new Error(`ca "${shift}" không phải ca của vòng lặp người dùng thật`);
  const queue = readJson(queueFile);
  const next = JSON.parse(JSON.stringify(queue));
  next.candidates = next.candidates || {};
  next.candidates[key] = {
    ...entry,
    builtBy: entry?.builtBy || BUILT_BY,
    builtDate: entry?.builtDate || dateVN(new Date()),
    builtAt: entry?.builtAt || new Date().toISOString(),
  };
  next.status = STATUS_AFTER[shift];
  if (dryRun) return { ok: true, dryRun: true, backup: null, status: next.status };
  const backup = backupQueue({ queueFile, root });
  writeJson(queueFile, next);
  return { ok: true, dryRun: false, backup, status: next.status };
}

/**
 * Ghi cả object queue xuống đĩa đúng một cửa: sao lưu trước, giữ nguyên shape gọi vào.
 * Dùng khi cần thay nguyên khối (vd `dayTopic` do `setDayTopic` dựng) mà không đụng nhánh khác.
 * @param {{ queueFile:string, queue:object, root?:string, dryRun?:boolean }} args
 */
export function saveQueue({ queueFile, queue, root, dryRun = false }) {
  const next = cloneJson(queue);
  if (dryRun) return { ok: true, dryRun: true, backup: null };
  const backup = backupQueue({ queueFile, root });
  writeJson(queueFile, next);
  return { ok: true, dryRun: false, backup };
}

/**
 * Ghi một lần hỏng vào `failedRenderKits` để ca 00h biết mà xoay ngày (shape của run-shift.mjs).
 * @param {{ queueFile:string, shift:"06h"|"17h", kitId?:string, reason:string, detail?:string, root?:string, dryRun?:boolean }} args
 */
export function recordFailure({ queueFile, shift, kitId, reason, detail = null, root, dryRun = false }) {
  const queue = readJson(queueFile);
  const next = JSON.parse(JSON.stringify(queue));
  next.failedRenderKits = Array.isArray(next.failedRenderKits) ? next.failedRenderKits : [];
  const entry = {
    kitId: kitId || next.kitId || null,
    shift: `user-${shift}`,
    reason: reason || "studio_error",
    at: new Date().toISOString(),
  };
  if (detail) entry.detail = String(detail).slice(0, 500);
  next.failedRenderKits.push(entry);
  if (dryRun) return { ok: true, dryRun: true, entry, backup: null };
  const backup = backupQueue({ queueFile, root });
  writeJson(queueFile, next);
  return { ok: true, dryRun: false, entry, backup };
}

/**
 * Ghi lần dùng góc kể vào `topicHistory` để vòng sau không lặp lại 3 góc gần nhất của kit.
 * Không đụng nhánh candidate/status. Nâng `schemaVersion` lên 1.4.0.
 */
export function recordTopicUse({ queueFile, kitId, angle, shift, date, root, dryRun = false }) {
  const queue = readJson(queueFile);
  const next = JSON.parse(JSON.stringify(queue));
  next.topicHistory = pushHistory(next.topicHistory || {}, kitId, { angle, shift, date });
  next.schemaVersion = "1.4.0";
  if (dryRun) return { ok: true, dryRun: true, backup: null };
  const backup = backupQueue({ queueFile, root });
  writeJson(queueFile, next);
  return { ok: true, dryRun: false, backup };
}

/**
 * Đặt chủ đề của ngày vào queue: một chủ đề dùng cho CẢ ca 06h và 17h của cùng kit
 * để phép so A/B cùng đề bài. Hàm THUẦN: không đọc/ghi file, không sửa object vào.
 *
 * `entry` là topic của kho (`title`, `demo`, `beats`, `keywords`) đã gắn thêm
 * `index` (vị trí trong kho) và `generation` (đời của kit trong kho). Cũng nhận
 * thẳng kết quả `{ entry, index, generation }` của `pickTopic()`.
 * `setAt` lấy từ `at` truyền vào, không có thì lấy giờ hiện tại.
 *
 * @param {object} queue
 * @param {object} entry
 * @param {{ at?: string|null }} [opts]
 * @returns {object} bản sao queue có `dayTopic`
 */
export function setDayTopic(queue, entry, { at = null } = {}) {
  const source = entry && typeof entry === "object" ? entry : {};
  const topic = source.entry && typeof source.entry === "object" ? source.entry : source;
  const next = cloneJson(queue && typeof queue === "object" ? queue : {});
  next.dayTopic = {
    kitId: source.kitId ?? next.kitId ?? null,
    index: Number.isInteger(source.index) ? source.index : null,
    generation: Number.isInteger(source.generation)
      ? source.generation
      : Number.isInteger(next.generation)
        ? next.generation
        : 1,
    title: typeof topic.title === "string" ? topic.title : null,
    entry: cloneJson(topic),
    setAt: at ?? new Date().toISOString(),
  };
  return next;
}

/**
 * Ghi thêm một lần dùng chủ đề của ngày vào `queue.dayTopic.uses` (mảng, tạo nếu chưa có).
 * Hàm THUẦN: không đọc/ghi file, không sửa object vào. Queue chưa có `dayTopic`
 * thì trả bản sao y nguyên, không ném.
 *
 * @param {object} queue
 * @param {{ shift: string, videoPath?: string|null, at?: string|null }} use
 * @returns {object} bản sao queue có thêm mục `uses`
 */
export function pushTopicUse(queue, { shift, videoPath = null, at = null } = {}) {
  if (!queue || typeof queue !== "object") return queue;
  const next = cloneJson(queue);
  const day = next.dayTopic;
  if (!day || typeof day !== "object" || Array.isArray(day)) return next;
  const uses = Array.isArray(day.uses) ? day.uses : [];
  next.dayTopic = {
    ...day,
    uses: [...uses, { shift: shift ?? null, videoPath: videoPath ?? null, at: at ?? null }],
  };
  return next;
}

/** Hậu tố thương hiệu gắn vào mọi tiêu đề đăng kênh (16 ký tự). */
const BRAND_SUFFIX = " | SoKinL Studio";

/**
 * Cắt chuỗi theo ranh giới từ: không cắt giữa từ, không để khoảng trắng hay dấu câu lơ lửng ở cuối.
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
/**
 * Ghép tiêu đề đường cũ "<tên kit> — <ý chính> | SoKinL Studio" rồi cắt ý chính ở ranh giới từ
 * cho tổng không quá `maxLength` (YouTube chặn 100 ký tự). Tên kit quá dài thì bỏ tên kit.
 * @param {string} kitTitle
 * @param {string} core
 * @param {number} maxLength
 * @returns {string}
 */
function fitLegacyTitle(kitTitle, core, maxLength) {
  const head = `${kitTitle || "SoKinL"} — `;
  const budget = maxLength - head.length - BRAND_SUFFIX.length;
  if (budget >= 1) return `${head}${truncateAtWord(core, budget)}${BRAND_SUFFIX}`;
  return `${truncateAtWord(core, Math.max(1, maxLength - BRAND_SUFFIX.length))}${BRAND_SUFFIX}`;
}

function truncateAtWord(text, max) {
  const flat = String(text ?? "").replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  const head = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  return head.replace(/[\s,;:.!?-]+$/, "").trim();
}

/**
 * Tiêu đề đăng kênh.
 *
 * Có tên chủ đề của ngày (`dayTopicTitle`) thì tiêu đề đúng là "<tên chủ đề> | SoKinL Studio",
 * cắt phần chủ đề ở ranh giới từ để tổng không quá `maxLength` (YouTube chặn 100 ký tự).
 * Không có thì giữ đường cũ: "<tên kit> — <ý chính 6–10 từ> | SoKinL Studio".
 *
 * @param {object} candidate
 * @param {string} [kitTitle]
 * @param {{ dayTopicTitle?: string|null, maxLength?: number }} [opts]
 * @returns {string}
 */
export function titleFor(candidate, kitTitle, opts = {}) {
  const maxLength = Number.isFinite(opts.maxLength) && opts.maxLength > 0 ? opts.maxLength : 100;
  const dayTopicTitle = String(opts.dayTopicTitle ?? "").replace(/\s+/g, " ").trim();
  if (dayTopicTitle) {
    const budget = Math.max(1, maxLength - BRAND_SUFFIX.length);
    return `${truncateAtWord(dayTopicTitle, budget)}${BRAND_SUFFIX}`;
  }
  // Ưu tiên tiêu đề Studio viết cho kịch bản; không có mới cắt từ topic.
  const scriptTitle = String(candidate?.scriptTitle || "").replace(/\s+/g, " ").trim();
  if (scriptTitle) {
    const short = scriptTitle.split(/\s+/).slice(0, 10).join(" ");
    return fitLegacyTitle(kitTitle, short, maxLength);
  }
  const raw = String(candidate?.topic || candidate?.title || "").replace(/\s+/g, " ").trim();
  const core = raw
    .split(/[.;:!?]/)[0]
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 10)
    .join(" ");
  const base = core || (candidate?.version ? `Bản ${candidate.version}` : "Bản mới");
  return fitLegacyTitle(kitTitle, base, maxLength);
}

/** Mô tả đăng kênh: nói đúng cái đang có, không thêm số liệu không kiểm được. */
export function descriptionFor(candidate, kitTitle) {
  const raw = String(candidate?.topic || "").replace(/\s+/g, " ").trim();
  const core = raw.split(/[.;:!?]/)[0] || kitTitle || "Video mới";
  return [
    core + ".",
    "",
    `Dựng bằng SoKinL Studio — bộ ${kitTitle || "SoKinL AI"} (${candidate?.version || "bản mới"}), khung dọc 9:16 cho TikTok · Reels · Shorts.`,
    "#SoKinL",
  ].join("\n");
}

/**
 * Chấm rubric cho cả 2 ứng viên rồi chọn bản thắng (17h >= 06h thì 17h thắng — spec §7.3).
 * @param {{ queueFile:string, root?:string, rubric?:Function|Record<string,number>, dryRun?:boolean, kitTitle?:string }} args
 */
export function pickWinner({ queueFile, root, rubric, dryRun = false, kitTitle = null, baseline = null }) {
  const queue = readJson(queueFile);
  /** Điểm rubric 100 của một candidate. Không có điểm thì null (KHÁC 0: 0 là "chấm rồi mà dở"). */
  const score = (c) => {
    if (!c || typeof c !== "object") return null;
    if (typeof rubric === "function") {
      const v = Number(rubric(c));
      return Number.isFinite(v) ? v : null;
    }
    if (rubric && typeof rubric === "object") {
      const hit = Object.entries(rubric).find(([k]) => c.version === k || k === c.videoPath);
      if (hit) return Number(hit[1]) || 0;
    }
    const v = Number(c?.rubricThamMyV1_1?.diem);
    return Number.isFinite(v) ? v : null;
  };
  const a1 = (c) => Number(c?.rubricThamMyV1_1?.muc?.A1);
  const noiLuc = (c) => c?.rubricThamMyV1_1?.noi_luc || null;

  const c6 = queue.candidates?.candidate_6h || null;
  const c17 = queue.candidates?.candidate_17h || null;
  if (!c6 && !c17) return { ok: false, reason: "no_candidates", winner: null };

  const s6 = score(c6);
  const s17 = score(c17);

  // Luật chọn (rubric đã khoá, HUONG-DAN-CHAM-AB-v1.1 §2.4):
  //  - một bên chưa có điểm: bên có điểm thắng
  //  - cả hai chưa có điểm: giữ 17h + đánh dấu pickFallback
  //  - chênh < 2 điểm là HOÀ -> so A1 (trọng số 16); A1 bằng nhau thì 17h
  //  - chênh >= 2 điểm: điểm cao thắng
  let winKey;
  let pickFallback = false;
  let hoa = false;
  if (s6 === null && s17 === null) {
    winKey = "candidate_17h";
    pickFallback = true;
  } else if (s6 === null) {
    winKey = "candidate_17h";
  } else if (s17 === null) {
    winKey = "candidate_6h";
  } else if (Math.abs(s17 - s6) < 2) {
    hoa = true;
    const a1_6 = Number.isFinite(a1(c6)) ? a1(c6) : -1;
    const a1_17 = Number.isFinite(a1(c17)) ? a1(c17) : -1;
    winKey = a1_6 > a1_17 ? "candidate_6h" : "candidate_17h";
  } else {
    winKey = s17 > s6 ? "candidate_17h" : "candidate_6h";
  }

  // Lý do thắng TRUNG THỰC: tách "chọn được bản" khỏi "chọn vì điểm cao". Chênh < 5 điểm là
  // trong mức nhiễu của bộ chấm, không được kể như một chiến thắng theo điểm.
  const scored = !(s6 === null && s17 === null);
  let winReason;
  if (s6 === null && s17 === null) winReason = "no_scores";
  else if (s6 === null || s17 === null) winReason = "one_scored";
  else if (Math.abs(s17 - s6) < 5) winReason = "within_noise";
  else winReason = "score";

  const win = winKey === "candidate_17h" ? c17 : c6;
  const lose = winKey === "candidate_17h" ? c6 : c17;
  const titleBase = kitTitle || queue.kitTitle || queue.kitId || "SoKinL";
  const sWin = winKey === "candidate_17h" ? s17 : s6;
  const sLose = winKey === "candidate_17h" ? s6 : s17;
  const nLuc = noiLuc(win);
  const internal = sWin !== null && nLuc ? internal60From({ noi_luc: nLuc, diem: sWin }) : null;
  const baseDiem = baseline && queue.kitId && Number.isFinite(Number(baseline[queue.kitId]?.diem))
    ? Number(baseline[queue.kitId].diem)
    : null;

  const next = JSON.parse(JSON.stringify(queue));
  const nWin = next.candidates[winKey];
  nWin.status = "WINNER";
  if (lose) {
    const loseKey = winKey === "candidate_17h" ? "candidate_6h" : "candidate_17h";
    next.candidates[loseKey] = {
      ...next.candidates[loseKey],
      status: "REJECTED",
      rejectionReason: pickFallback
        ? "[REJECTED - chưa chấm được điểm, giữ 17h]"
        : `[REJECTED - Thua A/B (${sLose ?? "chưa chấm"}/100 vs ${sWin ?? "chưa chấm"}/100${hoa ? ", hoà theo A1" : ""})]`,
    };
  }
  next.selectedWinner = {
    status: "READY_FOR_20H_UPLOAD",
    version: win.version,
    kitId: queue.kitId,
    videoPath: win.videoPath,
    filePath: win.filePath || win.videoPath,
    durationSec: win.durationSec ?? null,
    internalScore: internal,
    rubricScore100: sWin,
    mucA1: Number.isFinite(a1(win)) ? a1(win) : null,
    baselineDiem: baseDiem,
    deltaVsBaseline: baseDiem !== null && sWin !== null ? Number((sWin - baseDiem).toFixed(1)) : null,
    unstable: Boolean(win?.rubricThamMyV1_1?.unstable),
    pickFallback,
    hoa,
    scored,
    winReason,
    madeForKids: false,
    playlistTitle: `SoKinL AI · ${titleBase}`,
    title: titleFor(win, titleBase, { dayTopicTitle: queue.dayTopic?.title ?? null }),
    description: descriptionFor(win, titleBase),
    projectId: win.projectId || null,
    decidedAt: new Date().toISOString(),
  };
  next.status = "READY_FOR_20H_UPLOAD";
  next.updatedAt = new Date().toISOString();

if (dryRun) return { ok: true, dryRun: true, winner: winKey, hoa, pickFallback, scored, winReason, scores: { candidate_6h: s6, candidate_17h: s17 }, backup: null };
  const backup = backupQueue({ queueFile, root });
  writeJson(queueFile, next);
  return { ok: true, dryRun: false, winner: winKey, hoa, pickFallback, scored, winReason, scores: { candidate_6h: s6, candidate_17h: s17 }, backup };
}
