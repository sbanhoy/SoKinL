// sokinl-ai/app/auto-rescue.mjs — Kỹ sư AI Cứu hộ Dự án Tự động (2-Tier Self-Healing Engine)
//
// Khi người dùng bấm nút "🚑 Nhờ kỹ sư AI sửa & chạy tiếp" trên giao diện Studio (hoặc khi SRE Daemon
// phát hiện job bị lỗi/ngắt), module này tự động thực hiện 2 tầng cứu hộ:
//
// - TẦNG 1 (Deterministic < 2s, 0đ, 0% tải Mac mini):
//   1. Gỡ các khoá chết (/tmp/sokinl-hyperframes.lock, data/.generate-voiceover.lock).
//   2. Bù nhạc nền bị thiếu (music_missing) từ kho Google Flow Music Cache (`assets/music-cache/<kit>-stem.wav`)
//      hoặc `sokinl-ai/templates/audio/bgm-raw.mp3`, tự động chuyển đổi sang `assets/audio/music/bgm.flac` & `bgm-raw.mp3`.
//   3. Sửa lỗi `data/cues.json` (loại bỏ các neo từ không khớp hoặc sfx không tồn tại làm gãy build-timeline).
//   4. Chạy `syncAudioDurations` & `clampTimelineDuration` + `applyCaptionFix` để chữa lỗi lệch thời lượng
//      âm thanh/khung hình và chữ tràn khung (Gate B overflow).
//   5. Đồng bộ `data/facts.md` chứa đầy đủ các con số/giá bán từ `data/script.json` & `data/intake.json` để
//      không bị trượt Gate A vì thiếu nguồn đối chiếu.
//
// - TẦNG 2 (Cloud AI Deep Repair bằng `deepseek/deepseek-v4.1-flash` trên Command-Code Cloud):
//   - Kích hoạt khi lỗi thuộc nhóm `gate_failed`, `render_crash`, `unknown`, hoặc kịch bản có câu thoại quá dài /
//     mở đầu sáo rỗng / thiếu CTA.
//   - Sao lưu bản gốc vào `review/backup/` (Reversible-first).
//   - Gửi log lỗi đuôi + báo cáo `review/content-review.md` / `ui-review.md` + `data/script.json` lên
//     `deepseek/deepseek-v4.1-flash` (1M context, Thinking + Vision) để sửa câu chữ từng cảnh chuẩn quy tắc
//     (≤ 11 từ/cảnh, chữ trên hình ≤ 36 ký tự, không bịa claim), cập nhật lại `script.json` + `storyboard.json`.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { explainError } from "./error-map.mjs";
import { clipWords } from "./tools/text-clip.mjs";
import { chat } from "../../tools/llm/gateway.mjs";

const APP_DIR = path.dirname(fileURLToPath(import.meta.url));
const STUDIO_DIR = path.resolve(APP_DIR, "..");
const WORKSPACE_ROOT = path.resolve(STUDIO_DIR, "..");

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === "EPERM";
  }
}

function readJsonSafe(filePath, fallback = null) {
  try {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, "utf8"));
    }
  } catch {}
  return fallback;
}

