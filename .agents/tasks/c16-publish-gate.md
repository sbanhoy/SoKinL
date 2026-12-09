# Task: Cổng duyệt đăng YouTube ca 20h + đăng unlisted

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=high
approved_by=anh Long ("Cổng duyệt + unlisted" — chat 14/11/2026, sau khi Claude kiểm mã ca 20h)
approved_at=2026-11-14T10:30+07:00
resource=light
subagents=no
write_scope=tools/youtube/publish-gate.mjs
write_scope=tools/youtube/publish-gate.test.mjs
write_scope=tools/youtube/upload-args.mjs
write_scope=tools/youtube/upload-args.test.mjs
write_scope=tools/youtube/run-shift.mjs
write_scope=tools/youtube/run-shift.test.mjs
write_scope=tools/youtube/shift-run.sh
write_scope=.agents/runs/c16-publish-gate/**
qc=node --check tools/youtube/publish-gate.mjs && node --check tools/youtube/run-shift.mjs && node --check tools/youtube/upload-args.mjs && bash -n tools/youtube/shift-run.sh
qc=node tools/studio-ci/checks/check-publish-gate.mjs
qc=node --test tools/youtube/publish-gate.test.mjs tools/youtube/upload-args.test.mjs tools/youtube/run-shift.test.mjs tools/youtube/shift-run.test.mjs tools/youtube/upload.test.mjs
-->

## Bối cảnh (Claude đã đo 14/11)
Ca 20h (`run-shift.mjs` → `runShift20h`) tự đăng YouTube **public** mà không ai duyệt: `upload-args.mjs:10` gắn cứng `--public`; trạng thái `READY_FOR_20H_UPLOAD` do ca user-loop tự ghi. 12/11 đã đăng thật 1 video. Trái luật 1 (không tự đăng khi chưa có anh duyệt). Anh quyết: **có cổng duyệt theo từng video, và đăng `unlisted`** (anh tự bật public trên YouTube).

## Việc phải làm
1. **`tools/youtube/publish-gate.mjs`** (mới; bộ kiểm `check-publish-gate.mjs` kiểm đúng API này), chỉ dùng `node:` built-in:
   - `approvalsDirFor(root)` → `path.join(root, ".agents/state/approvals/youtube")`.
   - `sha256File(absPath)` → hex sha256 nội dung file.
   - `approve({ videoPath, root, by = "anh", note = "" })`: `videoPath` tương đối thì tính theo `root`. Ghi `<dir>/<sha256>.json` = `{ sha256, videoPath, approvedAt (ISO), by, note }` (tạo thư mục nếu thiếu). Trả `{ ok: true, sha256, file }`; video không có → `{ ok: false, reason: "video-missing" }`.
   - `checkApproval({ videoPath, root })`: **không bao giờ throw**. Trả `{ ok, reason, sha256 }` với `reason` ∈ `approved | no-approval | video-missing | bad-approval`. `ok=true` CHỈ khi file `<sha256 của video hiện tại>.json` tồn tại, parse được, và trường `sha256` bên trong đúng bằng sha256 đó.
   - CLI (khi chạy trực tiếp): `node tools/youtube/publish-gate.mjs approve --video <p> [--by anh] [--note "..."]` và `status --video <p>`. Gốc = `process.env.RUN_SHIFT_ROOT` nếu có, không thì gốc repo (giống `run-shift.mjs`). In 1 dòng JSON. `status`: exit 0 nếu đã duyệt, 1 nếu chưa. `approve`: exit 0 khi ghi được.
2. **`upload-args.mjs`**: thay `"--public"` bằng `"--privacy", "unlisted"` (cùng vị trí). Sửa `upload-args.test.mjs` test 1 cho khớp.
3. **`run-shift.mjs` → `runShift20h`**: trong nhánh `w.status === "READY_FOR_20H_UPLOAD"` (chưa đăng hôm nay), TRƯỚC khi dựng tham số/gọi `upload.mjs`: gọi `checkApproval({ videoPath: w.videoPath, root: ROOT })` (import từ `./publish-gate.mjs`). Chưa duyệt → **không gọi upload.mjs**, `action = "awaiting-approval"`, log 1 dòng `[20h] Chờ anh duyệt: node tools/youtube/publish-gate.mjs approve --video <path>`, kèm `videoPath` + `reason` trong giá trị trả về; vẫn chạy metrics + đồng bộ Drive như cũ.
   - Đăng thành công: đổi `UPLOADED_PUBLIC` → **`UPLOADED_UNLISTED`** ở `w.status`, `w.youtubeUploadStatus`, `queue.status`.
   - Nhánh "đã đăng, chỉ kéo metrics" (dòng ~301) và `runShift00h` (`const uploaded = ...`, dòng ~383): coi **cả** `UPLOADED_PUBLIC` (dữ liệu cũ) **và** `UPLOADED_UNLISTED` là đã đăng.
   - Không đổi gì khác trong file.
4. **`shift-run.sh`**: thêm `awaiting-approval` vào danh sách `""|keep|skip|skip-upload|idle|xong) SEND=0` (ca chạy lại không nhắn Telegram lặp; ca 20:00 `always` vẫn nhắn 1 lần). Không đổi gì khác.
5. **`publish-gate.test.mjs`** (node --test) + thêm test vào `run-shift.test.mjs` cho: 00h xoay khi `UPLOADED_UNLISTED`; 20h chưa duyệt → `awaiting-approval` (dùng `RUN_SHIFT_ROOT` workspace giả như các test sẵn có).

## Cấm
- Chỉ ghi trong `write_scope`. Không tái cấu trúc, không đổi tên hàm, không sửa `upload.mjs`, `user-loop/**`, `tools/studio-ci/**` (kể cả bộ kiểm của Claude).
- **KHÔNG** gọi YouTube/Drive thật; KHÔNG chạy `run-shift.mjs` hay `upload.mjs` mà không có `RUN_SHIFT_ROOT` trỏ workspace giả.
- **KHÔNG** tạo file duyệt trong `.agents/state/approvals/` thật; KHÔNG chạy `publish-gate.mjs approve` trên video thật. Chỉ anh (qua Claude) được duyệt.
- KHÔNG `launchctl`, không sửa plist, không sửa `.agents/state/daily-publish-queue.json` thật. Không commit (Claude commit sau nghiệm thu).

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 40 dòng: diff tóm tắt từng file, số test pass.
