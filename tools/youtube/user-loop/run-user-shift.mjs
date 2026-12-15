#!/usr/bin/env node
// run-user-shift.mjs — một ca 06h/17h do "người dùng thật" trên Chrome, thay Gemini.
//
// Cú pháp:
//   node tools/youtube/user-loop/run-user-shift.mjs --shift 17h [--dry-write] [--url <studio>]
//        [--root <workspace>] [--queue-file <path>] [--kit <id>] [--day <n>] [--timeout-min <n>]
//
// Dòng CUỐI stdout LUÔN là một dòng JSON tổng kết (giống tools/youtube/run-shift.mjs):
//   { shift, ok, skipped, action, projectId, mp4Path, aspect, durationSec,
//     headlessFallback, screenshots[], ... }
//
// Phần quyết định (chọn chế độ, tên file đích, đọc ffprobe, cổng chất lượng, chủ đề) tách thành
// hàm thuần để test offline bằng `node --test`; chỉ bước UI mới thật sự mở Chrome.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { contractFor } from "./kit-contract.mjs";
import { KITS } from "../../../sokinl-ai/app/kits.mjs";
import { redact } from "./brain.mjs";
import { groundSubject } from "./subject.mjs";
import { makeEvidence, dateVN } from "./evidence.mjs";
import { launchChrome, BrowserFlowError, BLANK_SHOT, NO_PROGRESS } from "./browser.mjs";
import { runShift17h } from "./steps-17h.mjs";
import { acquireLock, releaseLock, readProgress, writeProgress } from "./lock.mjs";
import { isScriptError, decideResume, isRenderError } from "./resume-policy.mjs";
import { alreadyDone, awaitingUpload, writeCandidate, pickWinner, recordFailure, recordTopicUse, setDayTopic, pushTopicUse, saveQueue } from "./queue-writer.mjs";
import { readBank, writeBank, emptyBank } from "../topic-bank/store.mjs";
import { pickTopic, markTopicUsed, topicPrompt } from "../topic-bank/pick.mjs";
import { pickAngle } from "./topic-plan.mjs";
import { scoreVideo, internal60From } from "./rubric-score.mjs";
import { readBaseline } from "./kit-baseline.mjs";
import { buildLessonEntry, appendLesson, ensureOwnerDecision } from "./ledger-writer.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const DEFAULT_STUDIO_URL = "http://127.0.0.1:4317";
export const DEFAULT_QUEUE_FILE = path.join(ROOT, ".agents", "state", "daily-publish-queue.json");
export const BANK_FILE = path.join(ROOT, ".agents", "state", "kit-topic-bank.json");
export const FFPROBE = process.env.FFPROBE || "/opt/homebrew/bin/ffprobe";
export const MIN_SEC = 8;
export const MAX_SEC = 90;

/** Đọc tiêu đề kịch bản Studio đã viết cho project (nếu có). */
export function readScriptTitle(projectId, { root = ROOT } = {}) {
  if (!projectId) return "";
  try {
    const j = JSON.parse(fs.readFileSync(path.join(root, projectId, "data", "script.json"), "utf8"));
    return typeof j?.title === "string" ? j.title.trim() : "";
  } catch {
    return "";
  }
}

const USAGE =
  "Cú pháp: node tools/youtube/user-loop/run-user-shift.mjs --shift 06h|17h " +
  "[--dry-write] [--no-browser] [--url http://127.0.0.1:4317] [--queue-file <path>] [--kit <id>] [--day <n>] [--timeout-min 20]";

/** Chế độ giao diện theo ca: 06h = "Làm nhanh đăng MXH", 17h = "Edit chuyên sâu sau Marketing". */
export function chooseMode(shift) {
  if (shift === "06h") return "casual";
  if (shift === "17h") return "marketer";
  throw new Error(`ca "${shift}" không phải ca của vòng lặp người dùng thật (chỉ 06h/17h)`);
}

/** Tên file đích của ca, đúng khuôn đang dùng trong queue. */
export function expectedOutPath(shift, dayIndex, kitId) {
  const nn = String(dayIndex).padStart(2, "0");
  if (shift === "06h") return `tmp/Ngay${nn}_${kitId}_v1_6h_Basic.mp4`;
  if (shift === "17h") return `tmp/Ngay${nn}_${kitId}_v2_17h_Pro.mp4`;
  throw new Error(`ca "${shift}" không có tên file đích`);
}

/**
 * Hồ sơ progress có thật sự là "đã xong ca hôm nay cho đúng file đích" không.
 *
 * Chỉ so status="done" là chưa đủ: hồ sơ có thể do lượt chạy tay/ca kiểm cho một kit khác
 * ghi ra (11/11: ca 17h của ngày kit tech đọc hồ sơ farm rồi skip, bản tech không được dựng).
 * Vì vậy phải khớp cả đường dẫn file đích dự kiến của đúng ca + ngày + kit.
 */
export function progressDoneForShift(prog, outPath) {
  if (!prog || prog.status !== "done" || !prog.mp4Path || !outPath) return false;
  return path.normalize(String(prog.mp4Path)) === path.normalize(String(outPath));
}

