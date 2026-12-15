# Task: v5, ghép LỜI NÓI với THẺ MÀU từng màu một (cách anh Long dạy)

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
approved_at=2026-12-07T19:50+07:00
map_note=khong-doi: thu thập dữ liệu tham khảo
muc_tieu_cha=M-NEN
write_scope=work/2026-12-06-hoanganh-thrive/**
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-mau-mau.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-loi-the.py
-->

## Cách làm anh Long dạy (bắt buộc, đây là phương pháp chính)
Tác giả @hoanganh_thrive NÓI tên từng màu đúng lúc thẻ màu đó HIỆN lên màn hình (vd nói "đen than" thì thẻ `#111217` hiện; nói "thêm chút đỏ" thì thẻ đỏ `#EF233C` hiện). Vì vậy:
**mỗi tên màu được nói = một thẻ màu xuất hiện quanh thời điểm đó.** Lời nói là danh sách đáp án; khung hình là nơi lấy mã hex. Pixel chỉ là công cụ, không phải nguồn sự thật.

## Bằng chứng bản trước sai vì bỏ lời
- Bộ `7710566099250728199` bo1: lời "than, xám, đỏ" (3 màu) nhưng chỉ ghi 2 thẻ, sót xám bạc `#DFE5EB` (pixel (575,260) trên `bang-chung/7710566099250728199/bo1-t003.25.png` = (223,229,234)).
- Bộ có `121212 FE5105`: lời "than, trắng, cam" nhưng chỉ 2 thẻ, sót thẻ trắng kem.
- Xem thêm `qc-mat/SOI-MAT.md` (chat chỉ huy soi mắt 43 bộ): 5 lỗi phải sửa hết.

## Việc phải làm (thư mục `work/2026-12-06-hoanganh-thrive/`; dữ liệu có sẵn: `loi2/<id>.json` mốc từng từ, `video/`, `presets.json` v4b, `quet4.json`; v4c đã bị dừng, bỏ qua mọi file dở của v4c)
1. **Lập "danh sách màu được nói"** cho mỗi video có thẻ màu: từ `loi2/<id>.json` lấy từng cụm tên màu (khớp mờ, gộp cụm: "đen than", "xám bạc", "trắng kem", "đỏ scarlet", "cam bí ngô", "xanh lá", "xanh dương", "hồng san hô", "vàng chanh", "tím"…; whisper hay nghe sai, ghi cả chữ gốc) kèm thời điểm `t_noi`. Bỏ các chữ màu không chỉ thẻ (vd "màu", "tông" đứng một mình). Ghi `ghep/<id>.json`.
2. **Mỗi màu được nói → tìm thẻ:** trích khung 4 khung/giây trong [t_noi − 1.0 s, t_noi + 2.5 s]. Tìm thẻ MỚI xuất hiện trong khoảng đó (so khung trước và sau: vùng chữ nhật phẳng bo góc vừa hiện, KỂ CẢ thẻ rất sáng/trắng/xám nhạt; thẻ kênh này cùng kích thước, xếp lưới 2 cột nên dùng kích thước + bước lưới của thẻ khác để biết chỗ cần nhìn). Lấy hex từ nhãn in ở đáy thẻ (OCR phóng 4x-6x); không đọc được thì trung vị pixel lõi thẻ (`nguon: "pixel"`).
3. **Đối chiếu hai chiều, ghi `ghep/<id>.json`:**
   - màu nói → thẻ: tìm được thì ghép (`ten_noi`, `t_noi`, `hex`, `khop_hue: true/false`).
   - màu nói mà KHÔNG tìm được thẻ → ghi `thieu_the` + 3 khung quanh `t_noi` vào `qc-mat/thieu-the/`.
   - thẻ có mà KHÔNG được nói → ghi `the_khong_noi` (vẫn giữ thẻ, chỉ cảnh báo).
4. **Tách bộ** theo luật cũ (thẻ liên tục, tập hex chỉ tăng → cùng bộ; thẻ bị thay/bỏ hoặc biến mất ≥ 1 s → bộ mới). Bộ chỉ là giai đoạn đầu của bộ sau (tập con, liền nhau) thì GỘP (vd `0041AD 08D3F8` gộp vào bộ có thêm thẻ xanh lá).
5. **Tên:** `ten_mau[]` lấy đúng tên tác giả nói (đã sửa chính tả) khi hợp hue; `ten_bo` ghép các tên đó theo thứ tự xuất hiện, duy nhất. Điền `loi_luc_do` (câu nói lúc bộ hiện) cho mọi bộ, không để rỗng.
6. **Khung bằng chứng:** mỗi bộ 1 khung lúc ĐỦ thẻ của bộ đó (sửa 2 bộ khung sai trong `SOI-MAT.md`).
7. Xuất lại `presets.json`, `PRESETS.md` (thêm cột "tác giả nói"), `presets.css`, `NGHI-TRON.md`, `HANDOFF-CHO-TEAM.md`. Giữ bản v4b ở `presets-v4b.json`.
8. Viết `tools/kiem-loi-the.py` (độc lập, chạy lại được):
   - mọi bộ: số màu được nói (đã lọc) ≤ số thẻ, hoặc thiếu thì có mục trong `thieu_the` kèm khung;
   - bộ `7710566099250728199` bo1 = đủ `#111217 #DFE5EB #EF233C`;
   - bộ có `#121212 #FE5105` có thêm thẻ sáng thứ 3;
   - không còn bộ là tập con liền kề của bộ khác cùng video;
   - mọi bộ có `loi_luc_do` không rỗng và khung bằng chứng chứa đủ hex của bộ (kiểm pixel từng hex có mặt trong khung, lệch ≤ 12/kênh).
   In `OK` hoặc liệt kê lỗi, thoát ≠ 0 khi lỗi.

## Ràng buộc
Không dùng model Claude hay API trả phí; không cài gói. Dọn cuốn chiếu khung trung gian, dừng khi ổ < 4 GB (`don-dep.log`). Ghi `RESULT.md` + `RESULT.json` SỚM và cập nhật dần (ngữ cảnh DSH có hạn, v4 từng chết giữa chừng). Log `chay5.log`.

## Lệch spec
Ghi mọi chỗ làm khác; không lệch thì ghi `không`.

## Báo cáo cần có
`RESULT.md` ≤ 40 dòng: số màu được nói / số thẻ ghép được / số `thieu_the` / số `the_khong_noi`; bộ trước/sau; kết quả 3 lệnh `qc=`.
