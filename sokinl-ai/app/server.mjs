// SoKinL AI — local web app for the SoKinL AI video kits (motion + music-only explainer editions).
//   node app/server.mjs   →  http://127.0.0.1:4317
import http from "node:http";
import path from "node:path";
import { createReadStream, createWriteStream, existsSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, readdirSync, statSync, rmSync, renameSync, unlinkSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { execFile } from "node:child_process";
import os from "node:os";
import { fileURLToPath } from "node:url";
import { JobRunner } from "./jobs.mjs";
import { KIT_LIST, KIT_LIST_READY, KITS, kitById, skillDir, kitAspect, aspectTag, MUSIC_ONLY_KITS, ROOT_SCRIPT_KITS, VOICE_OPTIONAL_KITS } from "./kits.mjs";
import {
  WORKSPACE,
  createProject,
  invalidateProjectList,
  listProjects,
  projectDetail,
  resolveProjectFile,
  safeProjectDir,
  safeRawFilename,
  filenameRejectText,
  uniqueSlug,
  writeRawFile,
} from "./projects.mjs";
import { envFor, preflight } from "./preflight.mjs";
import { validateDraft } from "./tools/draft-validate.mjs";
import { reviewDraft } from "./tools/content-review.mjs";
import { BOARD_SPECS, FILL_KITS } from "./tools/board-specs.mjs";
import { kitGateScript, stampScriptGate } from "./tools/script-gate.mjs";
import { approveAsOwner, waitsForReview } from "./tools/owner-approve.mjs";
import { clipWords, clipTitle } from "./tools/text-clip.mjs";
import { routeRequest, routeForKit } from "./router.mjs";
import { routeWithLlm, kitNeedsAssets, ROUTE_TIMEOUT_MS } from "./route-llm.mjs";
import { dedupeKey, createSubmitDedupe, stripSchedulePrefix } from "./submit-dedupe.mjs";
import { makeAccessGate } from "./access.mjs";
import { resolveBackend, runReview, writePacket } from "./reviewer.mjs";
import { emitHouseActivity } from "./house-activity.mjs";
import { addKitFeedback, readKitFeedback } from "./kit-feedback.mjs";
import { diskFreeMB, ramFreeMB } from "./resource-guard.mjs";
import { createJournal } from "./job-journal.mjs";
import { resolveAudioSource, audioSourceBgmPath, ensureKitMusic } from "./tools/audio-sources.mjs";
import { explainError } from "./error-map.mjs";
import { buildRescueZip } from "./rescue.mjs";
import { createRateLimiter, clientIp } from "./rate-limit.mjs";
import {
  createHomeResolver,
  chooseEncoding,
  compressBuffer,
  compressJsonBody,
  CompressionCache,
  wantsHtmlPage,
  pickSampleMaster,
  sampleMasters,
  isValidSampleFile,
  buildRoutePayload,
  computeEta,
} from "./http-extras.mjs";
import { injectFrameZero, pickPosterTime } from "./tools/poster.mjs";
// [GEMINI-V5 — làm thay DSH + Tích hợp SoKinL AI]: Cầu nối Storyboard/Video/Catalog/Timestamped Feedback/Version Studio với SoKinL AI (port 2400)
import {
  listFramejamCatalog,
  openVideoInFramejam,
  openStoryboardInFramejam,
  pullAndApplyFramejamFeedback,
  applyFramejamStyleToProject,
  getProjectVersionsPayload,
  applySceneEditsAndPin,
  adaptKitTemplateDraft,
  extractFrameThumbnail,
  resolveFramejamReviewContext,
  listAllFramejamReviews,
  getFramejamReviewDetail,
  getFramejamVersionTranscript,
  resolveFramejamVersionVideoFile,
  resolveFramejamVersionPanelFile,
  addFramejamComment,
  updateFramejamComment,
  deleteFramejamComment,
  resolveFramejamThumbFile,
  submitFramejamReview,
  reopenFramejamReview,
  generateFramejamFeedbackPrompt,
  applyAllFramejamCommentsToProject,
} from "./tools/framejam-bridge.mjs";
import {
  buildKitPlaybooks,
  buildKitStyles,
  buildIdeationCards,
  getKitPlaybooksAndStylesBundle,
  listAllStudioAndFramejamCatalog,
  resolvePlaybookById,
  resolveStyleById,
} from "./tools/kit-playbooks-styles.mjs";
import {
  registerEphemeralProject,
  touchEphemeralProject,
  purgeProjectFromServerDisk,
  sweepExpiredEphemeralProjects,
  buildClientVaultSnapshot,
  createPortableProjectZip,
  restoreProjectFromClientSnapshot,
} from "./tools/ephemeral-vault.mjs";
import {
  MCP_SERVER_INFO,
  MCP_TOOLS,
  handleMcpJsonRpc,
} from "./mcp-server.mjs";
import { isLocalAdmin, guard } from "./owner-guard.mjs";

// Sổ chặn nộp trùng của POST /api/quickstart: 120 s, tối đa 500 mục, chỉ trong RAM tiến trình.
const quickstartDedupe = createSubmitDedupe();

let editValidateMod = null;
async function getEditValidate() {
  if (!editValidateMod) {
    try {
      editValidateMod = await import("./edit-validate.mjs");
    } catch (err) {
      console.warn("edit-validate module fallback:", err.message);
      editValidateMod = {
        validateProject: () => ({ ok: true, errors: [], warnings: [] }),
        buildReviewPacket: () => "# Review Packet\n",
      };
    }
  }
  return editValidateMod;
}

function cleanSpokenLine(text) {
  let s = String(text || "").replace(/\s+/g, " ").trim();
  s = s.replace(/\([^)]*\)/g, "").replace(/\[[^\]]*\]/g, "");
  return s;
}

const APP_DIR = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_DIR = path.resolve(APP_DIR, "..");
const WEB_DIR = path.join(STUDIO_DIR, "web");
// Trang chủ "/" đọc lúc chạy: SOKINL_HOME_PAGE → data/site.json → studio-3d-live.html.
const homePageResolver = createHomeResolver({
  webDir: WEB_DIR,
  siteFile: path.join(STUDIO_DIR, "data", "site.json"),
  envPage: process.env.SOKINL_HOME_PAGE || "",
  deps: { existsSync, readFileSync, statSync, join: path.join },
});
const compressionCache = new CompressionCache({ maxBytes: 30 * 1024 * 1024 });
const PORT = Number(process.env.PORT || 4317);
const HOST = process.env.HOST || "127.0.0.1";
const REQUIRE_AUTH = process.env.SOKINL_REQUIRE_AUTH === "1";
const ACCESS_TOKEN = REQUIRE_AUTH ? (process.env.SOKINL_ACCESS_TOKEN || "") : "";
const accessGate = makeAccessGate({ token: ACCESS_TOKEN, brand: "SoKinL AI" });

// 600/phút cho một IP: đủ cho văn phòng dùng chung NAT (5–10 người × ~40 lượt/phút)
// trong khi vẫn chặn bot; chặn thật nằm ở hạn mức "đường nặng" bên dưới.
const RL_MAX = Number(process.env.SOKINL_RL_MAX || 600);
const RL_WINDOW_MS = Number(process.env.SOKINL_RL_WINDOW_MS || 60000);
// 40/phút/IP cho đường đắt: đủ cho văn phòng 10 người dùng chung NAT (10 lượt dựng + 10 lượt tạo),
// vẫn chặn vòng lặp bot; hàng đợi (40 job) là chốt chặn thứ hai.
const RL_HEAVY_MAX = Number(process.env.SOKINL_RL_HEAVY_MAX || 40);
const RL_RAW_MAX = Number(process.env.SOKINL_RL_RAW_MAX || 120);
const rateLimiter = createRateLimiter({ windowMs: RL_WINDOW_MS, max: RL_MAX });

const UPLOAD_MAX_MB = Number(process.env.SOKINL_UPLOAD_MAX_MB || 50);
const UPLOAD_MAX_BYTES = UPLOAD_MAX_MB * 1024 * 1024;

const QUICKSTART_MAX_MB = Number(process.env.SOKINL_QUICKSTART_MAX_MB || 40);
const QUICKSTART_MAX_BYTES = QUICKSTART_MAX_MB * 1024 * 1024;

// SOKINL_SMOKE=1: instance thử cổng tạm KHÔNG được "khôi phục" job của bản live.
// Journal.recover() đổi job running→interrupted và SIGKILL process group — chạy instance thứ hai
// mà không chặn thì sẽ giết job đang render của cổng 4317. Bản live không có cờ này nên giữ nguyên.
const SMOKE_MODE = process.env.SOKINL_SMOKE === "1";
const smokeJournal = SMOKE_MODE ? createJournal({ dir: path.resolve(WORKSPACE, ".studio", "jobs") }) : null;
if (smokeJournal) smokeJournal.recover = () => [];
const runner = new JobRunner({ env: envFor(), ...(smokeJournal ? { journal: smokeJournal } : {}) });

const shq = (s) => `'${String(s).replace(/'/g, `'\\''`)}'`;

// Kit steps may use <SKILL_DIR>: the explainer kit ships no project-local scripts/ folder.
function resolveKitSteps(kit, files, { voiceOn = false, dir = null } = {}) {
  const sk = skillDir(kit);
  // V5 §3.5: kit music-only bật thuyết minh -> chèn bước voice/align ngay trước bước dựng timeline.
  let steps = kit.steps;
  const voiceCfg = voiceOn ? VOICE_OPTIONAL_KITS.get(kit.id) : null;
  if (voiceCfg) {
    // Kit có script voice riêng (product-promo) dùng script đó; kit không có thì dùng bước chung
    // tools/voice-step.mjs (VieNeu), nên bật công tắc là CÓ giọng thật, không phải cờ rỗng.
    const voiceSteps = voiceCfg.steps.length
      ? voiceCfg.steps
      : [{
        id: "voice",
        label: `Voice — VieNeu (${voiceCfg.defaultVoice || "Thiện Minh"})`,
        cmd: `node ${shq(path.join(APP_DIR, "tools", "voice-step.mjs"))} ${shq(dir || ".")} --voice ${shq(voiceCfg.defaultVoice || "Thiện Minh")}`,
      }];
    const anchorId = steps.find((st) => ["build", "sync", "timeline", "render"].includes(st.id));
    const at = anchorId ? steps.indexOf(anchorId) : steps.length;
    steps = [...steps.slice(0, at), ...voiceSteps, ...steps.slice(at)];
  }
  return steps
    .filter((s) => !s.condition || s.condition(files))
    .map((s) => ({
      id: s.id,
      label: s.label,
      cmd: s.cmd ? s.cmd.replaceAll("<SKILL_DIR>", shq(sk)) : undefined,
      custom: s.custom,
    }));
}
// Template-copy kits (explainer, english-learning) ship no project-local scripts/: the kit's review-gate.py runs from its skill dir.
function gateScriptFor(kit, dir) {
  if (existsSync(path.join(dir, "scripts", "review-gate.py"))) return "scripts/review-gate.py";
  return path.join(skillDir(kit), "scripts", "review-gate.py");
}
// Quickstart auto-draft + raw ingest are implemented for the motion kits only (farm/tech storyboard writers).
// Other kits keep their kit skeleton and ask for their own data file — the draft route returns 400 with a hint.
const DRAFT_KITS = new Set(["farm", "tech", "option-compare", "comic", "product-promo", "life-problem"]);

// [2026-11-05] Gate A/B của một kit có thể nằm trong skill (<skill>/scripts) hoặc trong workspace
// (tools/house-review) khi skill chưa đóng gói scripts/. Kit Review nhà thuộc trường hợp sau.
function resolveGateScript(sk, name) {
  const candidates = [
    path.join(sk, "scripts", name),
    path.resolve(STUDIO_DIR, "..", "tools", "house-review", name),
  ];
  return candidates.find((p) => existsSync(p)) || null;
}

/** Hai lỗi đầu trong report của bộ kiểm, để người dùng đọc được lý do thay vì dòng lệnh «exit code 1». */
function reportErrors(dir, reportFile) {
  const errors = readJsonSafe(path.join(dir, "review", reportFile), {})?.errors;
  return Array.isArray(errors) ? errors.slice(0, 2).map((x) => String(x).slice(0, 200)).join("; ") : "";
}

// Kit có review-gate.py riêng (english-learning, explainer): script chạy xanh chưa phải là đã duyệt. Có đủ dấu A + B của
// người/model duyệt thật trên đúng file hiện tại thì đi tiếp, chưa có thì dừng ở đây và nói rõ đang chờ gì.
async function requireKitReview(ctx, gateScript) {
  const r = await execFileAsync("python3", [gateScript, "require", "--project", ".", "--gates", "A,B"], { cwd: ctx.projectDir, env: envFor() });
  if (r.ok) {
    ctx.log("✓ nội dung và hình đã có người duyệt trên đúng bản này", "system");
    return;
  }
  ctx.log(String(r.stdout || r.stderr || "").trim(), "warn");
  throw Object.assign(
    new Error("Đã dựng xong khung hình, đang chờ duyệt nội dung và hình trước khi xuất video. Xem review/content-review.md và review/ui-contact-sheet.jpg, duyệt cổng A và B rồi bấm Render."),
    { code: "needs_review" },
  );
}

async function aiReviewForJob(ctx) {  const dir = ctx.projectDir;
  const detail = projectDetail(ctx.job.projectId);
  const kit = KITS[detail.kit] || {};
  const sk = skillDir(kit);
  if (kit.id === "profile-intro") {
    ctx.log("▶ Profile intro — kit tự review bằng review-profile + qa (schema khác motion)", "system");
    await ctx.cmd("node scripts/review-profile.mjs");
    await ctx.cmd("node scripts/qa-profile-video.mjs");
    ctx.log("profile-intro: mở data/profile-review.html + renders/qa-sheet*.jpg, stamp tay ở tab Review gates.", "system");
    return;
  }
  const rootScript = ROOT_SCRIPT_KITS.has(kit.id);
  const gates = Array.isArray(ctx.meta?.gates) && ctx.meta.gates.length ? ctx.meta.gates : ["A", "B"];
  // Gate C soi MP4 thật: chưa render thì báo NGAY, đừng chạy A/B rồi mới chết ở C (nhóm 11).
  if (gates.includes("C") && !findRenderedMp4(dir)) {
    throw Object.assign(
      new Error("chưa render — không tìm thấy video đầu ra trong renders/ hay out/; bấm Render trước rồi review gate C"),
      { code: "not-rendered" },
    );
  }
  const gateFailures = [];
  for (const gate of gates) {
    ctx.log(`\n▶ AI review gate ${gate}`);
    // [FIX 2026-11-05]: kit có reviewer trong skill nhưng skill thiếu script (vd house-review chỉ có
    // SKILL.md + template) thì trước đây lệnh python lỗi, bước mềm bị đánh dấu done → UI hiện ✓
    // "duyệt thật" trong khi video chưa hề được đọc. Giờ nói thẳng là bỏ qua và đánh dấu warn.
    if (rootScript) {
      const scriptName = gate === "A" ? "review-script.py" : gate === "B" ? "review-ui.py" : null;
      if (scriptName && !resolveGateScript(sk, scriptName)) {
        ctx.log(`⚠ kit ${kit.id} chưa có ${scriptName} trong skill (${sk}/scripts) — bỏ qua gate ${gate}, KHÔNG stamp. Video này coi như chưa được AI duyệt.`, "error");
        const st = ctx.job?.steps?.find((s) => s.id === "aiReview");
        if (st) st.state = "warn";
        continue;
      }
    }
    if (gate === "A") {
      if (rootScript) {
        // gate A fail thì vẫn chạy tiếp gate B rồi mới báo lỗi ở cuối, để người duyệt có đủ 2 report.
        try {
          // Kit không có giọng khai --music-only ở bước gateA của nó: chạy cùng cờ, nếu không bộ kiểm đòi đọc cả chữ trên hình.
          const musicOnly = /--music-only/.test(kit.steps?.find((x) => x.id === "gateA")?.cmd || "") ? " --music-only" : "";
          await ctx.cmd(`python3 ${shq(resolveGateScript(sk, "review-script.py"))} --project .${musicOnly}`);
          const st = stampScriptGate({ dir, skillDir: sk, gate: "A", scriptName: "review-script.py", reportFile: "content-review.json" });
          ctx.log(st ? `✓ gate A stamped pass — reviewer ${st.reviewer} (${st.reviewerKind})` : "✓ gate A: script không thấy lỗi, chưa có người duyệt", "system");
        } catch (e) {
          gateFailures.push(`gate A: ${reportErrors(dir, "content-review.json") || String(e.message || e).slice(0, 160)}`);
          ctx.log("✖ gate A fail — xem review/content-review.md", "error");
        }
      } else {
        await ctx.cmd("python scripts/review-motion-script.py --project .");
      }
    } else if (gate === "B") {
      if (rootScript) {
        try {
          await ctx.cmd(`python3 ${shq(resolveGateScript(sk, "review-ui.py"))} --project . --capture`);
          const st = stampScriptGate({ dir, skillDir: sk, gate: "B", scriptName: "review-ui.py", reportFile: "ui-review.json" });
          ctx.log(st ? `✓ gate B stamped pass — reviewer ${st.reviewer} (${st.reviewerKind}) · report review/ui-review.json` : "✓ gate B: script không thấy lỗi, chưa có người duyệt · report review/ui-review.json", "system");
        } catch (e) {
          gateFailures.push(`gate B: ${reportErrors(dir, "ui-review.json") || String(e.message || e).slice(0, 160)}`);
          ctx.log("✖ gate B fail — xem review/ui-review.md", "error");
        }
      } else {
        const py = `import json;t=json.load(open('data/timeline.json'));sc=t['scenes'];pairs=[(v.get('id') or f's{i}',v) for i,v in enumerate(sc)] if isinstance(sc,list) else list(sc.items());print(','.join(str(round(v['start']+(v.get('duration') or (v['end']-v['start']))*0.85,1)) for k,v in pairs))`;
        const r = await execFileAsync("python3", ["-c", py], { cwd: dir, env: envFor() });
        if (!r.ok) throw new Error("không tính được gate B times");
        const times = r.stdout.trim();
        await ctx.cmd(`rm -rf snapshots && npx --yes hyperframes@0.8.75 snapshot --at "${times}" --no-end`);
        await ctx.cmd("python3 scripts/review-ui.py --project .");
        ctx.log(`gate B report: ${times.split(",").length} frames`);
      }
    } else if (gate === "C") {
      const mp4 = findRenderedMp4(dir);
      if (!mp4) throw Object.assign(new Error("chưa render — không tìm thấy video đầu ra trong renders/ hay out/; render trước rồi review lại"), { code: "not-rendered" });
    }
    if (rootScript) {
      ctx.log(`${kit.id}: report do script của kit tạo; bỏ packet + AI stamp tự động (schema khác). Reviewer stamp tay bằng form.`, "system");
      continue;
    }
    const { buildReviewPacket } = await getEditValidate();
    const packet = buildReviewPacket(dir, gate);
    writePacket(dir, packet);
    ctx.log(`packet: review/ai-review-${gate}.md`);
    const backend = resolveBackend(process.env);
    if (!backend) {
      ctx.log("⚠ chưa có backend reviewer AI trên máy.", "error");
      ctx.log("→ Cấu hình REVIEW_CMD, hoặc DEEPSEEK_API_KEY + dsh CLI, hoặc GEMINI_API_KEY. Xem README mục AI reviewer.", "system");
      ctx.log("Report + packet đã tạo; stamp vẫn cần reviewer thật.", "system");
      continue;
    }
    ctx.log(`backend: ${backend.label}`, "system");
    const result = await runReview({ projectDir: dir, gate, packet, backend, log: ctx.log });
    if (result.mode !== "ai") {
      ctx.log(`⚠ ${result.message || "reviewer không chạy"} — không stamp`, "error");
      continue;
    }
    if (!result.verdict) {
      ctx.log("✖ reviewer không trả JSON verdict — không stamp. Raw cuối:", "error");
      ctx.log(result.raw || "(rỗng)", "error");
      continue;
    }
    const v = result.verdict;
    ctx.log(`verdict: ${v.verdict} — ${v.notes}`, v.verdict === "pass" ? "system" : "error");
    if (v.verdict !== "pass") {
      if (v.defects?.length) ctx.log("defects: " + v.defects.join(" · "), "error");
      ctx.log(`✖ gate ${gate} fail — không stamp`, "error");
      continue;
    }
    const kind = backend.kind === "gemini" ? "model" : "subagent";
    let cmd = `python3 scripts/review-gate.py stamp --project . --gate ${gate} --reviewer ${shq(`ai-reviewer/${backend.kind}`)} --reviewer-kind ${kind} --author lead --verdict pass --notes ${shq(v.notes.slice(0, 950))}`;
    if (gate === "C") {
      const mp4 = findRenderedMp4(dir);
      if (!mp4) throw Object.assign(new Error("chưa render — không tìm thấy video đầu ra trong renders/ hay out/"), { code: "not-rendered" });
      cmd += ` --artifact ${path.relative(dir, mp4).split(path.sep).join("/")}`;
    }
    await ctx.cmd(cmd);
    ctx.log(`✓ gate ${gate} stamped pass — reviewer ai-reviewer/${backend.kind} (${kind})`);
  }
  if (gateFailures.length) throw new Error(`review fail — ${gateFailures.join(" · ")}`);
  const gateScript = rootScript ? kitGateScript(dir, sk) : null;
  if (gateScript && !gates.includes("C")) await requireKitReview(ctx, gateScript);
}

/* ------------------------------------------------------------------ helpers */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".srt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".zip": "application/zip",
};

function json(res, status, data, extraHeaders = {}) {
  // JSON API > 1 KB: nén br/gzip khi client nhận; giữ Vary để cache không trộn bản nén/không nén.
  const { body, encoding } = compressJsonBody(JSON.stringify(data), res.sokinlAcceptEncoding || "");
  const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
  if (encoding) {
    headers["Content-Encoding"] = encoding;
    headers["Vary"] = "Accept-Encoding";
    headers["Content-Length"] = String(body.length);
  }
  res.writeHead(status, { ...headers, ...extraHeaders });
  res.end(body);
}

export function writeAtomic(filePath, content) {
  const dir = path.dirname(filePath);
  mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
  try {
    writeFileSync(tmpPath, content);
    renameSync(tmpPath, filePath);
  } catch (err) {
    try { if (existsSync(tmpPath)) unlinkSync(tmpPath); } catch {}
    throw err;
  }
}

export function writeJsonAtomic(filePath, obj) {
  const content = JSON.stringify(obj, null, 2) + "\n";
  writeAtomic(filePath, content);
}

const journalDir = path.resolve(WORKSPACE, ".studio", "jobs");
const defaultJournal = createJournal({ dir: journalDir });
function getJournal() {
  return runner.journal || defaultJournal;
}

function getCookie(req, name) {
  const header = req.headers.cookie || "";
  const match = header.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1].trim()) : null;
}

function formatJobForResponse(job, options) {
  const pub = runner.publicJob(job, options);
  if (pub && pub.error && !pub.explain) {
    try {
      pub.explain = explainError(pub.error, {
        logTail: Array.isArray(job.logs) ? job.logs.slice(-20).map((l) => (typeof l === "string" ? l : l.line || "")).join("\n") : "",
      });
    } catch {}
  }
  if (pub && !pub.errorCode && waitsForReview(job)) pub.errorCode = "needs_review";
  return pub;
}

function readBody(req, limit = 4 * 1024 * 1024, limitMessage = "body quá lớn") {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) {
        reject(Object.assign(new Error(limitMessage), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

async function readJsonBody(req, limit = 4 * 1024 * 1024, limitMessage = "body quá lớn") {
  const buf = await readBody(req, limit, limitMessage);
  if (!buf.length) return {};
  try {
    return JSON.parse(buf.toString("utf8"));
  } catch {
    throw Object.assign(new Error("JSON không hợp lệ"), { status: 400 });
  }
}

function slugifyRequest(text) {
  const base = String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .split("-")
    .slice(0, 7)
    .join("-");
  return (base || "video-moi").slice(0, 60);
}

function execFileAsync(bin, args, opts = {}) {
  return new Promise((resolve) => {
    execFile(bin, args, { timeout: 25 * 60 * 1000, maxBuffer: 20 * 1024 * 1024, ...opts }, (err, stdout, stderr) => {
      resolve({
        ok: !err,
        code: err?.code ?? 0,
        signal: err?.signal ? String(err.signal) : "",
        killed: Boolean(err?.killed),
        error: err ? String(err.message || err) : "",
        stdout: String(stdout || ""),
        stderr: String(stderr || ""),
      });
    });
  });
}

/* ------------------------------------------------- custom pipeline steps */

// Gate B: the kit's `review-ui.py --capture` uses an unpinned HyperFrames that trips over the
// end-of-timeline frame; capture with the pinned version and --no-end, then let the gate validate.
runner.registerCustom("gateB", async (ctx) => {
  const dir = ctx.projectDir;
  const timelinePath = path.join(dir, "data", "timeline.json");
  if (!existsSync(timelinePath)) throw new Error("chưa có data/timeline.json — chạy step Timeline trước");
  // The gate computes its expected times in Python: round(start + dur*0.85, 1) — banker's rounding.
  // Compute with Python too so the --at values are byte-identical to what the gate expects.
  const py = `import json;t=json.load(open('data/timeline.json'));sc=t['scenes'];pairs=[(v.get('id') or f's{i}',v) for i,v in enumerate(sc)] if isinstance(sc,list) else list(sc.items());print(','.join(str(round(v['start']+(v.get('duration') or (v['end']-v['start']))*0.85,1)) for k,v in pairs))`;
  const r = await execFileAsync("python3", ["-c", py], { cwd: dir, env: envFor() });
  if (!r.ok) throw new Error(`không tính được gate B times: ${r.stderr || r.stdout}`);
  const times = r.stdout.trim().split(",").filter(Boolean);
  if (!times.length) throw new Error("timeline.json không có scenes");
  await ctx.cmd(`rm -rf snapshots`);
  await ctx.cmd(`npx --yes hyperframes@0.8.75 snapshot --at "${times.join(",")}" --no-end`);
  await ctx.cmd(`python3 scripts/review-ui.py --project .`);
  ctx.log(`✓ gate B report: review/ui-review.json (${times.length} frames @ ${times.join(", ")}s)`, "system");
  // [GEMINI-V5 — Tích hợp SoKinL AI]: Tự động đẩy bộ ảnh snapshot + kịch bản từng cảnh sang SoKinL Storyboard Review
  try {
    const fj = openStoryboardInFramejam(dir);
    if (fj.ok) ctx.log(`✓ SoKinL Storyboard (${fj.panelCount} panels): ${fj.url} · Public: ${fj.publicUrl}`, "system");
  } catch {}
});

// Deliver: out/master-9x16.mp4, -social, poster, captions.srt, qc-report.txt
runner.registerCustom("aiReview", async (ctx) => aiReviewForJob(ctx));
// gate honesty (2026-10-31): the old "autoStamp" wrote `reviewer=studio-auto, reviewerKind=model`
// onto gates A/B without ever calling a model — the QC sheet then claimed a model had reviewed a
// video nobody had read (ban-kho-muc-duc-loi-960 shipped with cut captions, a 4s dead tail and no
// CTA). Removed: auto-build now runs the real reviewer (`aiReview`) and renders un-stamped when the
// review does not pass, so "chưa duyệt" stays visible instead of being forged into "pass".
runner.registerCustom("deliver", async (ctx) => {
  const dir = ctx.projectDir;
  const outDir = path.join(dir, "out");
  mkdirSync(outDir, { recursive: true });
  const rendersDir = path.join(dir, "renders");
  const list = readdirSafe(rendersDir);
  const jobDetail = projectDetail(ctx.job.projectId);
  const kit = KITS[jobDetail.kit] || {};
  const tag = aspectTag(kit); // 9x16 (default) | 16x9 for profile-intro
  const masterName = `master-${tag}.mp4`;
  const socialName = `master-${tag}-social.mp4`;
  const musicOnly = MUSIC_ONLY_KITS.has(jobDetail.kit);
  const brand = (() => {
    try {
      return JSON.parse(readFileSync(path.join(dir, "brand.json"), "utf8"));
    } catch {
      return musicOnly ? { name: "SoKinL AI" } : {};
    }
  })();
  const pick = (names) => names.map((n) => path.join(rendersDir, n)).find((p) => existsSync(p));
  // [FIX 2026-11-05]: kit house-review render ra out/review.mp4 (không phải renders/master-*), nên deliver
  // không tìm thấy master và auto-build chết ở bước cuối với "không thấy file MP4 nào trong renders/".
  // Lấy thêm ứng viên trong out/ và chọn theo mtime thật (trước đây sort theo độ dài chuỗi nên chọn sai).
  const outList = readdirSafe(outDir);
  const isMasterish = (n) => n.endsWith(".mp4") && !n.includes("-social") && !n.includes("-hook");
  const mtimeOf = (p) => {
    try {
      return statSync(p).mtimeMs;
    } catch {
      return 0;
    }
  };
  const master = [
    path.join(outDir, masterName),
    path.join(rendersDir, masterName),
    ...list.filter(isMasterish).map((n) => path.join(rendersDir, n)),
    ...outList.filter(isMasterish).map((n) => path.join(outDir, n)),
    // 21/12/2026: engine kit life-problem ghi out/current/master.mp4 (deliver báo «không có mp4», lượt đổi mẫu).
    ...readdirSafe(path.join(outDir, "current")).filter(isMasterish).map((n) => path.join(outDir, "current", n)),
  ]
    .filter((p) => existsSync(p))
    .sort((a, b) => mtimeOf(b) - mtimeOf(a))[0] || pick([`${brand.slug || "video"}.mp4`]);
  const social =
    [path.join(outDir, socialName), ...list.filter((n) => n.includes("-social") && n.endsWith(".mp4")).map((n) => path.join(rendersDir, n))].find((p) => existsSync(p)) || null;
  if (!master) {
    const seen = [...outList, ...list].filter((n) => n.endsWith(".mp4")).join(", ") || "không có mp4 nào";
    throw new Error(`không thấy file MP4 nào trong renders/ hay out/ — chạy Render trước (đang có: ${seen})`);
  }
  const destMaster = path.join(outDir, masterName);
  if (path.resolve(master) !== path.resolve(destMaster)) copyFileSync(master, destMaster);
  ctx.log(`✓ out/${masterName} ← ${path.relative(dir, master)} (${(statSize(master) / 1048576).toFixed(1)} MB)`, "system");
  if (social) {
    copyFileSync(social, path.join(outDir, socialName));
    ctx.log(`✓ out/${socialName} (${(statSize(social) / 1048576).toFixed(1)} MB)`, "system");
  }
  // poster: kit cover for tech, a frame for farm
  const cover = path.join(rendersDir, "cover.png");
  if (existsSync(cover)) {
    await execFileAsync("ffmpeg", ["-v", "error", "-y", "-i", cover, "-q:v", "2", path.join(outDir, "poster.jpg")], { cwd: dir });
    ctx.log("✓ out/poster.jpg ← renders/cover.png", "system");
  } else {
    const pick = await pickPosterTime(dir, path.join(outDir, masterName));
    await execFileAsync("ffmpeg", ["-v", "error", "-y", "-ss", String(pick.t), "-i", path.join(outDir, masterName), "-frames:v", "1", "-q:v", "2", path.join(outDir, "poster.jpg")], { cwd: dir });
    ctx.log(`✓ out/poster.jpg ← frame ${pick.t}s cảnh ${pick.scene} (tương phản ${pick.std.toFixed(1)})`, "system");
  }
  // Frame 0 = poster (TikTok/Reels lấy frame đầu làm bìa) — chỉ trên bản social, master giữ nguyên bản.
  const socialPath = path.join(outDir, socialName);
  if (existsSync(socialPath) && existsSync(path.join(outDir, "poster.jpg"))) {
    try {
      await injectFrameZero(socialPath, path.join(outDir, "poster.jpg"));
      ctx.log("✓ Frame 0 của bản social = poster (bìa nét, không rơi vào frame chuyển cảnh mờ)", "system");
    } catch (e) {
      ctx.log(`! không chèn được Frame 0 (bản social giữ nguyên): ${e.message}`, "warn");
    }
  }

  // 3 biến thể Hook A/B/C (V5): thân video render 1 lần, chỉ render lại cảnh hook cho từng câu.
  // [GEMINI-V5 — làm thay DSH]: Sửa 2 lỗi của DSH tại đây:
  // 1) DSH gọi nhầm `path.join(STUDIO_DIR, "tools", "multi-hook.mjs")` (không tồn tại) thay vì `path.join(APP_DIR, "tools", "multi-hook.mjs")`.
  // 2) Cho phép đọc ứng viên hook từ `data/hook-variants.json` HOẶC trực tiếp từ `hook_selection.hook_candidates` trong `data/script.json`.
  const hookVariantsFile = path.join(dir, "data", "hook-variants.json");
  let hasHookCandidates = existsSync(hookVariantsFile);
  if (!hasHookCandidates) {
    try {
      const sc = JSON.parse(readFileSync(path.join(dir, "data", "script.json"), "utf8"));
      hasHookCandidates = Array.isArray(sc?.hook_selection?.hook_candidates) && sc.hook_selection.hook_candidates.length >= 2;
    } catch {}
  }
  if (hasHookCandidates && (jobDetail.multiHook === true || process.env.SOKINL_MULTI_HOOK === "1")) {
    try {
      const mh = await execFileAsync("node", [path.join(APP_DIR, "tools", "multi-hook.mjs"), dir, "--master", `out/${masterName}`, "--out-dir", "out"], { cwd: dir, env: envFor() });
      if (!mh.ok) throw new Error((mh.stderr || mh.stdout || "").slice(-400));
      ctx.log("✓ 3 biến thể hook: out/master-hookA|B|C.mp4 (multi-hook.json)", "system");
    } catch (e) {
      ctx.log(`! multi-hook lỗi, giữ bản gốc: ${e.message}`, "warn");
    }
  }

  // captions (voice kits only): the shared gen-srt.py is copied on demand so the web package matches the kit package
  if (!musicOnly) {
    const srtGen = path.join(dir, "scripts-local", "gen-srt.py");
    const srtSrc = path.join(os.homedir(), ".claude", "skills", "sokinl-video", "scripts", "gen-srt.py");
    if (!existsSync(srtGen) && existsSync(srtSrc)) {
      mkdirSync(path.join(dir, "scripts-local"), { recursive: true });
      copyFileSync(srtSrc, srtGen);
    }
    // 21/12/2026 (chat PC tiep31): engine life-problem ghi timeline/captions ở out/current/ (không có data/timeline.json)
    // → gen-srt.py chung báo FileNotFoundError, deliver fail. Kit đã tự làm phụ đề thì chép, không chạy gen-srt.
    const kitSrt = path.join(outDir, "current", "captions.srt");
    if (!existsSync(path.join(dir, "data", "timeline.json")) && existsSync(kitSrt)) {
      copyFileSync(kitSrt, path.join(outDir, "captions.srt"));
      ctx.log("✓ out/captions.srt ← out/current/captions.srt (phụ đề của engine kit)", "system");
    } else if (existsSync(srtGen)) await ctx.cmd("python scripts-local/gen-srt.py .");
  }
  // qc report
  const probe = await execFileAsync("ffprobe", ["-v", "error", "-show_entries", "format=duration,size,bit_rate:stream=codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels", "-of", "default=nw=1", `out/${masterName}`], { cwd: dir });
  const loudness = await execFileAsync("ffmpeg", ["-hide_banner", "-nostats", "-i", `out/${masterName}`, "-af", "ebur128=peak=true", "-f", "null", "-"], { cwd: dir });
  const iMatch = loudness.stderr.match(/Integrated loudness:\s*\n\s*I:\s*([-0-9.]+) LUFS/);
  const peak = loudness.stderr.match(/True peak:\s*\n\s*Peak:\s*([-0-9.]+) dBFS/);
  const black = await execFileAsync("ffmpeg", ["-v", "info", "-i", `out/${masterName}`, "-vf", "blackdetect=d=0.2:pix_th=0.10", "-an", "-f", "null", "-"], { cwd: dir });
  let gates = {};
  try {
    gates = JSON.parse(readFileSync(path.join(dir, "review", "gates.json"), "utf8"));
  } catch {}
  const gateLines = ["A", "B", "C"].map((g) => `${g}: ${gates[g]?.verdict || "missing"} — reviewer ${gates[g]?.reviewer || "—"} (${gates[g]?.reviewerKind || "—"}), at ${gates[g]?.at || "—"}`);
  const report = [
    `QC REPORT — ${brand.name || path.basename(dir)}`,
    `Generated: ${new Date().toISOString()}`,
    `Project: ${path.basename(dir)} (sokinl-ai · ${jobDetail.kit} · ${jobDetail.aspect || kitAspect(kit)})`,
    "",
    `## Probe — out/${masterName}`,
    probe.stdout.trim(),
    "",
    "## Loudness (ebur128)",
    `Integrated: ${iMatch?.[1] ?? "?"} LUFS | True peak: ${peak?.[1] ?? "?"} dBTP`,
    "",
    "## Black frames (blackdetect d=0.2 pix_th=0.10)",
    /black_start/.test(black.stderr) ? black.stderr.split("\n").filter((l) => l.includes("black_start")).join("\n") : "none",
    "",
    "## Review gates (review/gates.json, reviewer ≠ builder)",
    ...gateLines,
    "",
    "## Social upload copy",
    existsSync(path.join(outDir, socialName)) ? `out/${socialName} (H.264/AAC, upload copy)` : "—",
    "",
    "## Notes",
    "Demo/pipeline QC generated by SoKinL AI; every on-screen number must trace to data/facts.md.",
    "",
  ].join("\n");
  writeFileSync(path.join(outDir, "qc-report.txt"), report);
  ctx.log(`✓ out/${musicOnly ? "qc-report.txt" : "captions.srt + qc-report.txt"}`, "system");
  // [GEMINI-V5 — Tích hợp SoKinL AI]: Tự động đăng ký phiên bản video + phụ đề .srt vào SoKinL AI để duyệt theo mốc giây
  try {
    const fj = openVideoInFramejam(dir, { label: `Render ${new Date().toLocaleTimeString("vi-VN")}` });
    if (fj.ok) ctx.log(`✓ SoKinL Video Review (v${fj.versionCount}): ${fj.url} · Public: ${fj.publicUrl}`, "system");
  } catch {}
});

