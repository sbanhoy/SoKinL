> **ĐÓNG 04/12/2026** (P3.4, anh Long duyệt dọn plan): 0 mục xong, không đổi từ 11/2026, không gắn mốc trong map/kenh/lo-trinh.md. Có thể mở lại bằng cách chuyển ra khỏi `_dong/`.

# Phác hoạ theo phụ đề (kit #28) — Implementation Plan

> Đóng: 2026-11-03 — chốt sổ lịch sử, không còn theo dõi. Ô checkbox giữ nguyên làm dấu vết thi công, không tick lại.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Kit `phac-hoa-phu-de` chạy được trong studio: nhận SRT + ảnh line-art mỗi cảnh, render bằng engine repo vendor nguyên, ra MP4 1080×1920 có giọng Việt, phụ đề burn, QC pass.

**Architecture:** Engine Python của `geeklee/srt-whiteboard-animation` (commit `696a724`) được vendor nguyên vào `sokinl-ai/engines/whiteboard-srt`, khoá bằng sha256. Studio chỉ thêm 4 lớp mỏng quanh nó: entry kit, script nháp annotation, runner gọi engine, script QC. Không sửa một dòng nào trong đường vẽ.

**Tech Stack:** Python 3 venv (opencv-python, numpy, av, Pillow), Node 20 ESM, ffmpeg, node:test.

**Spec:** `docs/superpowers/specs/2026-11-02-phac-hoa-phu-de-design.md`

## Global Constraints

- Engine upstream: `geeklee/srt-whiteboard-animation`, commit `696a724`, MIT. Giữ `LICENSE`.
- Ba file vẽ bất khả xâm phạm: `scripts/stream_render.py`, `scripts/render_stream_whiteboard.py`, `scripts/merge_scenes.py`.
- Render: `--fps 60 --cap-long-edge 1920 --ink-path grid --color-fill contour-wipe`, vào ảnh 1080×1920, ra 1080×1920.
- Màu giấy trong khung ra: `#F6F1E3` (không phải `#F5EBD7`).
- Ảnh đầu vào: 1080×1920, nền giấy, tuyệt đối không chữ.
- Không audio trong engine. Audio, phụ đề, đóng gói là việc của studio.
- Mọi văn bản hướng người dùng: tiếng Việt, xưng em/gọi anh.
- Không sửa `sokinl-ai/web/**`, không đẩy kit lên `TYPES`.

## Review Focus

- Ảnh khách đưa sai tỉ lệ (16:9, 4:3): runner phải dừng với lỗi rõ, không crop, không kéo giãn.
- SRT có cue quá dài hoặc quá ngắn: `parse_srt.py` phải vẫn chia được cảnh trong khoảng 25–35s, không chia ra cảnh 3s.
- Annotation nháp có vùng chồng nhau: phải ghi `protectedRegions` hoặc dồn thứ tự, không để nét cảnh sau lộ ở cảnh trước.
- Render dở dang (máy sleep, đĩa đầy): runner không được nối file hỏng, phải kiểm `ffprobe` từng cảnh trước khi merge.
- Thiếu ảnh hoặc thiếu venv: báo đúng bước nào thiếu, không render ra file 0 byte.

---

### Task 0: Nội dung mẫu + spec ảnh (DSH tự làm, không giao worker)

**Files:**
- Create: `out/phac-hoa-phu-de/script.md`
- Create: `out/phac-hoa-phu-de/art-spec.md`

**Interfaces:**
- Produces: chủ đề 2 cảnh, lời thoại tiếng Việt ~45s, và prompt sinh 2 ảnh line-art theo đúng luật §4 của spec.

- [ ] **Step 1:** Viết `script.md`: 2 cảnh, mỗi cảnh 20–25s, một ý/cảnh, câu ngắn để SRT tách sạch.
- [ ] **Step 2:** Viết `art-spec.md`: kích thước 1080×1920, nền `#F5EBD7`, nét chì xám đậm, chỉ đỏ/cam/xanh làm điểm nhấn, cấm chữ/số/3D/ảnh thật, chừa lề 120px, mỗi cảnh 3–5 chủ thể rời nhau để tách vùng.
- [ ] **Step 3:** Giao anh sinh 2 ảnh, đặt vào `out/phac-hoa-phu-de/scene-01.png`, `scene-02.png`.

