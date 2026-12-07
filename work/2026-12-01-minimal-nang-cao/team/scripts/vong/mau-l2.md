# Task: kiểm chứng bảng lớp 1 của {{ID}} — lớp 2 (vòng tự học)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min={{TIMEOUT_MIN}}
risk={{RISK}}
approved_by={{APPROVED_BY}}
resource=normal
depends_on={{PHIEU_L1}}
subagents=yes
constitution=
approved_at={{APPROVED_AT}}
map_note=phieu tu sinh boi vong-mnc (Task 5), khong sua tay
muc_tieu_cha={{MUC_TIEU_CHA}}
write_scope={{OUT}}/**
qc=test -s {{OUT}}/kiem.json
qc=test -s {{OUT}}/kiem.md
qc=test -s {{OUT}}/bang_da_sua.json
qc=test $(grep -c '"muc_do"' {{OUT}}/kiem.json) -eq $(grep -c '"loai"' {{L1}}/canh.json)
qc=test $(ls {{OUT}}/cho-claude/ 2>/dev/null | wc -l) -eq $(grep -c '"nghi-ngo"' {{OUT}}/kiem.json)
-->

Phiếu do `vong.py` sinh tự động cho vòng DSH tự học. Không sửa phiếu.

**Đọc trước:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-KIEM-CHUNG.md` — làm đúng §2–§4 (làm mù trước, so sau). **Bắt buộc đọc §2b**: chỉ được bỏ một dòng chữ của bảng khi có ảnh chứng dòng đó thuộc cảnh khác; ghi rõ dòng bị bỏ và lý do trong `ly_do`; không chắc thì giữ nguyên dòng và ghi `nghi-ngo`.
**Không mở** `dsh/loi.md`, `dsh/asr_large-v3.json`, `dsh/chuong.md`, `.agents/runs/mnc-dsh-hc-0112/`. Không vào mạng. Chỉ ghi vào `{{OUT}}/`. Không sửa `{{L1}}/`.

## Đầu vào (chỉ đọc)
- `{{L1}}/` — `canh.json`, `canh.md`, `to-khung/`, `chu-phong/`, `loi_tu.json`, `cat_canh.tsv`. Số cảnh của bảng lớp 2 **phải bằng** số cảnh lớp 1, đúng số `canh`, không thêm không bớt.
- Video gốc: `{{VIDEO}}`.

## Việc
1. Chỉ kiểm các cảnh: {{CANH_CAN_KIEM}}. Cảnh khác không cần kiểm, nhưng `kiem.json` và `bang_da_sua.json` vẫn phải giữ đủ số cảnh của lớp 1.
2. Ghi `{{OUT}}/kiem.json` **dần từng cảnh** (ghi file sau mỗi cảnh); `muc_do` ∈ `ok | sua | nghi-ngo`; `ly_do` nêu rõ dòng chữ bị bỏ (nếu có).
3. Ghi `{{OUT}}/bang_da_sua.json` (bảng lớp 1 đã sửa) và `{{OUT}}/kiem.md`; cảnh `nghi-ngo` để ảnh trong `{{OUT}}/cho-claude/`.

## RESULT.md (≤ 40 dòng)
status · số cảnh ok / sửa / nghi ngờ · danh sách cảnh `sua` + `nghi-ngo` (cảnh – loại bảng → loại kiểm – dấu hiệu) · điểm cắt sai/sót · chữ lệch · số đo lệch · thời gian · kết quả từng qc · chỗ hướng dẫn khó hiểu/thiếu.
