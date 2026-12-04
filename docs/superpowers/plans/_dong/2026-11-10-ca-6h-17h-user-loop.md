> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Ca 06h/17h "người dùng thật" — Kế hoạch thi công

> **For agentic workers:** REQUIRED SUB-SKILL: dùng superpowers:subagent-driven-development hoặc
> superpowers:executing-plans. Mỗi bước có ô `- [ ]`.

**Goal:** 06:00 và 17:00 hằng ngày, Chrome thật mở Studio và bấm đúng giao diện để dựng video mới của
kit trong ngày, ghi vào `daily-publish-queue.json`, thay Gemini.

**Architecture:** một tiến trình node (`run-user-shift.mjs`) lái Chrome thật qua Puppeteer, chia
từng bước UI có assert + ảnh chụp; phần quyết định (hợp đồng kit, ghi queue, khoá) tách thành module
thuần để test không cần mạng; launchd gọi đúng script đó lúc 06:00/17:00.

**Tech Stack:** Node 26, `puppeteer-core` (đã có trong `hypit-lab/probe/node_modules`, dùng lại qua
`tools/browse.mjs`), Chrome thật, ffprobe, node:test.

**Spec:** `docs/superpowers/specs/2026-11-10-ca-6h-17h-chrome-nguoi-dung-that-design.md`

## Global Constraints

- Không sửa UI công khai Studio (`sokinl-ai/web/**`, `TYPES`).
- Không đăng lên YouTube từ 06h/17h; đăng là ca 20h.
- Không ghi tay `daily-publish-queue.json`; chỉ qua `queue-writer.mjs`, có sao lưu trước khi ghi.
- Không tạo project rác: retry resume theo `projectId` đã lưu; mỗi ca tối đa 1 project/ngày.
- Mọi lần chạy in **1 dòng JSON tổng kết cuối** và ghi 1 dòng `.agents/state/shift-runs.log`.
- Chrome profile riêng: `tmp/chrome-userloop/`.
- Ảnh bằng chứng: `tmp/eyes/userloop-<ca>-<HHMM>-<bước>.png`.
- Mọi test phải chạy offline (`node --test`), không gọi Studio thật trừ T10.

## Review Focus

- Studio đổi DOM/không có nút → phải báo lỗi kèm ảnh, không treo im.
- Máy ở màn hình login → Chrome không vẽ được; phải rơi xuống `--headless=new` rồi vẫn báo Telegram.
- Kit không phải 9:16 hoặc thiếu asset → không được dựng, không được kéo giãn.
- Chạy 2 lần cùng ngày → lần 2 phải `skipped:"already-done"`, không đẻ project thứ hai.
- Video ra quá ngắn/dọc sai/không tiếng với kit cần tiếng → phải fail, không ghi queue.

---

### Task 1: Hợp đồng kit

**Files:** Create `tools/youtube/user-loop/kit-contract.mjs`, `tools/youtube/user-loop/kit-contract.test.mjs`

**Interfaces:**
- Produces `contractFor(kitId, { kitsFile, samplesDir }) -> { ok, aspect, needAudio, missingAssets, reason }`

- [ ] **Step 1: Viết test fail** — `contractFor("farm", …)` trả `ok:true, aspect:"9:16"`;
  `contractFor("profile-intro", …)` trả `ok:false, aspect:"16:9"`, `reason:"aspect_not_vertical"`;
  kit khai `requiredAssets:["photos"]` mà `samplesDir` không có ảnh → `missingAssets:["photos"]`.
- [ ] **Step 2:** `node --test tools/youtube/user-loop/kit-contract.test.mjs` → FAIL (module chưa có).
- [ ] **Step 3:** Cài đặt: đọc `sokinl-ai/data/kit-videos.json` + `sokinl-ai/app/kits.mjs`, suy
  `aspect` (mặc định 9:16, 16:9 nếu khai `aspect:"16:9"` hoặc id thuộc danh sách 16:9), audio theo
  `voiceDefault != null`.
- [ ] **Step 4:** chạy lại → PASS.
- [ ] **Step 5:** commit `feat(user-loop): kit contract gate`.

