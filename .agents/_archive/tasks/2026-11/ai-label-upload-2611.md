# Task: upload.mjs gắn nhãn nội dung AI (containsSyntheticMedia) khi upload YouTube

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=30
# R1: chỉ sửa mã + test trong workspace, lùi được bằng git. KHÔNG upload thật, KHÔNG gọi API YouTube thật (upload thật là R3).
risk=R1
approved_by=anh
approved_at=2026-11-26T09:00+07:00
resource=normal
depends_on=
subagents=no
constitution=
write_scope=tools/youtube/upload.mjs
write_scope=tools/youtube/upload.test.mjs
write_scope=.agents/runs/ai-label-upload-2611/**
qc=bash tools/night/checks/check-ai-label-upload.sh
qc=node --check tools/youtube/upload.mjs
qc=node --test tools/youtube/upload.test.mjs tools/youtube/upload-args.test.mjs
qc=node --test tools/youtube/publish-gate.test.mjs
-->

## Mục tiêu
Mốc kênh 08/12/2026 (tập 1 public): mọi video đăng qua `tools/youtube/upload.mjs` phải gửi `status.containsSyntheticMedia` (YouTube Data API v3, `videos.insert` part=status) để gắn nhãn nội dung AI. Mặc định BẬT; tắt chỉ khi có cờ rõ ràng. Có unit test.

## LUẬT LÀM VIỆC
- KHÔNG sửa `tools/night/checks/check-ai-label-upload.sh`: chỉ chạy, đọc dòng `FAIL`.
- CẤM gọi mạng thật, CẤM chạy `upload.mjs` không có `--dry-run`, CẤM đọc/ghi `.agents/state/youtube.env`, `oauth-desktop.json`, `sokinl-ai/data/kit-videos.json`. Test dùng fetch giả (`deps.fetch`) như `upload.test.mjs` hiện có.
- Node thuần ESM, không cài package. Đổi tối thiểu, giữ nguyên hành vi cũ ngoài phần nhãn AI (privacy, madeForKids=false, playlist, skip).
- Không sửa `upload-args.mjs`, `run-shift.mjs`, `publish-gate.mjs` (ca tự động phải nhận nhãn mặc định BẬT mà không cần đổi gì).

## Việc phải làm
Trong `tools/youtube/upload.mjs`:
1. Export hàm thuần `resolveSyntheticMedia(opts = {})`: `opts.aiLabel === false` → `false`; còn lại (undefined, true) → `true`.
2. `uploadAll`: tính `aiLabel = resolveSyntheticMedia(opts)`, đưa vào `result.aiLabel` (cả chế độ dry-run), truyền xuống `insertVideo`; body `status` của `videos.insert` có thêm `containsSyntheticMedia: aiLabel` (giữ nguyên `privacyStatus`, `selfDeclaredMadeForKids`).
3. `setPrivacy` (PUT `videos?part=status`, thay cả khối status) nhận thêm tham số tuỳ chọn `containsSyntheticMedia`; khi có thì đưa vào `status` để đổi privacy không làm rơi nhãn. `uploadAll` truyền `aiLabel` vào mọi chỗ gọi `setPrivacy` cho video của kit đang xử lý (đổi unlisted→public). Lần đẩy bản cũ về private (`previousId`) cũng truyền `aiLabel` của chính run.
4. CLI: `--no-ai-label` → `opts.aiLabel = false`; `--ai-label` → `true`; không cờ → `undefined` (mặc định BẬT). Cập nhật dòng chú thích "Dùng:" ở đầu file nêu hai cờ.
5. Dry-run in thêm trạng thái nhãn trên dòng kế hoạch (ví dụ ` · nhãn AI=bật`), không đổi các phần khác của dòng.

Trong `tools/youtube/upload.test.mjs` thêm test (dùng `mockYoutube`; mở rộng mock nếu cần để bắt body init và body PUT):
- mặc định: body init có `containsSyntheticMedia === true`;
- `aiLabel:false` → `false`; `aiLabel:true` → `true`;
- `resolveSyntheticMedia` 3 trường hợp;
- đổi privacy unlisted→public: body PUT có `containsSyntheticMedia` đúng;
- dry-run: không gọi mạng, `result.aiLabel` đúng.
Tối thiểu 3 chỗ chứa chữ `containsSyntheticMedia` trong file test.

Chạy đủ các `qc=`. Fail thì sửa tối đa 2 vòng, vẫn fail thì `status=failed`, dừng.

## Cấm
Chỉ ghi trong `write_scope`. Không commit, không push, không upload, không duyệt `publish-gate approve`.

## Acceptance (đo được)
- [ ] `check-ai-label-upload.sh` → `KẾT LUẬN: PASS` (đủ mọi dòng PASS)
- [ ] `node --test` upload + upload-args + publish-gate: fail 0
- [ ] `grep -c containsSyntheticMedia tools/youtube/upload.mjs` >= 3
- [ ] Không đụng file ngoài `write_scope`
- [ ] RESULT.md có mục `Lệch spec`; RESULT.json đúng hợp đồng `{"status":..., "files":[...], "qc":[{"cmd":..., "status":"PASS|FAIL"}], "lech_spec":[]}`

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