/** Đọc tham số dòng lệnh. Sai cú pháp thì ném lỗi có chữ "Cú pháp" để CLI exit 2. */
export function parseArgs(argv = []) {
  const val = (name) => {
    const i = argv.indexOf(`--${name}`);
    return i > -1 ? argv[i + 1] : null;
  };
  const shift = val("shift");
  if (shift !== "06h" && shift !== "17h") throw new Error(USAGE);

  const root = val("root") ? path.resolve(val("root")) : ROOT;
  const noScore = argv.includes("--no-score");
  const dayRaw = val("day");
  const timeoutRaw = val("timeout-min");
  const args = {
    shift,
    noScore,
    dryWrite: argv.includes("--dry-write"),
    // Lập kế hoạch ca (chủ đề, chế độ, file đích) rồi thoát, KHÔNG mở Chrome, không gọi Studio.
    // Có mặt để test CLI không bao giờ chạm trình duyệt thật và để người chạy xem trước một ca.
    noBrowser: argv.includes("--no-browser"),
    url: (val("url") || DEFAULT_STUDIO_URL).replace(/\/+$/, ""),
    root,
    queueFile: val("queue-file") ? path.resolve(val("queue-file")) : path.join(root, ".agents", "state", "daily-publish-queue.json"),
    kit: val("kit"),
    kitTitle: val("kit-title"),
    day: dayRaw == null ? null : Number(dayRaw),
    timeoutMin: timeoutRaw == null ? 20 : Number(timeoutRaw),
    mode: chooseMode(shift),
  };
  if (args.day != null && (!Number.isFinite(args.day) || args.day < 0)) throw new Error(USAGE);
  if (!Number.isFinite(args.timeoutMin) || args.timeoutMin <= 0) throw new Error(USAGE);
  return args;
}

/**
 * Chủ đề cho não viết kịch bản. 06h kể chuyện thật; 17h nghiêng lợi ích + CTA.
 * Sinh từ dữ liệu kit (không ngẫu nhiên) để hai ca trong cùng ngày LUÔN khác nhau.
 *
 * `angle` (tuỳ chọn) là góc kể do `topic-plan.mjs` chọn theo (kit, ngày, ca). Có góc thì chủ đề
 * đổi giữa các vòng; không có thì giữ nguyên câu cũ để chỗ gọi cũ không vỡ.
 */
export function buildTopic(shift, kit, dayIndex, subject = null, angle = null) {
  const title = kit?.kitTitle || kit?.name || kit?.kitId || "kit";
  const subtitle = kit?.subtitle ? ` (${String(kit.subtitle).replace(/\s+/g, " ").trim()})` : "";
  const angleText = angle && angle.text ? String(angle.text).trim() : "";
  // Câu chốt hạ: kịch bản phải nói về đúng thứ đang có trong ảnh của kit, không nói chung chung.
  const details = Array.isArray(subject?.chiTiet) ? subject.chiTiet.filter(Boolean).slice(0, 3) : [];
  const ground = subject?.sanPham
    ? ` Sản phẩm cụ thể nhìn thấy trong hình: ${subject.sanPham}` +
      (details.length ? ` (${details.join("; ")})` : "") +
      ". Mọi câu thoại và chữ trên hình phải nói về đúng sản phẩm này, không được nói về thứ khác."
    : "";
  if (shift === "06h") {
    const core = angleText || "một câu chuyện thật của người làm nghề";
    return `${title}: ${core}${subtitle}, kể bằng hình ảnh và một chi tiết đáng tin.${ground}`;
  }
  if (shift === "17h") {
    const core = angleText ? `lợi ích rõ ràng khách nhận được hôm nay: ${angleText}` : "lợi ích rõ ràng khách nhận được hôm nay";
    return `${title}: ${core}${subtitle}, kèm một lời mời chốt đơn cụ thể ở cuối video.${ground}`;
  }
  throw new Error(`ca "${shift}" không có chủ đề`);
}

/**
 * Chủ đề của NGÀY lấy từ kho chủ đề của kit (nếu có).
 *
 * Luật: một chủ đề dùng cho CẢ hai ca của cùng kit trong ngày (06h và 17h) để phép so A/B
 * cùng một đề bài. Ca đầu bốc mục mới từ kho; ca sau dựng lại đúng mục đã ghim trong
 * `queue.dayTopic`. Kho thiếu kit / mục bị lệch thì trả `topic: null` để ca rơi về `buildTopic`.
 *
 * @param {object} queue queue đọc từ file
 * @param {{ kitId:string, bank:object, shift:"06h"|"17h", dayIndex:number }} args
 * @returns {{ topic:string|null, entry:object|null, index:number|null, fresh:boolean, exhausted?:boolean }}
 */
export function ensureDayTopic(queue, { kitId, bank, shift, dayIndex } = {}) {
  const day = queue?.dayTopic;
  if (day && typeof day === "object" && day.kitId === kitId) {
    const index = Number.isInteger(day.index) ? day.index : null;
    const topics = bank?.kits?.[kitId]?.topics;
    const inBank = index !== null && Array.isArray(topics) ? topics[index] : null;
    const bankEntry = inBank && typeof inBank === "object" ? inBank : null;
    // Mục đã ghim vẫn còn trong ảnh chụp queue: dùng nó làm chốt chặn khi kho đổi.
    const stored = day.entry && typeof day.entry === "object" ? day.entry : null;
    const titleDrift = Boolean(
      stored?.title && bankEntry?.title && String(stored.title) !== String(bankEntry.title),
    );
    if (!bankEntry || titleDrift) {
      // Kho bị sinh lại/đổi thứ tự hoặc mất mục: giữ đúng đề của ngày bằng entry đã lưu
      // trong queue (cùng ngày = cùng đề bài), không để ca rơi về buildTopic.
      if (stored) {
        return {
          topic: topicPrompt(stored, { shift, dayIndex }),
          entry: stored,
          index: day.index ?? null,
          fresh: false,
          reused: true,
          // Kho không còn khớp chỗ đã ghim (mất mục / mục đổi tên): caller phải ghi log.
          mismatch: true,
        };
      }
      return { topic: null, entry: null, index: day.index ?? null, fresh: false };
    }
    return { topic: topicPrompt(bankEntry, { shift, dayIndex }), entry: bankEntry, index, fresh: false };
  }

  const picked = pickTopic(bank, kitId);
  if (!picked) return { topic: null, entry: null, index: null, fresh: false };
  return {
    topic: topicPrompt(picked.entry, { shift, dayIndex }),
    entry: picked.entry,
    index: picked.index,
    fresh: true,
    exhausted: picked.exhausted,
  };
}

