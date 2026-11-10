// evidence.mjs — ảnh bằng chứng + dòng JSON tổng kết cho vòng lặp "người dùng thật".
//
// Vì sao: người ta chỉ tin lần chạy nếu nhìn thấy đúng màn hình tại đúng bước. Mỗi bước UI
// phải để lại một ảnh `tmp/eyes/userloop-<ca>-<HHMM>-<bước>.png`, và cả lần chạy phải kết thúc
// bằng ĐÚNG MỘT dòng JSON (giống tools/youtube/run-shift.mjs) để launchd/Telegram đọc được.
//
// Lớp 2 của thiết kế (chạy `--headless=new` khi cửa sổ Chrome không vẽ được) phải nói thật:
// khi bật cờ này, mọi ảnh sau đó có hậu tố `-headless` và JSON có `headlessFallback: true`.

import fs from "node:fs";
import path from "node:path";

/** Giờ VN dạng HHMM (dùng cho tên ảnh, không phụ thuộc timezone của máy chạy). */
export function hhmmVN(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value || "00";
  return `${get("hour")}${get("minute")}`;
}

/** Ngày VN dạng YYYY-MM-DD. */
export function dateVN(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** "Dựng video & chờ render" -> "dung-video-cho-render" */
export function slugStep(step) {
  return String(step ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "buoc";
}

/**
 * @param {{ root?: string, shift: string, now?: Date }} opts
 */
export function makeEvidence({ root = process.cwd(), shift, now = new Date() } = {}) {
  const eyesDir = path.join(root, "tmp", "eyes");
  const stamp = hhmmVN(now);
  const steps = [];
  const screenshots = [];
  let headlessFallback = false;

  function markHeadlessFallback() {
    headlessFallback = true;
    return true;
  }

  function uniquePath(stepSlug) {
    const suffix = headlessFallback ? "-headless" : "";
    const base = `userloop-${shift}-${stamp}-${stepSlug}${suffix}`;
    let file = path.join(eyesDir, `${base}.png`);
    let n = 2;
    while (fs.existsSync(file)) file = path.join(eyesDir, `${base}-${n++}.png`);
    return file;
  }

  /**
   * Chụp ảnh trang hiện tại. Ném lỗi kèm tên bước + đường dẫn để không bao giờ treo im.
   * @param {import("puppeteer-core").Page|{screenshot:Function}} page
   * @param {string} step
   */
  async function shot(page, step, { fullPage = false } = {}) {
    fs.mkdirSync(eyesDir, { recursive: true });
    const file = uniquePath(slugStep(step));
    try {
      await page.screenshot({ path: file, fullPage });
    } catch (err) {
      throw new Error(`[evidence] chụp ảnh bước "${step}" hỏng (${path.relative(root, file)}): ${err?.message || err}`);
    }
    const rel = path.relative(root, file);
    steps.push({ step: String(step), path: file, at: new Date().toISOString(), headlessFallback });
    screenshots.push(rel);
    return file;
  }

  /** Một dòng JSON tổng kết (dòng cuối stdout). */
  function summary(obj = {}) {
    return JSON.stringify({
      shift,
      ok: true,
      skipped: null,
      action: null,
      projectId: null,
      mp4Path: null,
      aspect: null,
      durationSec: null,
      headlessFallback,
      screenshots,
      steps,
      date: dateVN(now),
      at: new Date().toISOString(),
      ...obj,
      headlessFallback: obj.headlessFallback ?? headlessFallback,
      screenshots: obj.screenshots ?? screenshots,
    });
  }

  return {
    shot,
    summary,
    markHeadlessFallback,
    get headlessFallback() {
      return headlessFallback;
    },
    get steps() {
      return steps;
    },
    get screenshots() {
      return screenshots;
    },
    eyesDir,
  };
}