---

### Task 1: Vendor engine + khoá hash

**Files:**
- Create: `sokinl-ai/engines/whiteboard-srt/{LICENSE,SKILL.md,UPSTREAM.md,assets/,scripts/}`
- Create: `tools/kit-gate/whiteboard-upstream.mjs`
- Test: `tools/kit-gate/whiteboard-upstream.test.mjs`

**Interfaces:**
- Produces: `verifyUpstream({engineDir, lockPath}) -> {ok: boolean, bad: string[]}`; CLI `node tools/kit-gate/whiteboard-upstream.mjs` exit 0 khi khớp, exit 1 khi lệch.

- [ ] **Step 1: Viết test fail**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyUpstream } from "./whiteboard-upstream.mjs";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";

test("báo lệch khi hash không khớp", () => {
  const dir = mkdtempSync("/tmp/wb-");
  mkdirSync(`${dir}/scripts`, { recursive: true });
  writeFileSync(`${dir}/scripts/stream_render.py`, "x");
  writeFileSync(`${dir}/UPSTREAM.md`, "stream_render.py deadbeef\n");
  const r = verifyUpstream({ engineDir: dir, lockPath: `${dir}/UPSTREAM.md` });
  assert.equal(r.ok, false);
  assert.deepEqual(r.bad, ["stream_render.py"]);
});
```

- [ ] **Step 2:** `node --test tools/kit-gate/whiteboard-upstream.test.mjs` → FAIL (module không tồn tại).
- [ ] **Step 3:** Clone đúng commit vào `tmp/`, copy `LICENSE SKILL.md assets scripts` sang `sokinl-ai/engines/whiteboard-srt/`. Không copy `.venv`, `examples/`.
- [ ] **Step 4:** Tính `shasum -a 256` cho 3 file vẽ, ghi `UPSTREAM.md` dạng `<tên file> <sha256>` mỗi dòng, kèm repo + commit + ngày vendor + license.
- [ ] **Step 5:** Implement `verifyUpstream` đọc lock, hash từng file, trả danh sách lệch. CLI in `OK` hoặc danh sách lệch và `exitCode = 1`.
- [ ] **Step 6:** `node --test tools/kit-gate/whiteboard-upstream.test.mjs` → PASS; `node tools/kit-gate/whiteboard-upstream.mjs` → OK.
- [ ] **Step 7:** Commit.

---

### Task 2: Ghi danh kit + slot + playbook

**Files:**
- Modify: `sokinl-ai/app/kits.mjs` (thêm entry sau `"footage-bum"`)
- Create: `sokinl-ai/app/kits.test.mjs`
- Modify: `.agents/state/kit-roadmap.md` (thêm dòng slot 28)
- Create: `sokinl-ai/engines/whiteboard-srt/playbook/SKILL.md`

**Interfaces:**
- Produces: `KIT_LIST` có phần tử `id === "phac-hoa-phu-de"` với `aspect: "9:16"`, `skillName: "sokinl-kit-phac-hoa-phu-de"`, `steps` gồm `render` và `deliver`.

- [ ] **Step 1: Viết test fail**

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { KIT_LIST } from "./kits.mjs";

test("kit phac-hoa-phu-de có mặt và đủ trường", () => {
  const k = KIT_LIST.find((x) => x.id === "phac-hoa-phu-de");
  assert.ok(k, "thiếu kit");
  assert.equal(k.aspect, "9:16");
  assert.equal(k.skillName, "sokinl-kit-phac-hoa-phu-de");
  assert.ok(k.requiredAssets.length >= 2);
});
```