/**
 * Bật cờ "kho cạn, cần sinh đời mới" cho một kit (thuần): trả bank MỚI, không sửa bank vào.
 * Ca 00h `--next` đọc đúng cờ này để biết mà sinh thêm chủ đề.
 *
 * @param {object} bank
 * @param {string} kitId
 * @returns {object} bank mới
 */
export function withNeedsNextGeneration(bank, kitId) {
  const source = bank && typeof bank === "object" ? bank : emptyBank();
  return {
    ...source,
    kits: { ...(source.kits || {}), [kitId]: { ...(source.kits?.[kitId] || {}), needsNextGeneration: true } },
  };
}

/**
 * Ghim chủ đề của ngày vào queue (thuần): trả queue MỚI có `dayTopic`, không đọc/ghi file.
 * Bọc `setDayTopic` để chỗ gọi không phải tự lắp shape `{ entry, index, kitId, generation }`.
 *
 * @param {object} queue
 * @param {{ kitId?:string, entry?:object, index?:number|null, generation?:number|null, at?:string|null }} args
 * @returns {object} bản sao queue có `dayTopic`
 */
export function pinDayTopic(queue, { kitId, entry, index, generation, at } = {}) {
  return setDayTopic(queue, { kitId, entry, index, generation }, { at: at ?? null });
}

/**
 * Ghi lần dùng chủ đề sau khi render xong (thuần): trả bank MỚI đã đánh dấu mục `index`
 * là "used" và GIỮ NGUYÊN cờ `needsNextGeneration` của kit.
 *
 * Cờ sinh tiếp là trạng thái của kit, không của mục; `markTopicUsed` vốn đã spread bank,
 * nhưng chỗ gọi từng truyền ảnh chụp cũ (đọc trước khi bật cờ) nên cờ bị xoá. Ở đây ghi
 * rõ lại hợp đồng đó để một test thuần khoá được hành vi.
 *
 * @param {{ bank?:object, kitId:string, index:number, shift?:string, videoPath?:string|null, at?:string|null }} args
 * @returns {object} bank mới
 */
export function applyPostRenderTopicUse({ bank, kitId, index, shift, videoPath, at } = {}) {
  const source = bank && typeof bank === "object" ? bank : emptyBank();
  const next = markTopicUsed(source, kitId, index, { at, shift, videoPath });
  const needs = source?.kits?.[kitId]?.needsNextGeneration;
  const kit = next.kits?.[kitId];
  if (needs !== undefined && kit && kit.needsNextGeneration !== needs) {
    next.kits = { ...next.kits, [kitId]: { ...kit, needsNextGeneration: needs } };
  }
  return next;
}

/** ffprobe JSON -> số đo dùng được để kiểm. */
export function parseProbe(json) {
  const streams = Array.isArray(json?.streams) ? json.streams : [];
  const v = streams.find((s) => s.codec_type === "video") || {};
  const a = streams.find((s) => s.codec_type === "audio") || null;
  const width = Number(v.width) || 0;
  const height = Number(v.height) || 0;
  const durationSec = Number(json?.format?.duration ?? v.duration ?? 0) || 0;
  return {
    width,
    height,
    aspect: aspectOf(width, height),
    durationSec: Number(durationSec.toFixed(2)),
    hasAudio: Boolean(a),
    videoCodec: v.codec_name || null,
    audioCodec: a?.codec_name || null,
  };
}

/** Tỉ lệ khung -> nhãn "9:16" / "16:9" / "<w>:<h>" (dung sai 2%). */
export function aspectOf(width, height) {
  if (!width || !height) return "unknown";
  const r = width / height;
  if (Math.abs(r - 9 / 16) <= 0.02 * (9 / 16)) return "9:16";
  if (Math.abs(r - 16 / 9) <= 0.02 * (16 / 9)) return "16:9";
  if (Math.abs(r - 1) <= 0.02) return "1:1";
  return `${width}:${height}`;
}

/** Cổng chất lượng đầu ra: đúng aspect của kit, có tiếng nếu kit cần, dài 8–90 giây. */
export function checkOutput({ probe, contract, minSec = MIN_SEC, maxSec = MAX_SEC }) {
  const errors = [];
  const wantAspect = contract?.aspect || "9:16";
  if (probe.aspect !== wantAspect) {
    errors.push(`aspect: kit cần ${wantAspect}, file đo được ${probe.aspect} (${probe.width}x${probe.height})`);
  }
  if (contract?.needAudio && !probe.hasAudio) {
    errors.push("audio: kit cần tiếng nhưng file MP4 không có track audio");
  }
  if (!(probe.durationSec >= minSec && probe.durationSec <= maxSec)) {
    errors.push(`duration: ${probe.durationSec}s ngoài khoảng ${minSec}–${maxSec}s`);
  }
  return { ok: errors.length === 0, errors };
}

