#!/usr/bin/env node
// tools/run-flow-assets.mjs — CLI thực thi kế hoạch sinh tài nguyên Google Flow (Ảnh 2K / Clip Veo i2v / Nhạc nền)
// Sử dụng bộ cân bằng tải 2 tài khoản Gemini Pro (google-flow-router.mjs) và gọi `tmp/gflow-venv/bin/gflow`.
// Cách dùng:
//   node tools/run-flow-assets.mjs <projectDir> [--dry-run] [--include-clips] [--include-music] [--prefer-lite]

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  buildProjectFlowPlan,
  loadFlowLedger,
  saveFlowLedger,
  selectOptimalFlowAccount,
  recordFlowUsage,
} from "../sokinl-ai/app/tools/google-flow-router.mjs";

// Repo root = thư mục chứa tools/, KHÔNG phải cwd: step `flow-assets` chạy với cwd = project dir.
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Nạp .env của repo (KEY=VALUE, bỏ qua dòng #, không đè biến đã có trong môi trường).
// Cần vì `node` không tự đọc .env, mà GFLOW_ACC_1_EMAIL/GFLOW_ACC_2_EMAIL khai ở đó.
function loadRepoEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const eq = line.indexOf("=");
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (key && process.env[key] === undefined) process.env[key] = val;
  }
}
loadRepoEnv(path.join(REPO_ROOT, ".env"));

const args = process.argv.slice(2);
const projectArg = args.find((a) => !a.startsWith("--"));
if (!projectArg) {
  console.error("Usage: node tools/run-flow-assets.mjs <projectDir> [--dry-run] [--include-clips] [--include-music] [--prefer-lite]");
  process.exit(1);
}

const dryRun = args.includes("--dry-run");
const includeClips = args.includes("--include-clips");
const includeMusic = args.includes("--include-music");
const preferLite = args.includes("--prefer-lite");
const rebuildPlan = args.includes("--rebuild-plan");
const upscaleLanczos = !args.includes("--no-upscale");
const onlyIdx = args.indexOf("--only");
const onlyId = onlyIdx >= 0 ? args[onlyIdx + 1] : null;

const projectDir = path.resolve(projectArg);
const gflowBin = (() => {
  const p = process.env.GFLOW_BIN || path.join(REPO_ROOT, "tmp/gflow-venv/bin/gflow");
  return path.isAbsolute(p) ? p : path.resolve(REPO_ROOT, p);
})();

// Mỗi tài khoản Pro = 1 "home" gflow riêng + 1 tên profile riêng, để 2 session không đè cookie nhau.
// gflow 0.92.1 đọc GFLOW_CLI_HOME / GFLOW_CLI_PROFILE; GFLOW_PROFILE_DIR giữ cho bản CLI cũ hơn.
// gflow ghi file theo định dạng THẬT (GEM_PIX_2 ra .jpg), không theo đuôi mình xin.
// Không rename (rename .jpg -> .png là nói dối định dạng); thay vào đó dùng đúng đường dẫn thật
// và ghi đường dẫn đó vào data/art.json, vì template đọc art.json chứ không đọc flow-plan.
function resolveGeneratedFile(expectedAbs, sinceMs = 0) {
  const dir = path.dirname(expectedAbs);
  const base = path.basename(expectedAbs, path.extname(expectedAbs));
  const cands = [...new Set([expectedAbs, ...[".png", ".jpg", ".jpeg", ".webp"].map((e) => path.join(dir, base + e))])];
  // Ảnh cũ cùng tên nhưng khác đuôi (.png của lần trước) không được "che" ảnh vừa sinh (.jpg):
  // chỉ nhận file mới hơn mốc bắt đầu chạy, trong đó lấy file mới nhất.
  const fresh = cands
    .filter((f) => fs.existsSync(f) && fs.statSync(f).mtimeMs >= sinceMs - 1000)
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);
  return fresh[0] || null;
}

function envForAccount(account) {
  const homeDir = path.resolve(REPO_ROOT, account.profileDir || `.studio/gflow-profiles/${account.id}`);
  const profileName = account.profileName || path.basename(homeDir);
  return {
    ...process.env,
    GFLOW_CLI_HOME: homeDir,
    GFLOW_CLI_PROFILE: profileName,
    GFLOW_PROFILE_DIR: homeDir,
    GFLOW_ACCOUNT: account.email || "",
  };
}

