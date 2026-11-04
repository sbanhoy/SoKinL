# HANDOFF HO-20261030-1704-studio-studio-kits-1030 — studio: mọi kit tạo được + preflight xanh (hết ENOENT thiếu engine)

> **Dành cho agent GUI (Gemini app / Argon).** Đọc hết file này rồi làm. Không cần hỏi lại vì mục 8 đã chốt.
> Trả bài bằng file `HO-20261030-1704-studio-studio-kits-1030-result.md` cùng thư mục. Không cài tool toàn cục.

## 1. Mục tiêu (1 dòng)
Studio tạo được project cho **cả 9 kit**, `preflight.ok=true`, `npm test` xanh, và có smoke kiểm tra đủ engine — không còn `ENOENT ... explainer-english-learning-music/template`.

## 2. Trạng thái & checkpoint
- **Làn:** `studio` — chỉ được ghi trong làn này.
- **Checkpoint:** commit `8ab7b82` (working tree có sẵn thay đổi `sokinl-ai/app/kits.mjs` thêm kit `big-canvas` — **giữ nguyên**, không revert).
- **Được ghi:** `sokinl-ai/app/**` (kể cả `app/tools/**`) · `.agents/handoff/HO-20261030-1704-studio-studio-kits-1030-result.md` (file kết quả).
- **Cấm chạm:** `~/.claude/skills/**` (đã nối symlink ở ngoài — chỉ đọc) · `.agents/**` (bus của DSH) · `agentvid-kits-2026-10/**` · `sokinl-ai/web/**` trừ khi buộc (ghi lý do) · **không restart** server 4317/4318.
- **Chế độ chạy:** `file` — task phải gắn thư mục `Content Creater` bằng nút + trên Mac.

## 3. Việc phải làm (≤ 6 bước)
1. **Xác nhận gốc lỗi (đã chẩn đoán sẵn, không cần điều tra lại):** 2 engine music-only nằm ở `~/.agents/skill-library/explainer-ai-for-business-music` và `.../explainer-english-learning-music` (có `SKILL.md`, `template/`, `scripts/`), nhưng `sokinl-ai/app/kits.mjs` chỉ đọc `~/.claude/skills/<skillName>`. DSH đã nối symlink 2 thư mục đó vào `~/.claude/skills/` → preflight đã xanh. **Việc của Gemini:** làm studio tự chịu được trường hợp này.
2. Sửa `sokinl-ai/app/kits.mjs`: thêm `resolveSkillDir(kit)` — trả `~/.claude/skills/<skillName>` nếu có `SKILL.md`, ngược lại `~/.agents/skill-library/<skillName>`; dùng nó trong `skillDir()` và mọi chỗ đang `path.join(SKILLS_DIR, kit.skillName)`.
3. Sửa `sokinl-ai/app/preflight.mjs`: check `skill-<id>` dùng `resolveSkillDir` (báo đúng đường dẫn đang dùng); nếu thiếu cả 2 nơi thì ok=false kèm hint rõ.
4. Sửa `sokinl-ai/app/projects.mjs` (`createProject`): trước khi `cpSync(template)` hoặc chạy `scripts/new-project.mjs`, kiểm tra tồn tại → nếu thiếu trả lỗi **400** có message `kit <id> thiếu engine: <path>` (không để ENOENT 500 thô).
5. Sửa `sokinl-ai/app/tools/self-test-kits.mjs`: hiện assert **8 kit** nhưng registry có **9** (thêm `big-canvas`) → `npm test` đang fail. Cập nhật EXPECTED_KITS = 9 kit + assert mọi `skillName` tìm được engine + kit template-copy phải có `template/script.json`, kit scaffold phải có `scripts/new-project.mjs`.
6. Thêm `sokinl-ai/app/tools/smoke-kits.mjs` (offline, không tạo project thật): với từng kit in `✓/✗ kit — engine path — thiếu gì`; exit 1 nếu có kit thiếu. Cho `npm test` gọi cả self-test + smoke (xem `sokinl-ai/package.json`).

## 4. Quyết định đã chốt (KHÔNG hỏi lại)
- **Nguồn engine thật = `~/.agents/skill-library/**`**; **không copy** engine vào repo, không sửa nội dung engine (tầng đóng băng).
- Giữ nguyên tên skill cũ trong registry (`explainer-ai-for-business-music`, `explainer-english-learning-music`) — nơi khác đang tham chiếu.
- Fallback phải **chỉ đọc**, không ghi gì ra ngoài `sokinl-ai/**`.
- Sự thật đã verify bằng curl trên server live: `farm`, `big-canvas` tạo project **OK** (201); `explainer` lỗi `ENOENT .../explainer-ai-for-business-music/template`; `english-learning` cùng lỗi. Nếu anh báo "tất cả kit lỗi": tái hiện bằng `POST /api/projects` với từng kit, ghi rõ kit + body + HTTP status vào result — **không đoán**.

## 5. Acceptance (đo được — bắt buộc)
- [ ] `cd sokinl-ai && npm test` → **exit 0** (self-test 9/9 + smoke 9/9)
- [ ] `cd sokinl-ai && node app/tools/smoke-kits.mjs` → PASS 9/9, in đường dẫn engine từng kit
- [ ] `curl -s 127.0.0.1:4317/api/preflight | jq -r .ok` → `true`
- [ ] Tạo thử rồi xoá, cả 2 kit từng lỗi:
  `curl -s -X POST 127.0.0.1:4317/api/projects -H 'Content-Type: application/json' -d '{"kit":"explainer","slug":"ho-test-explainer"}'` → HTTP 201, rồi `rm -rf "/Users/luongthanhvanlong/Documents/VScode/Content Creater/ho-test-explainer"`; làm y hệt với `english-learning`/`ho-test-english`.
- [ ] `cd "/Users/luongthanhvanlong/Documents/VScode/Content Creater" && git status --porcelain` → chỉ có file trong scope (mục 2) + `ho-test-*` đã xoá
- [ ] Không file nào bị đổi ngoài mục 2; không restart server.

## 6. Môi trường đã sẵn sàng
- Node v22.22.3 · ffmpeg 9.0.2 · ImageMagick 7 · HyperFrames 0.8.75 (cache Chromium có sẵn) · Python pipeline `~/.agentvid/py`.
- Studio live: `http://127.0.0.1:4317` (health 200) + Flow `:4318` — **không restart**.
- Engine 2 kit đã symlink (kiểm tra: `ls -l ~/.claude/skills/explainer-*`).
- Test nhanh không cần server: `cd sokinl-ai && npm test`.

## 7. Ràng buộc
- Không cài dependency toàn cục, không sửa `~/.claude/skills/**`, không xoá symlink engine.
- Không render video, không tạo project rác ngoài `ho-test-*` (nhớ xoá sau test).
- Giữ brand SoKinL AI, 9:16/16:9 đúng kit, tiếng Việt đúng dấu.
- Cần DSH cài gì → ghi vào result mục "Cần DSH cài", không tự làm.

## 8. Câu hỏi mở
(không có — mọi quyết định đã chốt ở mục 4)

## 9. Cách trả kết quả (≤ 15 dòng)
Ghi `HO-20261030-1704-studio-studio-kits-1030-result.md`:
1. Việc đã làm (4–6 gạch đầu dòng)
2. File đã ghi (đường dẫn)
3. Lệnh verify + kết quả từng lệnh (PASS/FAIL, output chính)
4. Kit nào còn thiếu/hỏng + lý do
5. Cần DSH cài / cấp gì (nếu có)
