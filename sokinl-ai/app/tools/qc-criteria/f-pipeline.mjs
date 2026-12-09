// Nhóm tiêu chí f-pipeline — xem hợp đồng số lượng trong qc-criteria.mjs (CONTRACT).
// Mỗi tiêu chí: { prio: "P0"|"P1"|"P2", title, probe: {...}, ref, readonly? }
// id do assembler gán, KHÔNG khai tay.
//
// Gia đình nội dung: preflight · simple-draft · refine-script · job-journal · jobs (create/resume
// sau crash) · lock không kẹt · gsap-gate 0 error · power-gate PASS · error-map phủ mã lỗi.
// Probe chạy offline (file/cli/node/test) là mặc định; chỉ 3 tiêu chí HTTP chạm studio đang sống.

// Tiền tố cho mọi script `node --input-type=module -e`: tìm gốc repo từ cwd rồi import tuyệt đối,
// nên probe không vỡ khi runner đứng ở gốc workspace hay trong sokinl-ai.
const CLI_PRELUDE = [
  'import fs from "node:fs";',
  'import path from "node:path";',
  'import os from "node:os";',
  'import { pathToFileURL as U } from "node:url";',
  'const R = await (async () => { let d = process.cwd(); for (let i = 0; i < 6; i += 1) { if (fs.existsSync(path.join(d, "sokinl-ai", "app", "jobs.mjs"))) return d; const up = path.dirname(d); if (up === d) break; d = up; } return process.cwd(); })();',
  'const imp = (rel) => import(U(path.join(R, rel)).href);',
].join("\n");

// Script Node chạy bằng `node --input-type=module -e`, thoát 0 = PASS.
const nodeScript = (body, extra = {}) => ({
  kind: "cli",
  cmd: "node",
  args: ["--input-type=module", "-e", `${CLI_PRELUDE}\n${body}`],
  timeoutMs: 60_000,
  ...extra,
});

// Ghi tạm chỉ trong tmp/qc-1000 (đúng ràng buộc hermetic của design §14.5).
const TMP = 'path.join(R, "tmp", "qc-1000")';