// Session nằm ngay trong workspace (<home>/profile_<name>/Default/Cookies) nên kiểm tra được
// mà không cần chạm ~/Library của máy: profile nào chưa copy/login thì loại khỏi vòng chia tải.
function cookiesFileFor(account) {
  const home = path.resolve(REPO_ROOT, account.profileDir || `.studio/gflow-profiles/${account.id}`);
  const name = account.profileName || path.basename(home);
  return path.join(home, `profile_${name}`, "Default", "Cookies");
}
const hasLocalSession = (account) => fs.existsSync(cookiesFileFor(account));

// --check-auth: xác thực từng profile trước khi tốn credit (fail sớm, không âm thầm chạy acc sai).
if (args.includes("--check-auth")) {
  const ledger0 = loadFlowLedger();
  let bad = 0;
  for (const account of ledger0.accounts || []) {
    const r = spawnSync(gflowBin, ["auth", "status"], { env: envForAccount(account), encoding: "utf8" });
    const ok = r.status === 0 && /exists:\s*True/i.test(r.stdout || "");
    console.log(`  [Auth] ${account.id} (${account.email}) -> ${ok ? "OK" : "CHƯA ĐĂNG NHẬP"}`);
    if (!ok) {
      bad++;
      console.log(`         đăng nhập 1 lần: GFLOW_CLI_HOME=${path.resolve(REPO_ROOT, account.profileDir)} GFLOW_CLI_PROFILE=${account.profileName || account.id} ${path.relative(REPO_ROOT, gflowBin)} auth login`);
    }
  }
  if (bad > 0) process.exit(3);
}

const readJson = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null);
const sb = readJson(path.join(projectDir, "data/storyboard.json"));
const sc = readJson(path.join(projectDir, "data/script.json"));
const meta = readJson(path.join(projectDir, "project.json"));
const kitId = sb?.kit || sc?.kit || meta?.kit || "kids-story";

const planPath = path.join(projectDir, "data/flow-plan.json");
const plan = (!rebuildPlan && fs.existsSync(planPath))
  ? readJson(planPath)
  : buildProjectFlowPlan(projectDir, kitId, sb, sc, { preferLiteVeo: preferLite });

const ledger = loadFlowLedger();
console.log(`==> [Flow Router] Project: ${path.basename(projectDir)} | Kit: ${plan.kitId} | Tier: ${plan.tier}`);
console.log(`==> [Flow Budget] Images: ${plan.imageTasks.length} (0 credit) | Clips: ${plan.videoTasks.length} (${plan.budget.estimatedCredits} credits)`);

// Chỉ chia tải giữa các tài khoản THẬT SỰ có session; acc chưa login thì bỏ qua (kèm cảnh báo),
// để 1 tài khoản Pro vẫn render được bình thường thay vì chết ở acc thứ 2.
const allAccounts = ledger.accounts || [];
const liveAccounts = allAccounts.filter(hasLocalSession);
const usableAccounts = dryRun ? allAccounts : liveAccounts;
if (!dryRun) {
  for (const a of allAccounts) {
    if (!hasLocalSession(a)) {
      console.log(`  [Cảnh báo] ${a.id} (${a.email}) chưa có session trong workspace -> bỏ khỏi vòng chia tải.`);
      console.log(`             login: GFLOW_CLI_HOME=${path.resolve(REPO_ROOT, a.profileDir)} GFLOW_CLI_PROFILE=${a.profileName || a.id} ${path.relative(REPO_ROOT, gflowBin)} auth login`);
    }
  }
  if (!usableAccounts.length) {
    console.error("Không có tài khoản Google Flow nào có session. Chạy `--check-auth` để xem lệnh login.");
    process.exit(4);
  }
  ledger.accounts = usableAccounts;
}

if (onlyId) {
  plan.imageTasks = plan.imageTasks.filter((t) => t.id === onlyId);
  plan.videoTasks = plan.videoTasks.filter((t) => t.id === onlyId);
  console.log(`  [Only] chỉ chạy ${onlyId}`);
}

const results = { images: [], videos: [], music: null };

