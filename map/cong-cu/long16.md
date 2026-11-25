---
loai: cong-cu
cap_nhat: 2026-11-25
nguon: kế hoạch v3 mục 3.5 và mục 10; hồ sơ khảo sát san-xuat-video 24/11; kiểm Mac 25/11
chu_so_huu: chi-huy
---
# long16: engine master 16:9 (DỰ KIẾN)

**Trạng thái: CHƯA CÓ.** Kiểm 25/11: `$WS/tools/vfx/long16/` không tồn tại. (`tools/vfx/` hiện có `pipeline.py`, `segments.py`, `score.py`... nhưng không có thư mục `long16`.)

## Vì sao cần
Video dài 8–12 phút của kênh cần master 16:9 1920×1080. Hiện không đường nào làm được:
- F1 cứng 1080×1920, xem [[engine-footage-f1]].
- Remotion của skill minimal cũng 1080×1920 (và cấm đụng tới 15/12).
- Kit footage-bum đòi input dọc, `--long-form` tối đa 600 s (`sokinl-ai/app/kits.mjs` quanh dòng 674–690).
- Kit profile-intro ra 16:9 nhưng chỉ có nhạc, không cắt footage.

## Kế hoạch đã duyệt
- Chủ trì: DSH dựng. Mốc: **v0 trước 05/12/2026**, v1 trước 24/12 (thêm b-roll HyperFrames).
- Module mới: `$WS/tools/vfx/long16/`. KHÔNG sửa F1 (luật 0b).
- v0 gồm:
  1. Chép logic cắt từ `tools/vfx/footage/prep_cut.py` (chỉ chép, không import sửa), bỏ phần ép dọc.
  2. Ghép đoạn bằng ffmpeg concat.
  3. Phụ đề theo `words.json`.
  4. Lower-third (tên Kin, thẻ chương).
- Nhịp cắt: bỏ lặng dài hơn 0,45 s nhưng GIỮ ngừng 120–300 ms theo ngữ pháp.
- Quay: ngang 4K30, tắt HDR. Xuất 1920×1080, 30 fps, H.264, SDR BT.709, AAC 48 kHz.
- Brand: video dài nền paper, chữ navy (`$WS/brand/sokinl/brand.json` v1.2).

## Bộ kiểm (Claude viết TRƯỚC khi DSH code)
- Lệch tiếng dưới 40 ms.
- −14 LUFS, true peak ≤ −1,5 dBTP.
- Nhạc thấp hơn giọng 8–10 dB.
- Phụ đề khớp whisper.
- Đặt bộ kiểm ở `~/claude-bridge/checks/` và ghi băm vào `gate-lock.json` (DSH sửa thì thành `qc_failed`). Xem [[kiem-chat-luong]].
- ĐẠT bộ kiểm rồi anh nghe hết mới coi là xong.

## Việc phải làm trước khi giao DSH
- Claude viết task (có `write_scope` = `tools/vfx/long16/` và `qc=`), theo `$WS/.agents/PROTOCOL.md`.
- Kiểm sàn đĩa: Mac phải còn ≥ max(25 GB, 8 × dung lượng footage gốc) trước khi chạy.
- Chưa xác minh: thời gian render 16:9 (ước tính 15–30 phút, chưa đo).

## Liên quan
[[engine-footage-f1]] · [[studio-kits]] · [[am-thanh]] · [[kiem-chat-luong]]
