# Task: thử lớp 2 (lần 2) — DSH kiểm chứng bảng quan sát của bài hiệu chuẩn; lần 1 quá giờ ở cảnh 23/24
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=120
risk=R1
approved_by=anh-long-0112
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-01T09:10+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-minimal-nang-cao/dsh-kc2/**
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-kc2/kiem.json
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-kc2/kiem.md
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-kc2/bang_da_sua.json
qc=test $(grep -c '"muc_do"' work/2026-12-01-minimal-nang-cao/dsh-kc2/kiem.json) -eq $(grep -c '"loai"' work/2026-12-01-minimal-nang-cao/dsh-hc/canh.json)
qc=test $(ls work/2026-12-01-minimal-nang-cao/dsh-kc2/cho-claude/ 2>/dev/null | wc -l) -eq $(grep -c '"nghi-ngo"' work/2026-12-01-minimal-nang-cao/dsh-kc2/kiem.json)
-->

Giao lại 1 lần (luật: phiên bị ngắt vì quá giờ → giao lại hẹp hơn). Lần 1 (`mnc-dsh-kc-0112`) đã làm tới cảnh 23/24 rồi hết 60 phút, chưa ghi `kiem.json`. Việc y như lần 1, nhưng:
- **Dùng lại** (chỉ đọc) những gì lần 1 đã trích trong `work/2026-12-01-minimal-nang-cao/dsh-kc/` (`khung/`, `zoom/`, `chu-phong/`, `cat/`, `cau_truc.json`, `do_lai.json`, `scripts/`) nếu còn dùng được — không trích lại thứ đã có. Thư mục `dsh-kc/` còn bị phiên cũ giữ claim nên em **ghi vào `dsh-kc2/`**.
- Ghi `kiem.json` **dần từng cảnh** (ghi file sau mỗi cảnh), để nếu hết giờ vẫn còn kết quả.
- Không tái cấu trúc, không làm thêm ngoài hướng dẫn.

**Đọc trước:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-KIEM-CHUNG.md` (việc của em) và `.../huong-dan/HUONG-DAN-DSH-PHAN-TICH.md` (bản 2). Làm đúng hướng dẫn kiểm chứng §2–§4 (làm mù trước, so sau).

**Không mở:** `dsh/loi.md`, `dsh/asr_large-v3.json`, `dsh/chuong.md`, `.agents/runs/mnc-dsh-hc-0112/`. Không vào mạng. Chỉ ghi vào `work/2026-12-01-minimal-nang-cao/dsh-kc2/` (claim trước, nhả khi xong). Không sửa `dsh-hc/` và `dsh-kc/`.

Đầu vào (chỉ đọc): `work/2026-12-01-minimal-nang-cao/dsh-hc/` — `mau.mp4`, `canh.json`, `canh.md`, `to-khung/`, `chu-phong/`, `loi_tu.json`, `cat_canh.tsv`. Python: `source ~/mth-env/env.sh`.

## RESULT.md (≤ 40 dòng)
status · số cảnh ok / sửa / nghi ngờ · danh sách cảnh `sua` + `nghi-ngo` (cảnh – loại bảng → loại kiểm – dấu hiệu) · điểm cắt sai/sót · chữ lệch · số đo lệch · đã dùng lại gì từ lần 1 · thời gian · kết quả từng qc · chỗ hướng dẫn kiểm chứng khó hiểu/thiếu.