/* ---------------------------------------------------------------------------
   [FIX 2026-11-08] Ba bước nặng của /api/quickstart chuyển sang job nền.
   Mỗi handler đọc ctx.meta.intake (đã ghi data/intake.json) nên chạy lại/resume đều đúng project.
   Thứ tự cố định: drive → media → draft → style.
   --------------------------------------------------------------------------- */
runner.registerCustom("quickstart-drive", async (ctx) => {
  const dir = ctx.projectDir;
  const urls = (ctx.meta?.driveLinks || []).map(String).filter((u) => /^https?:\/\//.test(u));
  if (!urls.length) return;
  for (const url of urls) {
    const r = await downloadDrive(url, dir);
    ctx.log(r?.ok === false ? `✕ Drive ${url}: ${r.error || "lỗi"}` : `✓ Drive ${url}`, "system");
  }
});

runner.registerCustom("quickstart-media", async (ctx) => {
  const dir = ctx.projectDir;
  const kitId = String(ctx.meta?.kitId || "");
  if (!DRAFT_KITS.has(kitId)) return;
  // macOS không có `python` (chỉ python3) — dùng python3 để ingest ảnh/clip thật sự chạy.
  await ctx.cmd(`python3 scripts/ingest-raw-media.py assets/raw`);
  await execFileAsync("node", [path.join(APP_DIR, "tools", "media-vision.mjs"), dir], { cwd: dir, env: envFor(), timeout: 180000 });
  const popoutScript = path.join(WORKSPACE, "tools", "vfx", "popout.py");
  if (existsSync(popoutScript)) {
    await execFileAsync("python3", [popoutScript, dir], { cwd: dir, env: envFor(), timeout: 180000 });
  }
});

// Chặn nháp sai khuôn TRƯỚC bước dựng đầu tiên (fail-analysis nhóm 1/13, ca 06h 13/11):
// tự sửa tất định; không sửa được thì cho LLM viết lại nháp ĐÚNG 1 lần kèm danh sách lỗi;
// vẫn sai thì job failed ngay với thông báo đọc được, không để tới timeline/render mới chết.
const DRAFT_VALIDATE_KITS = new Set(["farm", "tech", "option-compare", "comic", "product-promo", "life-problem", "english-learning", "explainer"]);

// Cờ bật/tắt độc lập: đọc lại MỖI LẦN chạy job (giống data/site.json) để đổi hành vi không cần restart.
// File thiếu/hỏng → bật cả hai (mặc định an toàn: vẫn tìm hiểu + vẫn duyệt trước render).
const PIPELINE_FLAGS_FILE = path.join(STUDIO_DIR, "data", "pipeline.json");
function readPipelineFlags() {
  const raw = readJsonSafe(PIPELINE_FLAGS_FILE, {}) || {};
  return { research: raw.research !== false, preReview: raw.preReview !== false };
}

function draftRuntimeArg(dir) {
  const q = readJsonSafe(path.join(dir, "data", "quality.json"), {}) || {};
  return String(Number(q?.runtime) || 30);
}

runner.registerCustom("validate-draft", async (ctx) => {
  const dir = ctx.projectDir;
  const detail = projectDetail(ctx.job.projectId);
  const kitId = detail.kit;
  if (!DRAFT_VALIDATE_KITS.has(kitId)) {
    ctx.log(`bỏ qua kiểm khuôn nháp: kit ${kitId} dùng schema riêng`, "system");
    return;
  }
  const rootScript = ROOT_SCRIPT_KITS.has(kitId);
  const scriptPath = path.join(dir, rootScript ? "script.json" : "data/script.json");
  const storyboardPath = path.join(dir, "data/storyboard.json");
  if (!existsSync(scriptPath)) {
    ctx.log(`chưa có ${path.relative(dir, scriptPath)} — kit tự sinh ở bước sau, bỏ qua kiểm khuôn`, "system");
    return;
  }
  const readDraft = () => ({ script: readJsonSafe(scriptPath, {}) || {}, storyboard: readJsonSafe(storyboardPath, {}) || {} });
  const persist = (check) => {
    if (!check.repaired) return false;
    writeJsonAtomic(scriptPath, check.script);
    if (existsSync(storyboardPath)) writeJsonAtomic(storyboardPath, check.storyboard);
    return true;
  };

  let draftNow = readDraft();
  let check = validateDraft(kitId, draftNow.script, draftNow.storyboard);
  if (persist(check)) ctx.log(`✓ tự sửa khuôn nháp kit ${kitId} (cắt/đệm/đổi loại cảnh theo từ vựng kit)`, "system");
  if (check.ok) {
    ctx.log(`✓ khuôn nháp khớp kit ${kitId}`, "system");
    return;
  }

  if (DRAFT_KITS.has(kitId)) {
    let basePrompt = detail.title || "";
    try {
      const facts = readFileSync(path.join(dir, "data", "facts.md"), "utf8");
      const line = facts.split("\n").find((l) => l.startsWith("- Yêu cầu:"));
      if (line) basePrompt = line.replace(/^- Yêu cầu:\s*/, "").trim() || basePrompt;
    } catch {}
    ctx.log(`↻ nháp sai khuôn, cho LLM viết lại 1 lần: ${check.errors.join("; ")}`, "warn");
    const r = await execFileAsync(
      "node",
      [
        path.join(APP_DIR, "tools", "simple-draft.mjs"), "--project", dir, "--kit", kitId,
        "--prompt", basePrompt || detail.title || kitId,
        "--feedback", `Viết lại nháp cho ĐÚNG khuôn kit ${kitId}. Lỗi cần sửa: ${check.errors.join("; ")}`.slice(0, 1500),
        "--runtime", draftRuntimeArg(dir),
      ],
      { cwd: dir, env: envFor(), timeout: 10 * 60 * 1000 },
    );
    if (!r.ok) {
      const errDetail = String(
        r.stderr ||
          r.stdout ||
          r.error ||
          (r.killed ? `quá thời gian hoặc bị dừng (${r.signal || "SIGTERM"})` : "") ||
          `mã thoát ${r.code}`,
      )
        .trim()
        .slice(-300);
      ctx.log(`viết lại nháp lỗi: ${errDetail}`, "err");
    }
    draftNow = readDraft();
    check = validateDraft(kitId, draftNow.script, draftNow.storyboard);
    if (persist(check)) ctx.log(`✓ tự sửa khuôn nháp sau khi viết lại (${kitId})`, "system");
  }
  if (!check.ok) {
    throw Object.assign(
      new Error(`nháp sai khuôn kit ${kitId}: ${check.errors.join("; ")} — sửa data/storyboard.json rồi chạy lại`),
      { code: "invalid_draft" },
    );
  }
  ctx.log(`✓ khuôn nháp khớp kit ${kitId} (sau 1 lần viết lại)`, "system");
});

// Duyệt nội dung TRƯỚC render: kịch bản bịa/lạc đề/sai dấu bị chặn ngay sau validate-draft,
// không để tốn 10+ phút render rồi vẫn giao MP4 (ca hesman 13/11). LLM lỗi/hết giờ: reviewDraft tự thử lại; vẫn không duyệt được → DỪNG (content_review_unavailable, anh duyệt 15/11).
runner.registerCustom("content-review", async (ctx) => {
  const dir = ctx.projectDir;
  const detail = projectDetail(ctx.job.projectId);
  const kitId = detail.kit;
  if (!DRAFT_KITS.has(kitId) && !FILL_KITS.has(kitId)) {
    ctx.log(`bỏ qua duyệt nội dung trước dựng: kit ${kitId} không do LLM viết kịch bản`, "system");
    return;
  }
  if (!readPipelineFlags().preReview) {
    ctx.log("đã tắt duyệt nội dung trước dựng (data/pipeline.json)", "system");
    return;
  }
  const intake = readJsonSafe(path.join(dir, "data", "intake.json"), {}) || {};
  const prompt = String(intake.prompt || detail.title || "").trim();
  const rootScript = ROOT_SCRIPT_KITS.has(kitId);
  const scriptPath = path.join(dir, rootScript ? "script.json" : "data/script.json");
  const storyboardPath = path.join(dir, "data", "storyboard.json");
  const record = (attempt, review) => {
    try {
      mkdirSync(path.join(dir, "review"), { recursive: true });
      writeJsonAtomic(path.join(dir, "review", "content-prereview.json"), {
        at: new Date().toISOString(),
        kit: kitId,
        prompt,
        attempt,
        verdict: review.verdict,
        blocking: review.blocking,
        minor: review.minor,
        reason: review.reason || "",
        ms: review.ms,
      });
    } catch {}
  };

  let review = await reviewDraft({ dir, prompt, kitId });
  record(1, review);
  if (review.verdict === "pass") {
    ctx.log(`✓ duyệt nội dung trước dựng: đạt (${review.ms} ms)`, "system");
    return;
  }
  if (review.verdict === "skip") {
    ctx.log(`✖ duyệt nội dung trước dựng không chạy được: ${review.reason || "LLM lỗi"}`, "error");
    throw Object.assign(
      new Error(
        `Duyệt nội dung trước dựng không chạy được (${review.reason || "LLM lỗi"}). Studio dừng trước khi dựng để không giao video chưa duyệt. Thử lại sau ít phút.`,
      ),
      { code: "content_review_unavailable" },
    );
  }
  ctx.log(`↻ duyệt nội dung chưa đạt: ${review.blocking.join("; ")} — cho LLM viết lại 1 lần`, "warn");
  if (DRAFT_KITS.has(kitId) || FILL_KITS.has(kitId)) {
    const r = await execFileAsync(
      "node",
      [
        path.join(APP_DIR, "tools", FILL_KITS.has(kitId) ? "board-fill.mjs" : "simple-draft.mjs"), "--project", dir, "--kit", kitId,
        "--prompt", prompt || detail.title || kitId,
        "--feedback", `Bản trước bị duyệt nội dung chặn: ${review.blocking.join("; ")}`.slice(0, 1500),
        "--patch",
        "--runtime", draftRuntimeArg(dir),
      ],
      { cwd: dir, env: envFor(), timeout: 10 * 60 * 1000 },
    );
    if (!r.ok) {
      const errDetail = String(
        r.stderr ||
          r.stdout ||
          r.error ||
          (r.killed ? `quá thời gian hoặc bị dừng (${r.signal || "SIGTERM"})` : "") ||
          `mã thoát ${r.code}`,
      )
        .trim()
        .slice(-300);
      ctx.log(`viết lại kịch bản lỗi: ${errDetail}`, "err");
    } else {
      if (DRAFT_VALIDATE_KITS.has(kitId)) {
        const draftNow = { script: readJsonSafe(scriptPath, {}) || {}, storyboard: readJsonSafe(storyboardPath, {}) || {} };
        const check = validateDraft(kitId, draftNow.script, draftNow.storyboard);
        if (check.repaired) {
          writeJsonAtomic(scriptPath, check.script);
          if (existsSync(storyboardPath)) writeJsonAtomic(storyboardPath, check.storyboard);
        }
        if (!check.ok) ctx.log(`kịch bản viết lại vẫn sai khuôn kit ${kitId}: ${check.errors.join("; ")}`, "warn");
      }
      review = await reviewDraft({ dir, prompt, kitId });
      record(2, review);
    }
  }
  if (review.verdict === "pass") {
    ctx.log(`✓ duyệt nội dung trước dựng: đạt sau 1 lần viết lại (${review.ms} ms)`, "system");
    return;
  }
  if (review.verdict === "skip") {
    ctx.log(`✖ duyệt nội dung trước dựng sau khi viết lại không chạy được: ${review.reason || "LLM lỗi"}`, "error");
    throw Object.assign(
      new Error(
        `Duyệt nội dung trước dựng không chạy được (${review.reason || "LLM lỗi"}). Studio dừng trước khi dựng để không giao video chưa duyệt. Thử lại sau ít phút.`,
      ),
      { code: "content_review_unavailable" },
    );
  }
  throw Object.assign(
    new Error(
      `Kịch bản chưa đạt duyệt nội dung: ${review.blocking.join("; ") || "không đạt"}. Studio dừng trước khi dựng để không giao video sai. Hãy thêm thông tin/nguồn rồi thử lại.`,
    ),
    { code: "content_review_fail" },
  );
});

runner.registerCustom("quickstart-draft", async (ctx) => {
  const dir = ctx.projectDir;
  const meta = ctx.meta || {};
  const kitId = String(meta.kitId || "");
  const kit = KITS[kitId];
  if (!kit) throw new Error(`kit "${kitId}" không có trong meta của job`);
  const productLine = String(meta.productLine || meta.intake?.prompt || "");
  const product = meta.product || null;
  const route = meta.route || {};
  const framejamStyleId = meta.framejamStyleId || "";
  const playbookId = meta.playbookId || "";
  const personaMode = meta.personaMode === "marketer" ? "marketer" : "casual";

  if (DRAFT_KITS.has(kitId)) {
    // Nối bước tìm hiểu có nguồn vào trước khi viết kịch bản: research.json + facts.md đã có sẵn,
    // trước đây không ai gọi nên LLM viết tay không nguồn. Lỗi/hết giờ thì ghi log rồi đi tiếp.
    if (readPipelineFlags().research) {
      const rr = await execFileAsync(
        "node",
        [path.join(APP_DIR, "tools", "research.mjs"), "--project", dir, "--prompt", productLine, "--kit", kitId],
        { cwd: dir, env: envFor(), timeout: 90 * 1000 },
      );
      const line = String(rr.stdout || rr.stderr || "").trim().split("\n").filter(Boolean).pop() || "";
      if (rr.ok) ctx.log(`✓ tìm hiểu trước khi viết: ${line.slice(0, 300)}`, "system");
      else ctx.log(`⚠ tìm hiểu lỗi (vẫn viết kịch bản tiếp): ${line.slice(0, 300)}`, "warn");
    }
    const r = await execFileAsync(
      "node",
      [
        path.join(APP_DIR, "tools", "simple-draft.mjs"),
        "--project", dir,
        "--kit", kitId,
        "--prompt", productLine,
        "--runtime", String(route.runtime || 30),
        ...(product ? ["--product", JSON.stringify(product)] : []),
      ],
      { cwd: dir, env: envFor(), timeout: 6 * 60 * 1000 },
    );
    if (!r.ok) throw new Error(`simple-draft lỗi: ${String(r.stderr || r.stdout || "").slice(-400)}`);
    ctx.log(String(r.stdout || "").trim().slice(-1200), "system");
    // Merge, never overwrite: the draft records `engine` (cloud-llm / agy / ollama / fallback) and the
    // old write dropped it, so nobody could tell which model wrote the script.
    try {
      const qPath = path.join(dir, "data", "quality.json");
      let prev = {};
      try {
        prev = JSON.parse(readFileSync(qPath, "utf8"));
      } catch {}
      writeJsonAtomic(qPath, { ...prev, mode: "auto-draft", selected_kit: kitId, playbookId, styleId: framejamStyleId, personaMode, reason: route.reason, note: route.reason, ...(product ? { product } : {}) });
    } catch {}
    return;
  }

  if (FILL_KITS.has(kitId)) {
    if (readPipelineFlags().research && BOARD_SPECS[kitId].mode === "knowledge") {
      const rr = await execFileAsync(
        "node",
        [path.join(APP_DIR, "tools", "research.mjs"), "--project", dir, "--prompt", productLine, "--kit", kitId],
        { cwd: dir, env: envFor(), timeout: 90 * 1000 },
      );
      const line = String(rr.stdout || rr.stderr || "").trim().split("\n").filter(Boolean).pop() || "";
      if (rr.ok) ctx.log(`✓ tìm hiểu trước khi viết: ${line.slice(0, 300)}`, "system");
      else ctx.log(`⚠ tìm hiểu lỗi (vẫn viết kịch bản tiếp): ${line.slice(0, 300)}`, "warn");
    }
    const filled = await adaptKitTemplateDraft(dir, kitId, productLine, product);
    ctx.log(`✓ điền bảng hình: ${filled.slots} ô · ${filled.calls} lượt · "${filled.title}"`, "system");
    try {
      writeJsonAtomic(path.join(dir, "data", "quality.json"), { mode: "board-fill", selected_kit: kitId, playbookId, styleId: framejamStyleId, personaMode, reason: route.reason });
    } catch {}
    return;
  }

  // [GEMINI-V5 — làm thay DSH]: Chuyển đổi nội dung mô tả của người dùng vào đúng schema của 10+ kit chuyên biệt
  // (hiring, learning-path, myth-busting, travel-spot, english-listening, niche-explainer, whiteboard-draw...)
  // để khi bấm Dựng video trên 16 kit không bị lệch dữ liệu hoặc crash build-timeline.
  try {
    await adaptKitTemplateDraft(dir, kitId, productLine, product);
  } catch (err) {
    ctx.log(`adaptKitTemplateDraft: ${err?.message || err}`, "system");
    // big-canvas, english-learning không điền được thì project vẫn là bài mẫu: dừng job, đừng dựng video sai đề.
    if (kitId === "big-canvas" || kitId === "english-learning") throw err;
  }
  const target = ROOT_SCRIPT_KITS.has(kitId)
    ? "script.json (thư mục gốc project)"
    : kitId === "product-promo"
      ? "data/product.json (thư mục data/)"
      : kitId === "profile-intro"
        ? "data/profile.json + data/facts.md"
        : "data/script.json + data/storyboard.json";
  try { writeJsonAtomic(path.join(dir, "data", "quality.json"), { mode: "kit-adapted", selected_kit: kitId, playbookId, styleId: framejamStyleId, personaMode, reason: route.reason, note: `Kit ${kit.name}: đã khởi tạo theo mô tả (${route.reason}) trên ${target}.` }); } catch {}
});

runner.registerCustom("quickstart-style", async (ctx) => {
  const dir = ctx.projectDir;
  const meta = ctx.meta || {};
  const kitId = String(meta.kitId || "");
  await ensureProjectBasics(dir, kitId);
  // Nhóm 12: meta.framejamStyleId/playbookId có thể undefined/rỗng (project import, client cũ).
  // applyFramejamStyleToProject nhận chuỗi rỗng rồi path.join(undefined) → TypeError khó hiểu.
  // Kiểm ở đây, báo rõ bằng tiếng Việt và rơi về style mặc định của catalog.
  const pickId = (v) => (typeof v === "string" && v.trim() ? v.trim() : null);
  let styleId = pickId(meta.framejamStyleId);
  let playbookId = pickId(meta.playbookId);
  if (meta.framejamStyleId != null && !styleId) {
    ctx.log(`style id không hợp lệ (${JSON.stringify(meta.framejamStyleId)}) — dùng style mặc định của catalog`, "warn");
  }
  let catalog = { styles: [], playbooks: [] };
  try {
    catalog = listFramejamCatalog();
  } catch {}
  if (styleId && Array.isArray(catalog.styles) && catalog.styles.length && !catalog.styles.some((s) => s.id === styleId)) {
    ctx.log(`style "${styleId}" không có trong catalog — dùng style mặc định`, "warn");
    styleId = null;
  }
  if (playbookId && Array.isArray(catalog.playbooks) && catalog.playbooks.length && !catalog.playbooks.some((p) => p.id === playbookId)) {
    ctx.log(`playbook "${playbookId}" không có trong catalog — bỏ qua, lấy style theo kit`, "warn");
    playbookId = null;
  }
  if (!styleId && !playbookId) ctx.log("không có style/playbook chỉ định — áp style mặc định (styles[0])", "system");
  try {
    applyFramejamStyleToProject(dir, { styleId, playbookId, kitId });
  } catch (err) {
    ctx.log(`áp Playbook/Style: ${err?.message || err}`, "system");
  }
});

function statSize(p) {
  try {
    return statSync(p).size;
  } catch {
    return 0;
  }
}
function readdirSafe(dir) {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

function readJsonSafe(p, fallback = null) {
  try {
    return JSON.parse(readFileSync(p, "utf8"));
  } catch {
    return fallback;
  }
}

/**
 * MP4 thành phẩm có thể nằm ở renders/*.mp4 (kit motion) hoặc out/*.mp4 (kit review ghi
 * out/review.mp4). Deliver đã quét cả hai từ 05/11; aiReview/gate C thì chưa — nhóm 11 fail-analysis.
 */
function findRenderedMp4(dir) {
  const cands = [];
  // 21/12/2026: thêm out/current (engine kit life-problem ghi out/current/master.mp4; deliver báo "không có mp4").
  for (const sub of ["renders", "out", path.join("out", "current")]) {
    for (const name of readdirSafe(path.join(dir, sub))) {
      if (!name.endsWith(".mp4") || name.includes("-social")) continue;
      const p = path.join(dir, sub, name);
      try {
        cands.push({ p, mtime: statSync(p).mtimeMs });
      } catch {}
    }
  }
  cands.sort((a, b) => b.mtime - a.mtime);
  return cands[0]?.p || null;
}


const GDOWN = path.join(os.homedir(), ".SoKinL AI", "py", "bin", "gdown");

function slugFromText(text) {
  const base = String(text || "")
    .toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .split("-").slice(0, 6).join("-");
  return (base || "video-moi").slice(0, 60);
}

function downloadDrive(url, dir) {
  return new Promise((resolve) => {
    if (!existsSync(GDOWN)) return resolve({ ok: false, error: "gdown chưa cài" });
    mkdirSync(path.join(dir, "assets", "raw"), { recursive: true });
    execFile(GDOWN, ["--fuzzy", "--quiet", "-O", path.join(dir, "assets", "raw"), url], { timeout: 300000, maxBuffer: 4 * 1024 * 1024 }, (err, stdout, stderr) => {
      resolve({ ok: !err, url, stdout: String(stdout || "").slice(-2000), stderr: String(stderr || "").slice(-2000) });
    });
  });
}

async function runIngest(projectId, dir, clientId = null) {
  return runner.create({
    projectId,
    projectDir: dir,
    action: "ingest",
    steps: [
      { id: "ingest", label: "Đọc ảnh/clip đã nhập", cmd: "python scripts/ingest-raw-media.py assets/raw" },
      // V5 Task 5: chấm ảnh bằng vision proxy 9788 (role/props/focal) + cắt 2.5s đắt nhất của clip thật.
      { id: "media", label: "Chấm ảnh đạo cụ + cắt hook 2,5s", cmd: `node ${shq(path.join(APP_DIR, "tools", "media-vision.mjs"))} ${shq(dir)}` },
    ],
    meta: { ...(clientId ? { clientId } : {}) },
  });
}


function invalidateVoice(dir) {
  try { rmSync(path.join(dir, "assets", "audio", "vo"), { recursive: true, force: true }); } catch {}
  try { rmSync(path.join(dir, "data", "align"), { recursive: true, force: true }); } catch {}
  for (const rel of ["data/vo-lines.json", "data/vo-envelope.json", "data/timeline.json"]) {
    try { rmSync(path.join(dir, rel), { force: true }); } catch {}
  }
  try { rmSync(path.join(dir, "snapshots"), { recursive: true, force: true }); } catch {}
}


/**
 * cues.json: chỉ CHUẨN HOÁ, tuyệt đối không ghi đè bằng [].
 * Bản cũ ghi `[]` mỗi khi file không phải array — đúng lúc draft vừa sinh SFX, nên mọi cue bị
 * xoá sạch và video ra im lặng dù animation có đập chữ. Dữ liệu của người dùng không được xoá.
 */
function normalizeCuesFile(dir) {
  const cuesPath = path.join(dir, "data", "cues.json");
  if (!existsSync(cuesPath)) return;
  try {
    const parsed = JSON.parse(readFileSync(cuesPath, "utf8"));
    let list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.cues) ? parsed.cues : null;
    if (!list) return;
    // Đối chiếu với data/script.json: nếu cue trỏ tới scene không có hoặc word không tồn tại trong lời thoại
    // (như "email" sót lại từ template tech-brief) thì chuyển về mốc đầu cảnh để build-timeline.mjs không bao giờ crash.
    const scriptPath = path.join(dir, "data", "script.json");
    if (existsSync(scriptPath)) {
      const scObj = JSON.parse(readFileSync(scriptPath, "utf8"));
      const scenes = Array.isArray(scObj?.scenes) ? scObj.scenes : [];
      if (scenes.length) {
        const textByScene = new Map(
          scenes.map((s) => [
            s.id,
            String(s.voiceover || (s.lines || []).map((l) => l.text || "").join(" ") || "").toLowerCase(),
          ]),
        );
        list = list
          .filter((c) => c && (!c.scene || textByScene.has(c.scene)))
          .map((c) => {
            const sfx = c.sfx || "synth-pop";
            if (c.word && c.scene) {
              const txt = textByScene.get(c.scene) || "";
              const w = String(c.word).toLowerCase().trim();
              if (!w || !txt.includes(w)) {
                const { word: _drop, nth: _dropNth, ...rest } = c;
                return { ...rest, sfx, at: c.at ?? c.offset ?? 0.15, vol: c.vol ?? 0.2 };
              }
            }
            if (!c.sfx) {
              return { sfx, scene: c.scene, at: c.at ?? c.offset ?? 0.15, vol: c.vol ?? 0.2 };
            }
            return c;
          });
      }
    }
    // Pro sửa 20/12/2026 (anh Long cho làm liên tục): draft ghi tên SFX "synth-*" nhưng nhiều kit chỉ có
    // pop/swish/chime/pencil… → build-timeline chết "missing SFX". Tên nào không có file thì đổi sang tên gần nhất kit có.
    const sfxDir = path.join(dir, "assets", "audio", "sfx");
    if (existsSync(sfxDir)) {
      const have = new Set(readdirSync(sfxDir).filter((f) => f.endsWith(".mp3")).map((f) => f.slice(0, -4)));
      if (have.size) {
        const near = { "synth-pop": ["pop", "stamp"], "synth-whoosh": ["swish", "whoosh", "page"], "synth-tick": ["pencil", "tick", "pop"], "synth-success": ["chime", "success", "stamp"] };
        const pick = (name) => {
          if (!name || have.has(name)) return name;
          for (const alt of near[name] || [String(name).replace(/^synth-/, "")]) if (have.has(alt)) return alt;
          return have.has("pop") ? "pop" : [...have][0];
        };
        list = list.map((c) => (c && c.sfx && !have.has(c.sfx) ? { ...c, sfx: pick(c.sfx) } : c));
      }
    }
    writeFileSync(cuesPath, `${JSON.stringify(list, null, 2)}\n`);
  } catch {}
}

/**
 * Chèn /*MEDIA*\/ window.MEDIA vào index.html: danh sách chủ thể đã tách nền (pop-out 2.5D).
 * Chỉ là dữ liệu, engine tự quyết định dùng hay không — thiếu file thì block rỗng, render vẫn chạy.
 */
function injectMediaBlock(dir) {
  const htmlPath = path.join(dir, "index.html");
  if (!existsSync(htmlPath)) return;
  let index = [];
  try { index = JSON.parse(readFileSync(path.join(dir, "data", "media.json"), "utf8")).images || []; } catch {}
  const mediaDir = path.join(dir, "assets", "media");
  const popouts = [];
  for (const f of readdirSafe(mediaDir)) {
    if (!f.endsWith(".cutout.png")) continue;
    let focal = [50, 42];
    let bbox = null;
    try {
      const meta = JSON.parse(readFileSync(path.join(mediaDir, f.replace(/\.cutout\.png$/, ".cutout.json")), "utf8"));
      focal = meta.focal || focal;
      bbox = meta.bbox || null;
    } catch {}
    popouts.push({ src: `assets/media/${f}`, focal, bbox });
  }
  // clip xoay 3D (tools/blender-turntable.sh xuất ra) dùng làm lớp chủ thể ở cảnh hero
  const turntable = ["turntable.mp4", "hero-3d.mp4"].map((f) => `assets/media/${f}`).find((rel) => existsSync(path.join(dir, rel))) || null;
  const block = `/*MEDIA:BEGIN*/window.MEDIA=${JSON.stringify({ images: index, popouts, turntable })};/*MEDIA:END*/`;
  let html = readFileSync(htmlPath, "utf8");
  if (/\/\*MEDIA:BEGIN\*\/[\s\S]*?\/\*MEDIA:END\*\//.test(html)) {
    html = html.replace(/\/\*MEDIA:BEGIN\*\/[\s\S]*?\/\*MEDIA:END\*\//, block);
  } else {
    // đặt ngay sau khối STORYBOARD để engine đọc được trước khi scene chạy
    html = html.replace(/(\/\*STORYBOARD:END\*\/<\/script>)/, `$1\n    <script>${block}</script>`);
  }
  writeFileSync(htmlPath, html);
}

/**
 * [GEMINI-V5 — làm thay DSH]: Tự động gắn tầng chuyển động V5 (`motion-tiers.js`, `generic-scenes.js`,
 * `motion-apply.js` và `farm-scenes.js` mới) vào mọi project trên Studio.
 * Trước đó DSH chỉ chép tay vào 3 thư mục demo cũ, khiến project mới tạo trên web vẫn chạy animation phẳng cũ.
 */
function ensureV5MotionScripts(dir, kit) {
  const htmlPath = path.join(dir, "index.html");
  const scenesDir = path.join(dir, "scenes");
  const sharedDir = path.join(STUDIO_DIR, "kits", "_shared");
  if (!existsSync(htmlPath) || !existsSync(scenesDir) || !existsSync(sharedDir)) return;
  for (const f of ["motion-tiers.js", "generic-scenes.js", "motion-apply.js"]) {
    const src = path.join(sharedDir, f);
    const dst = path.join(scenesDir, f);
    if (existsSync(src) && !existsSync(dst)) copyFileSync(src, dst);
  }
  if (kit === "farm") {
    const srcFarm = path.join(sharedDir, "farm-scenes.js");
    const dstFarm = path.join(scenesDir, "farm-scenes.js");
    if (existsSync(srcFarm)) copyFileSync(srcFarm, dstFarm);
  }
  let html = readFileSync(htmlPath, "utf8");
  let changed = false;
  // Nhúng GSAP plugins (SplitText, DrawSVGPlugin, Flip) nếu project đang dùng GSAP CDN mà chưa có plugin
  if (html.includes("gsap.min.js") && !html.includes("Flip.min.js")) {
    html = html.replace(
      /(<script[^>]*gsap\.min\.js[^>]*><\/script>)/,
      `$1\n    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/SplitText.min.js"></script>\n    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/DrawSVGPlugin.min.js"></script>\n    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/Flip.min.js"></script>`,
    );
    changed = true;
  }
  if (html.includes("runtime/scene-registry.js") && !html.includes("scenes/motion-tiers.js")) {
    const injectTags = [
      `<script src="scenes/motion-tiers.js"></script>`,
      `<script src="scenes/generic-scenes.js"></script>`,
      kit !== "farm" ? `<script src="scenes/motion-apply.js"></script>` : "",
    ].filter(Boolean).join("\n    ");
    html = html.replace(/(<script src="runtime\/scene-registry\.js"><\/script>)/, `$1\n    ${injectTags}`);
    changed = true;
  }
  if (changed) writeFileSync(htmlPath, html);
}

async function ensureProjectBasics(dir, kit) {
  if (!KITS[kit]) return;
  normalizeCuesFile(dir);
  injectMediaBlock(dir);
  ensureV5MotionScripts(dir, kit);
  // music-only kit không có clip/voice, nhưng VẪN giữ cues.json (UI & Foley SFX) mà draft sinh ra.
  if (MUSIC_ONLY_KITS.has(kit)) return;
  sanitizeStoryboard(dir);
  // farm template hardcodes assets/media/clip.mp4; clip quay thật của khách (hook-cut.mp4) thắng template
  const clip = path.join(dir, "assets", "media", "clip.mp4");
  const hookCut = path.join(dir, "assets", "media", "hook-cut.mp4");
  const clipTpl = path.join(STUDIO_DIR, "templates", "media", "clip.mp4");
  if (existsSync(hookCut)) {
    if (!existsSync(clip) || statSize(hookCut) !== statSize(clip)) copyFileSync(hookCut, clip);
  } else if (!existsSync(clip) && existsSync(clipTpl)) {
    mkdirSync(path.dirname(clip), { recursive: true });
    copyFileSync(clipTpl, clip);
  }
  if (kit === "comic") {
    // No music ships in the comic template: pull the deterministic CC0 set (music 110 BPM + 9 SFX).
    // [FIX 12/11/2026] bộ "SoKinL AI-kits-2026-10/audio-cc0" đã bị dọn khỏi máy; không có nhạc thì
    // bước Music bị điều kiện bỏ qua và build-timeline chết "missing music … bgm.flac". Nguồn dự
    // phòng nằm trong studio: sokinl-ai/templates/audio (bgm-raw.mp3 + sfx/).
    const src = resolveAudioSource({ workspace: WORKSPACE, studioDir: STUDIO_DIR });
    const bgm = src ? audioSourceBgmPath(src) : null;
    const musicDir = path.join(dir, "assets", "audio", "music");
    const sfxDir = path.join(dir, "assets", "audio", "sfx");
    if (bgm && !existsSync(path.join(musicDir, "bgm-raw.mp3"))) {
      mkdirSync(musicDir, { recursive: true });
      copyFileSync(bgm, path.join(musicDir, "bgm-raw.mp3"));
      const lic = ["README.md", "MUSIC-LICENSE.md"].map((f) => path.join(src, f)).find((p) => existsSync(p));
      if (lic) copyFileSync(lic, path.join(dir, "MUSIC-LICENSE.md"));
    }
    if (bgm && existsSync(path.join(src, "sfx")) && !existsSync(sfxDir)) {
      mkdirSync(sfxDir, { recursive: true });
      for (const f of readdirSync(path.join(src, "sfx"))) copyFileSync(path.join(src, "sfx", f), path.join(sfxDir, f));
    }
    return;
  }
  if (kit !== "farm") {
    // [FIX 12/11/2026] Kit không kèm bgm-raw.mp3 (vd option-compare chỉ có bgm-default-a.mp3) thì
    // bước Music bị điều kiện bỏ qua và build-timeline chết "missing music … bgm.flac". Bù bed từ
    // template của chính kit, không có thì lấy bộ dùng chung của studio.
    const shared = resolveAudioSource({ workspace: WORKSPACE, studioDir: STUDIO_DIR });
    // skillDir() nhận KIT OBJECT (đọc kit.skillName), không nhận id string — truyền id thì path.join
    // ném "The path argument must be of type string. Received undefined" (bắt được khi kiểm 12/11).
    const kitDef = KITS[kit];
    const kitMusicDir = kitDef ? path.join(skillDir(kitDef), "template", "assets", "audio", "music") : null;
    ensureKitMusic({
      projectDir: dir,
      kitMusicDir,
      sharedSourceDirs: [shared, path.join(STUDIO_DIR, "templates", "audio")].filter(Boolean),
    });
    return;
  }
  const audioTpl = path.join(STUDIO_DIR, "templates", "audio");
  const musicDir = path.join(dir, "assets", "audio", "music");
  const sfxDir = path.join(dir, "assets", "audio", "sfx");
  if (!existsSync(path.join(musicDir, "bgm-raw.mp3")) && existsSync(path.join(audioTpl, "bgm-raw.mp3"))) {
    mkdirSync(musicDir, { recursive: true });
    copyFileSync(path.join(audioTpl, "bgm-raw.mp3"), path.join(musicDir, "bgm-raw.mp3"));
    if (existsSync(path.join(audioTpl, "MUSIC-LICENSE.md"))) copyFileSync(path.join(audioTpl, "MUSIC-LICENSE.md"), path.join(dir, "MUSIC-LICENSE.md"));
  }
  if (existsSync(path.join(audioTpl, "sfx")) && !existsSync(sfxDir)) {
    mkdirSync(sfxDir, { recursive: true });
    for (const f of readdirSync(path.join(audioTpl, "sfx"))) copyFileSync(path.join(audioTpl, "sfx", f), path.join(sfxDir, f));
  }
  if (!existsSync(path.join(dir, "assets", "audio", "music", "bgm.flac")) && existsSync(path.join(dir, "assets", "audio", "music", "bgm-raw.mp3"))) {
    await execFileAsync("node", ["scripts/arrange-music.mjs"], { cwd: dir, env: envFor(), timeout: 180000 });
  }
}

function foldText(s) {
  return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");
}

// "Bản nháp mẫu": copy the kit's proven sample data so a web user can Build without writing JSON.
const SAMPLE_DRAFT_KITS = new Set(["comic", "option-compare", "explainer", "product-promo"]);
const SAMPLE_DRAFT_DIR = path.join(os.homedir(), ".claude", "skills", "sokinl-video", "templates", "sample-draft");
const EXPLAINER_SAMPLE_FACTS = `# Facts — bản nháp mẫu explainer\n\n- Toàn bộ số liệu trong script.json là **ví dụ minh hoạ**, không phải cam kết.\n- Trước khi xuất bản: thay nội dung bằng quy trình thật của doanh nghiệp, cập nhật bảng claim | nguồn | ngày đọc.\n`;
function applySampleDraft(id) {
  const dir = safeProjectDir(id);
  const detail = projectDetail(id);
  if (!SAMPLE_DRAFT_KITS.has(detail.kit)) {
    throw Object.assign(new Error(`kit ${detail.kit} không có bản nháp mẫu — viết dữ liệu của kit trực tiếp trong project rồi chạy pipeline`), { status: 400 });
  }
  mkdirSync(path.join(dir, "data"), { recursive: true });
  if (detail.kit === "explainer") {
    writeFileSync(path.join(dir, "data", "facts.md"), EXPLAINER_SAMPLE_FACTS);
  } else if (detail.kit === "product-promo") {
    const ex = path.join(dir, "data", "product.example.json");
    const target = path.join(dir, "data", "product.json");
    if (existsSync(ex)) copyFileSync(ex, target);
  } else {
    const src = path.join(SAMPLE_DRAFT_DIR, detail.kit);
    if (!existsSync(src)) throw Object.assign(new Error(`thiếu sample data cho ${detail.kit}: ${src}`), { status: 500 });
    for (const f of readdirSync(src)) copyFileSync(path.join(src, f), path.join(dir, "data", f));
  }
  writeFileSync(
    path.join(dir, "data", "quality.json"),
    JSON.stringify({ mode: "sample-draft", note: "Bản nháp mẫu từ kit — sửa nội dung/facts trước khi xuất bản." }, null, 2) + "\n",
  );
  return projectDetail(id);
}
// tiep31g 21/12/2026: trước cắt tham lam riêng («Cà phê Robusta Buôn Ma | Thuột»); giờ đi qua text-clip.mjs
// (không cắt ngang tên riêng; tiêu đề label giữ trọn cụm tên khi vừa).
function truncateWords(s, max) { return clipWords(s, max); }
function stripBadAnchors(node, hay) {
  if (Array.isArray(node)) { node.forEach((v) => stripBadAnchors(v, hay)); return; }
  if (!node || typeof node !== "object") return;
  for (const [k, v] of Object.entries(node)) {
    if (k === "at") {
      const bad = (a) => (typeof a === "string" && (!a.trim() || a === "undefined" || !hay.includes(foldText(a)))) || (a && typeof a === "object" && a.word != null && (a.word === "undefined" || !hay.includes(foldText(a.word))));
      if (bad(v)) delete node[k];
      else if (v && typeof v === "object") stripBadAnchors(v, hay);
    } else if (v && typeof v === "object") stripBadAnchors(v, hay);
  }
}
function sanitizeStoryboard(dir) {
  let script, board;
  try { script = JSON.parse(readFileSync(path.join(dir, "data", "script.json"), "utf8")); } catch { return; }
  try { board = JSON.parse(readFileSync(path.join(dir, "data", "storyboard.json"), "utf8")); } catch { return; }
  const scriptById = new Map((script.scenes || []).map((s) => [s.id, s]));
  let changed = false;
  for (const scene of board.scenes || []) {
    const text = foldText((scriptById.get(scene.id)?.lines || []).map((l) => l.text || "").join(" "));
    if (scene.type === "label" && typeof scene.title === "string" && scene.title.length > 26) { scene.title = clipTitle(scene.title, 26); changed = true; }
    if (scene.type === "title" && typeof scene.title === "string" && scene.title.length > 44) { scene.title = truncateWords(scene.title, 44); changed = true; }
    if (scene.type === "hook" && Array.isArray(scene.lines)) scene.lines.forEach((l) => { if (l && typeof l.text === "string" && l.text.length > 60) { l.text = truncateWords(l.text, 60); changed = true; } });
    stripBadAnchors(scene, text);
  }
  if (changed) writeFileSync(path.join(dir, "data", "storyboard.json"), JSON.stringify(board, null, 2) + "\n");
}

/* ---------------------------------------------------------------- routes */
const routes = [];
function route(method, pattern, handler) {
  routes.push({ method, pattern, handler });
}

// QC-1000 TC-0936: /health không được lộ đường dẫn tuyệt đối của Mac mini — chỉ nêu tên thư mục workspace.
route("GET", /^\/(?:api\/)?health$/, async (req, res) =>
  json(res, 200, { ok: true, version: "1.0.0", workspace: path.basename(WORKSPACE) }),
);
route("GET", /^\/api\/preflight$/, async (req, res) => json(res, 200, await preflight()));
route("GET", /^\/api\/kits$/, async (req, res) =>
  json(res, 200, KIT_LIST_READY.map((k) => ({ id: k.id, name: k.name, subtitle: k.subtitle, kind: k.kind, aspect: kitAspect(k), musicOnly: MUSIC_ONLY_KITS.has(k.id), styles: k.styles, voices: k.voices, languageDefault: k.languageDefault, styleDefault: k.styleDefault, inputs: k.inputs, outputLength: k.outputLength, notes: k.notes }))),
);
route("GET", /^\/api\/projects$/, async (req, res) => {
  const u = new URL(req.url, "http://local");
  const admin = isLocalAdmin(req);
  const all = listProjects();
  const filtered = admin && u.searchParams.get("includeAll") === "1"
    ? all
    : all.filter((p) => {
        if (/đậu phộng|dau[-_\s]*phong|co-thon-nu-viet-nam-ban|dau-lac-nguyen-chat/i.test(`${p?.id || ""} ${p?.slug || ""} ${p?.title || ""} ${p?.videoPath || ""}`)) {
          return false;
        }
        if (!admin && !p.sample) {
          const intake = p.dir ? readJsonSafe(path.join(p.dir, "data", "intake.json"), null) : null;
          if (!intake?.clientId || !req.clientId || intake.clientId !== req.clientId) return false;
        }
        return true;
      });
  const projects = admin ? filtered : filtered.map(({ dir: _dir, ...rest }) => rest);
  json(res, 200, { projects });
});
route("GET", /^\/api\/kit-feedback\/?$/, async (req, res, query) => {
  const url = new URL(req.url, "http://local");
  const kit = String(url.searchParams.get("kit") || "");
  if (!kitById(kit)) return json(res, 400, { error: "kit không tồn tại" });
  return json(res, 200, readKitFeedback(kit));
});
route("POST", /^\/api\/kit-feedback\/?$/, async (req, res) => {
  const body = await readJsonBody(req, 32 * 1024, "góp ý quá dài");
  const kit = String(body.kit || "");
  if (!kitById(kit)) return json(res, 400, { error: "kit không tồn tại" });
  const entry = addKitFeedback(kit, body.text);
  return json(res, 201, { ok: true, entry: { text: entry.text, kit: entry.kit } });
});

// [c13-route-llm] LLM chọn kit có hạn giờ riêng; mặc định ROUTE_TIMEOUT_MS (20 giây),
// hết giờ thì rơi về bộ từ khoá. Đặt SOKINL_ROUTE_LLM_TIMEOUT_MS để đổi.
function routeLlmTimeoutMs() {
  const v = Number(process.env.SOKINL_ROUTE_LLM_TIMEOUT_MS);
  return Number.isFinite(v) && v > 0 ? v : ROUTE_TIMEOUT_MS;
}

route("POST", /^\/api\/route$/, async (req, res) => {
  const body = await readJsonBody(req);
  const prompt = String(body.prompt ?? "").trim();
  // API mới { prompt, hasFiles?, aspect? } → trả phẳng { ok, kit, style, reason, ... }.
  // Client cũ gửi { request, kit? } vẫn đi đường cũ và nhận { route } như trước.
  if (prompt) {
    const t0 = Date.now();
    const hasFiles = !!body.hasFiles;
    const routeOpts = {
      hasFiles,
      aspect: body.aspect ? String(body.aspect) : undefined,
    };
    let result = null;
    let source = "rules";
    let confidence = null;
    // Thử LLM trước; `SOKINL_ROUTE_LLM=0` tắt hẳn, `SOKINL_SMOKE=1` không gọi mạng.
    if (process.env.SOKINL_ROUTE_LLM !== "0" && process.env.SOKINL_SMOKE !== "1") {
      const picked = await routeWithLlm(prompt, { hasFiles, timeoutMs: routeLlmTimeoutMs() });
      if (picked && KITS[picked.kit]) {
        const routed = routeForKit(picked.kit, prompt, routeOpts);
        const payload = buildRoutePayload(routed);
        // `routeForKit()` không chạy prefilter; lấy danh sách dự phòng từ đường từ khoá (rẻ, local).
        const pool = routeRequest(prompt, routeOpts).prefilter?.passed || [];
        const alternatives = [...new Set((picked.alt ? [picked.alt, ...pool] : pool).filter((id) => id !== picked.kit && KITS[id]))];
        result = {
          ...payload,
          reason: picked.reason || payload.reason,
          needAssets: kitNeedsAssets(picked.kit) && !hasFiles,
          alternatives,
          source: "llm",
        };
        source = "llm";
        confidence = routed.confidence ?? null;
      }
    }
    if (!result) {
      const route = routeRequest(prompt, routeOpts);
      result = { ...buildRoutePayload(route), source: "rules" };
      confidence = route.confidence ?? null;
    }
    // Sổ chọn kiểu cho trang Vận hành: ghi nối tiếp, bất đồng bộ, lỗi thì bỏ qua (không chặn phản hồi).
    // SOKINL_SMOKE=1 KHÔNG ghi: instance thử không được đổ dòng giả vào sổ thật mà trang Vận hành đọc.
    if (!SMOKE_MODE) {
      try {
        const logDir = path.join(WORKSPACE, ".studio");
        mkdirSync(logDir, { recursive: true });
        const line = JSON.stringify({
          at: new Date().toISOString(),
          clientId: req.clientId || null,
          prompt: prompt.slice(0, 300),
          kit: result.kit || null,
          source,
          confidence: confidence ?? null,
          ms: Date.now() - t0,
        }) + "\n";
        createWriteStream(path.join(logDir, "route-log.jsonl"), { flags: "a" }).on("error", () => {}).end(line);
      } catch {}
    }
    return json(res, 200, result);
  }
  if (body.prompt !== undefined && !prompt) return json(res, 400, { ok: false, error: "prompt rỗng" });
  const request = String(body.request || "").trim();
  const pickedKit = body.kit && KITS[String(body.kit)] ? String(body.kit) : null;
  if (!request && !pickedKit) throw Object.assign(new Error("cần nội dung yêu cầu"), { status: 400 });
  const route = pickedKit
    ? routeForKit(pickedKit, request, { hasFiles: !!body.hasFiles, hasLinks: !!body.hasLinks, refs: !!body.refs, style: body.style })
    : routeRequest(request, { hasFiles: !!body.hasFiles, hasLinks: !!body.hasLinks, refs: !!body.refs });
  json(res, 200, { route });
});
route("POST", /^\/api\/route\/create$/, async (req, res) => {
  const body = await readJsonBody(req);
  const request = String(body.request || "").trim();
  const pickedKit = body.kit && KITS[String(body.kit)] ? String(body.kit) : null;
  if (!request && !pickedKit) throw Object.assign(new Error("cần nội dung yêu cầu"), { status: 400 });
  const route = pickedKit
    ? routeForKit(pickedKit, request, { hasFiles: !!body.hasFiles, hasLinks: !!body.hasLinks, refs: !!body.refs, style: body.style })
    : routeRequest(request, { hasFiles: !!body.hasFiles, hasLinks: !!body.hasLinks, refs: !!body.refs });
  const base = slugifyRequest(request);
  const slug = uniqueSlug(base);
  const created = await createProject({ kitId: route.kit, slug, style: route.style, language: route.language, voice: route.voice });
  try {
    const qPath = path.join(safeProjectDir(created.project.id), "data", "quality.json");
    mkdirSync(path.dirname(qPath), { recursive: true });
    writeFileSync(qPath, JSON.stringify({ mode: "auto-route", selected_kit: route.kit, reason: route.reason, note: route.reason }, null, 2) + "\n");
  } catch {}
  json(res, 201, { route, app: "sokinl-ai", created: true, project: created.project });
});

route("POST", /^\/api\/quickstart$/, async (req, res) => {
  const quickstartMsg = "Ảnh/video quá lớn cho một lần: gửi từng file qua mục ảnh, hoặc bớt file.";
  const cl = req.headers["content-length"];
  if (cl && Number(cl) > QUICKSTART_MAX_BYTES) {
    return json(res, 413, { error: quickstartMsg });
  }
  let body;
  try {
    body = await readJsonBody(req, QUICKSTART_MAX_BYTES, quickstartMsg);
  } catch (err) {
    if (err?.status === 413) {
      return json(res, 413, { error: quickstartMsg });
    }
    throw err;
  }
  const rawPrompt = String(body.prompt || "").trim();
  const { dayIndex: promptDayIndex, prompt } = stripSchedulePrefix(rawPrompt);
  const files = Array.isArray(body.files) ? body.files : [];
  const driveLinks = (Array.isArray(body.driveLinks) ? body.driveLinks : []).map(String).filter((u) => /^https?:\/\//.test(u));
  // Engine Motion v2 (task c17): chỉ nhận cờ "v1"/"v2"; giá trị khác bỏ qua để core.json quyết (mặc định tắt).
  const engine = body.engine === "v1" || body.engine === "v2" ? body.engine : undefined;

  let decodedBytes = 0;
  for (const f of files) {
    if (f?.data) {
      decodedBytes += Buffer.byteLength(String(f.data), "base64");
    }
  }
  if (decodedBytes > 120 * 1024 * 1024) {
    return json(res, 413, { error: quickstartMsg });
  }

  if (!prompt && !files.length && !driveLinks.length) throw Object.assign(new Error("cần mô tả hoặc ít nhất một file"), { status: 400 });
  // Intake fields the studio guide already asks for (tên món · giá · đơn vị · kênh nhận đơn).
  // Before 2026-10-31 only one free-text box existed, so a sales video could be drafted with no
  // price unit and no CTA to write — ban-kho-muc-duc-loi-960 came out with neither.
  const product = body.product && typeof body.product === "object"
    ? {
        name: String(body.product.name || "").slice(0, 120),
        price: String(body.product.price || "").slice(0, 40),
        currency: String(body.product.currency || "đ").slice(0, 8),
        per: String(body.product.per || "").slice(0, 40),
        channel: String(body.product.channel || "").slice(0, 80),
      }
    : null;
  const productLine = product && (product.price || product.channel)
    ? [prompt, product.name ? `- Tên món: ${product.name}` : "", product.price ? `- Giá bán: ${product.price} ${product.currency === "đ" ? "đồng" : product.currency}${product.per ? `/${product.per}` : ""}` : "", product.channel ? `- Kênh nhận đơn: ${product.channel}` : ""]
        .filter(Boolean)
        .join("\n")
    : prompt;
  // QC-1000 TC-0231: kit lạ phải bị từ chối, không được route ngầm rồi trả 200.
  if (body.kit && !KITS[String(body.kit)]) {
    throw Object.assign(new Error(`kit "${String(body.kit)}" không có`), { status: 400 });
  }
  const pickedKit = body.kit && KITS[String(body.kit)] ? String(body.kit).trim() : null;
  const route = pickedKit
    ? routeForKit(pickedKit, productLine, {
        hasFiles: files.length > 0 || driveLinks.length > 0,
        style: body.style,
        defaultRuntime: Number(body.length) || undefined,
      })
    : routeRequest(productLine, { hasFiles: files.length > 0 || driveLinks.length > 0 });
  const kitId = pickedKit || route.kit;
  const kit = KITS[kitId];
  if (!kit) throw Object.assign(new Error(`kit "${kitId}" không có`), { status: 400 });
  const styleId = body.style && kit.styles.some((s) => s.id === body.style) ? body.style : route.style && kit.styles.some((s) => s.id === route.style) ? route.style : kit.styleDefault;
  const voiceId = (kit.voices && kit.voices[route.language || "vi"]) || route.voice;
  // Chặn nộp trùng ở MÁY CHỦ (2 tab / bấm lại sau lỗi): cùng clientId + câu + kit + style, không kèm file.
  // Có file thì luôn cho qua (mỗi lần tải file là một ý định mới).
  const submitKey = dedupeKey({
    clientId: req.clientId,
    prompt,
    kit: kitId,
    style: styleId,
    hasFiles: files.length > 0 || driveLinks.length > 0,
  });
  if (submitKey) {
    const first = quickstartDedupe.get(submitKey);
    if (first) return json(res, 200, { ...first, deduped: true });
  }
  const cleanTitle = stripSchedulePrefix(body.title || "").prompt;
  const base = slugFromText(cleanTitle || prompt || files[0]?.name || "video-moi");
  const slug = uniqueSlug(base);

  // Playbook Kit Style có dạng `<kitId>--pb-<shortId>` (vd `food-recipe--pb-instant-social`); thiếu
  // `pb-` thì resolvePlaybookById rơi về playbook của kit farm (cùng lỗi với style bên dưới).
  // [FIX 2026-11-08] 2 nhóm người dùng ở Trang chủ giờ chọn được từ màn đầu: marketer mặc định
  // Playbook "Marketing & Chốt Đơn Pro" thay vì "Làm Nhanh Đăng MXH".
  const personaMode = body.personaMode === "marketer" ? "marketer" : "casual";
  const defaultPlaybookShort = personaMode === "marketer" ? "marketing-conversion" : "instant-social";
  const playbookId = body.playbookId ? String(body.playbookId).trim() : `${kitId}--pb-${defaultPlaybookShort}`;
  // ID style của Kit Style có dạng `<kitId>--style-<shortId>` (vd `food-recipe--style-bep-sang`).
  // Trước 08/11/2026 chỗ này ghép `<kitId>--<styleId>` (thiếu `style-`) nên resolveStyleById không
  // khớp, rơi vào fallback cuối `buildKitStyles("farm")[0]` => MỌI project tạo qua Quickstart bị áp
  // nhầm `farm--style-kraft`, kể cả kit food/english/book. Giữ nguyên id nếu caller đã truyền id đầy đủ.
  const styleShort = String(styleId || "").trim();
  const framejamStyleId = body.styleId
    ? String(body.styleId).trim()
    : styleShort.includes("--style-") || styleShort.startsWith(`${kitId}--`)
      ? styleShort
      : `${kitId}--style-${styleShort}`;

  const intake = {
    prompt,
    product,
    kit: kitId,
    style: styleId,
    styleId: framejamStyleId,
    playbookId,
    personaMode,
    length: Number(body.length) || route.runtime || 30,
    files: files.map((f) => ({
      name: String(f.name || "file"),
      size: f.size || (f.data ? Buffer.byteLength(String(f.data), "base64") : 0),
    })),
    clientId: req.clientId,
    ephemeral: true,
    ...(promptDayIndex != null ? { dayIndex: promptDayIndex } : Number.isInteger(body.dayIndex) ? { dayIndex: body.dayIndex } : {}),
    createdAt: new Date().toISOString(),
  };

  for (const f of files) {
    if (!f?.data) continue;
    try {
      safeRawFilename(f.name);
    } catch (err) {
      const ten = String(err?.filename ?? f?.name ?? "").trim() || "(không có tên)";
      return json(res, 400, { ok: false, error: `Không nhận được file «${ten}»: ${filenameRejectText(err?.reason)}` });
    }
  }

  let created;
  try {
    created = await createProject({ kitId, slug, style: styleId, language: route.language || "vi", voice: voiceId, engine });
  } catch (err) {
    return json(res, 200, { ok: false, error: err?.message || String(err), intake });
  }
  const id = created.project.id;
  const dir = safeProjectDir(id);

  // Đăng ký Project tạm thời trên Mac mini (tự động giải phóng ổ cứng sau khi đồng bộ về máy khách)
  try {
    registerEphemeralProject(id, dir);
  } catch {}

  // Intake trước, làm sau: ghi data/intake.json TRƯỚC mọi bước nặng
  writeJsonAtomic(path.join(dir, "data", "intake.json"), intake);

  for (const f of files) {
    if (!f?.data) continue;
    try {
      writeRawFile(id, f.name, Buffer.from(String(f.data), "base64"));
    } catch (err) {
      // Project đã tạo ở trên: không dọn thì người dùng bấm lại là sinh thêm thư mục rác.
      rmSync(dir, { recursive: true, force: true });
      invalidateProjectList?.();
      const ten = String(err?.filename ?? f?.name ?? "").trim() || "(không có tên)";
      return json(res, 400, { ok: false, error: `Không nhận được file «${ten}»: ${filenameRejectText(err?.reason)}` });
    }
  }
  // ==========================================================================
  // [FIX 2026-11-08 · P0 "lỗi 524"] TÁCH HTTP KHỎI PHẦN NẶNG.
  // Trước đây route này ôm đồng bộ toàn bộ: tải link Drive → ingest ảnh/clip → media-vision →
  // gọi LLM viết kịch bản (simple-draft) → ensureProjectBasics → áp Playbook/Style. Đo thật trên
  // máy local: 93,5s cho 1 lần tạo Project kit farm. Qua Cloudflare Tunnel edge cắt ở 100s ⇒ trình
  // duyệt chỉ nhận được 524 sau hơn 1 phút và người dùng mất luôn Project vừa tạo (không có job nào
  // để theo dõi). Từ nay: route chỉ làm phần nhẹ (tạo project + intake + ghi file) rồi trả ngay
  // trong ~vài trăm ms; phần nặng chạy thành job nền, client poll GET /api/jobs/:id rồi mới /auto-build.
  // ==========================================================================
  const packSteps = [];
  if (driveLinks.length) packSteps.push({ id: "quickstart-drive", label: "Tải ảnh/clip từ link Drive", custom: "quickstart-drive" });
  if (files.length || driveLinks.length) packSteps.push({ id: "quickstart-media", label: "Đọc ảnh/clip & chuẩn hoá media", custom: "quickstart-media" });
  packSteps.push({ id: "quickstart-draft", label: "Viết kịch bản v1 (AI)", custom: "quickstart-draft" });
  packSteps.push({ id: "quickstart-style", label: "Áp Playbook & Style SoKinL AI", custom: "quickstart-style" });

  let job = null;
  const autoReview = body.review !== false && body.review !== "0";
  try {
    job = runner.create({
      projectId: id,
      projectDir: dir,
      action: "quickstart",
      steps: packSteps,
      meta: {
        intake,
        kitId,
        kitName: kit.name,
        productLine,
        product,
        route,
        framejamStyleId,
        playbookId,
        personaMode,
        driveLinks: driveLinks.slice(0, 8),
        onDone: async (doneJob) => {
          if (doneJob.state === "done" && !doneJob.cancelled) {
            await startAutoBuildJob(id, { clientId: req.clientId, review: autoReview });
          }
        },
      },
    });
  } catch (err) {
    // Project đã tạo xong: không được biến lỗi hàng đợi thành "chưa tạo được dự án".
    return json(res, 201, {
      ok: true,
      route: { ...route, kit: kitId, style: styleId, playbookId, styleId: framejamStyleId },
      project: projectDetail(id),
      job: null,
      packError: err?.message || String(err),
      intake,
    });
  }

  const responseBody = {
    ok: true,
    route: { ...route, kit: kitId, style: styleId, playbookId, styleId: framejamStyleId },
    project: projectDetail(id),
    job: formatJobForResponse(job),
    steps: job.steps,
    intake,
  };
  // Chỉ nhớ sau khi đã có job thật: lần trả 200 lỗi ở trên không được chặn lần thử lại.
  if (submitKey) quickstartDedupe.remember(submitKey, responseBody);
  json(res, 201, responseBody);
});

route("GET", /^\/api\/projects\/([a-z0-9-]+)\/intake$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const intakePath = path.join(dir, "data", "intake.json");
  let intake = null;
  try {
    if (existsSync(intakePath)) intake = JSON.parse(readFileSync(intakePath, "utf8"));
  } catch {}
  json(res, 200, { intake });
});

route("POST", /^\/api\/projects\/([a-z0-9-]+)\/drive$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const urls = (Array.isArray(body.urls) ? body.urls : []).map(String).filter((u) => /^https?:\/\//.test(u));
  if (!urls.length) throw Object.assign(new Error("cần link Drive"), { status: 400 });
  const results = [];
  for (const url of urls) results.push(await downloadDrive(url, dir));
  const job = await runIngest(id, dir, req.clientId);
  json(res, 201, { ok: true, results, project: projectDetail(id), job: formatJobForResponse(job) });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/sample-draft$/, async (req, res, [id]) => {
  json(res, 201, { ok: true, project: applySampleDraft(id), note: "Bản nháp mẫu — sửa facts/script trước khi xuất bản." });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/draft$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const detail = projectDetail(id);
  const prompt = String(body.prompt || "").trim();
  if (!prompt) throw Object.assign(new Error("cần mô tả"), { status: 400 });
  if (!DRAFT_KITS.has(detail.kit)) {
    const adapted = await adaptKitTemplateDraft(dir, detail.kit, prompt, body.product || null);
    await ensureProjectBasics(dir, detail.kit);
    return json(res, 200, { ok: true, project: projectDetail(id), adapted, log: `Đã tạo kịch bản viral cho kit ${detail.kit}` });
  }
  const r = await execFileAsync("node", [path.join(APP_DIR, "tools", "simple-draft.mjs"), "--project", dir, "--kit", detail.kit, "--prompt", prompt, "--runtime", String(body.runtime || 30)], { cwd: dir, env: envFor() });
  if (!r.ok) throw Object.assign(new Error(r.stderr || r.stdout || "draft lỗi"), { status: 500 });
  json(res, 200, { ok: true, project: projectDetail(id), log: r.stdout.trim() });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/refine-script$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  let script = body.script;
  const scriptPath = path.join(dir, "data", "script.json");
  if (!script && existsSync(scriptPath)) {
    try { script = JSON.parse(readFileSync(scriptPath, "utf8")); } catch {}
  }
  if (!script || !Array.isArray(script.scenes) || !script.scenes.length) {
    throw Object.assign(new Error("Kịch bản chưa có cảnh nào để tối ưu"), { status: 400 });
  }

  const scenes = script.scenes;
  let usedGemma = false;
  let refinedScenes = null;

  try {
    const promptInput = scenes
      .map((s, idx) => {
        const line = s.lines?.[0]?.text || "";
        return `${s.id || `s${String(idx + 1).padStart(2, "0")}`}: ${line}`;
      })
      .join("\n");

    const messages = [
      {
        role: "system",
        content: `Bạn là biên tập viên kịch bản video dọc 9:16.
Xuất DUY NHẤT một JSON hợp lệ, không suy nghĩ hay giải thích:
{
  "scenes": [
    { "id": "s01", "text": "Câu thoại rút gọn ≤ 12 từ" }
  ]
}

Nhiệm vụ: Gọt giũa và rút gọn các câu thoại sau đây.
Quy chuẩn bắt buộc:
1. MỖI CÂU BẮT BUỘC ≤ 10–12 từ tiếng Việt tự nhiên, ngắt câu rõ ràng, giữ trọn ý đắt giá nhất.
2. Chuyển 100% số, giá tiền, đơn vị đo lường, số điện thoại thành chữ khẩu ngữ để TTS VieNeu đọc tự nhiên (vd: 300.000đ -> ba trăm nghìn đồng, 15,7mg -> mười lăm phẩy bảy miligram, 0933.522.175 -> không chín ba ba, năm hai hai, một bảy lăm).
3. Tuyệt đối KHÔNG có ghi chú hình ảnh, KHÔNG viết trong ngoặc đơn hay ngoặc vuông.`,
      },
      {
        role: "user",
        content: `Rút gọn các câu thoại sau đây:\n${promptInput}`,
      },
    ];

    let gemmaMod = null;
    try {
      gemmaMod = await import("./tools/simple-draft.mjs");
    } catch {}

    if (gemmaMod?.callGemmaChat && gemmaMod?.parseGemmaJson) {
      const raw = await gemmaMod.callGemmaChat(messages, { timeoutMs: 180000 });
      const parsed = gemmaMod.parseGemmaJson(raw);
      if (parsed && Array.isArray(parsed.scenes) && parsed.scenes.length) {
        refinedScenes = parsed.scenes;
        usedGemma = true;
      }
    }
  } catch (err) {
    console.warn(`[refine-script] Gemma 4 offline hoặc lỗi (${err.message}) -> fallback local cleaner`);
  }

  let changedCount = 0;
  scenes.forEach((sc, idx) => {
    const curText = sc.voiceover || sc.lines?.[0]?.text || "";
    let nextText = curText;
    if (refinedScenes) {
      const match = refinedScenes.find((r) => r.id === sc.id) || refinedScenes[idx];
      if (match && match.text) {
        nextText = match.text;
      }
    }
    nextText = cleanSpokenLine(nextText);
    if (nextText !== curText) changedCount++;
    sc.voiceover = nextText;
    if (!sc.lines || !sc.lines.length) sc.lines = [{ text: nextText }];
    else sc.lines[0].text = nextText;

    if (!sc.on_screen_text) {
      const topWords = nextText.split(" ").slice(0, 4).join(" ");
      sc.on_screen_text = topWords.slice(0, 36);
    }
  });

  try {
    writeFileSync(scriptPath, JSON.stringify(script, null, 2) + "\n");
  } catch {}

  json(res, 200, {
    ok: true,
    script,
    project: projectDetail(id),
    changedCount,
    engine: usedGemma ? "gemma4-local" : "fallback-cleaner",
    message: usedGemma
      ? `Đã tối ưu ${scenes.length} cảnh bằng Gemma 4 local (mỗi cảnh ≤ 12 từ, số chuyển thành chữ).`
      : `Đã chuẩn hoá ${scenes.length} cảnh bằng bộ lọc (mỗi cảnh ≤ 12 từ, số chuyển thành chữ).`,
  });
});
route("PUT", /^\/api\/projects\/([a-z0-9-]+)\/facts$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const content = String(body.content || "");
  if (!content.trim()) throw Object.assign(new Error("facts rỗng"), { status: 400 });
  mkdirSync(path.join(dir, "data"), { recursive: true });
  writeAtomic(path.join(dir, "data", "facts.md"), content.endsWith("\n") ? content : content + "\n");
  json(res, 200, { ok: true, chars: content.length });
});

route("POST", /^\/api\/projects$/, async (req, res) => {
  const body = await readJsonBody(req);
  const created = await createProject({ kitId: body.kit, slug: body.slug, style: body.style, language: body.language, voice: body.voice });
  const pName = created?.project?.title || created?.project?.id || body.slug || "mới";
  emitHouseActivity({
    state: "working",
    task: `Tạo project ${pName}`,
    phase: "khởi tạo",
    progress: 0,
    project: created?.project?.id || body.slug,
  });
  emitHouseActivity({
    state: "idle",
    task: `Tạo project ${pName}`,
    phase: "khởi tạo",
    progress: 100,
    project: created?.project?.id || body.slug,
  });
  json(res, 201, created);
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/edit$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const read = (p) => { try { return JSON.parse(readFileSync(path.join(dir, p), "utf8")); } catch { return null; } };
  const script = read("data/script.json");
  const storyboard = read("data/storyboard.json");
  const backend = resolveBackend();
  const { validateProject } = await getEditValidate();
  json(res, 200, { script, storyboard, validation: validateProject(dir), backend: backend ? { kind: backend.kind, label: backend.label } : null });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/edit\/validate$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const { validateProject } = await getEditValidate();
  json(res, 200, validateProject(dir, { script: body.script, storyboard: body.storyboard }));
});
route("PUT", /^\/api\/projects\/([a-z0-9-]+)\/edit$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const { validateProject } = await getEditValidate();
  const validation = validateProject(dir, { script: body.script, storyboard: body.storyboard });
  if (!validation.ok) return json(res, 422, { saved: false, validation });
  const backupDir = path.join(dir, "review", "backup");
  mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  for (const [file, data] of [["script.json", body.script], ["storyboard.json", body.storyboard]]) {
    if (!data) continue;
    const target = path.join(dir, "data", file);
    if (existsSync(target)) copyFileSync(target, path.join(backupDir, `${file}.${stamp}.bak`));
    writeJsonAtomic(target, data);
  }
  if (body.script) invalidateVoice(dir);
  json(res, 200, { saved: true, validation: validateProject(dir), gatesStale: true, note: "Gates A/B sẽ stale — chạy lại review trước khi render." });
});

route("GET", /^\/api\/projects\/([a-z0-9-]+)$/, async (req, res, [id]) => json(res, 200, projectDetail(id)));
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/run$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const detail = projectDetail(id);
  const kit = KITS[detail.kit];
  const files = new Set(detail.files);
  const all = resolveKitSteps(kit, files, { voiceOn: Boolean(detail.voiceOn), dir });
  const action = body.action || "pipeline";
  // Nhóm 15: action "snapshots" chạy trước timeline → ENOENT data/timeline.json, tốn 1 job.
  // Chặn ở cửa vào, trả 400 kèm gợi ý, KHÔNG tạo job.
  if (action === "snapshots" && !existsSync(path.join(dir, "data", "timeline.json"))) {
    throw Object.assign(
      new Error("chưa có data/timeline.json — chạy bước Timeline trước rồi mới chụp snapshot (action snapshots)"),
      { status: 400 },
    );
  }
  if (action === "pipeline") {
    if (body.forceVoice) invalidateVoice(dir);
    await ensureProjectBasics(dir, detail.kit);
  }
  let steps = all;
  let meta = null;
  let skipStepIds = undefined;

  if (action === "resume") {
    if (!body.jobId) throw Object.assign(new Error("cần jobId để resume"), { status: 400 });
    const oldJob = runner.get(body.jobId) || (runner.journal ? runner.journal.get(body.jobId) : null) || getJournal().get(body.jobId);
    if (!oldJob) throw Object.assign(new Error(`không thấy job ${body.jobId}`), { status: 404 });
    skipStepIds = (oldJob.steps || [])
      .filter((s) => s.state === "done" || s.state === "warn")
      .map((s) => s.id);
    const resumeAction = oldJob.action || "pipeline";
    steps = (oldJob.spec && oldJob.spec.length) ? oldJob.spec : (oldJob.steps && oldJob.steps[0]?.cmd) ? oldJob.steps : all;
    meta = { ...(oldJob.meta || {}), clientId: req.clientId, resumeOf: body.jobId };
    const job = runner.create({
      projectId: id,
      projectDir: dir,
      action: resumeAction,
      steps,
      meta,
      skipStepIds,
    });
    return json(res, 201, { job: formatJobForResponse(job), steps: job.steps, skipStepIds });
  } else if (action === "pipeline") {
    // build tới gate B: voice → align → music → timeline → snaps → gate A report → gate B frames.
    // Render/đóng gói là bước riêng, vì render có --require-review và cần reviewer stamp A+B trước.
    steps = all.filter((s) => !["render", "deliver"].includes(s.id));
    if (body.forceVoice) steps = steps.map((s) => (s.id === "voice" ? { ...s, cmd: `${s.cmd} --force` } : s));
  } else if (action === "ingest") {
    steps = [{ id: "ingest", label: "Ingest ảnh/clip từ assets/raw", cmd: "python scripts/ingest-raw-media.py assets/raw" }];
  } else if (action === "ai-review") {
    const gates = Array.isArray(body.gates) && body.gates.length ? body.gates.map(String) : body.gate ? [String(body.gate)] : ["A", "B"];
    steps = [{ id: "aiReview", label: `AI reviewer (gate ${gates.join("+")})`, custom: "aiReview" }];
    meta = { gates };
  } else {
    steps = all.filter((s) => s.id === action);
    if (!steps.length) throw Object.assign(new Error(`action "${action}" không có trong kit ${kit.id}`), { status: 400 });
  }
  meta = { ...(meta || {}), clientId: req.clientId, kit: detail.kit };
  const job = runner.create({ projectId: id, projectDir: dir, action, steps, meta });
  json(res, 201, { job: formatJobForResponse(job), steps: job.steps });
});
async function startAutoBuildJob(id, { clientId = null, review = true } = {}) {
  const dir = safeProjectDir(id);
  const activeAutoBuild = (() => {
    const seen = new Set();
    const candidates = [];
    const add = (j) => {
      if (!j || !j.id || seen.has(j.id)) return;
      seen.add(j.id);
      candidates.push(j);
    };
    for (const j of runner.jobs?.values?.() || []) add(j);
    try {
      for (const j of getJournal().list({ limit: 100 })) add(j);
    } catch {}
    return candidates
      .filter((j) => j.projectId === id && j.action === "auto-build" && (j.state === "running" || j.state === "queued"))
      .sort((a, b) => new Date(b.startedAt || 0) - new Date(a.startedAt || 0))[0] || null;
  })();
  if (activeAutoBuild) {
    return { job: activeAutoBuild, steps: activeAutoBuild.steps || [], deduped: true };
  }
  const detail = projectDetail(id);
  const kit = KITS[detail.kit];
  if (!kit) throw Object.assign(new Error("kit không có"), { status: 400 });
  const pipelineFlags = readPipelineFlags();
  await ensureProjectBasics(dir, detail.kit);
  const files = new Set(detail.files);
  const all = resolveKitSteps(kit, files, { voiceOn: Boolean(detail.voiceOn), dir });
  const renderStep = all.find((s) => s.id === "render");
  const renderIdx = all.findIndex((s) => s.id === "render");
  const deliverStep = all.find((s) => s.id === "deliver") || {
    id: "deliver",
    label: "Đóng gói out/ (master, poster, SRT, SoKinL AI version)",
    custom: "deliver",
  };
  const gateBeforeRender = !!(renderStep && /review-gate\.py\s+render/.test(String(renderStep.cmd || "")));
  const steps = [
    { id: "validate-draft", label: "Kiểm khuôn nháp (schema kit, tự sửa/viết lại 1 lần)", custom: "validate-draft" },
    ...(pipelineFlags.preReview && review
      ? [{ id: "content-review", label: "Duyệt nội dung trước khi dựng (AI)", custom: "content-review" }]
      : []),
    // Pro sửa 20/12/2026: bước kit nằm SAU render (vd "qc" của unboxing, life-problem) phải chạy sau render,
    // không bị kéo lên trước rồi đo file chưa có.
    ...all.slice(0, renderIdx < 0 ? all.length : renderIdx).filter((s) => s.id !== "deliver").map((s) => (["gateA", "gateB"].includes(s.id) ? { ...s, soft: true } : s)),
    // Lượt 3 đổi mẫu 21/12/2026: kit mà lệnh render là `review-gate.py render` (english-learning, explainer) đòi
    // gate A/B đã được reviewer duyệt TRƯỚC khi render. 22/12/2026: bước này là bước cứng, chưa có dấu duyệt của
    // người/model thật thì dừng ở đây với lời báo rõ (requireKitReview), không để render chết.
    ...(review && gateBeforeRender ? [{ id: "aiReview", label: "Kiểm + chờ duyệt (gate A + B) trước render", custom: "aiReview" }] : []),
    ...(renderStep
      ? [{ ...renderStep, cmd: renderStep.cmd.replace(/\s*--require-review/g, ""), label: "Render + verify (không stamp nếu gate fail)" }]
      : []),
    ...(renderIdx < 0 ? [] : all.slice(renderIdx + 1).filter((s) => s.id !== "deliver")),
    ...(!review || gateBeforeRender ? [] : [{ id: "aiReview", label: "AI reviewer (gate A + B) — duyệt thật", custom: "aiReview", soft: true }]),
    deliverStep,
  ];
  const job = runner.create({ projectId: id, projectDir: dir, action: "auto-build", steps, meta: { clientId, kit: detail.kit, kitSteps: all } });
  return { job, steps: job.steps, deduped: false };
}