### Task 2: Não LLM

**Files:** Create `tools/youtube/user-loop/brain.mjs` + `.test.mjs`

**Interfaces:** Produces `brainEnv({ envFile }) -> { CLOUD_LLM_PROVIDER, CLOUD_LLM_BASE_URL, CLOUD_LLM_API_KEY, CLOUD_LLM_MODEL } | {}`

- [ ] **Step 1:** test: file có `FOSTA_KEY=abc` → trả 4 khoá, `MODEL==="cx/gpt-6.1-sol"`,
  `BASE_URL==="https://codex.fosta.app/v1"`; file không có key → `{}`.
- [ ] **Step 2:** chạy test → FAIL.
- [ ] **Step 3:** cài đặt (parse dòng `KEY=value`, không in key ra log).
- [ ] **Step 4:** PASS. **Step 5:** commit.

### Task 3: Bằng chứng

**Files:** Create `tools/youtube/user-loop/evidence.mjs` + `.test.mjs`

**Interfaces:** Produces `makeEvidence({ root, shift, now })` → `{ shot(page, step): Promise<string>, summary(obj): string }`

- [ ] **Step 1:** test: tên file khớp regex `userloop-17h-\d{4}-tao-project\.png`; `summary()`
  trả JSON parse được, có `shift`, `ok`, `steps[]`.
- [ ] **Step 2:** FAIL. **Step 3:** cài đặt. **Step 4:** PASS. **Step 5:** commit.

### Task 4: Lái Chrome + luồng 17h

**Files:** Create `tools/youtube/user-loop/browser.mjs`, `tools/youtube/user-loop/steps-17h.mjs`,
`tools/youtube/user-loop/run-user-shift.mjs`

**Interfaces:**
- Consumes `contractFor`, `brainEnv`, `makeEvidence`.
- Produces `runShift17h({ dryRun, root, queueFile, studioUrl }) -> { ok, projectId, mp4Path, aspect, durationSec, screenshots }`
- CLI: `node tools/youtube/user-loop/run-user-shift.mjs --shift 17h [--dry-write] [--url …]`

- [ ] **Step 1:** test hermetic cho `parseArgs` + `chooseMode("17h")==="marketer"` /
  `chooseMode("06h")==="casual"`; test `expectedOutPath("17h",2,"tech")==="tmp/Ngay02_tech_v2_17h_Pro.mp4"`.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** cài đặt `browser.mjs` (mở Chrome thật headed, profile `tmp/chrome-userloop/`, viewport
  1440×900; nếu ảnh chụp toàn đen hoặc 60 giây không tiến triển → khởi động lại bằng `--headless=new`
  và ghi cờ `headlessFallback:true`). `steps-17h.mjs` bấm: chọn "Edit chuyên sâu sau Marketing",
  nhập chủ đề, "Tạo video →", ở trang project bấm "Dựng video", chờ DOM báo xong (poll 10s, tối đa
  20 phút, chụp mỗi 60s), lấy MP4. `run-user-shift.mjs` ghép các bước, `ffprobe` kiểm aspect/audio/
  thời lượng 8–90s, in JSON cuối.
- [ ] **Step 4:** PASS phần hermetic.
- [ ] **Step 5:** chạy thật 1 lần với kit `farm`: `node tools/youtube/user-loop/run-user-shift.mjs
  --shift 17h --dry-write`. Kỳ vọng: có `tmp/Ngay02_farm_v2_17h_Pro.mp4`, ≥6 ảnh, JSON `ok:true`.
- [ ] **Step 6:** commit.

### Task 5: Ghi queue

**Files:** Create `tools/youtube/user-loop/queue-writer.mjs` + `.test.mjs`

**Interfaces:** Produces `writeCandidate({ queueFile, shift, entry })`, `pickWinner({ queueFile, rubric })`,
`alreadyDone({ queue, shift, date }) -> boolean`

