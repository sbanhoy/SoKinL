# Task: thử lớp 2 — DSH kiểm chứng bảng quan sát của bài hiệu chuẩn (phiên riêng, không phải người lập bảng)
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=60
risk=R1
approved_by=anh-long-0112
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-01T07:40+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-minimal-nang-cao/dsh-kc/**
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-kc/kiem.json
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-kc/kiem.md
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-kc/bang_da_sua.json
qc=test $(grep -c '"muc_do"' work/2026-12-01-minimal-nang-cao/dsh-kc/kiem.json) -eq $(grep -c '"loai"' work/2026-12-01-minimal-nang-cao/dsh-hc/canh.json)
qc=test $(ls work/2026-12-01-minimal-nang-cao/dsh-kc/cho-claude/ 2>/dev/null | wc -l) -eq $(grep -c '"nghi-ngo"' work/2026-12-01-minimal-nang-cao/dsh-kc/kiem.json)
-->

Anh Long giao 01/12: thêm một lớp DSH tự kiểm chứng trước khi tới Claude. Em là **người kiểm**. Bảng em kiểm do một phiên DSH khác lập (task `mnc-dsh-hc-0112`) — coi là bản nháp có lỗi.

**Đọc trước:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-KIEM-CHUNG.md` (việc của em) và `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-PHAN-TICH.md` (bản 2: §1 loại cảnh + "dấu hiệu dễ nhầm", §3 các trường). Làm ĐÚNG hướng dẫn kiểm chứng §2–§4.

**Không mở:** `work/2026-12-01-minimal-nang-cao/dsh/loi.md`, `dsh/asr_large-v3.json`, `dsh/chuong.md`, và `.agents/runs/mnc-dsh-hc-0112/` (RESULT của người lập bảng). Không vào mạng. Chỉ ghi vào `work/2026-12-01-minimal-nang-cao/dsh-kc/` (claim trước, nhả khi xong). Không sửa gì trong `dsh-hc/`.

## Đầu vào (chỉ đọc) — `work/2026-12-01-minimal-nang-cao/dsh-hc/`
`mau.mp4` (56,7 s, 576×1024), `canh.json`, `canh.md`, `to-khung/`, `chu-phong/`, `loi_tu.json`, `cat_canh.tsv`. Python: `source ~/mth-env/env.sh`.

## RESULT.md (≤ 40 dòng)
status · số cảnh ok / sửa / nghi ngờ · danh sách cảnh `sua` + `nghi-ngo` (cảnh – loại bảng → loại kiểm – dấu hiệu) · điểm cắt sai/sót · chữ lệch · số đo lệch · thời gian · kết quả từng qc · chỗ hướng dẫn kiểm chứng khó hiểu/thiếu.