- [ ] **Step 2:** `node --test sokinl-ai/app/kits.test.mjs` → FAIL.
- [ ] **Step 3:** Thêm entry theo §6.2 của spec, đủ trường như các kit khác (`steps`, `quickActions`, `notes`, `outputLength: "30–60 s"`, `inputs`).
- [ ] **Step 4:** Thêm dòng roadmap `| 28 | Phác hoạ theo phụ đề | G1 xong · chờ G3 | phac-hoa-phu-de | ảnh line-art/cảnh + SRT |`.
- [ ] **Step 5:** Viết `playbook/SKILL.md`: frontmatter name `sokinl-kit-phac-hoa-phu-de`, luồng 9 bước §6.3, lệnh render đầy đủ, luật ảnh, luật duyệt annotation.
- [ ] **Step 6:** `node --test sokinl-ai/app/kits.test.mjs` → PASS.
- [ ] **Step 7:** Symlink (DSH chạy, cần quyền ngoài workspace): `~/.claude/skills/sokinl-kit-phac-hoa-phu-de` → `sokinl-ai/engines/whiteboard-srt/playbook`, mirror sang `~/.agents/skills`. Kiểm: `node -e "import('./sokinl-ai/app/preflight.mjs')"` báo skill OK.
- [ ] **Step 8:** Commit.

---

### Task 3: Nháp annotation từ SRT

**Files:**
- Create: `sokinl-ai/engines/whiteboard-srt/studio/draft-annotation.mjs`
- Test: `sokinl-ai/engines/whiteboard-srt/studio/draft-annotation.test.mjs`

**Interfaces:**
- Produces: `draftAnnotation({cues, width, height, labels, sceneId}) -> annotation`. `cues: {startMs,endMs,text}[]`, `labels: string[]` (1–6 nhãn, thứ tự = thứ tự vẽ). Trả object đúng schema repo: `canvas`, `storyBasis`, `sceneDurationMs`, `elements[]` với `region` nguyên pixel, `reveal.startMs/durationMs`, `handPath`.

- [ ] **Step 1: Viết test fail**

```js
test("3 nhãn chia 3 dải dọc, sequence 1..3, startMs nối tiếp", () => {
  const a = draftAnnotation({
    cues: [{ startMs: 0, endMs: 4000, text: "một" }, { startMs: 4000, endMs: 9000, text: "hai ba" }],
    width: 1080, height: 1920, labels: ["a", "b", "c"], sceneId: "scene-01",
  });
  assert.equal(a.canvas.width, 1080);
  assert.deepEqual(a.elements.map((e) => e.sequence), [1, 2, 3]);
  assert.equal(a.elements[0].reveal.startMs, 0);
  assert.equal(a.elements[1].reveal.startMs, a.elements[0].reveal.startMs + a.elements[0].reveal.durationMs);
  for (const e of a.elements) {
    assert.ok(e.region.x >= 0 && e.region.x + e.region.width <= 1080);
    assert.ok(e.region.y >= 0 && e.region.y + e.region.height <= 1920);
  }
  assert.ok(a.sceneDurationMs >= 9000);
});
```

- [ ] **Step 2:** Chạy test → FAIL.
- [ ] **Step 3:** Implement: chia `height` thành N dải bằng nhau (N = labels.length), `region.width = width - 2*lề`, lề 40px; `durationMs` mỗi vùng tỉ lệ số ký tự cue tương ứng, tổng bằng `sceneDurationMs`; `subtitle` = cue khớp mốc thời gian; `narrativeRole` = `labels[i]`.
- [ ] **Step 4:** Chạy test → PASS. Thêm 1 test biên: `labels.length === 1` cho 1 vùng phủ 80% khung.
- [ ] **Step 5:** Commit.

---

### Task 4: Runner

**Files:**
- Create: `tools/phac-hoa/run.mjs`
- Test: `tools/phac-hoa/run.test.mjs`

**Interfaces:**
- Produces: `buildRenderArgs({envPy, png, ann, out, hand, fps, cap}) -> string[]`; `runProject({dir, srt, voice, music, burnCaptions}) -> {mp4, exitCode}`.
- Consumes: `draftAnnotation` (Task 3), engine scripts (Task 1).

