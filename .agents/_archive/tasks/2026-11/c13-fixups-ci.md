# Task: CI thêm 3 cổng (phiên bản tài nguyên, thẻ tiến trình, bộ chấm chọn kiểu) + release tự đóng dấu

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T11:50+07:00
resource=normal
depends_on=c13-ci
subagents=no
write_scope=tools/studio-ci/ci.sh
write_scope=tools/studio-ci/lib/**
write_scope=tools/studio-ci/release.sh
write_scope=tools/studio-ci/README.md
write_scope=tmp/ci/**
write_scope=.agents/runs/c13-fixups-ci/**
qc=bash -n tools/studio-ci/ci.sh && bash -n tools/studio-ci/release.sh
qc=bash tools/studio-ci/ci.sh --base http://127.0.0.1:4317 --home / --only asset-versions,ui-progress,health
qc=bash tools/studio-ci/ci.sh --base http://127.0.0.1:4317 --home / --skip route-eval
qc=bash tools/studio-ci/release.sh --dry-run
-->

## Mục tiêu
Trang chủ mới đã lên live lúc 11:43 hôm nay (`sokinl-ai/data/site.json` → `/studio-next.html`, tag `studio-release-20261113-1143`). Trong lúc phát hành Claude gặp 3 lỗ hổng của quy trình, task này vá lại. Sửa thẳng, không brainstorming.

## Việc phải làm
1. Cổng mới **`asset-versions`** trong `ci.sh`: chạy `node tools/studio-ci/stamp-versions.mjs <file HTML của trang chủ đang kiểm> --check` (file do Claude viết, KHÔNG sửa). `--home /` thì lấy trang thật từ `sokinl-ai/data/site.json` (không có thì `studio-3d-live.html`); chỉ áp cho trang có trong danh sách `studio-next.html` (trang cũ dùng `?v=` tay là nợ cũ → SKIP). Lệch → FAIL kèm tên file.
2. Cổng mới **`ui-progress`**: gọi `node tools/studio-ci/checks/check-progress.mjs --base <base> --home <home>` (file của Claude, KHÔNG sửa); chỉ chạy khi trang chủ đang kiểm là trang mới; exit ≠ 0 → FAIL.
3. Cổng mới **`route-eval`**: gọi `node tools/studio-ci/evals/route-eval.mjs --min 20 --json tmp/ci/route-eval.json`; exit 2 (không gọi được LLM) → WARN "không chấm được", exit 1 → FAIL. Vì cổng này gọi LLM thật 24 lần (~1 phút): mặc định CHỈ chạy khi có `--only route-eval` hoặc `--with route-eval`; không thì SKIP.
4. Khi `--home /`: cổng `ui-next` cũng phải chạy nếu trang chủ thật (theo `site.json`) là `studio-next.html`; stage mặc định của `ci.sh` đổi thành `c`.
5. `release.sh`: (a) nhận tham số `--stage a|b|c` (mặc định `c`; hiện đọc biến `STUDIO_CI_STAGE`, giữ biến đó làm dự phòng); (b) trước bước CI trên bản thử, nếu `--home` là trang mới thì chạy `node tools/studio-ci/stamp-versions.mjs sokinl-ai/web<home>` để đóng dấu `?v=` theo nội dung file (ở `--dry-run` chỉ chạy `--check` và in kết quả, không ghi); (c) bước kiểm sau khi lên live chạy thêm `asset-versions,ui-next,ui-progress` (cùng `health,ui-contract`), FAIL thì tự lùi như cũ.
6. `README.md`: thêm 3 cổng mới + 1 đoạn "Vì sao phải đóng dấu `?v=`" (server trả file có `?v=` với cache immutable 1 năm; sửa JS/CSS mà quên đổi `?v=` thì trình duyệt cũ giữ bản cũ).

## Acceptance
- [ ] 4 lệnh `qc=` pass. Lệnh thứ 3 là CI đầy đủ trên trang chủ live: 0 FAIL.
- [ ] RESULT dán bảng CI lần cuối.

## Ràng buộc
- Không ghi `sokinl-ai/data/site.json`, không restart, không tag, không sửa `tools/studio-ci/checks/**`, `stamp-versions.mjs`, `evals/**`, `sokinl-ai/**`.
- Bash chạy được trên macOS. Thời gian tối đa 25 phút.
