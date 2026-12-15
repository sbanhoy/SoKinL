# Task: Cập nhật bản đồ `~/BAN_DO/` sau ca đêm 13/11 (chỉ sửa tài liệu bản đồ)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long (lệnh trong CLAUDE.md: "Mỗi tuần nhờ DSH cập nhật bản đồ"; ~/BAN_DO là ngoại lệ anh đã cho phép)
approved_at=2026-11-13T11:50+07:00
resource=normal
depends_on=
subagents=no
write_scope=~/BAN_DO/**
write_scope=.agents/runs/c13-map-update/**
qc=test -s "$HOME/BAN_DO/00_TONG_QUAN.md" && grep -q "studio-next" "$HOME/BAN_DO/00_TONG_QUAN.md"
qc=grep -q "PROTOCOL v2" "$HOME/BAN_DO/00_TONG_QUAN.md"
qc=grep -q "studio-ci" "$HOME/BAN_DO/10_sokinl-ai.md"
qc=! grep -n "KHÔNG chạy" "$HOME/BAN_DO/30_giao-viec-ssh.md"
qc=test -s "$HOME/BAN_DO/40_ca-dem-2026-11-13.md"
-->

## Mục tiêu
Bản đồ `~/BAN_DO/` (viết đêm 12/11) đã lệch sau ca đêm 13/11. Cập nhật cho đúng thực tế, giữ nguyên cách viết ngắn, có bằng chứng. Việc đọc + viết tài liệu, không cần brainstorming. KHÔNG sửa gì ngoài `~/BAN_DO/`.

## Nguồn sự thật (đọc)
- `git log --oneline -12`, `sokinl-ai/CHANGELOG.md`, `sokinl-ai/data/site.json`
- `.agents/PROTOCOL.md` (v2), `.agents/README.md`, `.agents/_archive/2026-11-13/INDEX.md`, `.agents/proposals/AGENTS-md-v2.md`
- `tools/studio-ci/README.md`, `tools/night/README.md`
- `.agents/runs/c13-*/RESULT.md` (15+ run của ca đêm), `.agents/reports/claude-2026-11-13/*.md`
- `.agents/inbox/claude/LENH-ANH-LONG-2026-11-13.md`

## Việc phải làm
1. `00_TONG_QUAN.md`: sửa dòng ngày đo; mục 0 thêm dòng trỏ `40_ca-dem-2026-11-13.md`; mục 2–3: studio có trang chủ mới `studio-next.html` (đổi qua `data/site.json`, trang cũ `studio-3d-live.html` còn nguyên), API mới (`/api/route` chọn kiểu bằng DeepSeek, `/api/eta`), nén br/gzip, 404 có giao diện; mục 5: 41 kit hiển thị thành 10 việc (bảng nhóm từ `sokinl-ai/web/kit-groups.js`); mục 6: cách giao việc mới = Claude (PC) → `dsh headless` theo `.agents/PROTOCOL.md` v2, hàng đợi ca đêm `.agents/night-queue/`, kiểm độc lập `tools/night/verify-task.sh`; mục 7: cập nhật "đang dở/lỗi đã biết" theo `fail-analysis.md` (đã sửa gì, còn gì: script kit ở tầng đóng băng chưa vá align/timeline; chất lượng nội dung kit tech còn yếu; daemon cũ `agy-worker` vẫn canh `.agents/queue/`); mục 8 giữ, thêm: phiên headless KHÔNG xem được ảnh (model headless không khai vision) nên nghiệm thu thị giác là việc của Claude.
2. `10_sokinl-ai.md`: thêm mục "CI và phát hành" (`tools/studio-ci/ci.sh`, `release.sh`, `rollback.sh`, `staging-proxy.mjs`, `stamp-versions.mjs`, bộ kiểm `checks/`, bộ chấm `evals/`), mục "Tự cứu khi dựng" (`draft-validate.mjs`, `step-rescue.mjs`), cập nhật bảng mã nguồn và API.
3. `20_van-hanh-su-co.md`: thêm runbook "Lùi trang chủ" (`bash tools/studio-ci/rollback.sh`) và "Lên live" (`release.sh`), ghi 2 lần restart studio hôm 13/11 (07:59 và ~11:40) do Claude làm khi hàng đợi trống.
4. `30_giao-viec-ssh.md`: mục 1 đang ghi SAI rằng sshd không chạy (đo trong sandbox). Sửa thành thực tế: SSH từ PC `admin-pc` qua Tailscale chạy tốt từ 12/11; cầu của Claude nằm ở `~/claude-bridge/` (`run-task.sh`, `wait-task.sh`, `verify-task.sh`, `shot.sh`); cách gọi chuẩn là `dsh headless --patch .agents/config/dsh-headless-cc.yml -` đọc task file. Bỏ cụm "KHÔNG chạy".
5. Tạo `40_ca-dem-2026-11-13.md` (≤ 80 dòng): lệnh gốc 1 dòng; bảng task `c13-*` (việc · kết quả · QC độc lập); 6 commit + tag phát hành; số đo trước → sau (số cú bấm tới MP4 4 → 1; trang chủ 41 thẻ/9 trang → 10 việc + tìm kiếm; chọn kiểu đúng 2/24 → 24/24; JS trang chủ 323 KB → 83 KB nén; tỉ lệ job dựng hỏng 14 ngày 43% và các nhóm đã vá); việc CHƯA làm/chờ anh duyệt.

## Ràng buộc
- Chỉ ghi trong `~/BAN_DO/`. Không sửa mã, không sửa `.agents/**` (trừ thư mục run của task). Không in giá trị bí mật. Không bịa số: số nào không có trong nguồn thì ghi "chưa đo".
- Thời gian tối đa 25 phút.