route("POST", /^\/api\/projects\/([a-z0-9-]+)\/auto-build$/, async (req, res, [id]) => {
  const body = await readJsonBody(req).catch(() => ({}));
  const review = body.review !== false && body.review !== "0";
  const out = await startAutoBuildJob(id, { clientId: req.clientId, review });
  json(res, out.deduped ? 200 : 201, { job: formatJobForResponse(out.job), steps: out.steps, ...(out.deduped ? { deduped: true } : {}) });
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/plan$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const detail = projectDetail(id);
  const kit = KITS[detail.kit];
  const files = new Set(detail.files);
  const action = new URL(req.url, "http://local").searchParams.get("action") || "pipeline";
  const all = resolveKitSteps(kit, files, { voiceOn: Boolean(detail.voiceOn), dir });
  let steps = all;
  if (action === "pipeline") steps = all.filter((s) => !["render", "deliver"].includes(s.id));
  else if (action === "ingest") steps = [{ id: "ingest", label: "Ingest ảnh/clip từ assets/raw", cmd: "python scripts/ingest-raw-media.py assets/raw" }];
  else steps = all.filter((s) => s.id === action);
  json(res, 200, { project: id, action, steps });
});

route("GET", /^\/api\/queue$/, async (req, res) => {
  const snap = runner.scheduler?.snapshot?.() || {
    budget: { heavy: 2, light: 3 },
    heavy: { running: [], queued: [] },
    light: { running: [], queued: [] },
    freememMB: ramFreeMB(),
    diskFreeMB: diskFreeMB(WORKSPACE),
    now: Date.now(),
  };
  const data = {
    ...snap,
    freememMB: ramFreeMB(),
    diskFreeMB: diskFreeMB(WORKSPACE),
    now: snap.now || Date.now(),
  };
  json(res, 200, data);
});

