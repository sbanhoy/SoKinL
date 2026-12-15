# Task: Vét lại preset màu @hoanganh_thrive, không sót thẻ màu nào

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=240
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-07T07:00+07:00
map_note=khong-doi: thu thập dữ liệu tham khảo
muc_tieu_cha=M-NEN
write_scope=work/2026-12-06-hoanganh-thrive/**
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-mau-mau.py
-->

## Mục tiêu
Bản trước bỏ sót. Ví dụ anh Long gửi: video có 3 thẻ màu bo góc ở góc phải trên với nhãn `#012B1D` (xanh đen), `#01B36C` (xanh lá), `#FF6A1F` (cam), kèm trang web "SOMA". Ba mã này KHÔNG có trong `presets.json`. Nguyên nhân gần chắc: `tools/khung.py` bỏ khung gần trùng (aHash 8x8, khác < 3 bit) nên video talking-head chỉ còn 5-8 khung và rơi mất các khung có thẻ màu. Hãy vét lại để lưu ĐỦ mọi bộ phối màu, không sót bộ nào.

## Việc phải làm
1. Trích lại khung từ `video/*.mp4` vào `khung2/<id>/`: 2 khung/giây, KHÔNG bỏ khung trùng. Giữ `khung/` cũ không xoá.
2. Lọc khung nhanh bằng pixel (không cần OCR): chỉ giữ khung có ≥ 2 hình chữ nhật mau phẳng bo góc (cạnh ≥ 8% rộng khung, lấp đầy ≥ 0.90) nằm gần nhau, vì kênh luôn xếp 2-4 thẻ màu cạnh nhau có nhãn hex ở góc dưới thẻ. Ghi `khung2/<id>/cuu.txt` danh sách khung giữ lại và vì sao.
3. OCR chỉ các khung đã lọc (Swift Vision như bản trước, phóng 2x-4x, quanh vùng dưới mỗi thẻ). Chấp nhận mã khi khớp pixel của thẻ (lệch ≤ 12/kênh) như `tools/mau.py`; tái dùng `mau.py` và `xuat.py`, sửa tối thiểu.
4. Gộp kết quả mới với kết quả cũ, không bỏ bộ cũ. Cập nhật `presets.json`, `PRESETS.md`, `presets.css`, `thieu.md`, `HANDOFF-CHO-TEAM.md` (ghi số mới và khác gì bản trước).
5. Viết `tools/kiem-mau-mau.py`: xác nhận `presets.json` chứa đủ `#012B1D`, `#01B36C`, `#FF6A1F` trong CÙNG một bộ; in `OK` hoặc lỗi, thoát mã ≠ 0 khi thiếu.
6. Với mỗi video vẫn còn trong `thieu.md`: xem số khung có thẻ màu theo bước 2; nếu bằng 0 thì ghi lý do "không có thẻ màu".

## Ràng buộc
Không dùng model Claude hay API trả phí. Không cài gói. Chỉ nội dung công khai đã tải. Chạy nền, log `chay2.log`, chạy lại được.

## Lệch spec
Ghi mọi chỗ làm khác; không lệch thì ghi `không`.

## Báo cáo cần có
`RESULT.md` ≤ 40 dòng: số bộ trước/sau, video mới có màu, video còn thiếu, kết quả 2 lệnh `qc=`.
