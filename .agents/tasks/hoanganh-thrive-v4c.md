# Task: v4c, tìm thẻ màu SÁNG bị sót (trắng, xám bạc, kem) trong các bộ

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=120
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-07T19:40+07:00
map_note=khong-doi: thu thập dữ liệu tham khảo
muc_tieu_cha=M-NEN
write_scope=work/2026-12-06-hoanganh-thrive/**
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-mau-mau.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-du-the.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-the-sang.py
-->

## Mục tiêu
v4b đã đủ thẻ theo bộ dò của nó, nhưng bộ dò vẫn SÓT thẻ sáng (nhạt gần nền tường/trắng). Ví dụ chắc chắn: video `7710566099250728199` bo1 (`bang-chung/7710566099250728199/bo1-t003.25.png`, khung 720x1280): có 3 thẻ — đen `#111217` (x≈380-505, y≈185-400), xám bạc `#DFE5EB` (x≈515-640, y≈185-400) và đỏ `#EF233C` (x≈515-640, y≈410-625). Hiện `presets.json` chỉ có `#111217`, `#EF233C`. Pixel tại (575,260) đúng là `(223,229,234)=#DFE5EB`. Cần tìm mọi thẻ sáng như vậy trong cả 43 bộ.

## Việc phải làm (thư mục `work/2026-12-06-hoanganh-thrive/`; ghi từng phần, dọn khung trung gian như các bản trước)
1. Với mỗi bộ: lấy khung bằng chứng (và khung trích lại trong `t_bat_dau..t_ket_thuc` nếu cần). Thẻ kênh này luôn CÙNG KÍCH THƯỚC, xếp lưới 2 cột, cách đều, mép bo góc. Từ các thẻ đã dò được suy ra kích thước thẻ + bước lưới, rồi THỬ các ô lân cận (trái, phải, trên, dưới, cùng bước) xem ô nào là hình chữ nhật phẳng một màu (độ lệch chuẩn thấp, lấp đầy ≥ 0.90 sau bù 4 góc bo) có dải nhãn nhỏ (chữ `#xxxxxx` hoặc gạch ngắn) ở đáy thẻ. Chấp nhận kể cả màu rất sáng (gần trắng) nếu khác màu nền xung quanh ≥ 6 ở một kênh VÀ có viền bo/nhãn rõ.
2. Hex = đọc nhãn OCR phóng 4x-6x; không đọc được thì trung vị pixel lõi thẻ (`nguon: "pixel"`).
3. Thêm thẻ vào `mau[]`/`ten_mau[]`/`so_the`, cập nhật `ten_bo` (vẫn duy nhất), `presets.json`, `PRESETS.md`, `presets.css`, `NGHI-TRON.md`, `HANDOFF-CHO-TEAM.md`. Không bỏ thẻ cũ. Không tạo thẻ ma: ô nào không đạt tiêu chuẩn thì bỏ, ghi lý do vào `chay5.log`.
4. Viết `tools/kiem-the-sang.py`: bộ `7710566099250728199` bo1 phải có đủ `#111217 #DFE5EB #EF233C`; mỗi bộ có `so_the == len(mau)`; in `OK` hoặc lỗi.
5. Báo số bộ được thêm thẻ (trước/sau), danh sách thẻ sáng thêm, số ô thử bị bỏ.

## Ràng buộc
Không dùng model Claude hay API trả phí; không cài gói. Dọn cuốn chiếu, dừng khi ổ < 4 GB. GHI `RESULT.md`+`RESULT.json` sớm (ngữ cảnh DSH có hạn), từng bước ghi file ngay. Log `chay5.log`.

## Lệch spec
Ghi mọi chỗ làm khác; không lệch thì ghi `không`.

## Báo cáo cần có
`RESULT.md` ≤ 40 dòng: số bộ được thêm thẻ, thẻ sáng thêm, kết quả 4 lệnh `qc=`.