export const criteria = [
  // ───────────────────────────────────────────── F1. Preflight môi trường (10)
  {
    prio: "P0",
    title: "Preflight CLI chạy trọn bộ kiểm tra môi trường và thoát 0",
    probe: {
      kind: "cli",
      cmd: "node",
      args: ["sokinl-ai/app/preflight.mjs"],
      stdoutIncludes: "Workspace ghi được",
      timeoutMs: 120_000,
    },
    ref: "sokinl-ai/app/preflight.mjs",
  },
  {
    prio: "P0",
    title: "Preflight khai đủ danh sách kiểm tra từ node tới keys",
    probe: {
      kind: "file",
      path: "sokinl-ai/app/preflight.mjs",
      match: 'add\\("node"[\\s\\S]*add\\("keys"',
    },
    ref: "sokinl-ai/app/preflight.mjs",
  },
  {
    prio: "P0",
    title: "Preflight gọi trong process trả ok true khi môi trường đạt",
    probe: { kind: "node", module: "sokinl-ai/app/preflight.mjs", fn: "preflight" },
    ref: "sokinl-ai/app/preflight.mjs",
  },
  {
    prio: "P1",
    title: "API preflight trả ok true khi studio đang chạy",
    probe: { kind: "http", path: "/api/preflight", pick: "ok", expect: { status: 200, equals: true } },
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P1",
    title: "preflight ghim model DeepSeek V4.1 Flash, gỡ biến Cloud LLM cũ khỏi tiến trình con",
    // Từ khi gom về tools/llm/gateway.mjs (AGENTS §0.1): envFor không bơm CLOUD_LLM_* nữa mà xoá chúng.
    probe: {
      kind: "file",
      path: "sokinl-ai/app/preflight.mjs",
      match: 'const DS_MODEL = "deepseek/deepseek-v4\\.1-flash";[\\s\\S]*const LEGACY_LLM_ENV = \\[[^\\]]*"CLOUD_LLM_MODEL"',
    },
    ref: "sokinl-ai/app/preflight.mjs",
  },
  {
    prio: "P1",
    title: "Preflight đọc CMD_API_KEY từ tệp .agents/state/cmdcode.env",
    probe: { kind: "file", path: "sokinl-ai/app/preflight.mjs", match: "cmdcode\\.env" },
    ref: "sokinl-ai/app/preflight.mjs",
  },
  {
    prio: "P1",
    title: "Preflight chỉ đạt khi mọi check bắt buộc ok, optional và keys được bỏ qua",
    probe: {
      kind: "file",
      path: "sokinl-ai/app/preflight.mjs",
      match: 'checks\\.every\\(\\(c\\) => c\\.ok \\|\\| c\\.optional \\|\\| c\\.id === "keys"\\)',
    },
    ref: "sokinl-ai/app/preflight.mjs",
  },
  {
    prio: "P1",
    title: "Preflight có gợi ý cài ImageMagick khi thiếu magick",
    probe: { kind: "file", path: "sokinl-ai/app/preflight.mjs", match: "brew install imagemagick" },
    ref: "sokinl-ai/app/preflight.mjs",
  },
  {
    prio: "P2",
    title: "Preflight gợi ý warm cache HyperFrames đúng phiên bản 0.8.75",
    probe: { kind: "file", path: "sokinl-ai/app/preflight.mjs", match: "npx --yes hyperframes@0\\.8\\.75" },
    ref: "sokinl-ai/app/preflight.mjs",
  },
  {
    prio: "P2",
    title: "Preflight CLI thoát mã 1 khi môi trường chưa đạt để cổng CI chặn",
    probe: { kind: "file", path: "sokinl-ai/app/preflight.mjs", match: "process\\.exit\\(r\\.ok \\? 0 : 1\\)" },
    ref: "sokinl-ai/app/preflight.mjs",
  },

  // ───────────────────────────────────────────── F2. simple-draft (10)
  {
    prio: "P0",
    title: "Bộ test ống dựng nháp pipeline upgrade chạy xanh toàn bộ",
    probe: { kind: "test", file: "sokinl-ai/app/tools/test-pipeline-upgrade.mjs", timeoutMs: 120_000 },
    ref: "sokinl-ai/app/tools/test-pipeline-upgrade.mjs",
  },
  {
    prio: "P0",
    title: "simple-draft CLI dựng được script và storyboard trong thư mục tạm",
    probe: {
      kind: "compose",
      probes: [
        nodeScript(
          `const dir = ${TMP}; fs.rmSync(path.join(dir, "f-draft"), { recursive: true, force: true }); fs.mkdirSync(path.join(dir, "f-draft", "data"), { recursive: true });`
        ),
        {
          kind: "cli",
          cmd: "node",
          args: [
            "sokinl-ai/app/tools/simple-draft.mjs",
            "--project",
            "tmp/qc-1000/f-draft",
            "--kit",
            "farm",
            "--prompt",
            "Xoài sấy dẻo vị chua ngọt tự nhiên giá 120000 đồng giao toàn quốc",
            "--runtime",
            "30",
          ],
          env: { DRAFT_LLM_DISABLE: "1" },
          stdoutMatch: "drafted:",
          timeoutMs: 120_000,
        },
        nodeScript(
          `const base = path.join(${TMP}, "f-draft", "data"); const script = JSON.parse(fs.readFileSync(path.join(base, "script.json"), "utf8")); const board = JSON.parse(fs.readFileSync(path.join(base, "storyboard.json"), "utf8")); if (!Array.isArray(script.scenes) || script.scenes.length < 4 || script.scenes.length > 5) throw new Error("số cảnh lạ: " + script.scenes.length); if (!script.scenes.every((s) => String(s.voiceover || "").trim().length >= 3)) throw new Error("cảnh thiếu voiceover"); if (!script.scenes.every((s) => String(s.on_screen_text || "").trim().length > 0)) throw new Error("cảnh thiếu chữ màn hình"); if (!Array.isArray(board.scenes) || board.scenes.length !== script.scenes.length) throw new Error("storyboard lệch số cảnh");`
        ),
      ],
    },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P0",
    title: "validateHookBait nhận câu mồi có tín hiệu đắt giá",
    probe: {
      kind: "node",
      module: "sokinl-ai/app/tools/simple-draft.mjs",
      fn: "validateHookBait",
      args: ["Đừng mua Xoài sấy dẻo khi chưa rõ giá 120.000 đồng"],
    },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P1",
    title: "planShortform chia đúng 14, 18, 21 cảnh cho 60, 75, 90 giây",
    probe: nodeScript(
      `const sd = await imp("sokinl-ai/app/tools/simple-draft.mjs"); const want = { 60: 14, 75: 18, 90: 21 }; for (const [runtime, scenes] of Object.entries(want)) { const plan = sd.planShortform(Number(runtime)); if (plan.sceneCount !== scenes) throw new Error("runtime " + runtime + " ra " + plan.sceneCount + " cảnh, cần " + scenes); if (!Array.isArray(plan.beats) || plan.beats.length < 7) throw new Error("thiếu beat map cho " + runtime); }`
    ),
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P1",
    title: "cleanSpokenLine đổi số điện thoại sang chữ để TTS đọc đúng",
    probe: {
      kind: "node",
      module: "sokinl-ai/app/tools/simple-draft.mjs",
      fn: "cleanSpokenLine",
      args: ["Số 0933522175 gọi ngay"],
      expect: { matches: "không chín ba ba" },
    },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P1",
    title: "Draft ghi kèm hook-variants, quality và facts cho người soát",
    probe: { kind: "file", path: "sokinl-ai/app/tools/simple-draft.mjs", match: "data/hook-variants\\.json" },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P1",
    title: "Prompt draft cấm bịa thêm số liệu ngoài đề bài",
    probe: { kind: "file", path: "sokinl-ai/app/tools/simple-draft.mjs", match: "TUYỆT ĐỐI KHÔNG bịa thêm con số" },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P1",
    title: "Prompt draft shortform có luật hook 30 phần trăm",
    probe: { kind: "file", path: "sokinl-ai/app/tools/simple-draft.mjs", match: "LUẬT HOOK 30%" },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P2",
    title: "Draft gọi LLM qua cổng chung tools/llm/gateway.mjs, không tự gọi máy chủ ngoài",
    probe: { kind: "file", path: "sokinl-ai/app/tools/simple-draft.mjs", match: 'import \\{ chat \\} from "\\.\\./\\.\\./\\.\\./tools/llm/gateway\\.mjs"', count: 1 },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P2",
    title: "Draft có cờ DRAFT_LLM_DISABLE để chạy đường tất định khi test",
    probe: { kind: "file", path: "sokinl-ai/app/tools/simple-draft.mjs", match: 'DRAFT_LLM_DISABLE !== "1"' },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },

  // ───────────────────────────────────────────── F3. refine-script (8)
  {
    prio: "P0",
    title: "Server có route POST refine-script cho project",
    probe: { kind: "file", path: "sokinl-ai/app/server.mjs", match: "refine-script\\$" },
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P0",
    title: "Refine-script trả 400 khi kịch bản chưa có cảnh nào",
    probe: { kind: "file", path: "sokinl-ai/app/server.mjs", match: "Kịch bản chưa có cảnh nào để tối ưu" },
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P0",
    title: "Bộ lọc câu thoại bỏ ghi chú trong ngoặc tròn và ngoặc vuông",
    probe: {
      kind: "node",
      module: "sokinl-ai/app/tools/simple-draft.mjs",
      fn: "cleanSpokenLine",
      args: ["Một câu (ghi chú) [hình ảnh]"],
      expect: { equals: "Một câu" },
    },
    ref: "sokinl-ai/app/tools/simple-draft.mjs",
  },
  {
    prio: "P1",
    title: "Prompt refine-script buộc mỗi câu thoại không quá 12 từ",
    probe: { kind: "file", path: "sokinl-ai/app/server.mjs", match: "MỖI CÂU BẮT BUỘC" },
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P1",
    title: "Prompt refine-script dặn đổi số điện thoại thành chữ khẩu ngữ",
    probe: { kind: "file", path: "sokinl-ai/app/server.mjs", match: "0933\\.522\\.175" },
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P1",
    title: "Refine-script rơi về bộ lọc local khi LLM lỗi",
    probe: { kind: "file", path: "sokinl-ai/app/server.mjs", match: "fallback local cleaner" },
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P1",
    title: "Giao diện simple gọi route refine-script sau khi sửa kịch bản",
    probe: { kind: "file", path: "sokinl-ai/web/simple.js", match: "refine-script" },
    ref: "sokinl-ai/web/simple.js",
  },
  {
    prio: "P1",
    title: "Phản hồi refine-script nói rõ số cảnh đổi và engine đã dùng",
    probe: { kind: "file", path: "sokinl-ai/app/server.mjs", match: "engine: usedGemma" },
    ref: "sokinl-ai/app/server.mjs",
  },

  // ───────────────────────────────────────────── F4. job-journal (11)
  {
    prio: "P0",
    title: "Bộ test job-journal xanh toàn bộ",
    probe: { kind: "test", file: "sokinl-ai/app/job-journal.test.mjs" },
    ref: "sokinl-ai/app/job-journal.test.mjs",
  },
  {
    prio: "P0",
    title: "Journal lưu đọc vòng đúng và chỉ giữ trường cho phép",
    probe: nodeScript(
      `const { createJournal } = await imp("sokinl-ai/app/job-journal.mjs"); const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qc-jj1-")); const j = createJournal({ dir }); const saved = j.save({ id: "j1", projectId: "p1", action: "run", state: "running", startedAt: new Date().toISOString(), logs: [{ line: "x" }], extra: true, steps: [{ id: "s1", label: "S1", state: "pending", junk: 1 }] }); if (saved.logs !== undefined || saved.extra !== undefined) throw new Error("journal lưu trường thừa"); if (saved.steps[0].junk !== undefined) throw new Error("steps chưa làm sạch"); if (j.get("j1").id !== "j1") throw new Error("save/get không khứ hồi"); if (j.get("khong-co") !== null) throw new Error("get id lạ phải trả null");`
    ),
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P0",
    title: "Journal recover chuyển job running và queued thành interrupted",
    probe: nodeScript(
      `const { createJournal } = await imp("sokinl-ai/app/job-journal.mjs"); const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qc-jj2-")); const j = createJournal({ dir }); j.save({ id: "a", projectId: "p", action: "run", state: "running", startedAt: new Date().toISOString() }); j.save({ id: "b", projectId: "p", action: "run", state: "queued", startedAt: new Date().toISOString() }); j.save({ id: "c", projectId: "p", action: "run", state: "done", startedAt: new Date().toISOString() }); const rec = j.recover(); if (rec.length !== 2) throw new Error("recover bắt " + rec.length + " job, cần 2"); if (!rec.every((x) => x.state === "interrupted" && x.meta && x.meta.note === "server restart")) throw new Error("recover sai trạng thái hoặc thiếu note"); if (j.get("a").state !== "interrupted") throw new Error("trạng thái chưa ghi xuống đĩa"); if (j.get("c").state !== "done") throw new Error("job done bị đụng");`
    ),
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P0",
    title: "Journal ghi log riêng và xoay vòng khi vượt 2 MB",
    probe: nodeScript(
      `const { createJournal } = await imp("sokinl-ai/app/job-journal.mjs"); const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qc-jj3-")); const j = createJournal({ dir }); j.appendLog("j1", "dong dau"); const logPath = path.join(dir, "j1.log"); if (!fs.readFileSync(logPath, "utf8").includes("dong dau")) throw new Error("appendLog không ghi"); fs.writeFileSync(logPath, "x".repeat(2 * 1024 * 1024 + 32)); j.appendLog("j1", "dong moi"); if (!fs.existsSync(path.join(dir, "j1.log.1"))) throw new Error("không xoay file log > 2MB");`
    ),
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P1",
    title: "Journal prune xoá tệp cũ hơn số ngày giữ",
    probe: nodeScript(
      `const { createJournal } = await imp("sokinl-ai/app/job-journal.mjs"); const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qc-jj4-")); const j = createJournal({ dir }); const old = path.join(dir, "old.json"); fs.writeFileSync(old, "{}"); const stamp = Date.now() / 1000 - 30 * 24 * 3600; fs.utimesSync(old, stamp, stamp); const fresh = path.join(dir, "fresh.json"); fs.writeFileSync(fresh, "{}"); const removed = j.prune({ keepDays: 14 }); if (removed < 1 || fs.existsSync(old)) throw new Error("prune không xoá tệp cũ"); if (!fs.existsSync(fresh)) throw new Error("prune xoá oan tệp mới");`
    ),
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P1",
    title: "Journal ghi tệp tạm rồi đổi tên để không đọc phải tệp dở",
    probe: { kind: "file", path: "sokinl-ai/app/job-journal.mjs", match: "renameSync\\(tmpPath, finalPath\\)" },
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P1",
    title: "Journal bỏ qua tệp JSON hỏng mà không ném lỗi",
    probe: { kind: "file", path: "sokinl-ai/app/job-journal.mjs", match: "Bỏ qua file lỗi/hỏng, không throw" },
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P1",
    title: "Journal chỉ lưu ba trường id, label, state của từng bước",
    probe: { kind: "file", path: "sokinl-ai/app/job-journal.mjs", match: "cleanJob\\.steps = cleanJob\\.steps\\.map" },
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P1",
    title: "Journal đồng bộ ghi chú note vào meta khi lưu",
    probe: { kind: "file", path: "sokinl-ai/app/job-journal.mjs", match: "cleanJob\\.meta\\.note = cleanJob\\.note" },
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P2",
    title: "Journal list tôn trọng limit và xếp job mới nhất trước",
    probe: nodeScript(
      `const { createJournal } = await imp("sokinl-ai/app/job-journal.mjs"); const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qc-jj5-")); const j = createJournal({ dir }); j.save({ id: "cu", projectId: "p", action: "run", state: "done", startedAt: "2026-01-01T00:00:00.000Z" }); j.save({ id: "moi", projectId: "p", action: "run", state: "done", startedAt: "2026-11-01T00:00:00.000Z" }); const list = j.list({ limit: 1 }); if (list.length !== 1) throw new Error("limit không được tôn trọng"); if (list[0].id !== "moi") throw new Error("chưa xếp mới nhất trước");`
    ),
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P2",
    title: "Journal prune mặc định giữ 14 ngày",
    probe: { kind: "file", path: "sokinl-ai/app/job-journal.mjs", match: "keepDays = 14" },
    ref: "sokinl-ai/app/job-journal.mjs",
  },

  // ───────────────────────────────────────────── F5. jobs: tạo, huỷ, watchdog (11)
  {
    prio: "P0",
    title: "Bộ test jobs xanh toàn bộ",
    probe: { kind: "test", file: "sokinl-ai/app/jobs.test.mjs", timeoutMs: 180_000 },
    ref: "sokinl-ai/app/jobs.test.mjs",
  },
  {
    prio: "P0",
    title: "Job runner chặn job thứ hai cùng project bằng mã 409",
    probe: nodeScript(
      `const { JobRunner } = await imp("sokinl-ai/app/jobs.mjs"); const journalDir = fs.mkdtempSync(path.join(os.tmpdir(), "qc-jobs409-")); const runner = new JobRunner({ dryRun: true, journalDir, freemem: () => 16 * 1024 * 1024 * 1024 }); const steps = [{ id: "render", label: "Render", cmd: "sleep 2" }]; const first = runner.create({ projectId: "qc1000-f409", action: "render", steps }); let status = 0; try { runner.create({ projectId: "qc1000-f409", action: "render", steps }); } catch (err) { status = err.status; } runner.cancel(first.id); if (status !== 409) throw new Error("job thứ hai không bị chặn 409, nhận: " + status);`,
      { env: { HOUSE_ACTIVITY_FILE: "tmp/qc-1000/activity.jsonl" } }
    ),
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P0",
    title: "Huỷ job dừng cả nhóm tiến trình con bằng SIGTERM",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: 'process\\.kill\\(-pgid, "SIGTERM"\\)' },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P0",
    title: "Watchdog bước chạy quá hạn báo lỗi timeout riêng",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "step timeout: bước" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Bước mềm lỗi giữ trạng thái warn thay vì báo done",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: 'state\\.state !== "warn"' },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Job lưu error dạng chuỗi, errorCode riêng và explain tiếng Việt",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "job\\.errorCode = errCode" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Nhật ký job trong RAM giới hạn 4000 dòng",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "MAX_LOG_LINES = 4000" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Bước mở trình duyệt được thử lại hai lần trước khi bỏ",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "browserish \\? 2 : 1" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Job xong dò tệp đầu ra master 9x16 trước khi báo hoàn tất",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "master-9x16\\.mp4" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P2",
    title: "Job xin slot từ scheduler theo nhóm heavy hoặc light",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "this\\.scheduler\\.acquire" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P2",
    title: "Job giữ tối đa 200 job gần nhất trong RAM",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "maxJobsInMemory" },
    ref: "sokinl-ai/app/jobs.mjs",
  },

  // ───────────────────────────────────────────── F6. Resume sau crash (8)
  {
    prio: "P0",
    title: "Job runner nạp lại job dở từ journal thành interrupted khi khởi động",
    probe: nodeScript(
      `const { createJournal } = await imp("sokinl-ai/app/job-journal.mjs"); const { JobRunner } = await imp("sokinl-ai/app/jobs.mjs"); const journalDir = fs.mkdtempSync(path.join(os.tmpdir(), "qc-resume-")); const journal = createJournal({ dir: journalDir }); journal.save({ id: "job-crash", projectId: "qc1000-fresume", action: "render", state: "running", startedAt: new Date().toISOString() }); const runner = new JobRunner({ dryRun: true, journalDir, freemem: () => 16 * 1024 * 1024 * 1024 }); const job = runner.get("job-crash"); if (!job) throw new Error("runner không nạp job từ journal"); if (job.state !== "interrupted") throw new Error("job dở phải thành interrupted, đang: " + job.state);`,
      { env: { HOUSE_ACTIVITY_FILE: "tmp/qc-1000/activity.jsonl" } }
    ),
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P0",
    title: "Recover đánh dấu interrupted cho job chưa xong",
    probe: { kind: "file", path: "sokinl-ai/app/job-journal.mjs", match: 'job\\.state = "interrupted"' },
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P0",
    title: "Recover ghi lý do khôi phục là server restart",
    probe: { kind: "file", path: "sokinl-ai/app/job-journal.mjs", match: '"server restart"' },
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P1",
    title: "Chạy tiếp bỏ qua bước đã done và có cờ skipped",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: 'state\\.state === "done" && state\\.skipped' },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Tạo job nhận skipStepIds để resume có chọn lọc",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "skipStepIds" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "API current-job trả job null khi project không chạy gì",
    probe: {
      kind: "http",
      path: "/api/projects/qc1000-khong-co-job/current-job",
      pick: "job",
      expect: { status: 200, equals: null },
    },
    ref: "sokinl-ai/app/server.mjs",
  },
  {
    prio: "P2",
    title: "Recover dọn tiến trình mồ côi theo pgid trước khi đánh dấu dở",
    probe: { kind: "file", path: "sokinl-ai/app/job-journal.mjs", match: 'process\\.kill\\(-job\\.pgid, "SIGKILL"\\)' },
    ref: "sokinl-ai/app/job-journal.mjs",
  },
  {
    prio: "P2",
    title: "Job khôi phục được báo done để giao diện cập nhật lại",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: 'this\\.broadcast\\(rec\\.id, "done"' },
    ref: "sokinl-ai/app/jobs.mjs",
  },

  // ───────────────────────────────────────────── F7. Lock không kẹt (8)
  {
    prio: "P0",
    title: "Giữ rồi nhả lock hyperframes không để lại tệp lock",
    probe: nodeScript(
      `const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "qc-lock1-")); process.env.TMPDIR = sandbox; const jobs = await imp("sokinl-ai/app/jobs.mjs"); const fd = await jobs.acquireBrowserLock(); if (fd === undefined || fd === null) throw new Error("không giữ được lock"); jobs.releaseBrowserLock(fd); if (fs.existsSync(jobs.LOCK_PATH)) throw new Error("lock còn sau khi nhả");`
    ),
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P0",
    title: "Lock của tiến trình đã chết được thu hồi ngay",
    probe: nodeScript(
      `const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "qc-lock2-")); process.env.TMPDIR = sandbox; const jobs = await imp("sokinl-ai/app/jobs.mjs"); fs.writeFileSync(jobs.LOCK_PATH, "999999"); const started = Date.now(); const fd = await jobs.acquireBrowserLock(); if (Date.now() - started > 10000) throw new Error("thu hồi lock pid chết quá chậm"); jobs.releaseBrowserLock(fd); if (fs.existsSync(jobs.LOCK_PATH)) throw new Error("lock còn sau khi nhả");`
    ),
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P0",
    title: "Lock cũ quá hạn stale được thu hồi thay vì chờ vô hạn",
    probe: nodeScript(
      `const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "qc-lock3-")); process.env.TMPDIR = sandbox; const jobs = await imp("sokinl-ai/app/jobs.mjs"); fs.writeFileSync(jobs.LOCK_PATH, String(process.pid)); const stamp = (Date.now() - jobs.LOCK_STALE_MS - 60_000) / 1000; fs.utimesSync(jobs.LOCK_PATH, stamp, stamp); const started = Date.now(); const fd = await jobs.acquireBrowserLock(); if (Date.now() - started > 10000) throw new Error("thu hồi lock cũ quá chậm"); jobs.releaseBrowserLock(fd);`
    ),
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P0",
    title: "Lock mở độc quyền bằng cờ wx để hai tiến trình không cùng vào",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: 'openSync\\(LOCK_PATH, "wx"\\)' },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Thông điệp hết giờ chờ lock khớp bảng error-map",
    probe: {
      kind: "compose",
      probes: [
        { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "timeout: chờ hyperframes lock quá lâu" },
        { kind: "file", path: "sokinl-ai/app/error-map.mjs", match: "timeout:\\\\s\\*chờ hyperframes lock" },
      ],
    },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Trước mỗi bước job gỡ lock voice của tiến trình đã chết",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "clearStaleVoiceLock\\(job\\.projectDir\\)" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P1",
    title: "Nhả lock đóng file descriptor rồi xoá tệp lock",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "fs\\.closeSync\\(fd\\)" },
    ref: "sokinl-ai/app/jobs.mjs",
  },
  {
    prio: "P2",
    title: "Ngưỡng lock stale đặt 25 phút để không thu hồi oan render dài",
    probe: { kind: "file", path: "sokinl-ai/app/jobs.mjs", match: "LOCK_STALE_MS = 25 \\* 60 \\* 1000" },
    ref: "sokinl-ai/app/jobs.mjs",
  },

  // ───────────────────────────────────────────── F8. gsap-gate 0 error (7)
  {
    prio: "P0",
    title: "gsap-gate chế độ strict trên engine studio trả về 0 lỗi",
    probe: {
      kind: "cli",
      cmd: "node",
      args: ["tools/gsap-gate/check.mjs", "--path", "sokinl-ai", "--strict"],
      timeoutMs: 180_000,
    },
    ref: "tools/gsap-gate/check.mjs",
  },
  {
    prio: "P0",
    title: "gsap-gate báo cáo JSON của engine studio có errors bằng 0",
    probe: {
      kind: "cli",
      cmd: "node",
      args: ["tools/gsap-gate/check.mjs", "--path", "sokinl-ai", "--json"],
      stdoutMatch: '"errors":\\s*0',
      timeoutMs: 180_000,
    },
    ref: "tools/gsap-gate/check.mjs",
  },
  {
    prio: "P1",
    title: "Bộ tự kiểm gsap-gate đạt 16 trên 16 phép thử",
    probe: {
      kind: "cli",
      cmd: "node",
      args: ["tools/gsap-gate/self-test.mjs"],
      stdoutMatch: "SELF-TEST PASS",
      timeoutMs: 120_000,
    },
    ref: "tools/gsap-gate/self-test.mjs",
  },
  {
    prio: "P1",
    title: "gsap-gate có baseline để chỉ chặn vi phạm mới",
    probe: { kind: "file", path: "tools/gsap-gate/baseline.json", match: '"counts"' },
    ref: "tools/gsap-gate/baseline.json",
  },
  {
    prio: "P1",
    title: "gsap-gate bỏ qua script CLI shebang và bundle đã minify",
    probe: { kind: "file", path: "tools/gsap-gate/check.mjs", match: "#!/usr/bin/env node" },
    ref: "tools/gsap-gate/check.mjs",
  },
  {
    prio: "P2",
    title: "gsap-gate hướng dẫn ghi baseline trong README",
    probe: { kind: "file", path: "tools/gsap-gate/README.md", match: "--write-baseline" },
    ref: "tools/gsap-gate/README.md",
  },
  {
    prio: "P2",
    title: "gsap-gate strict trên thư mục web studio cũng 0 lỗi",
    probe: {
      kind: "cli",
      cmd: "node",
      args: ["tools/gsap-gate/check.mjs", "--path", "sokinl-ai/web", "--strict"],
      timeoutMs: 120_000,
    },
    ref: "tools/gsap-gate/check.mjs",
  },

  // ───────────────────────────────────────────── F9. power-gate PASS (6)
  {
    prio: "P0",
    title: "power-gate trên gốc workspace kết luận PASS và thoát 0",
    probe: {
      kind: "cli",
      cmd: "node",
      args: ["tools/power-gate.mjs", "--check", "."],
      stdoutMatch: "KẾT LUẬN: PASS",
      timeoutMs: 180_000,
    },
    ref: "tools/power-gate.mjs",
  },
  {
    prio: "P0",
    title: "Báo cáo JSON của power-gate có ok true và không còn vấn đề",
    probe: nodeScript(
      `const { execFileSync } = await import("node:child_process"); const raw = execFileSync(process.execPath, ["tools/power-gate.mjs", "--check", ".", "--json"], { cwd: R, encoding: "utf8", timeout: 170000 }); const report = JSON.parse(raw); if (report.ok !== true) throw new Error("power-gate báo ok false"); if (Array.isArray(report.problems) && report.problems.length > 0) throw new Error("còn vấn đề: " + report.problems.join("; ")); if (!Array.isArray(report.powerSignals) || report.powerSignals.length < 3) throw new Error("quá ít vũ khí chuyển động");`
    ),
    ref: "tools/power-gate.mjs",
  },
  {
    prio: "P1",
    title: "Số lỗi GSAP trong báo cáo power-gate khớp gsap-gate đo thật",
    probe: nodeScript(
      `const { execFileSync } = await import("node:child_process"); const base = ${TMP}; fs.mkdirSync(base, { recursive: true }); const dump = path.join(base, "gsap-all.json"); const fd = fs.openSync(dump, "w"); try { execFileSync(process.execPath, ["tools/gsap-gate/check.mjs", "--path", ".", "--json"], { cwd: R, stdio: ["ignore", fd, "pipe"], timeout: 170000 }); } catch (err) { if (err.status !== 0) throw err; } finally { fs.closeSync(fd); } const gsap = JSON.parse(fs.readFileSync(dump, "utf8")); const power = JSON.parse(execFileSync(process.execPath, ["tools/power-gate.mjs", "--check", ".", "--json"], { cwd: R, encoding: "utf8", timeout: 170000 })); const reported = Number(power.gsapGate && power.gsapGate.errors); const measured = Number(gsap.summary && gsap.summary.errors); if (reported !== measured) throw new Error("power-gate báo " + reported + " lỗi GSAP nhưng gsap-gate đo được " + measured);`
    ),
    ref: "tools/power-gate.mjs",
  },
  {
    prio: "P1",
    title: "power-gate nhận diện MotionTiers và Three.js trong dự án",
    probe: { kind: "file", path: "tools/power-gate.mjs", match: "hasMotionTiers[\\s\\S]*hasThree3D" },
    ref: "tools/power-gate.mjs",
  },
  {
    prio: "P2",
    title: "power-gate chế độ prescribe gọi bộ định tuyến skill",
    probe: { kind: "file", path: "tools/power-gate.mjs", match: "tools/skill-router" },
    ref: "tools/power-gate.mjs",
  },
  {
    prio: "P2",
    title: "power-gate kiểm kê tháng gọi registry tool và theme-gate",
    probe: { kind: "file", path: "tools/power-gate.mjs", match: "kit-gate/theme-gate" },
    ref: "tools/power-gate.mjs",
  },

  // ───────────────────────────────────────────── F10. error-map phủ mã lỗi (11)
  {
    prio: "P0",
    title: "error-map phân loại đúng cả 18 mã và bảng mẫu không lệch",
    probe: nodeScript(
      `const em = await imp("sokinl-ai/app/error-map.mjs"); const cases = [["ENOSPC: no space left on device", "disk_full"], ["Resource deadlock avoided", "icloud_stall"], ["spawn ffmpeg ENOENT", "missing_tool"], ["timeout: chờ hyperframes lock quá lâu", "queue_lock_timeout"], ["data/.generate-voiceover.lock còn", "voice_lock"], ["hyperframes exit code 2 khi snapshot-scenes", "render_crash"], ["missing music in project", "music_missing"], ["require-review gate B failed", "gate_failed"], ["ECONNREFUSED 127.0.0.1:9788", "llm_down"], ["edge-tts failed", "tts_down"], ["process out of memory", "oom"], ["step timeout: bước voice quá hạn", "timeout"], ["HTTP 429 queue full", "queue_full"], ["HTTP 409 client busy", "client_busy"], ["job cancelled by user", "cancelled"], ["no artifact found after render", "no_artifact"], ["low_ram: RAM dưới ngưỡng", "low_ram"], ["không khớp mẫu nào", "unknown"]]; for (const [raw, want] of cases) { const got = em.explainError(raw); if (got.code !== want) throw new Error("mẫu " + JSON.stringify(raw) + " ra " + got.code + ", cần " + want); } const codes = new Set(em.PATTERNS.map((p) => p.code)); for (const [, want] of cases) { if (!codes.has(want)) throw new Error("PATTERNS thiếu mã " + want); }`
    ),
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P0",
    title: "Bộ test error-map xanh toàn bộ",
    probe: { kind: "test", file: "sokinl-ai/app/error-map.test.mjs" },
    ref: "sokinl-ai/app/error-map.test.mjs",
  },
  {
    prio: "P1",
    title: "Mã disk_full thắng mã oom khi log có cả hai tín hiệu",
    probe: nodeScript(
      `const em = await imp("sokinl-ai/app/error-map.mjs"); const got = em.explainError("out of memory ENOSPC: no space left"); if (got.code !== "disk_full") throw new Error("thứ tự ưu tiên sai, ra " + got.code);`
    ),
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P1",
    title: "Mọi hành động gợi ý đều nằm trong danh sách cho phép",
    probe: nodeScript(
      `const em = await imp("sokinl-ai/app/error-map.mjs"); for (const p of em.PATTERNS) { for (const action of p.actions || []) { if (!em.ALLOWED_ACTIONS.has(action)) throw new Error("mã " + p.code + " gợi ý hành động lạ " + action); } } const got = em.explainError("ENOSPC"); if (!got.actions.every((a) => em.ALLOWED_ACTIONS.has(a))) throw new Error("explainError trả hành động ngoài danh sách");`
    ),
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P1",
    title: "Lỗi không nhận dạng được vẫn có tiêu đề, mô tả và hành động",
    probe: nodeScript(
      `const em = await imp("sokinl-ai/app/error-map.mjs"); const got = em.explainError("một lỗi chưa từng gặp"); if (got.code !== "unknown") throw new Error("không rơi về unknown"); if (!got.title || !got.detail) throw new Error("thiếu tiêu đề hoặc mô tả"); if (!Array.isArray(got.actions) || got.actions.length === 0) throw new Error("thiếu hành động gợi ý");`
    ),
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P1",
    title: "error-map đọc được logTail và object job làm đầu vào",
    probe: nodeScript(
      `const em = await imp("sokinl-ai/app/error-map.mjs"); const viaTail = em.explainError("lỗi chung", { logTail: ["edge-tts: connection reset"] }); if (viaTail.code !== "tts_down") throw new Error("ctx.logTail không được dùng, ra " + viaTail.code); const viaJob = em.explainError({ error: "bước render chết", logTail: ["hyperframes exit code 1"] }); if (viaJob.code !== "render_crash") throw new Error("object job không được dùng, ra " + viaJob.code);`
    ),
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P1",
    title: "Bảng lỗi không dùng emoji hay thẻ HTML trong tiêu đề và mô tả",
    probe: nodeScript(
      `const em = await imp("sokinl-ai/app/error-map.mjs"); const emoji = /[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{2B00}-\\u{2BFF}\\u{FE0F}]/u; for (const p of em.PATTERNS) { const text = String(p.title || "") + String(p.detail || ""); if (emoji.test(text)) throw new Error("mã " + p.code + " có emoji"); if (/<[a-z][^>]*>/i.test(text)) throw new Error("mã " + p.code + " có thẻ HTML"); }`
    ),
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P1",
    title: "error-map có mã no_artifact cho trường hợp xong mà thiếu video",
    probe: { kind: "file", path: "sokinl-ai/app/error-map.mjs", match: 'code: "no_artifact"' },
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P2",
    title: "Danh sách hành động cho phép có nhóm giải phóng dung lượng",
    probe: { kind: "file", path: "sokinl-ai/app/error-map.mjs", match: '"free_disk"' },
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P2",
    title: "error-map xuất mặc định hàm explainError cho nơi khác dùng",
    probe: { kind: "file", path: "sokinl-ai/app/error-map.mjs", match: "export default explainError" },
    ref: "sokinl-ai/app/error-map.mjs",
  },
  {
    prio: "P2",
    title: "error-map có mã low_ram cho hàng đợi thiếu RAM",
    probe: { kind: "file", path: "sokinl-ai/app/error-map.mjs", match: 'code: "low_ram"' },
    ref: "sokinl-ai/app/error-map.mjs",
  },
];
