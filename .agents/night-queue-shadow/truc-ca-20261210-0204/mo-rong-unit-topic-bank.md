# Task: Cho stage unit chạy thêm `tools/youtube/topic-bank/*.test.mjs`

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T02:04+07:00
map_note=khong-doi: chỉ thêm một suite vào danh sách có sẵn trong tools/studio-ci/lib/unit.mjs
muc_tieu_cha=M-NEN
write_scope=tools/studio-ci/lib/unit.mjs
qc=grep -q "tools/youtube/topic-bank" tools/studio-ci/lib/unit.mjs
qc=node --test tools/youtube/topic-bank/*.test.mjs
-->

## Mục tiêu
Hồi quy `pick.mjs` (vá GEM-15 c) lọt qua CI vì `unit.mjs` không chạy bộ test của `topic-bank`. Thêm đúng một suite vào `SUITES` để lần sau hồi quy đó bị bắt.

## Input (đọc trước)
- `tools/studio-ci/lib/unit.mjs:7-11` — `SUITES` hiện có 3 suite, không có `topic-bank`.
- `.agents/runs/chan-doan-unit-youtube-user-loop/RESULT.md` — mục "Việc tiếp theo" nêu đúng lỗ hổng này.
- `tools/youtube/topic-bank/` — 5 file test đang có: build, codex, pick, prompt, schema.

## Việc phải làm
1. Thêm một dòng vào `SUITES`: `{ name: "node --test topic-bank", cmd: "node --test tools/youtube/topic-bank/*.test.mjs", cwd: "." }`.
2. Giữ nguyên 3 suite cũ, thứ tự và `timeout` 600000; không sửa logic `loadDebt`/`run`/`rows`.
3. Không sửa `tools/night/checks/**`, không sửa `known-debt`, không đổi ngưỡng WARN/FAIL.

## Acceptance (đo được)
- [ ] `grep -q "tools/youtube/topic-bank" tools/studio-ci/lib/unit.mjs` exit 0.
- [ ] `node --test tools/youtube/topic-bank/*.test.mjs` xanh, 0 fail.
- [ ] `git diff --stat tools/studio-ci/lib/unit.mjs` chỉ 1 file, thêm ≤ 2 dòng.
- [ ] Không đụng file ngoài `write_scope`.

## Ràng buộc
- Chỉ thêm coverage, tuyệt đối không nới cổng: không hạ test, không thêm tên vào `known-debt`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả kèm số test); lệch spec; việc tiếp theo.
