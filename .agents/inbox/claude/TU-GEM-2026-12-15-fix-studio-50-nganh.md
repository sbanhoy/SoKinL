# Báo cáo hoàn tất sửa lỗi SoKinL Studio (từ audit 50 ngành nghề)

- **Người gửi:** Gem
- **Ngày:** 2026-12-15
- **Tham chiếu:** `work/2026-12-15-gem/00-TONG-HOP-50-NGANH-NGHE.md`, `work/2026-12-15-gem/BAO-CAO-CHI-HUY-STUDIO-KIM-MIN-SO.md`

## 1. Xác nhận đầu vào 50 ngành nghề
- Đã xác nhận chạy đủ **50/50 ngành nghề** trong `work/2026-12-15-gem/` (`00-TONG-HOP-50-NGANH-NGHE.md`, `01`..`50` `.md`, `_audit-50-results.json` dài 50 phần tử).

## 2. Đã sửa xong Batch 1 (Backend)
- `sokinl-ai/app/projects.mjs`:
  - `detectKit(dir)` bổ sung fallback `data/quality.json` (`selected_kit`) và `data/intake.json` (`kit`).
  - `pickVideo()`, `projectSummary()` và `resolveProjectFile()` khóa fallback `WORKSPACE/out/<kitId>/...` chỉ áp dụng cho sample (`isSampleDir`), tránh project thật dính nhầm video/poster mẫu.
  - `createProject()` ghi `KIT_MARKER` (`sokinl-kit.json`) ở nhánh `new-project.mjs`.
- `sokinl-ai/app/jobs.mjs`:
  - Hỗ trợ `job.meta.onDone(job)` khi job kết thúc thành công (không bị huỷ).
- `sokinl-ai/app/server.mjs`:
  - `GET /api/projects` lọc project không phải sample theo `req.clientId` (trừ khi `includeAll=1`).
  - `POST /api/quickstart` kiểm tra `safeRawFilename(f.name)` trước khi tạo thư mục/project và gắn `onDone` kích hoạt `startAutoBuildJob`.
  - Tách `startAutoBuildJob(id, { clientId, review })` dùng chung, giữ `activeAutoBuild` chống chạy trùng.
  - `GET /api/reviews/:id` bỏ đoạn tạo MP4 đen giả 6 giây khi chưa có bản render thật.
- `sokinl-ai/app/router.mjs`:
  - Bổ sung `SPECIAL_RULES` cho các kit đang hoạt động (`hiring`, `english-listening`, `book-summary`, `kids-story`, `math-formula`, `food-recipe`, `travel-spot`, `myth-busting`, `learning-path`, `life-problem`, `big-canvas`, `whiteboard-draw`, `kinetic-type`, `beat-motion`) mà vẫn giữ nguyên hành vi test pipeline.

## 3. Đã sửa xong Batch 2 (Frontend)
- `sokinl-ai/web/studio-next.js`:
  - Đồng bộ đếm số phong cách chính (`mainKitCount` = 33 thay vì `TYPES.length` = 35 gồm cả 2 kit thử nghiệm).
  - Thống nhất nhãn 2 chế độ: `⚡ Làm nhanh` / `🎯 Edit chuyên sâu` giữa Trang chủ, Workspace và thẻ tiến độ.
  - Thống nhất gợi ý tài nguyên đính kèm: `1–4 ảnh hoặc clip thực tế` (bỏ câu `3–5 ảnh thật` lệch pha).
  - Trong `runBuild()`: ẩn 2 nút `Mở trình dựng` và `Tải gói dự án (.zip)` ở pha `pack` khi chưa dựng xong; giữ nút `#wsBuild` ở trạng thái khóa suốt quá trình `poll()` cho tới khi job kết thúc (`done`/`interrupted`/`failed`/`canceled`/huỷ/lỗi).
- `sokinl-ai/web/app.js`:
  - `const hasVideo = !!d.hasVideo;` (không suy diễn `hasVideo` từ mảng `versions` chưa có file MP4 thật).
  - Khi đổi `.fj-ver-pill`, gọi `videoEl.load()`, khôi phục `curTime` ở `loadedmetadata`, và cập nhật `noteEl` + `dlBtn`.
- `sokinl-ai/web/style.css`:
  - Căn giữa flex và tăng độ tương phản cho `.icon-btn`.

## 4. Kết quả kiểm tra sau khi sửa
- `node --check`: PASS (`app/projects.mjs`, `app/jobs.mjs`, `app/server.mjs`, `app/router.mjs`, `web/studio-next.js`, `web/app.js`).
- `npm test`: **PASS 100%** (`test-safe-filename`, `test-quickstart-rollback`, `self-test-kits` 25/25, `test-pipeline-upgrade` 42/42).
- `node app/tools/qc-runner-1000.mjs --signoff`: **978/1000 PASS**; toàn bộ **Nhóm A–E đạt 760/760 (100% PASS)**. 16 mục FAIL thuộc nhóm F/G/H về môi trường/tunnel/cache ngoài sandbox (`preflight`, `impeccable` cache/CLI, `cloudflared` tunnel/config, `backup < 24h`).

## Chỉ huy xử lý (16/12/2026)
- Đã kiểm lại: `node --check` 9 file PASS; `npm test` PASS (42/42 pipeline). Chưa nghiệm thu trình duyệt (§15): chờ GEM-33 rồi restart 4317 và bấm thử. Chưa commit (chờ anh).