/** Chạy ffprobe trên file đã tải về. */
export function probeFile(file) {
  const res = spawnSync(FFPROBE, ["-v", "error", "-print_format", "json", "-show_streams", "-show_format", file], {
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
    env: { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || ""}` },
  });
  if (res.status !== 0) {
    throw new Error(`ffprobe lỗi trên ${file}: ${(res.stderr || "").trim().slice(0, 300)}`);
  }
  return parseProbe(JSON.parse(res.stdout || "{}"));
}

/**
 * Thu nhỏ ảnh trước khi đính vào giao diện. Vì sao: /api/quickstart giới hạn 40MB cho cả request,
 * 4 ảnh gốc của kit farm là 31,6MB -> base64 vượt 40MB và Studio trả "Ảnh/video quá lớn cho một lần".
 * Ảnh 1600px cạnh dài vẫn đủ nét cho khung 1080x1920.
 */
export function preparePhotos(files, root, { maxEdge = 1600, budgetBytes = 20 * 1024 * 1024 } = {}) {
  const outDir = path.join(root, "tmp", "userloop-media");
  fs.mkdirSync(outDir, { recursive: true });
  const out = [];
  let total = 0;
  for (const file of files) {
    const dest = path.join(outDir, `${path.basename(file, path.extname(file))}-${maxEdge}.jpg`);
    if (!fs.existsSync(dest)) {
      const res = spawnSync(
        "ffmpeg",
        ["-v", "error", "-y", "-i", file, "-vf", `scale='min(${maxEdge},iw)':-2`, "-q:v", "3", dest],
        { encoding: "utf8", env: { ...process.env, PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || ""}` } },
      );
      if (res.status !== 0 || !fs.existsSync(dest)) continue; // ảnh hỏng: bỏ, không chặn cả ca
    }
    const size = fs.statSync(dest).size;
    if (total + size > budgetBytes) break;
    total += size;
    out.push(dest);
  }
  return out;
}

/** Ảnh trong thư mục tài nguyên của kit (dùng để đính vào Project qua giao diện). */
export function listSamplePhotos(dir, max = 4) {
  const out = [];
  const exts = [".jpg", ".jpeg", ".png", ".webp", ".heic"];
  const walk = (d) => {
    let entries = [];
    try {
      entries = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && exts.includes(path.extname(e.name).toLowerCase())) out.push(p);
    }
  };
  walk(dir);
  return out.slice(0, max);
}

function readQueueFile(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/**
 * Lịch sử các ca đã chạy, dùng cho lưới chặn "cùng Project fail mãi".
 *
 * Nguồn: các hồ sơ `tmp/user-loop-<ca>-<ngày>.json` (mỗi ca một file, do chính vòng này ghi).
 * Chỉ đọc, không ghi. File hỏng thì bỏ qua để không làm chết ca.
 *
 * @returns {Array<{date:string, shift:string, projectId:string, status:string, reason:string|null}>}
 */
export function readShiftHistory(root, { days = 30 } = {}) {
  const dir = path.join(root, "tmp");
  let names = [];
  try {
    names = fs.readdirSync(dir);
  } catch {
    return [];
  }
  const out = [];
  for (const name of names) {
    const m = /^user-loop-(06h|17h)-(\d{4}-\d{2}-\d{2})\.json$/.exec(name);
    if (!m) continue;
    let rec;
    try {
      rec = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
    } catch {
      continue;
    }
    if (!rec || typeof rec !== "object" || !rec.projectId) continue;
    out.push({
      date: String(rec.date || m[2]),
      shift: String(rec.shift || m[1]),
      projectId: String(rec.projectId),
      status: String(rec.status || "unknown"),
      reason: typeof rec.reason === "string" ? rec.reason : null,
    });
  }
  // Chỉ giữ `days` ngày gần nhất theo ngày của bản ghi.
  const dates = [...new Set(out.map((r) => r.date))].sort();
  const keep = new Set(dates.slice(-days));
  return out.filter((r) => keep.has(r.date));
}

function logLine(root, shift, summary) {
  const file = path.join(root, ".agents", "state", "shift-runs.log");
  const line =
    `${new Date().toISOString()} user-shift=${shift} ok=${summary.ok} skipped=${summary.skipped || "-"} ` +
    `action=${summary.action || "-"} kit=${summary.kitId || "-"} mp4=${summary.mp4Path || "-"}\n`;
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.appendFileSync(file, line, "utf8");
  } catch {}
}

/** Chạy một lượt Chrome (headed hoặc headless) và trả kết quả bước UI. */
async function attempt({ headless, args, evidence, topic, kitId, kitInfo, photos, outPath, resumeProjectId, progress, validate, notes }) {
  const session = await launchChrome({ root: args.root, headless });
  try {
    const res = await runShift17h({
      session,
      evidence,
      root: args.root,
      studioUrl: args.url,
      topic,
      kitId,
      kitTitle: kitInfo.kitTitle,
      mode: args.mode,
      photos,
      timeoutMin: args.timeoutMin,
      outPath,
      resumeProjectId,
      progress,
      validate,
      notes,
    });
    return { res, session };
  } finally {
    await session.close().catch(() => {});
  }
}

export async function main(argv = process.argv.slice(2)) {
  const args = parseArgs(argv);
  const shift = args.shift;

  let queue;
  try {
    queue = readQueueFile(args.queueFile);
  } catch (err) {
    const summary = { shift, ok: false, skipped: null, action: "error", error: `không đọc được queue ${args.queueFile}: ${err.message}` };
    console.log(JSON.stringify(summary));
    return { summary, exitCode: 1 };
  }

  const today = dateVN(new Date());
  const evidence = makeEvidence({ root: args.root, shift });

  // 1a. Đóng băng khi đang chờ duyệt từ hôm trước hoặc anh đã bỏ ngày này:
  //     không dựng lại, không mở Chrome. `--kit` khác kit của queue là chạy thử -> bỏ qua cổng.
  if (!args.kit || args.kit === queue.kitId) {
    const freeze = awaitingUpload({ queue, date: today });
    if (freeze.frozen) {
      const mp4Abs = freeze.videoPath
        ? path.isAbsolute(freeze.videoPath)
          ? freeze.videoPath
          : path.join(args.root, freeze.videoPath)
        : null;
      // Anh bỏ ngày thì không cần file; chờ duyệt thì chỉ đóng băng khi bản mp4 còn thật trên đĩa.
      if (freeze.reason === "owner_skip" || (mp4Abs && fs.existsSync(mp4Abs))) {
        const summary = {
          shift,
          ok: true,
          skipped: "awaiting-upload",
          action: "skip",
          reason: freeze.reason,
          kitId: queue.kitId,
          dayIndex: queue.dayIndex,
        };
        logLine(args.root, shift, summary);
        console.log(evidence.summary(summary));
        return { summary, exitCode: 0 };
      }
    }
  }

  // 1. Khoá liên tiến trình: hai lần chạy cùng ca (launchd + chạy tay) không được mở Chrome cùng lúc.
  const lock = acquireLock({ shift, root: args.root });
  if (!lock.ok) {
    const summary = { shift, ok: true, skipped: "locked", action: null, lock: lock.lock, screenshots: [] };
    logLine(args.root, shift, summary);
    console.log(evidence.summary(summary));
    return { summary, exitCode: 0 };
  }

  try {
    return await runLocked(args, queue, evidence, today);
  } finally {
    releaseLock(lock.file);
  }
}