route("GET", /^\/api\/jobs$/, async (req, res) => {
  const url = new URL(req.url, "http://local");
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 20));
  const list = getJournal().list({ limit });
  const jobs = list.map((j) => ({
    id: j.id,
    projectId: j.projectId,
    action: j.action,
    state: j.state,
    error: j.error,
    step: j.step || j.currentStep || null,
    startedAt: j.startedAt,
    endedAt: j.endedAt,
  }));
  json(res, 200, { jobs });
});

route("GET", /^\/api\/projects\/([a-z0-9-]+)\/jobs$/, async (req, res, [id]) => {
  safeProjectDir(id);
  const list = getJournal().list({ limit: 100 });
  const filtered = list.filter((j) => j.projectId === id);
  const jobs = filtered.map((j) => ({
    id: j.id,
    projectId: j.projectId,
    action: j.action,
    state: j.state,
    error: j.error,
    step: j.step || j.currentStep || null,
    startedAt: j.startedAt,
    endedAt: j.endedAt,
  }));
  json(res, 200, { jobs });
});

route("GET", /^\/api\/projects\/([a-z0-9-]+)\/rescue\.zip$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  try {
    const { file, bytes } = await buildRescueZip(dir);
    res.writeHead(200, {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${id}-rescue.zip"`,
      "Content-Length": bytes,
      "Cache-Control": "no-store",
    });
    createReadStream(file).pipe(res);
  } catch (err) {
    if (err.code === "no_artifact" || err.status === 404) {
      return json(res, 404, { error: { code: "no_artifact", message: err.message || "Không có nguyên liệu để cứu hộ" } });
    }
    throw err;
  }
});