- [ ] **Step 1: Viết test fail** cho `buildRenderArgs`: đúng thứ tự `[render_stream_whiteboard.py, png, ann, out, hand, "--ink-path","grid","--color-fill","contour-wipe","--fps","60","--cap-long-edge","1920"]`.
- [ ] **Step 2:** Chạy → FAIL.
- [ ] **Step 3:** Implement `buildRenderArgs` thuần, không I/O.
- [ ] **Step 4:** Chạy → PASS.
- [ ] **Step 5:** Implement `runProject`: kiểm ảnh ≥1, mỗi ảnh đúng 1080×1920 (đọc bằng `ffprobe`), chuẩn bị venv bằng `prepare_env.py` và bắt dòng `ENV_PY=`, render từng cảnh, `ffprobe` từng file, merge, mux `ffmpeg -i silent.mp4 -i voice.wav -i music.mp3`, burn ASS nếu bật, ghi `out/<dir>/qc-input.json`.
- [ ] **Step 6:** Test tích hợp với engine giả (script shell ghi file rỗng): thiếu ảnh → exit 2 kèm thông báo "thiếu ảnh cảnh 2".
- [ ] **Step 7:** Commit.

---

### Task 5: QC + golden

**Files:**
- Create: `tools/phac-hoa/qc.mjs`
- Create: `sokinl-ai/engines/whiteboard-srt/golden/fixture.json`
- Test: `tools/phac-hoa/qc.test.mjs`

**Interfaces:**
- Produces: `checkPaper({frame, hex}) -> boolean`, `checkNoLeak({early, late, region}) -> boolean`, `qaVideo(mp4) -> qc` ghi `qc.json` đúng schema hiện có (width, height, fps, duration_seconds, lufs, true_peak_dbfs, file_size_bytes).

- [ ] **Step 1: Viết test fail** cho `checkPaper`: frame toàn `#F6F1E3` → true; frame `#F5EBD7` → false.
- [ ] **Step 2:** Chạy → FAIL. Implement đọc pixel bằng `ffmpeg -f rawvideo`, không cần thư viện ảnh. PASS.
- [ ] **Step 3:** Golden: render `examples/scene-01-monkey-mountain-banana.png` + annotation của nó bằng engine đã vendor, tham số pin trong spec; ghi `fixture.json` `{commit, argv, sha256, ssimp}`.
- [ ] **Step 4:** `node tools/phac-hoa/qc.mjs --golden` render lại và so SSIM với golden, fail nếu < 0,999.
- [ ] **Step 5:** `qaVideo` chạy `ffprobe` + `loudnorm` 2 lượt, ghi `qc.json`.
- [ ] **Step 6:** Commit.

---

### Task 6: Video mẫu + G3

**Files:**
- Create: `out/phac-hoa-phu-de/master-phac-hoa-phu-de.mp4`
- Create: `out/phac-hoa-phu-de/qc.json`
- Create: `sokinl-ai/docs/research/KIT-PHAC-HOA-PHU-DE-2026-11.md`

- [ ] **Step 1:** Sinh giọng VieNeu từ `script.md`, transcribe ra SRT.
- [ ] **Step 2:** `parse_srt.py` ra 2 cảnh; viết 2 `annotation.json` bằng `draft-annotation.mjs`, duyệt bằng ảnh preview gửi anh.
- [ ] **Step 3:** `node tools/phac-hoa/run.mjs --dir out/phac-hoa-phu-de`, render 2 cảnh, merge, mux.
- [ ] **Step 4:** `node tools/phac-hoa/qc.mjs out/phac-hoa-phu-de/master-phac-hoa-phu-de.mp4` → `qc.json` pass cả 7 cổng §6.5.
- [ ] **Step 5:** Research doc ≥3 URL, có mục "Luật tách" so với comic-hype / kinetic-type / big-canvas / sketch-mindmap-canvas.
- [ ] **Step 6:** `node tools/kit-gate/theme-gate.mjs` → `phac-hoa-phu-de` ✓ ✓ ✓ ✓.
- [ ] **Step 7:** Commit + báo anh.

---

## Nghiệm thu toàn plan

```bash
node --test tools/kit-gate/whiteboard-upstream.test.mjs tools/phac-hoa/
node tools/kit-gate/whiteboard-upstream.mjs
node tools/phac-hoa/qc.mjs --golden
node tools/kit-gate/theme-gate.mjs
ffprobe -v error -show_entries stream=width,height,r_frame_rate -of csv out/phac-hoa-phu-de/master-phac-hoa-phu-de.mp4
```