- [ ] **Step 1:** test trên queue giả: `writeCandidate` thêm `candidate_17h` và đổi `status`; gọi lần 2
  cùng ngày → `alreadyDone` true; `pickWinner` chọn bản điểm cao, ghi `selectedWinner`
  `READY_FOR_20H_UPLOAD` + `title`/`description`; file `.bak` được tạo trước khi ghi.
- [ ] **Step 2:** FAIL. **Step 3:** cài đặt. **Step 4:** PASS. **Step 5:** commit.

### Task 6: Khoá + retry + JSON

**Files:** Modify `tools/youtube/user-loop/run-user-shift.mjs`, Create `tools/youtube/user-loop/lock.mjs` + test

- [ ] **Step 1:** test: tạo lock `user-shift-17h.lock` còn sống → chạy → `{"skipped":"locked"}` exit 0;
  lock chết (quá 6h) → tiếp quản; `--dry-write` không ghi queue.
- [ ] **Step 2:** FAIL. **Step 3:** cài đặt (dùng lại đúng khuôn `acquireShiftLock` của `run-shift.mjs`).
- [ ] **Step 4:** PASS. **Step 5:** commit.

### Task 7: Cắm não vào Studio (DSH tự làm)

**Files:** Modify `sokinl-ai/app/preflight.mjs` (`envFor`), Test `sokinl-ai/app/preflight.test.mjs` (tạo nếu chưa có)

- [ ] **Step 1:** test: env có `FOSTA_KEY` → `envFor()` trả `CLOUD_LLM_BASE_URL=https://codex.fosta.app/v1`,
  `CLOUD_LLM_MODEL=cx/gpt-6.1-sol`; không có → giữ mặc định Command-Code.
- [ ] **Step 2:** FAIL. **Step 3:** cài đặt (đọc `.agents/state/fosta.env`, không log key). **Step 4:** PASS.
- [ ] **Step 5:** khởi động lại Studio và xác nhận `/api/preflight` vẫn xanh. **Step 6:** commit.

### Task 8: Tiêu đề thật ở ca 20h (DSH tự làm)

**Files:** Modify `tools/youtube/run-shift.mjs` (`runShift20h`), Test `tools/youtube/run-shift.test.mjs`

- [ ] **Step 1:** test fixture: `selectedWinner.title` có → lệnh gọi `upload.mjs` chứa `--title <title>`
  (kiểm bằng stub `node` in ra argv); không có title → không truyền cờ.
- [ ] **Step 2:** FAIL. **Step 3:** cài đặt. **Step 4:** PASS. **Step 5:** commit.

### Task 9: Lịch (DSH tự làm)

**Files:** Create `tools/youtube/install-user-loop-launchd.sh` (khuôn theo `install-shift-launchd.sh`)

- [ ] **Step 1:** cài 2 job `com.sokinl.user-shift-06h` (06:00, retry 06:30/07:30) và `-17h`
  (17:00, retry 17:30/18:30), gọi `run-user-shift.mjs`.
- [ ] **Step 2:** `launchctl print` từng job thấy đúng calendar + arguments; `launchctl kickstart -p`
  job 17h **không** chạy (chỉ cài, chưa bật vì chưa nghiệm thu xong T10) — bật bằng `--arm`.
- [ ] **Step 3:** commit.

### Task 10: Nghiệm thu thật trước khi bật lịch (DSH tự làm)

- [ ] **Step 1:** chạy tay ca 17h cho kit `farm` (`--dry-write`), đọc JSON cuối.
- [ ] **Step 2:** `ffprobe`: 1080×1920, có audio, 8–90s; đọc 2 frame bằng `read_image`.
- [ ] **Step 3:** so với `out/g3-samples/farm/master-9x16.mp4`: khác nội dung (không phải bản cắt).
- [ ] **Step 4:** chạy lại cùng ngày → `skipped:"already-done"`; `ls tmp/eyes | wc -l` tăng.
- [ ] **Step 5:** thử kit bị chặn (`profile-intro`) → `failedRenderKits` có `reason:"kit_contract_blocked"`.
- [ ] **Step 6:** chỉ khi 1–5 đạt mới `--arm` lịch; báo cáo anh kèm ảnh + JSON.
