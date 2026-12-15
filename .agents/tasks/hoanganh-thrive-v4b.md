# Task: v4b, xuất kết quả v4 (phần quét xong, còn đặt tên, xuất file, bộ kiểm)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=180
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-07T11:10+07:00
map_note=khong-doi: thu thập dữ liệu tham khảo
muc_tieu_cha=M-NEN
write_scope=work/2026-12-06-hoanganh-thrive/**
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-mau-mau.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-du-the.py
-->

## Mục tiêu
Bản v3 đã đủ 43 bộ nhưng nhiều bộ THIẾU thẻ. Ví dụ video `7714212812125523218`, `bang-chung/.../bo1-t000.75.png`: màn hình có 3 thẻ (`#FEFEFE` trắng, `#0672E1` xanh dương, `#FB9586` hồng san hô) nhưng `presets.json` chỉ có `#FEFEFE`, `#FB9586` và đặt tên sai "Trắng - Đỏ" (tác giả nói "hồng san hô"). Phải đủ mọi thẻ trong mọi bộ và tên bộ phản ánh đúng các màu.

## TÌNH TRẠNG: v4 chạy lần 1 dừng giữa chừng (hết ngữ cảnh). ĐÃ XONG, đừng làm lại: bước 1-2 (quét thẻ, đọc/pixel hex), kết quả ở `work/2026-12-06-hoanganh-thrive/quet4.json` (43 bộ, mỗi bộ `len(the)==so_the`, 9 thẻ lấy bằng pixel) và `tools/{mau4,quet4,the4,nhan4}.py`. CÒN LÀM: bước 3 (đặt tên, bảng `mau4.dat_ten`), 4, 5 (viết `tools/kiem-du-the.py`), 6 (viết `tools/xuat4.py` ghép `quet4.json` với metadata `presets.json` cũ, xuất `presets.json`, `PRESETS.md`, `presets.css`, bằng chứng, `NGHI-TRON.md`, `HANDOFF-CHO-TEAM.md`). Làm nhỏ gọn, mỗi bước ghi file ngay, và GHI `RESULT.md`+`RESULT.json` trước khi hết ngữ cảnh.

## Việc phải làm (thư mục `work/2026-12-06-hoanganh-thrive/`; trích lại khung từ `video/` chỉ cho khung cần, và dọn cuốn chiếu như v3)
1. Với từng bộ trong `presets.json` (có `t_bat_dau`..`t_ket_thuc`): trích khung trong khoảng đó (4 khung/giây), chạy `tools/the.py` để đếm số THẺ màu bằng pixel (không phụ thuộc OCR). Ghi `so_the` = số thẻ phẳng nhìn thấy nhiều nhất cùng lúc trong bộ.
2. Nếu số hex đọc được < `so_the`: thẻ nào chưa có hex thì thử OCR lại vùng nhãn (phóng 3x-6x, cắt riêng từng thẻ, thử đảo màu chữ). Vẫn không đọc được thì lấy màu bằng pixel: trung vị màu thẻ (bỏ viền bo góc), ghi hex đó với `nguon: "pixel"` và `do_tin_cay` thấp hơn `nguon: "ocr"`. Không bỏ thẻ.
3. Sửa tên bộ: tên gồm TẤT CẢ màu chủ đạo của bộ theo thứ tự thẻ trái→phải, trên xuống, mỗi màu một tên tiếng Việt từ bảng gần nhất (hue/độ sáng/độ bão hoà: đen than, trắng kem, xanh dương, xanh lá, hồng san hô, cam bí ngô, đỏ scarlet, vàng chanh, tím...). Ưu tiên tên tác giả nói trong lời của bộ đó nếu hợp hue (vd "hồng san hô"). Giữ `ten_bo` duy nhất. Mỗi bộ có `ten_mau[]` song song với `mau[]`.
4. Xem lại 22 bộ `nghi_tron` sau khi đủ thẻ: nếu hết lệch hue thì hạ cờ và ghi lý do vào `NGHI-TRON.md`; còn lệch thì giữ cờ.
5. Viết `tools/kiem-du-the.py`: mỗi bộ trong `presets.json` có số hex == `so_the`; nêu từng bộ thiếu; kèm 3 bộ mẫu (video `7714212812125523218` bo1 phải có đủ `#FEFEFE #0672E1 #FB9586`; video `7711959935747280136` bo1 đủ `#012B1D #01B36C #FF6A1F`).
6. Xuất lại `presets.json`, `PRESETS.md` (tên bộ + hex + tên màu + thời điểm), `presets.css`, cập nhật `bang-chung/` (mỗi bộ ≥ 1 khung thấy đủ thẻ) và `HANDOFF-CHO-TEAM.md` (số bộ, bao nhiêu thẻ lấy bằng pixel, bao nhiêu bộ hạ cờ nghi trộn).

## Ràng buộc
Không dùng model Claude hay API trả phí; không cài gói. Dọn cuốn chiếu và dừng khi ổ < 4 GB như v3 (log `don-dep.log`). Ghi từng phần, chạy lại được. Log `chay4.log`.

## Lệch spec
Ghi mọi chỗ làm khác; không lệch thì ghi `không`.

## Báo cáo cần có
`RESULT.md` ≤ 40 dòng: bộ thiếu thẻ trước/sau, số thẻ lấy bằng pixel, kết quả 3 lệnh `qc=`.
