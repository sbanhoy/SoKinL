# Task: phân tích 1 reel cho vòng tự học — lớp 1 (DeZgm3Rsjlg)
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=120
risk=R1
approved_by=anh-long-0112-vong
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-01T13:10+07:00
map_note=phieu tu sinh boi vong-mnc (Task 5), khong sua tay
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/**
qc=test -s work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/canh.json
qc=test -s work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/canh.md
qc=test $(grep -c '"loai"' work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/canh.json) -ge 1
qc=test $(ls work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/to-khung/canh_*.jpg | wc -l) -eq $(grep -c '"loai"' work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/canh.json)
qc=test -s work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/loi_tu.json
-->

Phiếu do `vong.py` sinh tự động cho vòng DSH tự học. Không sửa phiếu; muốn đổi thì sửa mẫu trong `team/scripts/vong/`.

**Đọc trước:** `work/2026-12-01-minimal-nang-cao/huong-dan/HUONG-DAN-DSH-PHAN-TICH.md` — làm ĐÚNG hướng dẫn đó (§0 luật, §1 loại cảnh, §2 quy trình, §3 đầu ra, §4 tự kiểm).
**Không mở** `work/2026-12-01-minimal-nang-cao/dsh/loi.md`, `dsh/asr_large-v3.json`, `dsh/chuong.md` (bài phải làm độc lập). Không vào mạng. Chỉ ghi vào `work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/`.

## Đầu vào
- `work/2026-12-01-minimal-nang-cao/reels/DeZgm3Rsjlg.mp4` — reel dọc 9:16 có sẵn, dùng nguyên khung, **không** cắt/crop lại từ video khác. Mốc giờ trong bảng tính từ đầu file này.
- Phạm vi: toàn bộ reel, mọi cảnh.

## Việc
1. Làm toàn bộ §2 của hướng dẫn trên `work/2026-12-01-minimal-nang-cao/reels/DeZgm3Rsjlg.mp4` (lời thoại, điểm cắt, tờ khung, chữ trên màn, chuyển động).
2. Đầu ra đúng §3 trong `work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/`: `loi_tu.json`, `cat_canh.tsv`, `to-khung/` (một tờ khung cho mỗi cảnh, tên `canh_NN.jpg`), `chu-phong/`, `canh.json`, `canh.md`.
3. `canh.json`: mỗi cảnh một object, `canh` là số nguyên tăng dần từ 1, `bat_dau`/`ket_thuc` là giây, `loai` là một trong 10 mã của hướng dẫn. Không bịa cảnh.
4. **Tiết kiệm giờ (giới hạn 120 phút):** khi tự soi bằng mắt, ghép 4 tờ khung vào một ảnh (vd `ffmpeg … xstack` hoặc PIL, lưu trong `work/2026-12-01-minimal-nang-cao/vong/DeZgm3Rsjlg/l1/tmp/`) rồi mở ảnh ghép, không mở từng tờ. Ghi `canh.json` + `canh.md` sớm rồi bổ sung dần, đừng để tới cuối mới ghi.

## RESULT.md (≤ 40 dòng)
status · số cảnh · bảng ngắn: cảnh – mốc – loại – chữ chính · số điểm cắt đã bỏ/thêm khi soi · số ô ghi `?` · thời gian · kết quả từng qc · chỗ hướng dẫn khó hiểu/thiếu.