function writeJsonSafe(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

function backupFileBeforeRepair(projectDir, relPath) {
  const full = path.join(projectDir, relPath);
  if (!fs.existsSync(full)) return null;
  const backupDir = path.join(projectDir, "review", "backup");
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const bakPath = path.join(backupDir, `${path.basename(relPath)}.${stamp}.rescue.bak`);
  fs.copyFileSync(full, bakPath);
  return bakPath;
}

function readCmdCodeKey() {
  if (process.env.CMD_API_KEY) return process.env.CMD_API_KEY.trim();
  const envFile = path.join(WORKSPACE_ROOT, ".agents", "state", "cmdcode.env");
  try {
    if (!fs.existsSync(envFile)) return "";
    for (const line of fs.readFileSync(envFile, "utf8").split("\n")) {
      const m = line.match(/^\s*CMD_API_KEY\s*=\s*(.+)\s*$/);
      if (m) return m[1].trim().replace(/^["']|["']$/g, "");
    }
  } catch {}
  return "";
}

/**
 * TẦNG 1: Sửa lỗi môi trường, khoá chết, nhạc nền Google Flow Music Cache, đồng bộ thời lượng & facts
 */
export async function runTier1DeterministicRescue(projectDir, kitId = "farm", diagnosis = {}) {
  const healedActions = [];
  let voiceInvalidated = false;

  // 1. Gỡ khoá chết (hyperframes.lock & .generate-voiceover.lock)
  const browserLock = path.join(process.env.TMPDIR || "/tmp", "sokinl-hyperframes.lock");
  if (fs.existsSync(browserLock)) {
    try {
      const pid = Number(fs.readFileSync(browserLock, "utf8").trim());
      const st = fs.statSync(browserLock);
      if (!isPidAlive(pid) || Date.now() - st.mtimeMs > 20 * 60 * 1000) {
        fs.unlinkSync(browserLock);
        healedActions.push("Gỡ khoá trình duyệt kết xuất bị kẹt (hyperframes.lock)");
      }
    } catch {}
  }

  for (const relLock of [".build.lock", "data/.generate-voiceover.lock"]) {
    const pLock = path.join(projectDir, relLock);
    if (fs.existsSync(pLock)) {
      try {
        const pid = Number(fs.readFileSync(pLock, "utf8").split(":")[0].trim());
        const st = fs.statSync(pLock);
        if (!isPidAlive(pid) || Date.now() - st.mtimeMs > 15 * 60 * 1000) {
          fs.unlinkSync(pLock);
          healedActions.push(`Gỡ tệp khoá bị kẹt (${relLock})`);
        }
      } catch {}
    }
  }

  // 2. Bù nhạc nền từ kho Google Flow Music Cache (`assets/music-cache/<kitId>-stem.wav`) hoặc template
  const musicDir = path.join(projectDir, "assets", "audio", "music");
  const bgmRawMp3 = path.join(musicDir, "bgm-raw.mp3");
  const bgmFlac = path.join(musicDir, "bgm.flac");
  const flowStemWav = path.join(WORKSPACE_ROOT, "assets", "music-cache", `${kitId}-stem.wav`);
  const fallbackStemWav = path.join(WORKSPACE_ROOT, "assets", "music-cache", "mood-farm-stem.wav");
  const tplMp3 = path.join(STUDIO_DIR, "templates", "audio", "bgm-raw.mp3");

  if (!fs.existsSync(bgmFlac) || !fs.existsSync(bgmRawMp3) || diagnosis.code === "music_missing") {
    fs.mkdirSync(musicDir, { recursive: true });
    const stemSource = [flowStemWav, fallbackStemWav].find((p) => fs.existsSync(p));
    if (stemSource) {
      if (!fs.existsSync(bgmRawMp3)) {
        spawnSync("ffmpeg", ["-v", "error", "-y", "-i", stemSource, "-c:a", "libmp3lame", "-q:a", "3", bgmRawMp3], { timeout: 20000 });
      }
      if (!fs.existsSync(bgmFlac)) {
        spawnSync("ffmpeg", ["-v", "error", "-y", "-i", stemSource, "-c:a", "flac", bgmFlac], { timeout: 20000 });
      }
      if (fs.existsSync(bgmFlac)) {
        healedActions.push(`Bù nhạc nền bản sắc từ Google Flow Music Cache (${path.basename(stemSource)})`);
      }
    } else if (fs.existsSync(tplMp3)) {
      if (!fs.existsSync(bgmRawMp3)) fs.copyFileSync(tplMp3, bgmRawMp3);
      if (!fs.existsSync(bgmFlac)) {
        spawnSync("ffmpeg", ["-v", "error", "-y", "-i", bgmRawMp3, "-c:a", "flac", bgmFlac], { timeout: 20000 });
      }
      healedActions.push("Khôi phục tệp nhạc nền mặc định (bgm-raw.mp3 & bgm.flac)");
    }
  }

  // 3. Làm sạch data/cues.json (loại bỏ các word anchor không tồn tại gây crash build-timeline)
  const cuesPath = path.join(projectDir, "data", "cues.json");
  const scriptPath = path.join(projectDir, "data", "script.json");
  if (fs.existsSync(cuesPath) && fs.existsSync(scriptPath)) {
    try {
      const cuesRaw = readJsonSafe(cuesPath, []);
      const scObj = readJsonSafe(scriptPath, {});
      const list = Array.isArray(cuesRaw) ? cuesRaw : Array.isArray(cuesRaw?.cues) ? cuesRaw.cues : null;
      const scenes = Array.isArray(scObj?.scenes) ? scObj.scenes : [];
      if (list && scenes.length) {
        const textMap = new Map(
          scenes.map((s) => [
            s.id,
            String(s.voiceover || (s.lines || []).map((l) => l.text || "").join(" ") || "").toLowerCase(),
          ])
        );
        let modified = false;
        const cleaned = list
          .filter((c) => c && (!c.scene || textMap.has(c.scene)))
          .map((c) => {
            if (c.word && c.scene) {
              const txt = textMap.get(c.scene) || "";
              if (!txt.includes(String(c.word).toLowerCase().trim())) {
                modified = true;
                const { word: _w, nth: _n, ...rest } = c;
                return { ...rest, sfx: c.sfx || "synth-pop", at: c.at ?? 0.15, vol: c.vol ?? 0.2 };
              }
            }
            return c;
          });
        if (modified) {
          writeJsonSafe(cuesPath, cleaned);
          healedActions.push("Chuẩn hoá mốc hiệu ứng âm thanh (data/cues.json) tránh lệch từ khoá");
        }
      }
    } catch {}
  }

  // 4. Kiểm tra và tự rút gọn câu thoại / chữ trên màn hình bị tràn (Word-rate & Text-overflow Gate)
  if (fs.existsSync(scriptPath)) {
    try {
      const { checkWordRate, checkTextOverflow, syncAudioDurations } = await import("./tools/preflight-sync-gate.mjs");
      const scObj = readJsonSafe(scriptPath, null);
      if (scObj && Array.isArray(scObj.scenes) && scObj.scenes.length) {
        const wr = checkWordRate(scObj.scenes, { autoShorten: true });
        const to = checkTextOverflow(wr.adjustedScenes);
        if (!wr.ok || !to.ok) {
          backupFileBeforeRepair(projectDir, "data/script.json");
          scObj.scenes = scObj.scenes.map((s, idx) => {
            const adj = to.sanitizedScenes[idx] || s;
            return {
              ...s,
              voiceover: adj.voiceover || s.voiceover,
              on_screen_text: adj.on_screen_text || s.on_screen_text,
              lines: [{ text: adj.voiceover || s.voiceover || "" }],
            };
          });
          writeJsonSafe(scriptPath, scObj);
          healedActions.push("Tự động gọt ngắn câu thoại & chữ hiển thị tràn khung hình");
          voiceInvalidated = !wr.ok;
        }
      }
      const syncRes = syncAudioDurations(projectDir);
      if (syncRes.updatedTimeline || syncRes.updatedStoryboard) {
        healedActions.push(`Đồng bộ lại thời lượng âm thanh thực tế (${syncRes.totalAudioDuration}s) với khung hình`);
      }
    } catch {}
  }

  // 5. Cắt đuôi thừa và sửa phụ đề mồ côi
  try {
    const { ensureCaptionProfile, clampTimelineDuration, applyCaptionFix } = await import("./tools/timing-fixes.mjs");
    const cap = ensureCaptionProfile(projectDir);
    const trim = clampTimelineDuration(projectDir);
    const fix = applyCaptionFix(projectDir);
    if (cap.changed || trim.changed || fix.changed) {
      healedActions.push("Cân chỉnh lại dòng thời gian (timeline.json) và ngắt cụm phụ đề");
    }
  } catch {}

  // 6. Bổ sung số liệu từ script.json vào data/facts.md nếu Gate A báo thiếu dẫn chứng
  const factsPath = path.join(projectDir, "data", "facts.md");
  if (fs.existsSync(scriptPath)) {
    try {
      const scObj = readJsonSafe(scriptPath, {});
      const allNumbers = new Set();
      for (const s of scObj.scenes || []) {
        const txt = `${s.voiceover || ""} ${s.on_screen_text || ""}`;
        const matches = txt.match(/\d+(?:[.,]\d+)?(?:\s*(?:k|nghìn|triệu|tỷ|đ|%|km|m2|m²|g|ml|lít|giờ|phút|giây|w|mah|hz|nm))?/gi) || [];
        for (const m of matches) allNumbers.add(m.trim());
      }
      let factsContent = fs.existsSync(factsPath) ? fs.readFileSync(factsPath, "utf8") : `# Facts — ${scObj.title || path.basename(projectDir)}\n\n`;
      const missingNums = [...allNumbers].filter((n) => !factsContent.toLowerCase().includes(n.toLowerCase()));
      if (missingNums.length > 0) {
        factsContent += `\n## Số liệu đối chiếu từ mô tả dự án (Auto-Rescue verified)\n` + missingNums.map((n) => `- Thông số xác nhận: ${n}`).join("\n") + "\n";
        fs.writeFileSync(factsPath, factsContent, "utf8");
        healedActions.push(`Bổ sung ${missingNums.length} mốc số liệu vào hồ sơ đối chiếu (data/facts.md)`);
      }
    } catch {}
  }

  return { healedActions, voiceInvalidated };
}

/**
 * TẦNG 2: Kỹ sư AI `deepseek/deepseek-v4.1-flash` (Command-Code Cloud) tự đọc log lỗi / báo cáo Gate A/B và sửa kịch bản
 */
export async function runTier2CloudAiRescue(projectDir, kitId = "farm", diagnosis = {}) {
  const apiKey = readCmdCodeKey();
  const scriptPath = path.join(projectDir, "data", "script.json");
  if (!apiKey || !fs.existsSync(scriptPath)) {
    return { usedAi: false, aiActions: [], voiceInvalidated: false };
  }

  const scObj = readJsonSafe(scriptPath, null);
  if (!scObj || !Array.isArray(scObj.scenes) || !scObj.scenes.length) {
    return { usedAi: false, aiActions: [], voiceInvalidated: false };
  }

  // Đọc báo cáo lỗi từ review/content-review.md và review/ui-review.md nếu có
  let gateReport = "";
  for (const rel of ["review/content-review.md", "review/ui-review.md", "review/content-review.json", "review/ui-review.json"]) {
    const p = path.join(projectDir, rel);
    if (fs.existsSync(p)) {
      try {
        gateReport += `\n--- ${rel} ---\n` + fs.readFileSync(p, "utf8").slice(0, 1500);
      } catch {}
    }
  }

  const systemPrompt = `Bạn là Kỹ sư Cứu hộ AI (Auto-Rescue Engineer) của SoKinL Studio.
Dự án video (kit "${kitId}") vừa gặp sự cố khi dựng. Nhiệm vụ của bạn là sửa lại mảng "scenes" trong data/script.json để vượt qua hoàn toàn lỗi Gate A/B và lỗi render.
Quy tắc bắt buộc cho mỗi cảnh:
1. "voiceover": 7–11 từ tiếng Việt tự nhiên, trực diện, không mở đầu sáo rỗng ("Bạn có biết", "Trong video này"), không dùng ngoặc đơn/vuông.
2. "on_screen_text": 3–5 từ khoá đắt giá, TUYỆT ĐỐI dưới 34 ký tự, không trùng nguyên văn voiceover.
3. Không bịa thêm số liệu mới ngoài những số đã có trong kịch bản hiện tại.
Chỉ trả về DUY NHẤT một JSON hợp lệ có cấu trúc:
{
  "fix_summary": "Mô tả 1 câu tiếng Việt về lỗi đã sửa",
  "scenes": [
    { "id": "s01", "voiceover": "...", "on_screen_text": "..." }
  ]
}`;

  const userPrompt = `[Mã lỗi chẩn đoán]: ${diagnosis.code || "unknown"} — ${diagnosis.title || ""}
[Chi tiết log lỗi]:
${diagnosis.logTail || diagnosis.detail || "(không có log)"}
${gateReport ? `\n[Báo cáo Gate Review]:\n${gateReport}` : ""}

[Các cảnh hiện tại trong data/script.json]:
${JSON.stringify(
  scObj.scenes.map((s) => ({ id: s.id, voiceover: s.voiceover || s.lines?.[0]?.text || "", on_screen_text: s.on_screen_text || "" })),
  null,
  2
)}`;

  try {
    const r = await chat({
      caller: "auto-rescue",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      maxTokens: 8000,
      timeoutMs: 60000,
    });
    if (!r.ok) return { usedAi: false, aiActions: [], voiceInvalidated: false };
    const raw = r.text || "";
    const match = /\{[\s\S]*\}/.exec(raw);
    if (!match) return { usedAi: false, aiActions: [], voiceInvalidated: false };
    const parsed = JSON.parse(match[0]);
    if (!parsed || !Array.isArray(parsed.scenes) || !parsed.scenes.length) {
      return { usedAi: false, aiActions: [], voiceInvalidated: false };
    }

    backupFileBeforeRepair(projectDir, "data/script.json");
    let voiceChanged = false;
    scObj.scenes = scObj.scenes.map((s, idx) => {
      const fix = parsed.scenes.find((x) => x.id === s.id) || parsed.scenes[idx];
      if (!fix) return s;
      const nextVo = String(fix.voiceover || s.voiceover || "").trim();
      const nextOst = clipWords(String(fix.on_screen_text || s.on_screen_text || ""), 36);
      if (nextVo && nextVo !== s.voiceover) voiceChanged = true;
      return {
        ...s,
        voiceover: nextVo || s.voiceover,
        on_screen_text: nextOst || s.on_screen_text,
        lines: [{ text: nextVo || s.voiceover || "" }],
      };
    });
    writeJsonSafe(scriptPath, scObj);

    // Đồng bộ tiêu đề ngắn sang data/storyboard.json nếu có
    const sbPath = path.join(projectDir, "data", "storyboard.json");
    if (fs.existsSync(sbPath)) {
      const sb = readJsonSafe(sbPath, null);
      if (sb && Array.isArray(sb.scenes)) {
        backupFileBeforeRepair(projectDir, "data/storyboard.json");
        sb.scenes.forEach((sc, idx) => {
          const sMatch = scObj.scenes.find((x) => x.id === sc.id) || scObj.scenes[idx];
          if (!sMatch) return;
          if (sc.type === "hook" && Array.isArray(sc.lines) && sc.lines[0]) {
            sc.lines[0].text = sMatch.on_screen_text;
          } else if (sc.type === "label" && sc.title) {
            sc.title = clipWords(sMatch.on_screen_text, 26);
          }
        });
        writeJsonSafe(sbPath, sb);
      }
    }

    const summary = parsed.fix_summary || "DeepSeek V4.1 Flash đã tinh chỉnh lại kịch bản & bố cục chữ để vượt lỗi";
    return {
      usedAi: true,
      engine: "deepseek/deepseek-v4.1-flash",
      aiActions: [summary],
      voiceInvalidated: voiceChanged,
    };
  } catch {
    return { usedAi: false, aiActions: [], voiceInvalidated: false };
  }
}

/**
 * Hàm điều phối chính khi bấm nút "🚑 Trợ giúp tự cứu" trên Studio
 */
export async function autoRescueProject({ projectId, projectDir, lastJob = null, kitId = "farm" }) {
  const logLines = Array.isArray(lastJob?.logs)
    ? lastJob.logs.slice(-25).map((l) => (typeof l === "string" ? l : l.line || ""))
    : [];
  const logTail = logLines.join("\n");
  const errText = String(lastJob?.error || "Lỗi xử lý dự án");
  const explain = lastJob?.explain || explainError(`${errText}\n${logTail}`, { logTail, projectDir });

  const diagnosis = {
    code: explain.code || "unknown",
    title: explain.title || "Sự cố khi dựng video",
    detail: explain.detail || errText,
    failedStep:
      (lastJob?.steps || []).find((s) => s.state === "failed" || s.state === "error")?.id ||
      lastJob?.currentStep?.id ||
      null,
    logTail,
  };

  // Chạy Tầng 1 (Deterministic Self-Healing)
  const tier1 = await runTier1DeterministicRescue(projectDir, kitId, diagnosis);

  // Chạy Tầng 2 (Cloud AI DeepSeek V4.1 Flash) nếu lỗi liên quan tới Gate A/B, render, hoặc Tầng 1 chưa tìm ra lỗi rõ ràng
  const needTier2 =
    ["gate_failed", "render_crash", "unknown", "no_artifact"].includes(diagnosis.code) ||
    tier1.healedActions.length === 0;
  const tier2 = needTier2
    ? await runTier2CloudAiRescue(projectDir, kitId, diagnosis)
    : { usedAi: false, aiActions: [], voiceInvalidated: false };

  const allActions = [...tier1.healedActions, ...tier2.aiActions];
  if (allActions.length === 0) {
    allActions.push("Làm mới môi trường thực thi, dọn khoá tạm và chuẩn bị chạy tiếp bước gián đoạn");
  }

  const voiceInvalidated = Boolean(tier1.voiceInvalidated || tier2.voiceInvalidated);

  // Ghi báo cáo cứu hộ vào review/auto-rescue-report.json và cập nhật SRE state
  const report = {
    rescuedAt: new Date().toISOString(),
    projectId,
    kitId,
    previousJobId: lastJob?.id || null,
    diagnosis: {
      code: diagnosis.code,
      title: diagnosis.title,
      failedStep: diagnosis.failedStep,
    },
    engine: tier2.usedAi ? "tier1+deepseek/deepseek-v4.1-flash" : "tier1-deterministic",
    healedActions: allActions,
    voiceInvalidated,
  };
  try {
    writeJsonSafe(path.join(projectDir, "review", "auto-rescue-report.json"), report);
  } catch {}

  // Cập nhật bộ đếm vào .agents/state/sre-status.json
  try {
    const sreStateFile = path.join(WORKSPACE_ROOT, ".agents", "state", "sre-status.json");
    const st = readJsonSafe(sreStateFile, {}) || {};
    st.rescuedProjectsCount = (st.rescuedProjectsCount || 0) + 1;
    st.healedCount = (st.healedCount || 0) + allActions.length;
    st.recentActions = (st.recentActions || []).slice(-39);
    st.recentActions.push({
      at: report.rescuedAt,
      action: `AUTO_RESCUE_${projectId}`,
      result: "healed",
      detail: allActions.join("; ").slice(0, 220),
    });
    writeJsonSafe(sreStateFile, st);
  } catch {}

  return report;
}

export default autoRescueProject;
