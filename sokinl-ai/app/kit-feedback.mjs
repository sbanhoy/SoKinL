// Góp ý người dùng theo từng kit — lưu cùng hộp thư mà tools/feedback-digest.sh đọc.
// File: ${STUDIO_HOME:-~/.studio}/feedback/inbox.jsonl, mỗi dòng 1 JSON.
import path from "node:path";
import os from "node:os";
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";

const MAX_TEXT = 1200;

export function feedbackInboxPath() {
  const home = process.env.STUDIO_HOME || path.join(os.homedir(), ".studio");
  return path.join(home, "feedback", "inbox.jsonl");
}

function readLines(file) {
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      try { return JSON.parse(l); } catch { return null; }
    })
    .filter(Boolean);
}

export function readKitFeedback(kitId, { limit = 40 } = {}) {
  const items = readLines(feedbackInboxPath())
    .filter((e) => e && e.kit === kitId && typeof e.text === "string")
    .map((e) => ({ text: e.text }))
    .reverse()
    .slice(0, limit);
  return { kit: kitId, count: items.length, items };
}

export function addKitFeedback(kitId, text) {
  const clean = String(text || "").replace(/\r/g, "").trim();
  if (!kitId) { const err = new Error("thiếu kit"); err.status = 400; throw err; }
  if (clean.length < 3) { const err = new Error("góp ý quá ngắn"); err.status = 400; throw err; }
  if (clean.length > MAX_TEXT) { const err = new Error(`góp ý dài quá ${MAX_TEXT} ký tự`); err.status = 400; throw err; }

  const file = feedbackInboxPath();
  mkdirSync(path.dirname(file), { recursive: true });
  const entry = {
    ts: new Date().toISOString(),
    text: clean,
    kit: String(kitId),
    kind: "kit-feedback",
    platform: "web",
    studioVersion: "studio-3d-live",
  };
  appendFileSync(file, JSON.stringify(entry) + "\n", "utf8");
  return entry;
}