route("GET", /^\/api\/jobs\/([0-9a-f-]+)$/, async (req, res, [id]) => {
  const job = runner.get(id);
  if (!job) throw Object.assign(new Error("không thấy job"), { status: 404 });
  json(res, 200, { job: formatJobForResponse(job, { logs: 250 }) });
});
route("GET", /^\/api\/jobs\/([0-9a-f-]+)\/stream$/, async (req, res, [id]) => {
  const job = runner.get(id);
  if (!job) throw Object.assign(new Error("không thấy job"), { status: 404 });
  res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  const cleanup = runner.subscribe(id, res);
  req.on("close", cleanup);
});
route("POST", /^\/api\/jobs\/([0-9a-f-]+)\/cancel$/, async (req, res, [id]) => {
  json(res, 200, { ok: runner.cancel(id) });
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/current-job$/, async (req, res, [id]) => {
  const job = runner.forProject(id);
  json(res, 200, { job: job ? formatJobForResponse(job, { logs: 200 }) : null });
});
function streamFileWithRange(req, res, file, forceDownloadName = null) {
  if (!file || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
    return;
  }
  const st = statSync(file);
  const ext = path.extname(file).toLowerCase();
  const contentType = MIME[ext] || "application/octet-stream";
  const baseHeaders = {
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
  };
  if (forceDownloadName || ext === ".zip") {
    baseHeaders["Content-Disposition"] = `attachment; filename="${forceDownloadName || path.basename(file)}"`;
  }
  const range = req.headers.range;
  if (range && !forceDownloadName && (ext === ".mp4" || ext === ".webm" || ext === ".mov" || ext === ".mp3" || ext === ".wav")) {
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? parseInt(m[1], 10) : 0;
    let end = m && m[2] ? parseInt(m[2], 10) : st.size - 1;
    if (m && !m[1] && m[2]) {
      start = Math.max(0, st.size - parseInt(m[2], 10));
      end = st.size - 1;
    }
    if (start >= st.size || end < start) {
      res.writeHead(416, { "Content-Range": `bytes */${st.size}` });
      res.end();
      return;
    }
    end = Math.min(end, st.size - 1);
    res.writeHead(206, {
      ...baseHeaders,
      "Content-Range": `bytes ${start}-${end}/${st.size}`,
      "Content-Length": end - start + 1,
    });
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, { ...baseHeaders, "Content-Length": st.size });
  createReadStream(file).pipe(res);
}

route("GET", /^\/api\/projects\/([a-z0-9-]+)\/file$/, async (req, res, [id]) => {
  const url = new URL(req.url, "http://local");
  const rel = url.searchParams.get("path") || "";
  const file = resolveProjectFile(id, rel);
  const isDl = url.searchParams.get("download") === "1";
  streamFileWithRange(req, res, file, isDl ? path.basename(file) : null);
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/video$/, async (req, res, [id]) => {
  const detail = projectDetail(id);
  if (!detail.videoPath) throw Object.assign(new Error("project chưa có video"), { status: 404 });
  const file = resolveProjectFile(id, detail.videoPath);
  const st = statSync(file);
  const range = req.headers.range;
  if (!range) {
    res.writeHead(200, { "Content-Type": "video/mp4", "Content-Length": st.size, "Accept-Ranges": "bytes" });
    createReadStream(file).pipe(res);
    return;
  }
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const start = m && m[1] ? parseInt(m[1], 10) : 0;
  const end = m && m[2] ? parseInt(m[2], 10) : st.size - 1;
  res.writeHead(206, {
    "Content-Range": `bytes ${start}-${end}/${st.size}`,
    "Accept-Ranges": "bytes",
    "Content-Length": end - start + 1,
    "Content-Type": "video/mp4",
  });
  createReadStream(file, { start, end }).pipe(res);
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/raw\/(.+)$/, async (req, res, [id, filename]) => {
  const dir = safeProjectDir(id);
  let safeName;
  try {
    // Router đã decode tham số path rồi (dispatch `map(decodeURIComponent)`),
    // decode thêm lần nữa làm hỏng tên file có dấu % thật.
    safeName = safeRawFilename(filename);
  } catch (err) {
    return json(res, 400, { error: `Không nhận được file «${err?.filename ?? filename}»: ${filenameRejectText(err?.reason)}` });
  }

  const uploadErrMsg = `File quá lớn: tối đa ${UPLOAD_MAX_MB} MB (ảnh nên ≤ 5 MB)`;
  const cl = req.headers["content-length"];
  if (cl && Number(cl) > UPLOAD_MAX_BYTES) {
    return json(res, 413, { error: uploadErrMsg });
  }

  // Chặn trước khi ghi: upload streaming không tốn RAM nhưng vẫn tốn đĩa. Hạn mức 120 file/phút
  // × 50 MB = tối đa 6 GB/phút, nên phải có sàn đĩa thì mới không tự làm đầy ổ.
  const diskFloorMB = Number(process.env.SOKINL_UPLOAD_DISK_FLOOR_MB || 8000);
  const freeNow = diskFreeMB(path.resolve(dir, ".."));
  if (freeNow !== null && freeNow < diskFloorMB) {
    return json(res, 507, {
      error: `Máy chủ sắp hết dung lượng đĩa (còn ${Math.round(freeNow / 1024)} GB). Xoá bớt dự án cũ rồi thử lại.`,
    });
  }

  const rawDir = path.join(dir, "assets", "raw");
  mkdirSync(rawDir, { recursive: true });

  const partPath = path.join(rawDir, `.${safeName}.part`);
  const targetPath = path.join(rawDir, safeName);

  const cleanupPart = () => {
    try {
      if (existsSync(partPath)) unlinkSync(partPath);
    } catch {}
  };

  try {
    await new Promise((resolve, reject) => {
      const ws = createWriteStream(partPath);
      let bytesReceived = 0;
      let exceeded = false;
      let finished = false;
      let reqEnded = false;

      req.on("close", () => {
        if (!reqEnded && !finished) cleanupPart();
      });

      req.on("data", (chunk) => {
        if (exceeded) return;
        bytesReceived += chunk.length;
        if (bytesReceived > UPLOAD_MAX_BYTES) {
          exceeded = true;
          req.pause();
          ws.destroy();
          cleanupPart();
          req.resume();
          reject(Object.assign(new Error(uploadErrMsg), { status: 413 }));
          return;
        }
        if (!ws.write(chunk)) {
          req.pause();
          ws.once("drain", () => {
            if (!exceeded) req.resume();
          });
        }
      });

      req.on("end", () => {
        reqEnded = true;
        if (exceeded) return;
        ws.end();
      });

      ws.on("finish", () => {
        if (exceeded) return;
        try {
          renameSync(partPath, targetPath);
          finished = true;
          resolve();
        } catch (err) {
          cleanupPart();
          reject(err);
        }
      });

      ws.on("error", (err) => {
        cleanupPart();
        reject(err);
      });

      req.on("error", (err) => {
        cleanupPart();
        reject(err);
      });
    });
  } catch (err) {
    cleanupPart();
    if (err?.status === 413) {
      return json(res, 413, { error: err.message || uploadErrMsg });
    }
    throw err;
  }

  const rawCount = readdirSync(rawDir).filter((f) => !f.startsWith(".")).length;
  json(res, 201, { ok: true, file: path.join("assets", "raw", filename), rawCount });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/capture$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const url = String(body.url || "").trim();
  const name = String(body.name || "shot").replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  if (!/^https?:\/\//.test(url)) throw Object.assign(new Error("cần URL http(s) công khai"), { status: 400 });
  const out = `assets/shots/${name}.png`;
  mkdirSync(path.join(dir, "assets", "shots"), { recursive: true });
  const r = await execFileAsync("node", ["scripts/capture-shot.mjs", url, "--out", out, "--width", "1200", "--height", "900", "--wait", "3000"], {
    cwd: dir,
    env: envFor(),
  });
  if (!r.ok) throw Object.assign(new Error(`capture-shot lỗi: ${r.stderr || r.stdout}`), { status: 500 });
  json(res, 201, { ok: true, file: out, log: r.stdout.trim() });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/stamp$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const gate = String(body.gate || "").toUpperCase();
  if (!["A", "B", "C"].includes(gate)) throw Object.assign(new Error("gate phải là A, B hoặc C"), { status: 400 });
  const reviewer = String(body.reviewer || "").trim();
  const verdict = body.verdict === "fail" ? "fail" : "pass";
  const kind = ["human", "subagent", "model"].includes(body.kind) ? body.kind : "human";
  if (!reviewer) throw Object.assign(new Error("cần tên reviewer"), { status: 400 });
  const detail = projectDetail(id);
  const gateScript = gateScriptFor(KITS[detail.kit], dir);
  const args = [gateScript, "stamp", "--project", ".", "--gate", gate, "--reviewer", reviewer, "--reviewer-kind", kind, "--author", "lead", "--verdict", verdict];
  if (body.notes) args.push("--notes", String(body.notes));
  if (gate === "C") {
    const mp4 = findRenderedMp4(dir);
    if (!mp4) throw Object.assign(new Error("chưa render — không tìm thấy video đầu ra trong renders/ hay out/; bấm Render trước"), { status: 400 });
    args.push("--artifact", path.relative(dir, mp4).split(path.sep).join("/"));
  }
  const r = await execFileAsync("python3", args, { cwd: dir, env: envFor() });
  if (!r.ok) throw Object.assign(new Error(`stamp lỗi: ${r.stdout || r.stderr}`), { status: 500 });
  json(res, 200, { ok: true, log: (r.stdout || r.stderr).trim(), detail: projectDetail(id) });
});
// Chủ bài duyệt từ trang công khai (owner-guard nhóm "project": đúng clientId mới vào). Không nhận người duyệt, cổng hay kết quả từ body.
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/approve$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const latestJob = getJournal().list({ limit: 100 }).find((j) => j.projectId === id);
  await approveAsOwner({
    gateScript: gateScriptFor(KITS[projectDetail(id).kit], dir),
    latestJob,
    jobId: body.jobId,
    run: (args) => execFileAsync("python3", args, { cwd: dir, env: envFor() }),
  });
  json(res, 200, { ok: true });
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/gate-status$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const detail = projectDetail(id);
  const gateScript = gateScriptFor(KITS[detail.kit], dir);
  const r = await execFileAsync("python3", [gateScript, "status", "--project", "."], { cwd: dir, env: envFor() });
  json(res, 200, { ok: r.ok, output: (r.stdout || r.stderr).trim(), gates: detail.gates });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/open$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  await execFileAsync("open", [dir]);
  json(res, 200, { ok: true, dir });
});

/* --------------------------------------------------- AI 3D & Video extensions */
route("POST", /^\/api\/crawl-product$/, async (req, res) => {
  const body = await readJsonBody(req);
  const url = String(body.url || "").trim();
  if (!/^https?:\/\//.test(url)) throw Object.assign(new Error("cần URL sản phẩm/web hợp lệ (bắt đầu bằng http:// hoặc https://)"), { status: 400 });
  const kit = body.kit ? String(body.kit) : "product-promo";
  const tmpOut = path.join(os.tmpdir(), `crawl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  mkdirSync(tmpOut, { recursive: true });
  const scriptPath = path.join(WORKSPACE, "tools", "product-url-to-shorts.py");
  const r = await execFileAsync("python3", [scriptPath, "--url", url, "--kit", kit, "--out-dir", tmpOut], { env: envFor(), timeout: 60000 });
  const metaFile = path.join(tmpOut, "product_meta.json");
  const briefFile = path.join(tmpOut, "brief.md");
  const shotlistFile = path.join(tmpOut, "shotlist.json");
  let meta = null;
  let brief = "";
  let shotlist = null;
  try { if (existsSync(metaFile)) meta = JSON.parse(readFileSync(metaFile, "utf8")); } catch {}
  try { if (existsSync(briefFile)) brief = readFileSync(briefFile, "utf8"); } catch {}
  try { if (existsSync(shotlistFile)) shotlist = JSON.parse(readFileSync(shotlistFile, "utf8")); } catch {}
  try { rmSync(tmpOut, { recursive: true, force: true }); } catch {}
  if (!meta) throw Object.assign(new Error(`Không thể phân tích sản phẩm: ${r.stderr || r.stdout}`), { status: 500 });
  json(res, 200, { ok: true, meta, brief, shotlist });
});

route("POST", /^\/api\/projects\/([a-z0-9-]+)\/export-capcut$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const detail = projectDetail(id);
  const scriptPath = path.join(WORKSPACE, "tools", "export-capcut-draft.py");
  const draftName = slugFromText(detail.title || id || "capcut-draft");
  const outDraftDir = path.join(dir, "out", "capcut");
  mkdirSync(outDraftDir, { recursive: true });

  const args = [scriptPath, "--name", draftName, "-o", outDraftDir];
  if (detail.aspect === "16:9") {
    args.push("--width", "1920", "--height", "1080");
  } else {
    args.push("--width", "1080", "--height", "1920");
  }

  const mp4Candidates = [];
  const outDir = path.join(dir, "out");
  const rendersDir = path.join(dir, "renders");
  if (existsSync(outDir)) {
    mp4Candidates.push(...readdirSync(outDir).filter((f) => f.endsWith(".mp4") && !f.includes("-social")).map((f) => path.join(outDir, f)));
  }
  if (existsSync(rendersDir)) {
    mp4Candidates.push(...readdirSync(rendersDir).filter((f) => f.endsWith(".mp4") && !f.includes("-social")).map((f) => path.join(rendersDir, f)));
  }
  if (mp4Candidates.length) args.push("--video", mp4Candidates[0]);

  const srtCandidates = [
    path.join(dir, "out", "captions.srt"),
    path.join(dir, "renders", "captions.srt"),
  ].filter((f) => existsSync(f));
  if (srtCandidates.length) args.push("--srt", srtCandidates[0]);

  const bgmCandidates = [
    path.join(dir, "assets", "audio", "music", "bgm-raw.mp3"),
    path.join(dir, "assets", "audio", "music", "bgm.flac"),
  ].filter((f) => existsSync(f));
  if (bgmCandidates.length) args.push("--bgm", bgmCandidates[0]);

  const voCandidates = [
    path.join(dir, "assets", "audio", "vo", "vo.mp3"),
    path.join(dir, "assets", "audio", "vo.flac"),
  ].filter((f) => existsSync(f));
  if (voCandidates.length) args.push("--audio", voCandidates[0]);

  const cutsCandidate = path.join(dir, "data", "cuts.json");
  if (existsSync(cutsCandidate)) args.push("--segments", cutsCandidate);

  // If no audio or video found yet, create a baseline track from a media image or dummy audio
  if (!mp4Candidates.length && !voCandidates.length && !bgmCandidates.length && !srtCandidates.length) {
    const sampleAudio = path.join(WORKSPACE, "SoKinL AI-kits-2026-10", "audio-cc0", "music", "bgm-raw.mp3");
    if (existsSync(sampleAudio)) args.push("--bgm", sampleAudio);
  }

  const r = await execFileAsync("python3", args, { cwd: dir, env: envFor(), timeout: 120000 });
  if (!r.ok) throw Object.assign(new Error(`export-capcut lỗi: ${r.stderr || r.stdout}`), { status: 500 });

  const zipFile = path.join(dir, "out", "capcut-draft.zip");
  try { rmSync(zipFile, { force: true }); } catch {}
  await execFileAsync("zip", ["-r", "-q", zipFile, draftName], { cwd: outDraftDir, timeout: 60000 });

  json(res, 200, {
    ok: true,
    draftName,
    zipPath: "out/capcut-draft.zip",
    log: r.stdout.trim(),
    message: "Đã tạo bản nháp CapCut thành công. Sẵn sàng tải về.",
  });
});

route("POST", /^\/api\/projects\/([a-z0-9-]+)\/schematic$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const detail = projectDetail(id);
  const body = await readJsonBody(req);
  const title = String(body.title || detail.title || "SƠ ĐỒ BÓC TÁCH KỸ THUẬT");
  const description = String(body.description || "Bóc tách linh kiện và cơ chế hoạt động (Isometric Blueprint)");

  let parts = Array.isArray(body.parts) && body.parts.length ? body.parts : null;
  if (!parts) {
    parts = [
      { id: "layer-top", name: body.p1 || "Mô-đun điều khiển & vi xử lý trung tâm", layer: 1, x: 0, y: 0, z: 280, dimensions: [120, 120, 70] },
      { id: "layer-core", name: body.p2 || "Khối động lực & buồng phản ứng áp suất", layer: 2, x: 0, y: 0, z: 180, dimensions: [160, 160, 90] },
      { id: "layer-pump", name: body.p3 || "Hệ thống bơm tăng áp kép", layer: 3, x: 0, y: 0, z: 90, dimensions: [140, 140, 70] },
      { id: "layer-base", name: body.p4 || "Khung đế tản nhiệt hợp kim", layer: 4, x: 0, y: 0, z: 0, dimensions: [200, 200, 70] },
    ];
  }

  const spec = { title, description, parts };
  const specPath = path.join(dir, "data", "schematic.json");
  mkdirSync(path.join(dir, "data"), { recursive: true });
  writeFileSync(specPath, JSON.stringify(spec, null, 2) + "\n");

  const mediaDir = path.join(dir, "assets", "media");
  mkdirSync(mediaDir, { recursive: true });
  const outSvg = path.join(mediaDir, "schematic.svg");

  const scriptPath = path.join(WORKSPACE, "tools", "generate-schematic.mjs");
  const r = await execFileAsync("node", [scriptPath, specPath, outSvg], { cwd: dir, env: envFor(), timeout: 30000 });
  if (!r.ok) throw Object.assign(new Error(`generate-schematic lỗi: ${r.stderr || r.stdout}`), { status: 500 });

  json(res, 200, {
    ok: true,
    file: "assets/media/schematic.svg",
    project: projectDetail(id),
    message: "Đã tạo sơ đồ Blueprint kỹ thuật thành công và đưa vào kho ảnh dự án.",
  });
});

const SCHEMATIC_PRESETS = {
  "hard-case": {
    sku: "P3-CASE-220",
    name: "Vali Chống Sốc Chuyên Dụng",
    title: "VALI CHỐNG SỐC — BẢN VẼ KỸ THUẬT IN 3D (SKU: P3-CASE-220)",
    description: "Sơ đồ bóc tách chi tiết: vỏ chịu lực PETG, ngàm đôi snap-fit, rãnh gioăng chống ẩm TPU và khay module tổ ong.",
    dimensionsMm: "220 × 160 × 85 mm",
    material: "PETG chịu va đập",
    printTime: "6h 45m (0.2mm layer)",
    weightCogs: "340g · $0 API / 85.000₫",
    parts: [
      { id: "case-base", name: "Thân dưới chịu lực & Gân gia cường", layer: "1", x: 0, y: 0, z: 0, dimensions: [220, 160, 45] },
      { id: "case-seal", name: "Gioăng làm kín TPU đàn hồi Shore 95A", layer: "2", x: 10, y: 10, z: 65, dimensions: [200, 140, 10] },
      { id: "case-grid", name: "Khay module chống sốc tổ ong", layer: "3", x: 15, y: 15, z: 95, dimensions: [190, 130, 25] },
      { id: "case-lid", name: "Nắp trên & Ngàm khóa đôi Snap-Fit", layer: "4", x: 0, y: 0, z: 145, dimensions: [220, 160, 40] },
      { id: "case-handle", name: "Quai xách chịu tải cốt sợi carbon", layer: "5", x: 60, y: 165, z: 50, dimensions: [100, 25, 20] },
    ],
  },
  "tech-gadget": {
    sku: "P3-IOT-095",
    name: "Thiết Bị IoT Edge Thông Minh",
    title: "THIẾT BỊ IOT EDGE — BẢN VẼ KỸ THUẬT IN 3D (SKU: P3-IOT-095)",
    description: "Bản vẽ exploded view vỏ thiết bị IoT, khe thoát nhiệt tản đối lưu và rãnh ngàm cài ray DIN 35mm.",
    dimensionsMm: "95 × 65 × 28 mm",
    material: "PLA nhám (Matte PLA)",
    printTime: "2h 15m (0.2mm layer)",
    weightCogs: "68g · $0 API / 18.000₫",
    parts: [
      { id: "iot-base", name: "Đế vỏ có ngàm cài ray DIN 35mm", layer: "1", x: 0, y: 0, z: 0, dimensions: [95, 65, 10] },
      { id: "iot-pcb", name: "Khung đỡ bo mạch vi điều khiển & Cổng USB-C", layer: "2", x: 5, y: 5, z: 22, dimensions: [85, 55, 8] },
      { id: "iot-shield", name: "Module cảm biến & Antenna WiFi tích hợp", layer: "3", x: 15, y: 15, z: 42, dimensions: [65, 35, 10] },
      { id: "iot-top", name: "Nắp trên có rãnh tản nhiệt & Cửa sổ LED", layer: "4", x: 0, y: 0, z: 66, dimensions: [95, 65, 14] },
    ],
  },
  "cosmetic-bottle": {
    sku: "P3-BTL-140",
    name: "Chai Mỹ Phẩm Bơm Chân Không",
    title: "CHAI MỸ PHẨM ĐỊNH LƯỢNG — BẢN VẼ KỸ THUẬT IN 3D (SKU: P3-BTL-140)",
    description: "Bản vẽ kết cấu chai mỹ phẩm vòi bơm định lượng chân không Airless Pump in SLA Resin quang hoá.",
    dimensionsMm: "45 × 45 × 140 mm",
    material: "Resin SLA (Clear / Tough)",
    printTime: "3h 10m (0.05mm layer)",
    weightCogs: "95g · $0 API / 45.000₫",
    parts: [
      { id: "btl-base", name: "Đế chai & Piston đẩy chân không Airless", layer: "1", x: 0, y: 0, z: 0, dimensions: [45, 45, 20] },
      { id: "btl-body", name: "Thân chai hình trụ dày 2.5mm SLA Clear", layer: "2", x: 0, y: 0, z: 35, dimensions: [45, 45, 75] },
      { id: "btl-pump", name: "Cụm đầu bơm áp lực định lượng 0.5ml", layer: "3", x: 5, y: 5, z: 125, dimensions: [35, 35, 30] },
      { id: "btl-cap", name: "Nắp chụp bảo vệ khóa vòi từ tính", layer: "4", x: 2, y: 2, z: 170, dimensions: [41, 41, 40] },
    ],
  },
  "parametric-crystal": {
    sku: "P3-CRY-110",
    name: "Khối Tinh Thể Tham Số Voronoi",
    title: "KHỐI TINH THỂ THAM SỐ — BẢN VẼ KỸ THUẬT IN 3D (SKU: P3-CRY-110)",
    description: "Bản vẽ hình học đa diện Voronoi đa tầng in PLA Silk lưỡng sắc (Dual-color Silk) hiệu ứng tán sắc.",
    dimensionsMm: "80 × 80 × 110 mm",
    material: "PLA Silk (Lưỡng sắc Dual-color)",
    printTime: "4h 00m (0.16mm layer)",
    weightCogs: "145g · $0 API / 38.000₫",
    parts: [
      { id: "cry-pedestal", name: "Đế vát góc đa diện 8 mặt", layer: "1", x: 0, y: 0, z: 0, dimensions: [80, 80, 25] },
      { id: "cry-core", name: "Lõi tán sắc cấu trúc mạng tinh thể Gyroid", layer: "2", x: 10, y: 10, z: 38, dimensions: [60, 60, 45] },
      { id: "cry-outer", name: "Khung mặt cắt vát tinh thể phản chiếu ánh sáng", layer: "3", x: 5, y: 5, z: 95, dimensions: [70, 70, 35] },
      { id: "cry-apex", name: "Chóp nhọn định hướng quang học 45 độ", layer: "4", x: 20, y: 20, z: 142, dimensions: [40, 40, 30] },
    ],
  },
};

route("GET", /^\/api\/schematic\/presets$/, async (req, res) => {
  json(res, 200, { ok: true, presets: SCHEMATIC_PRESETS });
});

route("GET", /^\/api\/schematic\/preset\/([a-z0-9-]+)$/, async (req, res, [presetId]) => {
  const preset = SCHEMATIC_PRESETS[presetId];
  if (!preset) {
    throw Object.assign(
      new Error(`Preset "${presetId}" không hỗ trợ. Danh sách preset: ${Object.keys(SCHEMATIC_PRESETS).join(", ")}`),
      { status: 404 }
    );
  }

  const tmpDir = path.join(os.tmpdir(), "sokinl-schematics");
  mkdirSync(tmpDir, { recursive: true });
  const specPath = path.join(tmpDir, `${presetId}-spec.json`);
  const outSvgPath = path.join(tmpDir, `${presetId}-1080x1920.svg`);

  writeFileSync(
    specPath,
    JSON.stringify(
      {
        title: preset.title,
        description: preset.description,
        parts: preset.parts,
      },
      null,
      2
    ) + "\n"
  );

  const scriptPath = path.join(WORKSPACE, "tools", "generate-schematic.mjs");
  const r = await execFileAsync("node", [scriptPath, specPath, outSvgPath], { env: envFor(), timeout: 20000 });
  if (!r.ok || !existsSync(outSvgPath)) {
    throw Object.assign(new Error(`Lỗi tạo bản vẽ kỹ thuật schematic: ${r.stderr || r.stdout}`), { status: 500 });
  }

  const svgContent = readFileSync(outSvgPath, "utf8");
  const url = new URL(req.url, "http://local");
  const isDownload = url.searchParams.get("download") === "1" || url.searchParams.get("dl") === "1";
  const wantsJson = url.searchParams.get("format") === "json" || (req.headers.accept && req.headers.accept.includes("application/json") && !req.headers.accept.includes("image/"));

  if (wantsJson && !isDownload) {
    return json(res, 200, {
      ok: true,
      presetId,
      sku: preset.sku,
      name: preset.name,
      title: preset.title,
      description: preset.description,
      dimensionsMm: preset.dimensionsMm,
      material: preset.material,
      printTime: preset.printTime,
      weightCogs: preset.weightCogs,
      downloadUrl: `/api/schematic/preset/${presetId}?download=1`,
      svg: svgContent,
    });
  }

  const headers = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
  };
  if (isDownload) {
    headers["Content-Disposition"] = `attachment; filename="${presetId}-schematic-1080x1920.svg"`;
  }
  res.writeHead(200, headers);
  res.end(svgContent);
});

route("POST", /^\/api\/projects\/([a-z0-9-]+)\/auto-cut$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const rawDir = path.join(dir, "assets", "raw");
  if (!existsSync(rawDir)) throw Object.assign(new Error("Chưa có video gốc trong assets/raw/ để cắt"), { status: 400 });

  const rawVideos = readdirSync(rawDir).filter((f) => /\.(mp4|mov|m4v)$/i.test(f));
  if (!rawVideos.length) throw Object.assign(new Error("Chưa có video clip nào trong thư mục nguồn liệu"), { status: 400 });

  const inputClip = path.join(rawDir, rawVideos[0]);
  const mediaDir = path.join(dir, "assets", "media");
  mkdirSync(mediaDir, { recursive: true });
  const outputClip = path.join(mediaDir, "clip.mp4");
  const cutsJson = path.join(dir, "data", "cuts.json");

  const scriptPath = path.join(WORKSPACE, "tools", "auto-cut-footage.py");
  const r = await execFileAsync("python3", [
    scriptPath,
    "--input", inputClip,
    "--output", outputClip,
    "--silence-threshold", "-30dB",
    "--min-silence", "0.4",
    "--export-timestamps", cutsJson,
  ], { cwd: dir, env: envFor(), timeout: 180000 });

  if (!r.ok) throw Object.assign(new Error(`auto-cut lỗi: ${r.stderr || r.stdout}`), { status: 500 });

  let cuts = [];
  try { if (existsSync(cutsJson)) cuts = JSON.parse(readFileSync(cutsJson, "utf8")); } catch {}

  json(res, 200, {
    ok: true,
    file: "assets/media/clip.mp4",
    cutsCount: cuts.length,
    project: projectDetail(id),
    message: `Đã tự động loại bỏ khoảng lặng và tạo clip jump-cut (${cuts.length} đoạn giữ lại).`,
  });
});

route("GET", /^\/api\/shotcards$/, async (req, res) => {
  const categories = [
    {
      id: "camera",
      name: "Chuyển động Camera (Camera Motion)",
      icon: "🎥",
      cards: [
        { id: "orbit-360", name: "Orbit 360", desc: "Quay vòng quanh sản phẩm tạo cảm giác 3D sống động" },
        { id: "zoom-in-punch", name: "Punch Zoom", desc: "Zoom giật đột ngột 1.25x vào chi tiết để thu hút sự chú ý" },
        { id: "pan-horizontal", name: "Pan Cinematic", desc: "Lia máy ngang chậm mượt mà theo chuẩn điện ảnh" },
        { id: "terminal-3d", name: "Terminal 3D Tilt", desc: "Góc nghiêng 3D màn hình code/công nghệ có chiều sâu" },
        { id: "macro-lens", name: "Macro Close-up", desc: "Cận cảnh siêu chi tiết bề mặt và chất liệu sản phẩm" },
      ],
    },
    {
      id: "transition",
      name: "Hiệu ứng chuyển cảnh (Transitions)",
      icon: "⚡",
      cards: [
        { id: "glitch-halftone", name: "Glitch Halftone", desc: "Nhiễu hạt halftone truyện tranh năng động" },
        { id: "whip-pan", name: "Whip Pan Blur", desc: "Gạt màn hình tốc độ cao chuyển sang cảnh tiếp theo" },
        { id: "zoom-through", name: "Zoom Through", desc: "Đâm xuyên qua tiêu đề để mở ra phân cảnh mới" },
        { id: "split-reveal", name: "Split Reveal", desc: "Tách đôi khung hình mở sang 2 luồng so sánh" },
      ],
    },
    {
      id: "typography",
      name: "Chữ chuyển động (Kinetic Typo)",
      icon: "✍️",
      cards: [
        { id: "kinetic-pop", name: "Kinetic Pop", desc: "Chữ nảy lò xo theo từng từ đồng bộ với voice" },
        { id: "masked-headline", name: "Masked Reveal", desc: "Tiêu đề trồi lên từ dải màu thương hiệu" },
        { id: "typewriter-glow", name: "Typewriter Glow", desc: "Gõ từng ký tự kèm con trỏ nhấp nháy phát sáng" },
        { id: "stat-counter", name: "Animated Counter", desc: "Số liệu nhảy số tăng dần từ 0 đến mốc thực tế" },
      ],
    },
    {
      id: "opening",
      name: "Mở đầu giật Hook (Hook Openers)",
      icon: "🎯",
      cards: [
        { id: "stop-scroll-badge", name: "Stop-scroll Badge", desc: "Tem cảnh báo giật chú ý trong 1.5 giây đầu" },
        { id: "blueprint-reveal", name: "Blueprint Wireframe", desc: "Lộ diện khung dây kỹ thuật phong cách chuyên gia" },
        { id: "halftone-flash", name: "Comic Action Flash", desc: "Tia chớp truyện tranh và hiệu ứng âm thanh đập mạnh" },
      ],
    },
    {
      id: "outro",
      name: "Kết thúc & Kêu gọi (CTA Endings)",
      icon: "🚀",
      cards: [
        { id: "card-stack-cta", name: "Card Stack CTA", desc: "Bộ thẻ gập xếp lại hiện nút ưu đãi và số liên hệ" },
        { id: "pulse-button", name: "Pulse Action", desc: "Nút bấm phát xung nhịp thôi thúc hành động ngay" },
        { id: "social-dock", name: "Social Dock", desc: "Thanh dock logo kênh mạng xã hội nhã nhặn" },
      ],
    },
  ];
  json(res, 200, { ok: true, categories });
});

route("PUT", /^\/api\/projects\/([a-z0-9-]+)\/scene-shotcard$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const sceneIdx = Number(body.sceneIndex);
  const shotcardId = String(body.shotcardId || "");

  const sbPath = path.join(dir, "data", "storyboard.json");
  if (!existsSync(sbPath)) throw Object.assign(new Error("Chưa có storyboard.json"), { status: 400 });
  const sb = JSON.parse(readFileSync(sbPath, "utf8"));
  if (!Array.isArray(sb.scenes) || !sb.scenes[sceneIdx]) {
    throw Object.assign(new Error("Cảnh không tồn tại"), { status: 400 });
  }

  sb.scenes[sceneIdx].shotcard = shotcardId;
  writeFileSync(sbPath, JSON.stringify(sb, null, 2) + "\n");
  json(res, 200, { ok: true, sceneIndex: sceneIdx, shotcard: shotcardId });
});

/* ------------------------------------------------- [GEMINI-V5] Full Cloned SoKinL Engine & Routes */
// 1. Lấy danh sách 30 Visual Styles + 18 Playbooks từ kho SoKinL
route("GET", /^\/api\/framejam\/catalog$/, async (_req, res) => {
  json(res, 200, listFramejamCatalog());
});
route("GET", /^\/api\/catalog$/, async (_req, res) => {
  json(res, 200, { enabled: true, url: "https://studio.sokinl.io.vn/api/framejam/catalog" });
});

/* --------------------------------- [V12.6] VIDEO MẪU NỘI BỘ — bỏ hẳn iframe YouTube (lỗi 153)
   Video mẫu đã render nằm trong out/g3-samples/<kit>/master-9x16.mp4. Phát trực tiếp bằng
   thẻ <video> (HTTP Range) nên bấm Play là chạy ngay, không phụ thuộc mạng/YouTube. */
const SAMPLE_ROOT = path.join(WORKSPACE, "out", "g3-samples");
// Mẫu kit nằm ngoài out/g3-samples (vd unboxing render tại sokinl-ai/kits/unboxing/out).
const EXTRA_SAMPLE_DIRS = new Map([["unboxing", path.join(WORKSPACE, "sokinl-ai", "kits", "unboxing", "out")]]);
let _sampleCache = { at: 0, data: {} };

function sampleDirFor(kit) {
  return EXTRA_SAMPLE_DIRS.get(kit) || path.join(SAMPLE_ROOT, kit);
}

function buildSampleEntry(kit, dir) {
  let files = [];
  try {
    files = readdirSync(dir);
  } catch {
    return null;
  }
  const masters = sampleMasters(files);
  if (!masters.length) return null;
  const primary = pickSampleMaster(files);
  const mp4Path = path.join(dir, primary.filename);
  let st;
  try {
    st = statSync(mp4Path);
  } catch {
    return null;
  }
  if (!st.size) return null;
  const ver = Math.floor(st.mtimeMs / 1000);
  const jpg = path.join(dir, "poster.jpg");
  return {
    kit,
    entry: {
      // Dạng cũ: 1 URL mp4 + ratio. Bản mới thêm masters[] cho đa tỉ lệ (16:9, 1:1).
      mp4: `/media/samples/${kit}.mp4?v=${ver}`,
      poster: existsSync(jpg) ? `/media/samples/${kit}.jpg?v=${Math.floor(statSync(jpg).mtimeMs / 1000)}` : null,
      bytes: st.size,
      ratio: primary.ratio,
      masters: masters.map((m) => ({
        ratio: m.ratio,
        mp4: `/media/samples/${kit}/${m.filename}?v=${Math.floor(statSync(path.join(dir, m.filename)).mtimeMs / 1000)}`,
      })),
    },
  };
}

function scanKitSamples(force = false) {
  const now = Date.now();
  if (!force && now - _sampleCache.at < 15000) return _sampleCache.data;
  const found = {};
  try {
    for (const kit of readdirSync(SAMPLE_ROOT)) {
      const built = buildSampleEntry(kit, path.join(SAMPLE_ROOT, kit));
      if (built) found[kit] = built.entry;
    }
    for (const [kit, dir] of EXTRA_SAMPLE_DIRS) {
      const built = buildSampleEntry(kit, dir);
      if (built) found[kit] = built.entry;
    }
  } catch {}
  _sampleCache = { at: now, data: found };
  return found;
}
// Nạp được từ thẻ <script> tĩnh: danh sách video mẫu có sẵn, luôn mới (no-store, quét lại 15s).
route("GET", /^\/kit-samples\.js$/, async (_req, res) => {
  res.writeHead(200, { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "no-store" });
  res.end(`window.KIT_SAMPLES = ${JSON.stringify(scanKitSamples())};`);
});
route("GET", /^\/api\/kit-samples$/, async (_req, res) => json(res, 200, scanKitSamples(true)));
// File mẫu đa tỉ lệ: /media/samples/<kit>/<master-9x16|master-16x9|master-1x1>.mp4 và poster.jpg.
route("GET", /^\/media\/samples\/([a-z0-9-]+)\/([a-z0-9.-]+\.(?:mp4|jpg))$/, async (req, res, [kit, filename]) => {
  if (!isValidSampleFile(filename)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("no sample");
    return;
  }
  const file = path.join(sampleDirFor(kit), filename);
  if (!existsSync(file)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("no sample");
    return;
  }
  res.setHeader("Cache-Control", "public, max-age=1800");
  streamFileWithRange(req, res, file);
});
route("GET", /^\/media\/samples\/([a-z0-9-]+)\.(mp4|jpg)$/, async (req, res, [kit, ext]) => {
  const dir = sampleDirFor(kit);
  let file = null;
  if (ext === "jpg") {
    file = path.join(dir, "poster.jpg");
  } else {
    // Dạng URL cũ /media/samples/<kit>.mp4: chọn master đại diện (9:16 trước, rồi 16:9, 1:1).
    try {
      const primary = pickSampleMaster(readdirSync(dir));
      if (primary) file = path.join(dir, primary.filename);
    } catch {}
  }
  if (!file || !existsSync(file)) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("no sample");
    return;
  }
  res.setHeader("Cache-Control", "public, max-age=1800");
  streamFileWithRange(req, res, file);
});
// ETA dựng video từ lịch sử job thành công 14 ngày (.studio/jobs/*.json), cache 10 phút.
let _etaSamplesCache = { at: 0, samples: null };
const _projectKitCache = new Map();
function projectKitOf(projectId) {
  if (!projectId) return null;
  if (_projectKitCache.has(projectId)) return _projectKitCache.get(projectId);
  let kit = null;
  for (const dir of [path.join(WORKSPACE, "work", "studio", projectId), path.join(WORKSPACE, projectId), path.join(WORKSPACE, "kits", projectId)]) {
    try {
      const marker = JSON.parse(readFileSync(path.join(dir, "sokinl-kit.json"), "utf8"));
      if (marker?.kit) {
        kit = String(marker.kit);
        break;
      }
    } catch {}
  }
  _projectKitCache.set(projectId, kit);
  return kit;
}
function collectJobSamples() {
  const now = Date.now();
  if (_etaSamplesCache.samples && now - _etaSamplesCache.at < 10 * 60 * 1000) return _etaSamplesCache.samples;
  const samples = [];
  try {
    for (const entry of readdirSync(journalDir)) {
      if (entry.startsWith(".") || !entry.endsWith(".json")) continue;
      try {
        const job = JSON.parse(readFileSync(path.join(journalDir, entry), "utf8"));
        if (job?.state !== "done" || !job.startedAt || !job.endedAt) continue;
        const start = Date.parse(job.startedAt);
        const end = Date.parse(job.endedAt);
        if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
        const durationSec = (end - start) / 1000;
        if (!(durationSec > 0) || durationSec > 4 * 3600) continue;
        const kit = job.kit || job.meta?.kit || projectKitOf(job.projectId);
        samples.push({ kit: kit ? String(kit) : null, durationSec, endedMs: end });
      } catch {}
    }
  } catch {}
  _etaSamplesCache = { at: now, samples };
  return samples;
}
route("GET", /^\/api\/eta$/, async (req, res) => {
  const u = new URL(req.url, "http://local");
  const kit = String(u.searchParams.get("kit") || "").trim();
  json(res, 200, computeEta(collectJobSamples(), { kit, nowMs: Date.now() }));
});
route("GET", /^\/api\/skill-status$/, async (_req, res) => {
  json(res, 200, { installed: true, version: 7, upToDate: true });
});
route("GET", /^\/api\/update$/, async (_req, res) => {
  json(res, 200, { current: "0.7.0", latest: "0.7.0", updateAvailable: false });
});

// 2. Native SoKinL Presets (30 Styles) & Playbooks (18 Playbooks) routes
route("GET", /^\/api\/presets$/, async (req, res) => {
  const u = new URL(req.url, "http://local");
  const mood = u.searchParams.get("mood") || "";
  const pacing = u.searchParams.get("pacing") || "";
  const format = u.searchParams.get("format") || "";
  const q = (u.searchParams.get("q") || "").trim().toLowerCase();
  const { styles } = listFramejamCatalog();
  const filtered = styles.filter((s) => {
    if (mood && !(s.mood || []).some((m) => String(m).toLowerCase() === mood.toLowerCase())) return false;
    if (pacing && s.pacing !== pacing) return false;
    if (format && s.format !== format) return false;
    if (q) {
      const hay = [s.name, s.tagline, s.description, ...(s.mood || [])].join(" ").toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  json(res, 200, { presets: filtered });
});
route("GET", /^\/api\/presets\/([^/]+)$/, async (_req, res, [id]) => {
  const { styles } = listFramejamCatalog();
  const found = styles.find((s) => s.id === id);
  if (!found) return json(res, 404, { error: "Preset not found" });
  json(res, 200, { preset: found, files: found.templateFiles || [] });
});
route("GET", /^\/api\/playbooks$/, async (req, res) => {
  const u = new URL(req.url, "http://local");
  const q = (u.searchParams.get("q") || "").trim().toLowerCase();
  const { playbooks } = listFramejamCatalog();
  const filtered = q
    ? playbooks.filter((p) => [p.name, p.tagline, p.description, p.get, ...(p.bring || [])].join(" ").toLowerCase().includes(q))
    : playbooks;
  json(res, 200, { playbooks: filtered });
});
route("GET", /^\/api\/playbooks\/([^/]+)$/, async (_req, res, [id]) => {
  const { playbooks } = listFramejamCatalog();
  const found = playbooks.find((p) => p.id === id);
  if (!found) return json(res, 404, { error: "Playbook not found" });
  json(res, 200, { playbook: found });
});


function resolveTargetDirOrId(id) {
  const raw = String(id || "").trim();
  if (!raw) return id;
  if (raw.startsWith("rev_")) {
    // Alias tiện dụng: /review/rev_<projectId> — nếu phần sau rev_ đúng là projectId trong workspace
    // thì mở trình dựng SoKinL AI theo chính project đó thay vì báo "This project isn't here".
    const suffix = raw.slice(4);
    if (/^[a-z0-9][a-z0-9-]{0,80}$/.test(suffix)) {
      try {
        const dir = safeProjectDir(suffix);
        if (existsSync(dir)) return dir;
      } catch {}
    }
    return id;
  }
  try {
    return safeProjectDir(id);
  } catch {
    return id;
  }
}

async function triggerFramejamRevisionJob(projectDir, body = {}, clientId = null) {
  if (!projectDir || !existsSync(projectDir)) return null;
  const applied = applySceneEditsAndPin(projectDir, body);
  if (body.rebuild === false || body.autoBuild === false) return { applied, job: null };

  // Tìm projectId hợp lệ cho projectDir
  let projId = path.basename(projectDir);
  let detail = null;
  try {
    detail = projectDetail(projId);
  } catch {
    const all = listProjects();
    const hit = all.find((p) => p.dir && path.resolve(p.dir) === path.resolve(projectDir));
    if (hit) {
      projId = hit.id;
      detail = projectDetail(projId);
    }
  }
  if (!detail) return { applied, job: null };
  const kit = KITS[detail.kit];
  if (!kit) return { applied, job: null };
  if (applied.voiceChanged) invalidateVoice(projectDir);
  await ensureProjectBasics(projectDir, detail.kit);

  const files = new Set(projectDetail(projId).files);
  const allSteps = resolveKitSteps(kit, files, { voiceOn: Boolean(detail.voiceOn), dir: projectDir });
  const renderStep = allSteps.find((s) => s.id === "render");
  const timelineStep = allSteps.find((s) => ["timeline", "build", "sync", "beats"].includes(s.id));
  const deliverStep = allSteps.find((s) => s.id === "deliver") || {
    id: "deliver",
    label: "Đóng gói out/ & lưu Version mới (v2, v3...)",
    custom: "deliver",
  };

  const hasExistingTimeline = existsSync(path.join(projectDir, "data", "timeline.json"));
  const fastRebuild = !applied.voiceChanged && hasExistingTimeline && Boolean(renderStep);
  const steps = fastRebuild
    ? [
        ...(timelineStep ? [timelineStep] : []),
        { ...renderStep, cmd: renderStep.cmd.replace(/\s*--require-review/g, ""), label: "Render nhanh Version mới (giữ nguyên giọng đọc)" },
        deliverStep,
      ]
    : [
        ...allSteps.filter((s) => !["render", "deliver", "gateA", "gateB"].includes(s.id)),
        ...(renderStep ? [{ ...renderStep, cmd: renderStep.cmd.replace(/\s*--require-review/g, ""), label: "Render Version mới" }] : []),
        deliverStep,
      ];

  const job = runner.create({
    projectId: projId,
    projectDir,
    action: fastRebuild ? "fast-revise" : "revise-build",
    steps,
    meta: { clientId, kit: detail.kit, note: body.note || body.message || "Finish review — Tự động dựng Version mới" },
  });
  return { applied, fastRebuild, job: formatJobForResponse(job), steps: job.steps, projectId: projId };
}

// 3. Native SoKinL Reviews API (/api/reviews & /api/projects/:id/framejam/*)
// Danh sách review cho người dùng: bỏ review của phòng thử nghiệm (qc1000/fixture/probe)
// và review mồ côi (project đã bị dọn) để danh sách Projects sạch, không lộ rác nội bộ.
const TEST_ARTIFACT_RE = /\b(qc-?1000|fixture|probe|leak|smoke-?test)\b/i;
route("GET", /^\/api\/reviews$/, async (_req, res) => {
  const list = listAllFramejamReviews(WORKSPACE).filter((r) => {
    const t = String(r.title || "");
    if (TEST_ARTIFACT_RE.test(t)) return false;
    // review trỏ tới project đã bị xoá khỏi đĩa thì ẩn
    const pid = String(r.projectId || "");
    if (pid && /^[a-z0-9][a-z0-9-]{0,80}$/.test(pid)) {
      try {
        return existsSync(safeProjectDir(pid));
      } catch {
        return false;
      }
    }
    return true;
  });
  json(res, 200, list);
});
route("GET", /^\/api\/reviews\/([^/]+)$/, async (req, res, [id]) => {
  const u = new URL(req.url, "http://local");
  const mode = u.searchParams.get("mode") === "storyboard" ? "storyboard" : "video";
  const target = resolveTargetDirOrId(id);
  const rev = getFramejamReviewDetail(target, WORKSPACE, mode);
  if (!rev) return json(res, 404, { error: `Review not found: ${id}` });
  json(res, 200, rev);
});
route("GET", /^\/api\/reviews\/([^/]+)\/poster$/, async (req, res, [id]) => {
  const ctx = resolveFramejamReviewContext(resolveTargetDirOrId(id), WORKSPACE, "video");
  if (!ctx || !ctx.review) {
    res.writeHead(404);
    res.end("Review not found");
    return;
  }
  const latest = (ctx.review.versions || []).at(-1) || { number: 1 };
  if (latest.panels?.length) {
    const pFile = resolveFramejamVersionPanelFile(id, latest.number, 1, WORKSPACE);
    return streamFileWithRange(req, res, pFile);
  }
  if (ctx.projectDir) {
    const posterCand = [path.join(ctx.projectDir, "out", "poster.jpg"), path.join(ctx.projectDir, "renders", "cover.png")].find((p) => existsSync(p));
    if (posterCand) return streamFileWithRange(req, res, posterCand);
  }
  const vFile = resolveFramejamVersionVideoFile(id, latest.number, WORKSPACE);
  if (vFile) {
    const jpeg = await extractFrameThumbnail(vFile, 1.0);
    if (jpeg) {
      res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "no-cache" });
      res.end(jpeg);
      return;
    }
  }
  res.writeHead(404);
  res.end("No poster");
});
// Giữ phiên tạm khi tab SoKinL AI còn mở: đẩy hạn ephemeral của project về sau (TTL trượt)
route("POST", /^\/api\/reviews\/([^/]+)\/keepalive$/, async (_req, res, [id]) => {
  const target = resolveTargetDirOrId(id);
  let projectId = null;
  try {
    const ctx = resolveFramejamReviewContext(target, WORKSPACE, "video");
    if (ctx && ctx.projectDir) projectId = path.basename(ctx.projectDir);
  } catch {}
  const name = projectId || (String(id).startsWith("rev_") ? String(id).slice(4) : String(id));
  try {
    const pdir = path.join(WORKSPACE, name);
    if (existsSync(pdir) && statSync(pdir).isDirectory()) touchEphemeralProject(name);
  } catch {}
  json(res, 200, { ok: true, projectId: name, keptUntil: Date.now() + 2 * 60 * 60 * 1000 });
});

route("GET", /^\/api\/reviews\/([^/]+)\/events$/, async (req, res, [id]) => {
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
  });
  const getFp = () => {
    const rev = getFramejamReviewDetail(id, WORKSPACE, "video");
    return rev ? `${rev.updatedAt}:${(rev.comments || []).length}:${(rev.versions || []).length}` : "0";
  };
  let last = getFp();
  res.write(`event: ready\ndata: ${last}\n\n`);
  const timer = setInterval(() => {
    const cur = getFp();
    if (cur !== last) {
      last = cur;
      res.write(`event: changed\ndata: ${cur}\n\n`);
    }
  }, 1000);
  req.on("close", () => clearInterval(timer));
});

// Thêm comment (Pin / Range / Time / Panel / WholeVideo / Transcript selection)
route("POST", /^\/api\/reviews\/([^/]+)\/comments$/, async (req, res, [id]) => {
  const body = await readJsonBody(req);
  const comment = await addFramejamComment(resolveTargetDirOrId(id), body, WORKSPACE);
  json(res, 201, comment);
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/comments$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const comment = await addFramejamComment(dir, body, WORKSPACE);
  json(res, 201, { ok: true, comment, versions: getProjectVersionsPayload(dir) });
});

// Sửa comment (PATCH / PUT / POST)
const handleUpdateComment = async (req, res, [id, cid]) => {
  const body = await readJsonBody(req);
  const target = resolveTargetDirOrId(id);
  const updated = updateFramejamComment(target, cid, body, WORKSPACE);
  json(res, 200, updated);
};
route("PATCH", /^\/api\/reviews\/([^/]+)\/comments\/([^/]+)$/, handleUpdateComment);
route("PUT", /^\/api\/reviews\/([^/]+)\/comments\/([^/]+)$/, handleUpdateComment);
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/comments\/([^/]+)$/, async (req, res, [id, cid]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  if (body._action === "delete") {
    const del = deleteFramejamComment(dir, cid, WORKSPACE);
    return json(res, 200, { ...del, versions: getProjectVersionsPayload(dir) });
  }
  const updated = updateFramejamComment(dir, cid, body, WORKSPACE);
  json(res, 200, { ok: true, comment: updated, versions: getProjectVersionsPayload(dir) });
});

// Xoá comment
route("DELETE", /^\/api\/reviews\/([^/]+)\/comments\/([^/]+)$/, async (_req, res, [id, cid]) => {
  const target = resolveTargetDirOrId(id);
  json(res, 200, deleteFramejamComment(target, cid, WORKSPACE));
});
route("DELETE", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/comments\/([^/]+)$/, async (_req, res, [id, cid]) => {
  const dir = safeProjectDir(id);
  const del = deleteFramejamComment(dir, cid, WORKSPACE);
  json(res, 200, { ...del, versions: getProjectVersionsPayload(dir) });
});

// Submit ("Finish review") & Reopen ("Edit comments") — Tự động áp dụng nhận xét & kích hoạt dựng Version mới chuẩn SoKinL AI!
route("POST", /^\/api\/reviews\/([^/]+)\/submit$/, async (req, res, [id]) => {
  const body = await readJsonBody(req).catch(() => ({}));
  const target = resolveTargetDirOrId(id);
  const resSubmit = submitFramejamReview(target, { ...body, allowEmpty: true }, WORKSPACE);
  const ctx = resolveFramejamReviewContext(target, WORKSPACE, body.mode === "storyboard" ? "storyboard" : "video");
  let revJob = null;
  if (ctx?.projectDir && body.autoBuild !== false) {
    try {
      revJob = await triggerFramejamRevisionJob(ctx.projectDir, body, req.clientId);
    } catch {}
  }
  json(res, 200, {
    ...resSubmit,
    ...(revJob ? { job: revJob.job, steps: revJob.steps, fastRebuild: revJob.fastRebuild, projectId: revJob.projectId } : {}),
  });
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/submit$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req).catch(() => ({}));
  const resSubmit = submitFramejamReview(dir, { ...body, allowEmpty: true }, WORKSPACE);
  let revJob = null;
  if (body.autoBuild !== false) {
    try {
      revJob = await triggerFramejamRevisionJob(dir, body, req.clientId);
    } catch {}
  }
  json(res, 200, {
    ...resSubmit,
    ...(revJob ? { job: revJob.job, steps: revJob.steps, fastRebuild: revJob.fastRebuild } : {}),
    versions: getProjectVersionsPayload(dir),
  });
});

route("POST", /^\/api\/reviews\/([^/]+)\/reopen$/, async (req, res, [id]) => {
  const body = await readJsonBody(req).catch(() => ({}));
  const target = resolveTargetDirOrId(id);
  json(res, 200, reopenFramejamReview(target, body, WORKSPACE));
});
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/reopen$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req).catch(() => ({}));
  const resReopen = reopenFramejamReview(dir, body, WORKSPACE);
  json(res, 200, { ...resReopen, versions: getProjectVersionsPayload(dir) });
});

// Xuất Markdown Prompt chuẩn SoKinL AI ("Copy comments as text")
route("GET", /^\/api\/reviews\/([^/]+)\/prompt$/, async (req, res, [id]) => {
  const u = new URL(req.url, "http://local");
  const version = Number(u.searchParams.get("version")) || undefined;
  const mode = u.searchParams.get("mode") === "storyboard" ? "storyboard" : "video";
  const target = resolveTargetDirOrId(id);
  const text = generateFramejamFeedbackPrompt(target, { version, mode, baseUrl: "https://studio.sokinl.io.vn" }, WORKSPACE);
  res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" });
  res.end(text);
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/prompt$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const u = new URL(req.url, "http://local");
  const version = Number(u.searchParams.get("version")) || undefined;
  const mode = u.searchParams.get("mode") === "storyboard" ? "storyboard" : "video";
  const prompt = generateFramejamFeedbackPrompt(dir, { version, mode, baseUrl: "https://studio.sokinl.io.vn" }, WORKSPACE);
  json(res, 200, { ok: true, prompt });
});

// Phục vụ ảnh Thumbnail có chấm ghim của comment
route("GET", /^\/api\/reviews\/([^/]+)\/thumbs\/([^/]+)$/, async (req, res, [id, fileName]) => {
  const target = resolveTargetDirOrId(id);
  const file = resolveFramejamThumbFile(target, fileName, WORKSPACE);
  streamFileWithRange(req, res, file);
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/thumbs\/([^/]+)$/, async (req, res, [id, fileName]) => {
  const dir = safeProjectDir(id);
  const file = resolveFramejamThumbFile(dir, fileName, WORKSPACE);
  streamFileWithRange(req, res, file);
});

// Phục vụ Video, Transcript, Transcription, Download và Storyboard Panels theo từng Version n
route("GET", /^\/api\/reviews\/([^/]+)\/versions\/(\d+)\/video$/, async (req, res, [id, n]) => {
  const target = resolveTargetDirOrId(id);
  const file = resolveFramejamVersionVideoFile(target, Number(n), WORKSPACE);
  streamFileWithRange(req, res, file);
});
route("GET", /^\/api\/reviews\/([^/]+)\/versions\/(\d+)\/transcript$/, async (_req, res, [id, n]) => {
  const target = resolveTargetDirOrId(id);
  const tr = getFramejamVersionTranscript(target, Number(n), WORKSPACE);
  if (!tr || !Array.isArray(tr.words) || !tr.words.length) {
    return json(res, 404, { error: "This version has no transcript" });
  }
  json(res, 200, tr);
});
route("GET", /^\/api\/reviews\/([^/]+)\/versions\/(\d+)\/transcription$/, async (_req, res, [id, n]) => {
  const target = resolveTargetDirOrId(id);
  const tr = getFramejamVersionTranscript(target, Number(n), WORKSPACE);
  if (tr && Array.isArray(tr.words) && tr.words.length) {
    return json(res, 200, { state: "done", local: false });
  }
  json(res, 200, { state: "ready" });
});
route("POST", /^\/api\/reviews\/([^/]+)\/versions\/(\d+)\/transcription$/, async (_req, res, [id, n]) => {
  const target = resolveTargetDirOrId(id);
  const tr = getFramejamVersionTranscript(target, Number(n), WORKSPACE);
  json(res, 200, { state: tr?.words?.length ? "done" : "ready", transcript: tr });
});
route("POST", /^\/api\/reviews\/([^/]+)\/versions\/(\d+)\/download$/, async (_req, res, [id, n]) => {
  const target = resolveTargetDirOrId(id);
  const file = resolveFramejamVersionVideoFile(target, Number(n), WORKSPACE);
  if (!file) return json(res, 404, { error: "This version has no rendered video" });
  json(res, 200, { path: file, chosen: false });
});
route("GET", /^\/api\/reviews\/([^/]+)\/versions\/(\d+)\/panels\/(\d+)$/, async (req, res, [id, n, panel]) => {
  const target = resolveTargetDirOrId(id);
  const file = resolveFramejamVersionPanelFile(target, Number(n), Number(panel), WORKSPACE);
  streamFileWithRange(req, res, file);
});
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/panels\/(\d+)$/, async (req, res, [id, panel]) => {
  const dir = safeProjectDir(id);
  const u = new URL(req.url, "http://local");
  const ver = Number(u.searchParams.get("version")) || 1;
  const file = resolveFramejamVersionPanelFile(dir, ver, Number(panel), WORKSPACE);
  streamFileWithRange(req, res, file);
});

// Picks API
route("GET", /^\/api\/picks\/active$/, async (_req, res) => {
  json(res, 200, { pick: null });
});

// Mở project trong SoKinL Review (mode: "video" | "storyboard") — nay trả về cả link nội bộ trên chính Kit Studio (/review/:id)
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/open$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const mode = body.mode === "storyboard" ? "storyboard" : "video";
  let result;
  try {
    result = mode === "storyboard"
      ? openStoryboardInFramejam(dir)
      : openVideoInFramejam(dir, { label: body.label || undefined, allowDraft: false });
  } catch (err) {
    return json(res, 400, { ok: false, error: err?.message || "Project chưa có video MP4 thật" });
  }
  const revId = mode === "storyboard" ? result.storyboardReviewId : result.videoReviewId;
  json(res, result.ok ? 200 : 400, {
    ...result,
    reviewId: revId,
    embeddedUrl: `/review/${revId}`,
  });
});

// Đọc phản hồi theo mốc thời gian (Timestamped / Pinned Feedback) từ SoKinL Review
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/feedback$/, async (_req, res, [id]) => {
  const dir = safeProjectDir(id);
  json(res, 200, pullAndApplyFramejamFeedback(dir, { applyToScript: false }));
});

// Áp dụng trực tiếp phản hồi từ SoKinL Review hoặc Style/Playbook vào kịch bản & brand.json của project
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/framejam\/apply$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  const out = {};
  if (body.styleId || body.playbookId) {
    out.style = applyFramejamStyleToProject(dir, { styleId: body.styleId, playbookId: body.playbookId });
  }
  if (body.applyFeedback !== false) {
    out.feedback = applyAllFramejamCommentsToProject(dir, body);
  }
  json(res, 200, { ok: true, ...out, versions: getProjectVersionsPayload(dir) });
});

// Lấy danh sách Version (v1, v2, v3...), biến thể Hook A/B/C, danh sách cảnh, transcript & toàn bộ comments
route("GET", /^\/api\/projects\/([a-z0-9-]+)\/versions$/, async (_req, res, [id]) => {
  const dir = safeProjectDir(id);
  json(res, 200, getProjectVersionsPayload(dir));
});

// Sửa trực tiếp từng cảnh / áp dụng toàn bộ comments SoKinL AI (Pin, Range, Transcript, Storyboard, WholeVideo, Style) và xuất Version mới (v2, v3...)
route("POST", /^\/api\/projects\/([a-z0-9-]+)\/versions\/revise$/, async (req, res, [id]) => {
  const dir = safeProjectDir(id);
  const body = await readJsonBody(req);
  if (body.submitReview) {
    try { submitFramejamReview(dir, { message: body.note, allowEmpty: true }, WORKSPACE); } catch {}
  }
  const applied = applySceneEditsAndPin(dir, body);
  if (body.rebuild === false) {
    return json(res, 200, { ok: true, ...applied, versions: getProjectVersionsPayload(dir) });
  }
  const detail = projectDetail(id);
  const kit = KITS[detail.kit];
  if (!kit) throw Object.assign(new Error("kit không có"), { status: 400 });
  if (applied.voiceChanged) invalidateVoice(dir);
  await ensureProjectBasics(dir, detail.kit);

  const files = new Set(projectDetail(id).files);
  const all = resolveKitSteps(kit, files, { voiceOn: Boolean(detail.voiceOn), dir });
  const renderStep = all.find((s) => s.id === "render");
  const timelineStep = all.find((s) => ["timeline", "build", "sync", "beats"].includes(s.id));
  const deliverStep = all.find((s) => s.id === "deliver") || {
    id: "deliver",
    label: "Đóng gói out/ & lưu Version mới (v2, v3...)",
    custom: "deliver",
  };

  // Nếu chỉ sửa chữ trên hình / chuyển cảnh / tâm zoom / style mà KHÔNG đổi lời đọc, bỏ qua bước thu âm & align để xuất bản mới siêu tốc!
  const hasExistingTimeline = existsSync(path.join(dir, "data", "timeline.json"));
  const fastRebuild = !applied.voiceChanged && hasExistingTimeline && Boolean(renderStep);
  const steps = fastRebuild
    ? [
        ...(timelineStep ? [timelineStep] : []),
        { ...renderStep, cmd: renderStep.cmd.replace(/\s*--require-review/g, ""), label: "Render nhanh Version mới (giữ nguyên giọng đọc)" },
        deliverStep,
      ]
    : [
        ...all.filter((s) => !["render", "deliver", "gateA", "gateB"].includes(s.id)),
        ...(renderStep ? [{ ...renderStep, cmd: renderStep.cmd.replace(/\s*--require-review/g, ""), label: "Render Version mới" }] : []),
        deliverStep,
      ];

  const job = runner.create({
    projectId: id,
    projectDir: dir,
    action: fastRebuild ? "fast-revise" : "revise-build",
    steps,
    meta: { clientId: req.clientId, kit: detail.kit, note: body.note || "Sửa theo version SoKinL AI" },
  });
  json(res, 201, { ok: true, ...applied, fastRebuild, job: formatJobForResponse(job), steps: job.steps });
});

// Phục vụ trực tiếp SPA gốc của SoKinL AI tại /review/:id, /pick/:id, /styles, /playbooks ngay trên cổng của Kit Studio
route("GET", /^\/(?:review\/[^/]+|pick\/[^/]+|styles|playbooks)$/, async (req, res) => {
  const fjIndex = path.join(WEB_DIR, "sokinl-dist", "index.html");
  streamFileWithRange(req, res, fjIndex);
});

/* ------------------------------------------------- [BIG UPDATE v12] KIT PLAYBOOKS/STYLES, CLIENT VAULT & MCP SERVER */
// 1. Lấy trọn bộ Playbooks, Styles và Thẻ Ý Tưởng Tức Thì (Ideation Cards) riêng của từng Kit
route("GET", /^\/api\/kits\/([a-z0-9-]+)\/playbooks-styles$/, async (req, res, [kitId]) => {
  const u = new URL(req.url, "http://local");
  const topic = u.searchParams.get("topic") || "";
  json(res, 200, getKitPlaybooksAndStylesBundle(kitId, topic));
});

// 2. Tạo nhanh 3 phương án Ý tưởng + Hook + Gợi ý Playbook/Style cho người dùng chưa biết bắt đầu từ đâu
route("POST", /^\/api\/ideate$/, async (req, res) => {
  const body = await readJsonBody(req);
  const kitId = String(body.kitId || body.kit || "farm");
  const topic = String(body.topic || body.prompt || "");
  json(res, 200, getKitPlaybooksAndStylesBundle(kitId, topic));
});

// 3. Client-Owned Storage Vault API (Lưu về Máy tính / Laptop / Điện thoại / Cloud riêng, giải phóng Mac mini)
route("GET", /^\/api\/vault\/snapshot\/([a-zA-Z0-9_-]+)$/, async (_req, res, [id]) => {
  // Project đã bị dọn khỏi Mac mini (hết TTL / người dùng bấm xoá) -> 404 để client biết
  // mà re-hydrate từ IndexedDB hay thư mục trên máy họ, thay vì lỗi 500.
  try {
    const snapshot = buildClientVaultSnapshot(id, WORKSPACE);
    json(res, 200, { ok: true, snapshot });
  } catch (err) {
    json(res, 404, {
      ok: false,
      projectId: id,
      error: err.message,
      hint: "Project không còn trong vùng đệm tạm — mở lại từ bản lưu trên máy bạn.",
    });
  }
});

route("GET", /^\/api\/vault\/export\/([a-zA-Z0-9_-]+)\.zip$/, async (req, res, [id]) => {
  // QC-1000 TC-0077: project không tồn tại phải 404, không rơi vào catch chung thành 500.
  try {
    safeProjectDir(id);
  } catch {
    return json(res, 404, {
      ok: false,
      projectId: id,
      error: `Project ${id} không tồn tại.`,
      hint: "Project đã bị dọn khỏi Mac mini — mở lại từ bản lưu trên máy bạn.",
    });
  }
  let zipInfo;
  try {
    zipInfo = createPortableProjectZip(id, WORKSPACE);
  } catch (err) {
    return json(res, 404, { ok: false, projectId: id, error: err.message });
  }
  // QC-1000 TC-0084: gói zip tạm trong /tmp phải được dọn sau khi stream xong,
  // nếu không mỗi lần export lại để lại một gói trên ổ Mac mini.
  let cleaned = false;
  const cleanupZip = () => {
    if (cleaned) return;
    cleaned = true;
    try {
      unlinkSync(zipInfo.zipPath);
    } catch {
      /* file đã bị dọn ở chỗ khác thì thôi */
    }
  };
  res.on("finish", cleanupZip);
  res.on("close", cleanupZip);
  streamFileWithRange(req, res, zipInfo.zipPath, zipInfo.filename);
});

route("POST", /^\/api\/vault\/import$/, async (req, res) => {
  const body = await readJsonBody(req, 32 * 1024 * 1024, "Gói dữ liệu Project quá lớn");
  const snapshot = body.snapshot || body;
  const restored = restoreProjectFromClientSnapshot(snapshot, WORKSPACE);
  invalidateProjectList?.();
  json(res, 201, restored);
});

route("POST", /^\/api\/vault\/purge\/([a-zA-Z0-9_-]+)$/, async (req, res, [id]) => {
  // Vá 16/12/2026: trước đây xoá thẳng <WORKSPACE>/<id> cho mọi người (vd id "tools" → mất thư mục tools).
  // Nay chỉ xoá dự án Studio trong work/studio/<id>, và chỉ khi người gọi là chủ (intake.clientId).
  if (!/^[a-z0-9][a-z0-9-]{0,80}$/.test(id)) return json(res, 400, { ok: false, error: "project id không hợp lệ" });
  const studioRoot = path.join(WORKSPACE, "work", "studio");
  const intake = readJsonSafe(path.join(studioRoot, id, "data", "intake.json"), null);
  if (!intake?.clientId || !req.clientId || intake.clientId !== req.clientId) {
    return json(res, 404, { ok: false, error: "not found" });
  }
  const out = purgeProjectFromServerDisk(id, studioRoot);
  invalidateProjectList?.();
  json(res, out.ok ? 200 : 400, out);
});

// 4. Dual Architecture: HTTP MCP Endpoint (/mcp & /api/mcp) cho Claude, Cursor, Codex, DSH, Gemini
// QC-1000 TC-0102: `stdioCommand` cũ ghép APP_DIR tuyệt đối của Mac mini — chỉ nêu đường dẫn tương đối.
route("GET", /^\/(?:api\/)?mcp$/, async (_req, res) => {
  json(res, 200, {
    ok: true,
    serverInfo: MCP_SERVER_INFO,
    tools: MCP_TOOLS,
    stdioCommand: `node ${path.posix.join("sokinl-ai", "app", "mcp-server.mjs")}`,
    httpEndpoint: "https://studio.sokinl.io.vn/mcp",
  });
});

route("POST", /^\/(?:api\/)?mcp$/, async (req, res) => {
  const body = await readJsonBody(req, 16 * 1024 * 1024);
  const rpcRes = await handleMcpJsonRpc(body);
  json(res, 200, rpcRes || { jsonrpc: "2.0", result: {} });
});

// Tự động quét & giải phóng các Project tạm thời đã hết hạn trên Mac mini mỗi 5 phút.
// SMOKE_MODE: instance thử không được xoá project tạm của bản live đang chạy.
if (!SMOKE_MODE) {
  setInterval(() => {
    try {
      sweepExpiredEphemeralProjects(WORKSPACE);
    } catch {}
  }, 5 * 60 * 1000).unref();
}

/* ---------------------------------------------------------------- server */
function sendNotFound(req, res) {
  // Request điều hướng trang (Accept text/html, không /api/) → trang 404 có giao diện.
  const pageFile = path.join(WEB_DIR, "404.html");
  if (wantsHtmlPage(req) && existsSync(pageFile)) {
    const enc = chooseEncoding(req.headers["accept-encoding"], ".html");
    const raw = readFileSync(pageFile);
    const body = enc ? compressBuffer(raw, enc) : raw;
    const headers = {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Length": String(body.length),
    };
    if (enc) {
      headers["Content-Encoding"] = enc;
      headers["Vary"] = "Accept-Encoding";
    }
    res.writeHead(404, headers);
    res.end(req.method === "HEAD" ? undefined : body);
    return;
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
}

const server = http.createServer(async (req, res) => {
  res.sokinlAcceptEncoding = req.headers["accept-encoding"] || "";
  // Baseline security headers (áp cho mọi response, kể cả /login và 404)
  res.setHeader("Strict-Transport-Security", "max-age=15552000; includeSubDomains");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  try {
    let clientId = getCookie(req, "sokinl_client");
    if (!clientId) {
      clientId = randomUUID();
      res.setHeader("Set-Cookie", `sokinl_client=${clientId}; Path=/; Max-Age=31536000; SameSite=Lax; HttpOnly; Secure`);
    }
    req.clientId = clientId;

    const reqHost = (req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
    if (reqHost.startsWith("editor.kimminso.com") || reqHost.startsWith("editor.")) {
      const dest = `https://studio.sokinl.io.vn${req.url}`;
      res.writeHead(301, {
        Location: dest,
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      });
      res.end(`Đang chuyển hướng sang https://studio.sokinl.io.vn`);
      return;
    }
    if (await accessGate(req, res)) return;
    const url = new URL(req.url, "http://local");
    const pathname = url.pathname;

    // Rate limiting theo IP cho /api/*
    // Bỏ qua: GET file tĩnh, /health, mọi .../stream (SSE), /login
    const isStatic = (req.method === "GET" || req.method === "HEAD") && !pathname.startsWith("/api/");
    const isHealth = pathname === "/health" || pathname === "/api/health";
    const isLogin = pathname === "/login";
    const isStream = pathname.endsWith("/stream");

    if (!isStatic && !isHealth && !isLogin && !isStream && pathname.startsWith("/api/")) {
      const ip = clientIp(req);

      // Đường đắt (heavy routes):
      let heavyKey = null;
      let heavyLimit = RL_HEAVY_MAX;
      if (req.method === "POST") {
        if (/^\/api\/quickstart\/?$/.test(pathname)) {
          heavyKey = `heavy:quickstart:${ip}`;
          heavyLimit = RL_HEAVY_MAX;
        } else if (/^\/api\/projects\/?$/.test(pathname)) {
          heavyKey = `heavy:projects:${ip}`;
          heavyLimit = RL_HEAVY_MAX;
        } else if (/^\/api\/projects\/[a-z0-9-]+\/(?:run|auto-build)\/?$/.test(pathname)) {
          heavyKey = `heavy:run_build:${ip}`;
          heavyLimit = RL_HEAVY_MAX;
        } else if (/^\/api\/projects\/[a-z0-9-]+\/raw\/.+$/.test(pathname)) {
          heavyKey = `heavy:raw:${ip}`;
          heavyLimit = RL_RAW_MAX;
        }
      }

      if (heavyKey) {
        const hRes = rateLimiter.check(heavyKey, 1, heavyLimit);
        if (!hRes.ok) {
          const sec = hRes.retryAfterSec;
          return json(
            res,
            429,
            {
              error: {
                code: "rate_limited",
                message: `Bạn thao tác quá nhanh, chờ ${sec} giây rồi thử lại.`,
                retryAfterSec: sec,
              },
            },
            { "Retry-After": String(sec) }
          );
        }
      }

      // Hạn mức chung /api/*
      const apiRes = rateLimiter.check(`api:${ip}`, 1, RL_MAX);
      if (!apiRes.ok) {
        const sec = apiRes.retryAfterSec;
        return json(
          res,
          429,
          {
            error: {
              code: "rate_limited",
              message: `Bạn thao tác quá nhanh, chờ ${sec} giây rồi thử lại.`,
              retryAfterSec: sec,
            },
          },
          { "Retry-After": String(sec) }
        );
      }
    }

    if (guard(req, res, {
      readIntake: (id) => { try { return readJsonSafe(path.join(safeProjectDir(id), "data", "intake.json"), null); } catch { return null; } },
      projectOfJob: (jid) => runner.get(jid)?.projectId || null, // cả job chỉ còn trong nhật ký sau khi khởi động lại
      isSampleId: (id) => { try { const dir = safeProjectDir(id); if (readJsonSafe(path.join(dir, "data", "intake.json"), null)?.clientId) return false; if (/^(test5|demo|kit)-/.test(id)) return true; return !!readJsonSafe(path.join(dir, "data", "quality.json"), null)?.mode?.includes?.("sample"); } catch { return /^(test5|demo|kit)-/.test(id); } },
    })) return;
    for (const r of routes) {
      if (r.method !== req.method) continue;
      const m = r.pattern.exec(url.pathname);
      if (!m) continue;
      await r.handler(req, res, m.slice(1).map(decodeURIComponent));
      return;
    }
    // static
    let rel = decodeURIComponent(url.pathname);
    // Trang chủ đổi được lúc chạy (data/site.json), mặc định vẫn màn chọn kiểu cũ.
    if (rel === "/" || rel === "") rel = homePageResolver();
    const file = path.join(WEB_DIR, path.normalize(rel).replace(/^[/\\]+/, ""));
    if (!file.startsWith(WEB_DIR + path.sep) || !existsSync(file)) {
      sendNotFound(req, res);
      return;
    }
    // Cache: HTML luôn no-store (sửa là thấy ngay); CSS/JS/icon có ?v=<hash> thì cache vĩnh viễn.
    // Bust cache: đổi nội dung file -> hash trong ?v= đổi -> URL mới.
    const extStatic = path.extname(file).toLowerCase();
    const versioned = url.searchParams.has("v");
    const immutable = versioned && [".css", ".js", ".png", ".svg", ".webp", ".woff2"].includes(extStatic);
    const baseHeaders = {
      "Content-Type": MIME[extStatic] || "application/octet-stream",
      "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-store",
    };
    if (req.method === "HEAD") {
      res.writeHead(200, baseHeaders);
      res.end();
      return;
    }
    // File tĩnh dạng chữ: nén br (ưu tiên) / gzip, cache RAM theo path+mtime+encoding (trần 30 MB).
    // Không nén response Range (video/audio) — trình duyệt cần byte offset thật.
    const enc = req.headers.range ? null : chooseEncoding(req.headers["accept-encoding"], extStatic);
    if (enc) {
      const st = statSync(file);
      const cacheKey = CompressionCache.key(file, st.mtimeMs, enc);
      let buf = compressionCache.get(cacheKey);
      if (!buf) {
        buf = compressBuffer(readFileSync(file), enc);
        compressionCache.set(cacheKey, buf);
      }
      res.writeHead(200, {
        ...baseHeaders,
        "Content-Encoding": enc,
        Vary: "Accept-Encoding",
        "Content-Length": String(buf.length),
      });
      res.end(buf);
      return;
    }
    res.writeHead(200, baseHeaders);
    createReadStream(file).pipe(res);
  } catch (err) {
    if (err?.code === "queue_full" || err?.code === "client_busy") {
      res.setHeader("Retry-After", "60");
      if (!res.headersSent) {
        json(res, 429, {
          error: {
            code: err.code,
            message: err.message,
            retryAfterSec: 60,
          },
        });
      }
      return;
    }
    const status = err?.status || 500;
    if (!res.headersSent) json(res, status, { error: err?.message || String(err) });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`\n  SoKinL AI → http://${HOST}:${PORT}\n  workspace: ${WORKSPACE}\n  access: ${ACCESS_TOKEN ? "passcode on (/login)" : "open (no SOKINL_ACCESS_TOKEN)"}\n`);
});
