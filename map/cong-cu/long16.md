---
loai: cong-cu
cap_nhat: 2026-12-08
nguon: kế hoạch v3 mục 3.5 và mục 10; hồ sơ khảo sát san-xuat-video 24/11; kiểm Mac 25/11
chu_so_huu: chi-huy
---
# long16: engine master 16:9

**Trạng thái: ĐÃ CÓ v0** (`tools/vfx/long16/make.sh`, `loud.py`). Module riêng; engine Footage F1 (bản dọc cứng) đã gỡ 08/12/2026.

## v0 đang làm được gì (`make.sh <job_dir> --src <file> --start S --dur D`)
- Kiểm đầu vào: chặn khi có `.agents/STOP` hoặc đĩa trống < 10 GB; giữ khoá `.claims/render/long16-render.lock`; tự lưu bản cũ `master-16x9.vN-prev.mp4`.
- Hình 16:9: probe HDR (`arib-std-b67`/`smpte2084`) và tone-map `mobius` về SDR BT.709; scale + pad `1920×1080` 30 fps (màu pad `#1F2B5B`).
- Tiếng: tách 48 kHz stereo, chạy `loudnorm` 2 lượt qua `loud.py` (`-16 LUFS`, true peak `≤ -1,5 dBTP`, tự hạ gain nếu vượt), mux AAC 192k → `out/master-16x9.mp4`.
- **Chưa có ở v0 (để v1 trước 24/12):** cắt khoảng lặng/concat (F1 cũ đã gỡ, viết lại trong module này), phụ đề `words.json`, lower-third và b-roll HyperFrames.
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
[[studio-kits]] · [[am-thanh]] · [[kiem-chat-luong]]