// Quyết định #1 Phase 2: gflow/nano-pro trả 768x1376, Studio render ở 1080x1920.
// Upscale Lanczos + unsharp ngay sau khi tải về: 0 credit, ~0.1s/ảnh, không mở Flow UI.
function upscaleTo1080(absFile) {
  const tmp = absFile.replace(/(\.[^.]+)$/, ".up$1");
  const r = spawnSync("ffmpeg", [
    "-v", "error", "-y", "-i", absFile,
    "-vf", "scale=1080:1920:flags=lanczos,unsharp=5:5:0.8:3:3:0.4",
    tmp,
  ], { encoding: "utf8" });
  if (r.status === 0 && fs.existsSync(tmp)) {
    fs.renameSync(tmp, absFile);
    return true;
  }
  fs.rmSync(tmp, { force: true });
  return false;
}

// 1. Sinh ảnh Nano Banana Pro (0 credit, chia tải Round-Robin giữa 2 tài khoản Pro)
for (const imgTask of plan.imageTasks) {
  const outAbs = path.join(projectDir, imgTask.outputFile);
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  const { account, poolUsed } = selectOptimalFlowAccount(ledger, imgTask.type);
  const cmdArgs = ["image", imgTask.refImage ? "i2i" : "t2i"];
  if (imgTask.refImage) {
    cmdArgs.push("--ref", path.join(projectDir, imgTask.refImage));
  }
  // Cờ đúng của gflow 0.92.1: -o/--output = đường dẫn FILE. `--upscale` không tồn tại (nano-pro đã ra ảnh nét).
  cmdArgs.push("--model", "nano-pro", "--aspect", "9:16", "-o", outAbs, imgTask.prompt);

  console.log(`  [Image] ${imgTask.id} -> Account: ${account.id} (${account.email}) [${poolUsed}]`);
  if (!dryRun) {
    const startedAt = Date.now();
    let res = spawnSync(gflowBin, cmdArgs, {
      stdio: "inherit",
      env: envForAccount(account),
    });
    // Flow đã chuyển tài khoản này sang frontend flow.google.com, nơi image-to-image chưa port
    // (FlowHostMigratedError #799). Thay vì chết cả loạt: chạy lại 1 lần bằng t2i, prompt đã có
    // "Consistent character: ..." nên nhân vật vẫn được mô tả; chỉ mất khoá bằng ảnh tham chiếu.
    if (res.status !== 0 && imgTask.refImage) {
      console.log(`  [Fallback] ${imgTask.id}: i2i không chạy trên frontend migrated -> sinh lại bằng t2i.`);
      const t2iArgs = ["image", "t2i", ...cmdArgs.slice(cmdArgs.indexOf("--model"))];
      res = spawnSync(gflowBin, t2iArgs, {
        stdio: "inherit",
        env: envForAccount(account),
      });
    }
    if (res.status !== 0) {
      throw new Error(`gflow image failed for ${imgTask.id} on account ${account.email}`);
    }
    const produced = resolveGeneratedFile(outAbs, startedAt);
    if (!produced) {
      throw new Error(`gflow báo xong nhưng không thấy file cho ${imgTask.id} (${imgTask.outputFile})`);
    }
    if (upscaleLanczos) upscaleTo1080(produced);
    // gflow ghi .jpg dù xin .png: đường dẫn thật phải lan sang mọi task tham chiếu ảnh này
    // (scene i2i --ref character.png, clip i2v --initial-frame), nếu không lần sinh sau sẽ trỏ file không tồn tại.
    const oldRel = imgTask.outputFile;
    const newRel = path.relative(projectDir, produced);
    if (newRel !== oldRel) {
      for (const t of [...plan.imageTasks, ...plan.videoTasks]) {
        if (t.refImage === oldRel) t.refImage = newRel;
        if (t.initialFrame === oldRel) t.initialFrame = newRel;
      }
    }
    imgTask.outputFile = newRel;
    recordFlowUsage(ledger, account.id, imgTask.type, path.basename(projectDir), { asset: imgTask.outputFile });
    saveFlowLedger(ledger);
  }
  results.images.push({ id: imgTask.id, file: imgTask.outputFile, account: account.email, dryRun });
}

// Ghi lại plan sau khi sửa đường dẫn ảnh (.png -> .jpg) để lần chạy sau không trỏ file sai.
if (!dryRun) fs.writeFileSync(planPath, JSON.stringify(plan, null, 2));

