# Task: P14 — render-lock.sh: xem và dọn khoá render mồ côi

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long ("Giao đợt 2" — sửa lỗi DSH đợt 2, 24/11/2026)
approved_at=2026-11-24T19:00+07:00
resource=light
subagents=no
write_scope=tools/core/render-lock.sh
write_scope=agentvid-kits-2026-10/.claims/render/**
write_scope=_archive/claims-render/**
write_scope=.agents/runs/p14-render-lock/**
qc=bash tools/night/checks/check-render-lock.sh
qc=bash -n tools/core/render-lock.sh
qc=test ! -e agentvid-kits-2026-10/.claims/render/documentary && test ! -e agentvid-kits-2026-10/.claims/render/woodcut-film
qc=test -d agentvid-kits-2026-10/.claims/render
qc=test "$(find _archive/claims-render -type d \( -name documentary -o -name woodcut-film \) | wc -l | tr -d ' ')" = 2
-->

## Bối cảnh
Thư mục khoá render `agentvid-kits-2026-10/.claims/render/` còn 2 khoá mồ côi từ 05/11 (`documentary`, `woodcut-film`, thư mục rỗng) trong khi không có tiến trình render nào (lỗi P14). Khoá kiểu mới do `tools/core/render-ab.sh` tạo là file `*.lock`, dòng đầu dạng `<pid> <epoch> <ai> <việc>`.

## LUẬT LÀM VIỆC
- KHÔNG sửa `tools/night/checks/check-render-lock.sh` — chỉ chạy, đọc dòng `FAIL`.
- Bash thuần (chạy được với bash 3.2 của macOS), không cài gì. Viết gọn (< 120 dòng).
- KHÔNG xoá gì: khoá mồ côi phải `mv` sang thư mục lưu trữ. KHÔNG xoá thư mục `.claims/render` (các script khác dùng nó).
- Không sửa `tools/core/render-ab.sh`, `tools/g3-render.sh` hay script render nào khác. Không chạy render.

## Việc phải làm
1. Viết `tools/core/render-lock.sh`:
   - `status [--dir <claimsRenderDir>]` — in mỗi mục trong thư mục khoá 1 dòng: `<tên>  <live|orphan>  <lý do ngắn>`; exit 0.
   - `reap [--dir <claimsRenderDir>] [--archive <archiveRoot>]` — chuyển mọi mục `orphan` sang `<archiveRoot>/<YYYYMMDD-HHMMSS>/` (giữ nguyên tên), in số mục đã chuyển; exit 0.
   - Mặc định `--dir` = `<workspace>/agentvid-kits-2026-10/.claims/render`, `--archive` = `<workspace>/_archive/claims-render` (workspace = thư mục cha của `tools/`, tính từ vị trí script).
   - `--dir` không tồn tại → in lỗi, exit 2. Lệnh sai → in cách dùng, exit 2.
   - Luật phân loại: mục là file có dòng đầu bắt đầu bằng số pid → `live` nếu `kill -0 <pid>` thành công, ngược lại `orphan`. Mục không có pid (thư mục, file rỗng…) → `orphan` nếu mtime cũ hơn 8 giờ, ngược lại `live`.
2. Chạy `bash tools/core/render-lock.sh status`, rồi `bash tools/core/render-lock.sh reap` trên thư mục thật để dọn 2 khoá mồ côi. Ghi output cả hai lệnh vào RESULT.md.
3. Chạy đủ các `qc=`. Fail thì sửa tối đa 2 vòng.

## Cấm
Chỉ ghi trong `write_scope`. Không restart, không render, không commit.

## Acceptance (đo được)
- [ ] `check-render-lock.sh` → `KẾT LUẬN: PASS 12/12`
- [ ] 2 khoá cũ nằm trong `_archive/claims-render/<thời điểm>/`; `.claims/render` vẫn còn
- [ ] RESULT.md + RESULT.json ở `.agents/runs/p14-render-lock/`
