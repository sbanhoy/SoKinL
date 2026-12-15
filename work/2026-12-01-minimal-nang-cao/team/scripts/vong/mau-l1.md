# Task: phân tích 1 reel cho vòng tự học — lớp 1 ({{ID}})
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min={{TIMEOUT_MIN}}
risk={{RISK}}
approved_by={{APPROVED_BY}}
resource=normal
depends_on=
subagents=yes
constitution=
approved_at={{APPROVED_AT}}
map_note=phieu tu sinh boi vong-mnc (Task 5), khong sua tay
muc_tieu_cha={{MUC_TIEU_CHA}}
write_scope={{OUT}}/**
qc=test -s {{OUT}}/phong_cach.json
qc=python3 -c "import json,glob,sys;o='{{OUT}}';p=json.load(open(o+'/phong_cach.json'));assert p.get('dat') in (True,False);p['dat'] is False and sys.exit(0);c=json.load(open(o+'/canh.json'));assert isinstance(c,list) and c;assert len(glob.glob(o+'/to-khung/canh_*.jpg'))==len(c);assert all('phan_van' in x and 'can_opus_soi' in x for x in c);open(o+'/canh.md').read();open(o+'/loi_tu.json').read()"
-->

Phiếu do `vong.py` sinh tự động cho vòng DSH tự học. Không sửa phiếu; muốn đổi thì sửa mẫu trong `team/scripts/vong/`.

**Đọc trước:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-PHAN-TICH.md` (bản 3.5) — làm ĐÚNG hướng dẫn đó (§0 luật, §0.5 cổng phong cách, §1 loại cảnh, §2 quy trình kể cả 6b hỏi M3, §3 đầu ra, §4 tự kiểm).
**Model:** việc chính bằng DeepSeek (mặc định); MiniMax M3 chỉ qua `tu_duyet_m3.mjs` như §2 bước 6b (có `--hop-le`), không in khoá.
**Không mở** `vong/` (sổ cũ), `team/`, `dsh-hc*/`, mọi thư mục `dap-an`, `work/2026-12-01-minimal-nang-cao/dsh/loi.md`, `dsh/asr_large-v3.json`, `dsh/chuong.md` (bài phải làm độc lập). Không vào mạng. Chỉ ghi vào `{{OUT}}/`.

## Đầu vào
- `{{VIDEO}}` — reel dọc 9:16 có sẵn, dùng nguyên khung, **không** cắt/crop lại từ video khác. Mốc giờ trong bảng tính từ đầu file này.
- Phạm vi: {{CANH_CAN_KIEM}}.

## Việc
0. **Cổng phong cách §0.5 trước tiên** → `{{OUT}}/phong_cach.json`. `dat=false` thì DỪNG video này (không lập bảng cảnh), ghi RESULT `status=done` + lý do. Đây không phải lỗi.
1. Làm toàn bộ §2 của hướng dẫn trên `{{VIDEO}}` (lời thoại, điểm cắt, tờ khung, chữ trên màn, chuyển động).
2. Đầu ra đúng §3 trong `{{OUT}}/`: `loi_tu.json`, `cat_canh.tsv`, `to-khung/` (một tờ khung cho mỗi cảnh, tên `canh_NN.jpg`), `chu-phong/`, `canh.json`, `canh.md`.
3. `canh.json`: mỗi cảnh một object, `canh` là số nguyên tăng dần từ 1, `bat_dau`/`ket_thuc` là giây, `loai` là một trong 13 mã của hướng dẫn bản 3.5 (có `chu-thuan`, `cta-web`, `a-roll-nghe`; không khớp thì `khac`); đủ trường `phan_van`, `m3_y_kien`, `can_opus_soi`. Không bịa cảnh.
4. **Tiết kiệm giờ (giới hạn {{TIMEOUT_MIN}} phút):** khi tự soi bằng mắt, ghép 4 tờ khung vào một ảnh (vd `ffmpeg … xstack` hoặc PIL, lưu trong `{{OUT}}/tmp/`) rồi mở ảnh ghép, không mở từng tờ. Ghi `canh.json` + `canh.md` sớm rồi bổ sung dần, đừng để tới cuối mới ghi.

## RESULT.md (≤ 40 dòng)
status · phong cách đạt/trượt + lý do · số cảnh · số cảnh `phan_van` / gọi M3 / `can_opus_soi` · bảng ngắn: cảnh – mốc – loại – chữ chính · số điểm cắt đã bỏ/thêm khi soi · số ô ghi `?` · thời gian · kết quả từng qc · chỗ hướng dẫn khó hiểu/thiếu.
