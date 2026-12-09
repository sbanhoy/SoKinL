# Task: thử mù hướng dẫn bản 3 — cổng phong cách 6 reel + phân tích lại video hiệu chuẩn
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=150
risk=R1
approved_by=anh-long-0612
resource=normal
depends_on=
subagents=yes
constitution=
approved_at=2026-12-06T10:00+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-01-minimal-nang-cao/dsh-hc3/**
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-hc3/canh.json
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-hc3/canh.md
qc=test -s work/2026-12-01-minimal-nang-cao/dsh-hc3/phong_cach.json
qc=test $(ls work/2026-12-01-minimal-nang-cao/dsh-hc3/phong-cach/*.json | wc -l) -eq 6
qc=test $(ls work/2026-12-01-minimal-nang-cao/dsh-hc3/to-khung/canh_*.jpg | wc -l) -eq $(grep -c '"loai"' work/2026-12-01-minimal-nang-cao/dsh-hc3/canh.json)
qc=python3 -c "import json;c=json.load(open('work/2026-12-01-minimal-nang-cao/dsh-hc3/canh.json'));c=c if isinstance(c,list) else c.get('canh',c.get('scenes'));assert len(c)>=8;assert all(abs(c[i]['ket_thuc']-c[i+1]['bat_dau'])<0.05 for i in range(len(c)-1));assert all('can_opus_soi' in x and 'phan_van' in x for x in c)"
-->

Anh Long duyệt 06/12: hướng dẫn phân tích lên bản 3 sau khi sổ vòng tự học trượt ngưỡng (nhãn đúng ~65 %). Bài này đo bản 3 **trước** khi chạy lại vòng.

**Đọc trước, làm ĐÚNG:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-PHAN-TICH.md` (bản 3: §0.5 cổng phong cách, §1 mười một loại, §2 quy trình kể cả bước 6b hỏi M3, §3 đầu ra, §4 tự kiểm).
**Model:** việc chính bằng DeepSeek (mặc định). Chỉ gọi MiniMax M3 qua `tu_duyet_m3.mjs` đúng như §2 bước 6b / §0.5; không in khoá.
**Bài mù — KHÔNG mở:** `work/2026-12-01-minimal-nang-cao/dsh-hc/` (bài cũ), `vong/` (sổ cũ), `team/`, mọi thư mục `dap-an`. Không vào mạng. Chỉ ghi trong `work/2026-12-01-minimal-nang-cao/dsh-hc3/` (claim trước, nhả khi xong).

## Phần A: cổng phong cách (§0.5) cho 6 reel
Video: `work/2026-12-01-minimal-nang-cao/reels/<id>.mp4` với id = `DF0jjy9ND6M`, `DGry8mOti83`, `DecF6dTMe5S`, `DfFVwjtsr7v`, `DgSh1xcM-4O`, `DfXtF3AlbTc`.
Mỗi video: lưới 12 khung → `dsh-hc3/phong-cach/<id>.jpg`, kết luận → `dsh-hc3/phong-cach/<id>.json` đúng mẫu §0.5. Chỉ làm cổng, KHÔNG lập bảng cảnh cho 6 video này.

## Phần B: phân tích video hiệu chuẩn
Đầu vào: `dsh-hc3/mau.mp4` (576×1024, đã cắt sẵn). Làm cổng §0.5 → `dsh-hc3/phong_cach.json`, rồi toàn bộ §2 → đầu ra §3 trong `dsh-hc3/`: `loi_tu.json`, `cat_canh.tsv`, `to-khung/`, `chu-phong/`, `m3/` (nếu có gọi), `canh.json`, `canh.md`.

## Dừng
Một bước lỗi 2 lần → dừng, `status=blocked`, ghi lý do. M3 lỗi không phải lý do dừng (ghi `"loi"`, làm tiếp).

## RESULT.md (≤ 40 dòng)
status · Phần A: bảng id – dat – lý do 1 dòng · Phần B: số cảnh, bảng cảnh – mốc – loại – chữ chính, số cảnh `phan_van`, số lần gọi M3, số cảnh `can_opus_soi`, số điểm cắt đã gộp/bỏ/thêm, số ô `?` · thời gian · kết quả từng qc · **chỗ hướng dẫn bản 3 khó hiểu/thiếu**.
