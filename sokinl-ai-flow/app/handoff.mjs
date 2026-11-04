// Handoff: the six-step contract shown on every project page.
// Pure and deterministic so the UI, the API and the self-test all agree.

import { EDITOR_URL } from "./config.mjs";

export const HANDOFF_DEFS = [
  { id: "brief", label: "Brief", tab: "brief", hint: "chủ thể + location + refs có role + aspect/model/budget" },
  { id: "storyboard", label: "Storyboard duyệt", tab: "storyboard", hint: "ảnh still 9:16 → duyệt → mới animate" },
  { id: "hero", label: "Hero clip", tab: "generate", hint: "một clip tốt nhất trước, đừng batch" },
  { id: "batch", label: "Batch", tab: "generate", hint: "chạy các clip còn lại theo segment map" },
  { id: "qc", label: "QC", tab: "generate", hint: "ffprobe từng clip, soát tay" },
  { id: "master", label: "Master ffmpeg", tab: "files", hint: "ghép + poster + qc-report" },
];

/**
 * @param {object} facts
 * @param {boolean} facts.hasBrief
 * @param {string}  [facts.subject]
 * @param {number}  facts.storyboardImages
 * @param {string}  [facts.storyboardApprovedAt]
 * @param {number}  facts.segments
 * @param {number}  facts.heroClips
 * @param {number}  facts.clips
 * @param {boolean} facts.hasQc
 * @param {boolean} facts.hasMaster
 */
export function buildHandoff(facts = {}) {
  const segments = Number(facts.segments || 0);
  const stills = Number(facts.storyboardImages || 0);
  const hero = Number(facts.heroClips || 0);
  const clips = Number(facts.clips || 0);
  const approved = Boolean(facts.storyboardApprovedAt);
  const subject = String(facts.subject || "").trim();

  const statuses = {
    brief: facts.hasBrief && subject ? "done" : "todo",
    storyboard:
      approved && stills >= segments && segments > 0
        ? "done"
        : approved
          ? "warn"
          : stills > 0
            ? "active"
            : "todo",
    hero: hero > 0 ? "done" : "todo",
    batch: clips > 0 && segments > 0 && clips >= segments ? "done" : clips > 0 ? "active" : "todo",
    qc: clips > 0 && facts.hasQc ? "done" : "todo",
    master: facts.hasMaster ? "done" : "todo",
  };

  const steps = HANDOFF_DEFS.map((def) => ({
    ...def,
    status: statuses[def.id],
    detail:
      def.id === "storyboard"
        ? `${stills}/${segments} ảnh · ${approved ? "đã duyệt" : "chưa duyệt"}`
        : def.id === "batch"
          ? `${clips}/${segments} clip`
          : def.id === "brief"
            ? subject
              ? "đủ chủ thể"
              : "thiếu subject"
            : "",
  }));

  const next = steps.find((s) => s.status !== "done") || null;
  const doneCount = steps.filter((s) => s.status === "done").length;
  const readyForEditor = statuses.master === "done";

  return {
    steps,
    next: next ? next.id : null,
    nextTab: next ? next.tab : "files",
    nextHint: next ? next.hint : "xong — mở editor để thêm VO/caption/logo",
    doneCount,
    total: steps.length,
    readyForEditor,
    editorUrl: readyForEditor ? EDITOR_URL : null,
    warnings: steps.filter((s) => s.status === "warn").map((s) => `${s.label}: ${s.detail || s.hint}`),
  };
}
