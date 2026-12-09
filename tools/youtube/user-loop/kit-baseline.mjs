// kit-baseline.mjs — chấm MỘT LẦN video mẫu của từng kit để có mốc so.
//
// Vì sao cần: cả vòng lặp so bản mới với số 0 là vô nghĩa. Mỗi kit đã có video mẫu ở
// `out/g3-samples/<kit>/master-9x16.mp4`; chấm mẫu bằng đúng bộ chấm của bản mới thì "hôm nay 78,
// mẫu 76" mới là câu so sánh được.
//
// Ba kit không có mẫu hợp lệ (profile-intro chỉ có bản 16:9 và đã bị kit-contract chặn,
// stickman-meme là 1080x1080, unboxing không có mẫu) thì ghi vào `missing`, KHÔNG chặn ca.
//
// Chạy nền: node tools/youtube/user-loop/kit-baseline.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scoreVideo, probe, ROOT } from "./rubric-score.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_OUT = path.join(ROOT, "sokinl-ai/data/kit-baseline-rubric.json");
export const KITS_FILE = path.join(ROOT, "sokinl-ai/app/kits.mjs");

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

/** Đọc mốc đã chấm. Thiếu file/hỏng thì trả {} để chỗ gọi không phải bắt lỗi. */
export function readBaseline(file = DEFAULT_OUT) {
  const data = readJson(file);
  return data && typeof data === "object" ? data : {};
}

/** Danh sách kit id: ưu tiên tham số, không có thì đọc `sokinl-ai/app/kits.mjs`. */
async function kitIds(root) {
  try {
    const mod = await import(path.join(root, "sokinl-ai/app/kits.mjs"));
    const kits = mod.KITS || mod.kits || mod.default || {};
    const ids = Array.isArray(kits) ? kits.map((k) => k.id || k.kitId) : Object.keys(kits);
    return ids.filter(Boolean);
  } catch {
    // Không import được thì lấy theo thư mục mẫu đang có.
    try {
      return fs
        .readdirSync(path.join(root, "out/g3-samples"), { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name);
    } catch {
      return [];
    }
  }
}

/**
 * Chấm lần lượt từng kit có mẫu (không song song để không nghẽn LLM), ghi file atomic.
 * @returns {Promise<{ok:boolean, count:number, missing:string[], failed:string[], outFile:string}>}
 */
export async function buildBaseline({
  root = ROOT,
  outFile = DEFAULT_OUT,
  scorer = (args) => scoreVideo(args),
  kits = null,
  dryRun = false,
} = {}) {
  const ids = Array.isArray(kits) && kits.length ? kits : await kitIds(root);
  const out = {};
  const missing = [];
  const failed = [];
  const invalid = [];
  for (const kitId of ids) {
    const sample = path.join(root, "out/g3-samples", kitId, "master-9x16.mp4");
    if (!fs.existsSync(sample)) {
      missing.push(kitId);
      continue;
    }
    // Rubric v1.1 viết cho 1080x1920. Mẫu khác khung (vd stickman-meme 1080x1080) thì KHÔNG dùng
    // làm mốc, vì chấm nó bằng thang của video dọc là so lệch hệ.
    const dims = probe(sample);
    if (dims && (dims.width !== 1080 || dims.height !== 1920)) {
      invalid.push({ kitId, width: dims.width, height: dims.height });
      continue;
    }
    let score = null;
    try {
      score = await scorer({ videoPath: sample, kitId, root });
    } catch {
      score = null;
    }
    if (!score || !Number.isFinite(Number(score.diem))) {
      failed.push(kitId);
      continue;
    }
    out[kitId] = {
      diem: Number(score.diem),
      muc: score.muc || null,
      hasTranscript: false,
      transcriptSource: null,
      source: "g3-sample",
      unstable: Boolean(score.unstable),
      spread: Number.isFinite(Number(score.spread)) ? Number(score.spread) : null,
      at: score.at || new Date().toISOString(),
    };
  }

  if (!dryRun) {
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    const tmp = `${outFile}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(out, null, 2) + "\n", "utf8");
    fs.renameSync(tmp, outFile);
  }
  return { ok: failed.length === 0 && invalid.length === 0, count: Object.keys(out).length, missing, failed, invalid, outFile };
}

const invokedDirectly = (() => {
  try {
    return process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();

if (invokedDirectly) {
  const r = await buildBaseline({});
  console.log(JSON.stringify({ count: r.count, missing: r.missing, failed: r.failed, outFile: r.outFile }));
  process.exit(0);
}