/**
 * Ghi kết quả một ca vào sổ não: dựng bài học từ điểm của ca này + điểm candidate còn lại đang có
 * trong queue, append vào `dailyLessonsLearned`, và bảo đảm quyết định "nội lực kết hợp" đã có mặt.
 * Tách riêng để test được mà không cần Chrome/Studio.
 */
export function recordShiftOutcome({
  root,
  queueFile,
  ledgerFile,
  shift,
  kitId,
  today,
  dayIndex,
  round = 1,
  angleId = null,
  score = null,
  baseline = null,
}) {
  const queue = JSON.parse(fs.readFileSync(queueFile, "utf8"));
  const scores = shift === "06h" ? { candidate_6h: score } : { candidate_17h: score };
  const entry = buildLessonEntry({
    queue,
    scores,
    baselineDiem: baseline && kitId && baseline[kitId] ? Number(baseline[kitId].diem) : null,
    unstable: Boolean(score?.unstable),
    date: today,
    round,
    day: dayIndex,
    angleId,
    shift,
  });
  const lesson = appendLesson({ ledgerFile, entry, root });
  const owner = ensureOwnerDecision({ ledgerFile, root });
  return { entry, lesson, owner };
}

async function runLocked(args, queue, evidence, today) {
  const shift = args.shift;
  const kitId = args.kit || queue.kitId;
  const dayIndex = args.day != null ? args.day : Number(queue.dayIndex) || 1;
  const contract = contractFor(kitId, { root: args.root });
  const outPath = expectedOutPath(shift, dayIndex, kitId);
  const kitInfo = {
    kitId,
    // --kit chỉ là cờ để chạy thử một kit khác; tên hiển thị vẫn lấy theo queue khi trùng kit của ngày.
    kitTitle: (kitId === queue.kitId ? queue.kitTitle : null) || args.kitTitle || KITS[kitId]?.name || kitId,
    subtitle: "",
  };
  // 0. Cổng chặn TRƯỚC khi đụng bất cứ thứ gì: cùng một Project đã fail ≥ 2 ca liên tiếp thì
  //    thôi resume, ghi một dòng `action:"blocked-repeat"` rồi thoát 0 — không mở trình duyệt,
  //    không gọi dựng, không ghim chủ đề, không tốn một lượt vision.
  //    Ngày 6 kẹt từ 01/12 tới 08/12 chính vì ca sau vẫn RESUME đúng Project hỏng.
  const prog = readProgress(args.root, shift, today);
  const history = readShiftHistory(args.root);
  const decision = decideResume({ prog, records: history });
  if (decision.blocked_repeat) {
    const summary = {
      shift,
      kitId,
      dayIndex,
      mode: args.mode,
      outPath,
      projectId: decision.projectId,
      consecutiveFailures: decision.consecutiveFailures,
      ok: false,
      skipped: "blocked-repeat",
      action: "blocked-repeat",
      reason: decision.reason,
      error: decision.reason,
      notes: [decision.reason],
    };
    logLine(args.root, shift, summary);
    console.log(evidence.summary(summary));
    return { summary, exitCode: 0 };
  }

  // Ground chủ đề vào ảnh thật của kit (cache theo kit). Lỗi/không có ảnh thì chạy kiểu cũ.
  const subject = await groundSubject(kitId, { kitTitle: kitInfo.kitTitle }).catch(() => null);
  // Góc kể chọn theo (kit, ngày, ca) và né 3 góc gần nhất của kit -> vòng sau không lặp chủ đề.
  const topicHistory = queue.topicHistory && typeof queue.topicHistory === "object" ? queue.topicHistory : {};
  const angle = pickAngle({ kitId, dayIndex, shift, history: topicHistory });
  const notes = [];
  // Kho chủ đề của kit (nếu có). Lỗi đọc/gặp file hỏng thì coi như kho rỗng -> chạy đường cũ.
  let bank = emptyBank();
  try {
    bank = readBank(BANK_FILE);
  } catch (err) {
    notes.push(`kho chủ đề lỗi: ${redact(err.message)}`);
  }
  const dayTopic = ensureDayTopic(queue, { kitId, bank, shift, dayIndex });
  // Có chủ đề của ngày thì dùng (06h và 17h cùng đề bài); không có thì giữ nguyên đường cũ.
  const topic = dayTopic.topic || buildTopic(shift, kitInfo, dayIndex, subject, angle);

  const base = {
    shift, kitId, dayIndex, mode: args.mode, topic, angle: angle.id, outPath, dryWrite: args.dryWrite,
    subject: subject ? { sanPham: subject.sanPham, chiTiet: subject.chiTiet, fromCache: subject.fromCache } : null,
  };

  // 2. Đã xong hôm nay chưa? (chỉ tính bản do chính vòng lặp này ghi + hồ sơ retry đã done)
  const mp4Abs = path.isAbsolute(outPath) ? outPath : path.join(args.root, outPath);
  if (alreadyDone({ queue, shift, date: today })) {
    const summary = { ...base, ok: true, skipped: "already-done", action: "skip", reason: "queue_candidate_exists" };
    logLine(args.root, shift, summary);
    console.log(evidence.summary(summary));
    return { summary, exitCode: 0 };
  }
  if (progressDoneForShift(prog, outPath) && fs.existsSync(mp4Abs)) {
    const summary = {
      ...base,
      ok: true,
      skipped: "already-done",
      action: "skip",
      reason: "progress_file_done",
      projectId: prog.projectId || null,
      mp4Path: prog.mp4Path,
    };
    logLine(args.root, shift, summary);
    console.log(evidence.summary(summary));
    return { summary, exitCode: 0 };
  }
  // Chủ đề của ngày: ghim vào queue để ca sau dùng đúng đề bài; hết chủ đề thì xin sinh đời mới.
  if (dayTopic.mismatch) {
    notes.push(`chủ đề ngày lệch kho (dùng entry đã ghim trong queue): kit=${kitId} index=${dayTopic.index}`);
    console.log(`[user-loop ${shift}] chủ đề ngày lệch kho, dùng entry đã ghim (kit=${kitId} index=${dayTopic.index})`);
  }
  // Cờ sinh tiếp của kit: ghi ngay khi kho cạn để ca 00h `--next` biết mà sinh đời mới.
  let bankWithFlag = bank;
  if (dayTopic.exhausted) {
    bankWithFlag = withNeedsNextGeneration(bank, kitId);
    if (!args.dryWrite) {
      try {
        writeBank(BANK_FILE, bankWithFlag);
      } catch (err) {
        notes.push(`không ghi được cờ sinh tiếp: ${redact(err.message)}`);
        console.log(`[user-loop ${shift}] LỖI không ghi được cờ sinh tiếp: ${redact(err.message)}`);
      }
    }
  }
  if (dayTopic.fresh && dayTopic.entry) {
    try {
      queue = pinDayTopic(queue, { kitId, entry: dayTopic.entry, index: dayTopic.index });
      saveQueue({ queueFile: args.queueFile, queue, root: args.root, dryRun: args.dryWrite });
    } catch (err) {
      notes.push(`không ghi được chủ đề ngày: ${redact(err.message)}`);
      console.log(`[user-loop ${shift}] LỖI không ghi được chủ đề ngày: ${redact(err.message)}`);
    }
  }
  // 3. Retry RESUME: hồ sơ của lần chạy hỏng trong ngày -> mở lại đúng Project, không tạo project mới.
  // Trừ lỗi kịch bản/storyboard: resume chỉ lặp lại lỗi cũ, phải viết kịch bản mới.
  // Cổng chặn "fail ≥ 2 ca liên tiếp" đã chạy ở đầu runLocked (trước khi đụng Chrome/queue).
  const resumeProjectId = decision.resume ? prog.projectId : null;
  if (resumeProjectId) {
    notes.push(`resume Project ${resumeProjectId} từ hồ sơ ${today}`);
  } else if (prog && prog.projectId && isScriptError(prog.reason)) {
    notes.push(`bỏ resume Project ${prog.projectId}: lần trước hỏng vì kịch bản — viết kịch bản mới`);
  } else if (prog && prog.projectId && isRenderError(prog.reason)) {
    notes.push(`bỏ resume Project ${prog.projectId}: lần trước dựng hỏng trên giao diện — dựng Project mới`);
  }

  // Cổng hợp đồng kit: kit 16:9 / thiếu tài nguyên thì KHÔNG mở Chrome, không kéo giãn.
  if (!contract.ok) {
    const summary = {
      ...base,
      ok: false,
      skipped: "kit_contract_blocked",
      action: "blocked",
      reason: contract.reason,
      contract,
      error: `kit ${kitId} không đạt hợp đồng: ${contract.reason}`,
    };
    try {
      recordFailure({
        queueFile: args.queueFile,
        shift,
        kitId,
        reason: "kit_contract_blocked",
        detail: contract.reason,
        root: args.root,
        dryRun: args.dryWrite,
      });
    } catch (err) {
      notes.push(`không ghi được failedRenderKits: ${err.message}`);
    }
    writeProgress(args.root, shift, today, { projectId: resumeProjectId, status: "blocked", reason: contract.reason });
    logLine(args.root, shift, summary);
    console.log(evidence.summary(summary));
    return { summary, exitCode: 0 };
  }

  // Cổng chất lượng dùng chung cho cả bản có sẵn lẫn bản vừa dựng.
  const validate = (file) => {
    try {
      const probe = probeFile(file);
      const check = checkOutput({ probe, contract });
      return { ok: check.ok, probe, errors: check.errors };
    } catch (err) {
      return { ok: false, probe: null, errors: [redact(err.message)] };
    }
  };

  // Lượt 0 resume đúng Project của hồ sơ retry (nếu có) để không đẻ project thứ hai trong ngày.
  // Ảnh thật của kit: kit khai requiredAssets ["photos"] thì phải đính ảnh, không thì cảnh ảnh trống.
  const rawPhotos = contract.requiredAssets.includes("photos") ? listSamplePhotos(contract.samplesDir) : [];
  const photos = rawPhotos.length ? preparePhotos(rawPhotos, args.root) : [];
  if (photos.length) {
    notes.push(
      `đính ${photos.length} ảnh (thu nhỏ ${Math.round(photos.reduce((a, p) => a + fs.statSync(p).size, 0) / 1024 / 1024)}MB) từ ${path.relative(args.root, contract.samplesDir)}`,
    );
  }

  const progress = {};
  if (resumeProjectId) progress.projectId = resumeProjectId;
  let headless = false;
  let result = null;
  let failure = null;

  // `--no-browser`: dừng ở kế hoạch ca, KHÔNG mở Chrome và không gọi Studio. Đây là cửa để test
  // CLI chạy hermetic (trước 09/12 ca test rơi xuống đây rồi mở Chrome thật, treo tới 600 s vì
  // tiến trình con của Chrome giữ ống stdout của `spawnSync`) và để người chạy xem trước một ca.
  if (args.noBrowser) {
    const summary = {
      ...base,
      projectId: resumeProjectId || null,
      photos: photos.length,
      ok: true,
      skipped: "browser-off",
      action: "plan-only",
      reason: "chạy với --no-browser: chỉ lập kế hoạch, không mở Chrome",
      screenshots: [],
    };
    logLine(args.root, shift, summary);
    console.log(evidence.summary(summary));
    return { summary, exitCode: 0 };
  }

  for (let round = 0; round < 2; round++) {
    try {
      const out = await attempt({
        headless,
        args,
        evidence,
        topic,
        kitId,
        kitInfo,
        photos,
        outPath,
        resumeProjectId: progress.projectId || resumeProjectId || null,
        progress,
        validate,
        notes,
      });
      result = out.res;
      break;
    } catch (err) {
      failure = err;
      // Chỉ 2 dấu hiệu của "cửa sổ Chrome không vẽ được" mới đáng chạy lại headless:
      // ảnh toàn đen, hoặc job không tiến triển. Lỗi selector/nghiệp vụ thì chạy lại cũng vô ích.
      const fallbackable = err instanceof BrowserFlowError && [BLANK_SHOT, NO_PROGRESS].includes(err.code);
      if (headless || !fallbackable) break;
      // Lớp 2: cửa sổ Chrome không vẽ được -> chạy lại bằng headless, giữ nguyên Project đã tạo.
      evidence.markHeadlessFallback();
      notes.push(`lớp 1 hỏng (${err.code}) -> chạy lại bằng headless: ${err.message.slice(0, 160)}`);
      headless = true;
    }
  }

  if (!result) {
    const summary = {
      ...base,
      ok: false,
      skipped: null,
      action: "error",
      projectId: progress.projectId || null,
      headlessFallback: evidence.headlessFallback,
      error: redact(failure?.message || String(failure)),
      errorCode: failure?.code || "ERROR",
      notes,
      screenshots: evidence.screenshots,
    };
    // Ghi hồ sơ retry cả khi hỏng: lần chạy sau phải RESUME đúng Project, không tạo project thứ hai.
    try {
      if (progress.projectId) {
        writeProgress(args.root, shift, today, {
          projectId: progress.projectId,
          status: "failed",
          action: "error",
          reason: String(failure?.message || failure).slice(0, 500),
        });
      }
    } catch {}
    logLine(args.root, shift, summary);
    console.log(evidence.summary(summary));
    return { summary, exitCode: 1 };
  }

  // Cổng chất lượng trên file thật.
  const finalFile = path.isAbsolute(result.mp4AbsPath) ? result.mp4AbsPath : path.join(args.root, result.mp4AbsPath);
  let probe = result.probe || null;
  let check = probe ? checkOutput({ probe, contract }) : { ok: false, errors: ["chưa đo được ffprobe"] };
  if (!probe) {
    try {
      probe = probeFile(finalFile);
      check = checkOutput({ probe, contract });
    } catch (err) {
      check = { ok: false, errors: [redact(err.message)] };
    }
  }

  const summary = {
    ...base,
    ok: check.ok,
    skipped: null,
    action: check.ok ? result.action || "rendered" : "bad_output",
    projectId: result.projectId || progress.projectId || null,
    projectTitle: result.projectTitle || null,
    mp4Path: result.mp4Path,
    aspect: probe?.aspect || null,
    durationSec: probe?.durationSec ?? null,
    width: probe?.width ?? null,
    height: probe?.height ?? null,
    hasAudio: probe?.hasAudio ?? null,
    needAudio: contract.needAudio,
    downloadHref: result.downloadHref || null,
    mp4Bytes: result.mp4Bytes ?? null,
    headlessFallback: evidence.headlessFallback,
    brain: "gateway",
    notes,
    errors: check.errors,
    screenshots: evidence.screenshots,
  };
  // Ghi sổ: hồ sơ retry trong ngày + queue (queue chỉ ghi khi thật sự dựng, và không ở --dry-write).
  const projectId = result.projectId || progress.projectId || null;
  try {
    writeProgress(args.root, shift, today, {
      projectId,
      status: check.ok ? "done" : "failed",
      mp4Path: result.mp4Path,
      action: summary.action,
      reason: check.ok ? null : check.errors.join("; "),
    });
  } catch (err) {
    notes.push(`không ghi được hồ sơ retry: ${err.message}`);
  }

  if (!args.dryWrite) {
    try {
      if (check.ok) {
        // Tiêu đề thật của video do Studio viết (script.json) — dùng cho tiêu đề đăng kênh,
        // tránh cảnh tiêu đề lặp "Bán nông sản — Bán nông sản | SoKinL Studio".
        const scriptTitle = readScriptTitle(projectId);
        // Chấm điểm thẩm mỹ + nội lực bằng LLM. Lỗi/timeout thì KHÔNG chặn đăng: điểm null,
        // pickWinner rơi về luật fallback và Telegram vẫn báo một dòng.
        let score = null;
        if (!args.noScore) {
          try {
            score = await scoreVideo({ videoPath: result.mp4Path, kitId, shift, root: args.root });
          } catch (err) {
            notes.push(`chấm điểm lỗi: ${redact(err.message)}`);
          }
          if (!score) notes.push("không chấm được điểm (LLM lỗi/timeout) — vẫn đăng, A/B dùng fallback");
        }
        const rubric = score
          ? {
              diem: score.diem,
              muc: score.muc,
              ly_do: score.ly_do,
              flaws: score.flaws,
              noi_luc: score.noi_luc,
              luat_cho_luot_sau: score.luat_cho_luot_sau,
              unstable: score.unstable,
              spread: score.spread,
              at: score.at,
            }
          : null;
        const entry = {
          version: shift === "17h" ? "v2_17h_Pro" : "v1_6h_Basic",
          mode: shift === "17h" ? "marketer_marketing_conversion" : "casual_instant_social",
          videoPath: result.mp4Path,
          filePath: result.mp4Path,
          aspect: probe?.aspect || contract.aspect,
          durationSec: probe?.durationSec ?? null,
          projectId,
          topic,
          ...(scriptTitle ? { scriptTitle } : {}),
          status: "READY_FOR_COMPARISON",
          source: "user-loop/chrome",
          rubricThamMyV1_1: rubric,
          internalScore6: score ? { total: internal60From(score), max: 6.0 } : null,
          topicCluster: angle.id,
        };
        const wrote = writeCandidate({ queueFile: args.queueFile, shift, entry, root: args.root });
        // Kho chủ đề: ghi lần dùng chủ đề của ngày vào queue + đánh dấu mục đã dùng trong kho.
        // Lỗi ghi ở đây chỉ ghi log, KHÔNG đổi exit code của ca.
        if (dayTopic.entry && Number.isInteger(dayTopic.index)) {
          try {
            const currentQueue = JSON.parse(fs.readFileSync(args.queueFile, "utf8"));
            const withUse = pushTopicUse(currentQueue, { shift, videoPath: result.mp4Path, at: today });
            saveQueue({ queueFile: args.queueFile, queue: withUse, root: args.root });
            // Đọc LẠI kho ngay trước khi ghi: cờ `needsNextGeneration` vừa bật ở trên phải còn
            // sau lần ghi này. Dùng ảnh chụp `bank` cũ (đọc trước khi bật cờ) sẽ xoá mất cờ.
            let latestBank = bankWithFlag;
            try {
              latestBank = readBank(BANK_FILE);
            } catch (err) {
              notes.push(`không đọc lại được kho trước khi ghi dùng chủ đề: ${redact(err.message)}`);
              console.log(
                `[user-loop ${shift}] CẢNH BÁO không đọc lại được kho, ghi bằng ảnh chụp trong bộ nhớ: ${redact(err.message)}`,
              );
            }
            if (dayTopic.exhausted && latestBank?.kits?.[kitId]) {
              latestBank = withNeedsNextGeneration(latestBank, kitId);
            }
            writeBank(
              BANK_FILE,
              applyPostRenderTopicUse({
                bank: latestBank,
                kitId,
                index: dayTopic.index,
                shift,
                videoPath: result.mp4Path,
                at: today,
              }),
            );
          } catch (err) {
            notes.push(`không ghi được dùng chủ đề: ${redact(err.message)}`);
            console.log(`[user-loop ${shift}] LỖI không ghi được dùng chủ đề: ${redact(err.message)}`);
          }
        }
        const baseline = readBaseline(path.join(args.root, "sokinl-ai/data/kit-baseline-rubric.json"));
        const pick = pickWinner({ queueFile: args.queueFile, root: args.root, kitTitle: kitInfo.kitTitle, baseline });
        const topicUse = recordTopicUse({
          queueFile: args.queueFile,
          kitId,
          angle: angle.id,
          shift,
          date: today,
          root: args.root,
        });
        let lesson = null;
        try {
          const ledgerFile = path.join(args.root, ".agents", "state", "sokinl-intelligence-ledger.json");
          if (fs.existsSync(ledgerFile)) {
            lesson = recordShiftOutcome({
              root: args.root,
              queueFile: args.queueFile,
              ledgerFile,
              shift,
              kitId,
              today,
              dayIndex,
              round: queue.round || 1,
              angleId: angle.id,
              score,
              baseline,
            });
          }
        } catch (err) {
          notes.push(`không ghi được bài học: ${redact(err.message)}`);
        }
        summary.rubric = rubric
          ? {
              diem: rubric.diem,
              baseline: baseline && kitId && baseline[kitId] ? Number(baseline[kitId].diem) : null,
              delta: pick.selectedWinner ? pick.selectedWinner.deltaVsBaseline ?? null : null,
              unstable: rubric.unstable,
            }
          : null;
        summary.lesson = lesson ? { written: true, replaced: lesson.lesson.replaced } : null;
        summary.queue = {
          wroteCandidate: wrote.status,
          backup: wrote.backup,
          winner: pick.winner || null,
          scores: pick.scores || null,
          selectedWinner: pick.ok
            ? { title: JSON.parse(fs.readFileSync(args.queueFile, "utf8")).selectedWinner?.title || null, status: "READY_FOR_20H_UPLOAD" }
            : null,
          pickBackup: pick.backup || null,
          topicUse: topicUse.backup || topicUse.dryRun || null,
        };
      } else {
        recordFailure({
          queueFile: args.queueFile,
          shift,
          kitId,
          reason: summary.action === "bad_output" ? "bad_output" : "studio_error",
          detail: check.errors.join("; ") || failure?.message,
          root: args.root,
        });
      }
    } catch (err) {
      notes.push(`không ghi được queue: ${redact(err.message)}`);
    }
  }

  // Ghi chú lỗi ghi file (kho/queue) phải ra được log của ca, không im lặng nuốt.
  if (notes.length) summary.notes = notes;
  logLine(args.root, shift, summary);
  console.log(evidence.summary(summary));
  return { summary, exitCode: check.ok ? 0 : 1 };
}

const invokedDirectly = (() => {
  try {
    return process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
  } catch {
    return false;
  }
})();

if (invokedDirectly) {
  try {
    const { exitCode } = await main();
    process.exitCode = exitCode;
  } catch (err) {
    if (/Cú pháp/.test(String(err?.message || ""))) {
      console.error(String(err.message));
      process.exitCode = 2;
    } else {
      console.log(JSON.stringify({ ok: false, action: "error", error: redact(String(err?.message || err)) }));
      process.exitCode = 1;
    }
  }
}