// 2. Sinh clip Veo 3.1 i2v (chỉ chạy khi có --include-clips và đã có ảnh gốc initialFrame)
if (includeClips && plan.videoTasks.length > 0) {
  if (!plan.budget.withinBudget) {
    throw new Error(`Vượt trần ngân sách dự án: ${plan.budget.estimatedCredits} > ${plan.budget.maxAllowedCredits} credits`);
  }
  for (const vidTask of plan.videoTasks) {
    const outAbs = path.join(projectDir, vidTask.outputFile);
    const initAbs = path.join(projectDir, vidTask.initialFrame);
    fs.mkdirSync(path.dirname(outAbs), { recursive: true });
    const { account, cost, poolUsed } = selectOptimalFlowAccount(ledger, vidTask.type);
    if (!account) {
      throw new Error("Cả 2 tài khoản Google Flow đã hết credit cho tháng này!");
    }
    const veoModel = vidTask.type === "veo-lite-i2v" ? "veo-lite" : "veo-fast";
    const cmdArgs = [
      "video",
      "i2v",
      "--initial-frame",
      initAbs,
      "--model",
      veoModel,
      "--duration",
      String(vidTask.durationSec || 6),
      "--aspect",
      "9:16",
      "-o",
      outAbs,
      vidTask.prompt,
    ];
    console.log(`  [Video i2v] ${vidTask.id} (${cost} credits) -> Account: ${account.id} (${account.email}) [Pool: ${poolUsed}]`);
    if (!dryRun) {
      const res = spawnSync(gflowBin, cmdArgs, {
        stdio: "inherit",
        env: envForAccount(account),
      });
      if (res.status !== 0) {
        throw new Error(`gflow video i2v failed for ${vidTask.id} on account ${account.email}`);
      }
      recordFlowUsage(ledger, account.id, vidTask.type, path.basename(projectDir), { asset: vidTask.outputFile });
      saveFlowLedger(ledger);
    }
    results.videos.push({ id: vidTask.id, file: vidTask.outputFile, cost, poolUsed, account: account.email, dryRun });
  }
}

// 3. Sinh hoặc lấy từ Cache nhạc nền Flow Music (Lyria 2 / MusicFX)
if (includeMusic && plan.musicTask) {
  const cacheAbs = path.resolve(REPO_ROOT, plan.musicTask.cacheKey);
  fs.mkdirSync(path.dirname(cacheAbs), { recursive: true });
  if (fs.existsSync(cacheAbs)) {
    console.log(`  [Music Cache HIT] Dùng lại nhạc nền đã cache: ${plan.musicTask.cacheKey}`);
    results.music = { cached: true, file: plan.musicTask.cacheKey };
  } else {
    const { account } = selectOptimalFlowAccount(ledger, "flow-music-stem");
    console.log(`  [Music Generate] ${plan.musicTask.id} -> Account: ${account.id} (${account.email})`);
    if (!dryRun) {
      // gflow 0.92.1 KHÔNG có lệnh `music`; giữ nhánh này để khi CLI lên bản có Flow Music thì chạy được.
      const res = spawnSync(gflowBin, ["music", "generate", "--out", cacheAbs, plan.musicTask.prompt], {
        stdio: "inherit",
        env: envForAccount(account),
      });
      if (res.status === 0) {
        recordFlowUsage(ledger, account.id, "flow-music-stem", path.basename(projectDir), { asset: plan.musicTask.cacheKey });
        saveFlowLedger(ledger);
      }
    }
    results.music = { cached: false, file: plan.musicTask.cacheKey, account: account.email, dryRun };
  }
}

// Gộp vào art.json cũ: chạy --only 1 cảnh không được xoá ảnh đã sinh của các cảnh khác.
if (dryRun) {
  fs.writeFileSync(path.join(projectDir, "data/art.dryrun.json"), JSON.stringify(results, null, 2));
  console.log("==> [Flow Router] --dry-run: kế hoạch ghi vào data/art.dryrun.json, KHÔNG đụng data/art.json.");
  process.exit(0);
}

const artPath = path.join(projectDir, "data/art.json");
const prevArt = readJson(artPath) || {};
const merged = {
  ...prevArt,
  images: [...(prevArt.images || []).filter((p) => !results.images.some((r) => r.id === p.id)), ...results.images],
  videos: [...(prevArt.videos || []).filter((p) => !results.videos.some((r) => r.id === p.id)), ...results.videos],
  music: results.music || prevArt.music || null,
};
fs.writeFileSync(artPath, JSON.stringify(merged, null, 2));
console.log("==> [Flow Router] Hoàn tất! Đã lưu nhật ký vào data/art.json.");
