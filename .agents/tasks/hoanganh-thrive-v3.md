# Task: Vét preset màu @hoanganh_thrive theo timeline lời nói, đặt tên từng bộ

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
approved_at=2026-12-07T07:10+07:00
map_note=khong-doi: thu thập dữ liệu tham khảo
muc_tieu_cha=M-NEN
write_scope=work/2026-12-06-hoanganh-thrive/**
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem.py
qc=python3 work/2026-12-06-hoanganh-thrive/tools/kiem-mau-mau.py
-->

## Mục tiêu
Bản trước sót bộ màu. Ví dụ anh Long gửi: video có 3 thẻ màu bo góc ở góc phải trên, nhãn `#012B1D` (xanh đen), `#01B36C` (xanh lá), `#FF6A1F` (cam), kèm web "SOMA". Ba mã này chưa có trong `presets.json` (bản cũ bỏ khung gần trùng nên mất khung thẻ màu). Làm lại theo cách anh Long chỉ: lấy LỜI NÓI làm mốc, vì tác giả nói tên màu đúng lúc hiện mã hex lên màn hình.

## Việc phải làm (thư mục `work/2026-12-06-hoanganh-thrive/`, video đã có ở `video/`, KHÔNG tải lại)
1. Chép lại lời có mốc thời gian từng TỪ: `whisper --language vi --model medium --word_timestamps True --output_format json` → `loi2/<id>.json`. (Máy MPS từng trả NaN: lỗi thì chạy lại bằng CPU như bản trước.) Gộp `loi2/TONG.md`: mỗi video một mục, lời kèm mốc `[mm:ss]` mỗi câu.
2. Tìm mốc nói màu: trong lời tìm từ chỉ màu (đen, than, xanh, lá, dương, lam, đỏ, cam, vàng, trắng, kem, tím, hồng, nâu, xám, bạc, mint, neon, pastel, màu, nhấn, tông, scarlet, bí ngô...). Whisper hay nghe sai tên màu, nên khớp mờ và mở rộng. Mỗi mốc mở cửa sổ [t−1.5 s, t+4 s] rồi trích khung 4 khung/giây trong cửa sổ đó vào `khung2/<id>/` (tên khung có thời điểm giây, vd `t012.50.png`). Gộp cửa sổ chồng nhau.
3. Phát hiện thẻ màu bằng pixel trong các khung ấy: tìm 2-4 hình chữ nhật bo góc phẳng một màu (cạnh ≥ 8% rộng khung, lấp đầy ≥ 0.90) xếp cạnh nhau, nhãn hex nằm ở góc dưới mỗi thẻ. Chỉ OCR (Swift Vision như bản trước, phóng 2x-4x) vùng quanh các thẻ đó. Chấp nhận mã khi khớp pixel của thẻ (lệch ≤ 12/kênh) như `tools/mau.py`; tái dùng `mau.py`, `xuat.py`, `ocr.swift`, sửa tối thiểu.
   Dự phòng: video nào lời không có mốc màu nào thì quét thêm bằng bộ lọc pixel ở bước 3 trên 2 khung/giây toàn video (không bỏ khung trùng).
4. Ghép lời với màu: mỗi hex tìm được ghi kèm `t_hien` (giây đầu tiên thấy mã), và câu tác giả đang nói lúc đó (`loi_luc_do`) để biết hex ứng với tên màu nào ("đen than" ↔ #111217). Điền `vai_tro` từ lời nếu nghe ra (nền, chính, nhấn).
4b. TÁCH BỘ, CẤM TRỘN (quan trọng): một video có thể nói 3-4 bộ màu hoặc hơn. Không gom cả video thành một bộ. Làm theo dòng thời gian:
   - Với mỗi khung đã quét, ghi tập hex đang hiện (`tap_hex`) và giây `t`. Sắp theo `t`.
   - Cùng một bộ khi các thẻ liên tục trên màn hình và tập hex chỉ TĂNG DẦN (thẻ thêm vào, vd hiện 2 thẻ rồi "thêm một chút cam" ra thẻ thứ 3 thì vẫn là một bộ).
   - Mở bộ MỚI khi (a) có thẻ bị thay hoặc bị bỏ (tập mới không chứa tập cũ), hoặc (b) thẻ biến mất ≥ 1.0 s rồi hiện bộ hex khác, hoặc (c) trang web/ảnh minh hoạ đổi cùng lúc thẻ đổi. Mỗi bộ có `t_bat_dau`, `t_ket_thuc`, `thu_tu` trong video (bo-1, bo-2, ...).
   - Tên màu gán cho bộ chỉ lấy từ lời nói trong [t_bat_dau − 3 s, t_ket_thuc]; câu thuộc bộ nào chỉ được gán cho bộ đó.
   - Kiểm chéo sắc độ: tên màu nghe được (xanh lá, cam, đỏ, vàng, tím, đen, trắng...) phải hợp với hue của hex trong bộ (xanh lá ≈ hue 90-170, cam ≈ 15-45, đỏ ≈ 345-15 ...). Bộ nào tên màu nói và hex lệch hẳn thì đánh dấu `nghi_tron: true` và giữ cả hai nguồn, KHÔNG tự sửa; liệt kê ở `NGHI-TRON.md` để chỉ huy xem.
   - Đủ lập luận: nếu một video cho ra 1 bộ mà lời nói nhắc ≥ 3 cặp tên màu khác nhau, ghi cảnh báo `it_bo_hon_loi` vào `NGHI-TRON.md`.
5. Tự đặt tên mỗi bộ màu: tên tiếng Việt ngắn 2-5 từ, lấy từ chính tên màu tác giả nói cộng cảm giác chung (vd "Xanh rừng - cam nhấn", "Đen than - trắng kem"), không trùng tên giữa các bộ. Ghi `ten_bo` và `ten_tu_dat: true`.
6. Hợp nhất với `presets.json` cũ, không bỏ bộ cũ; xuất lại `presets.json` (thêm `t_hien`, `loi_luc_do`, `ten_bo`), `PRESETS.md` (bảng: tên bộ, video, các hex, thời điểm), `presets.css`, `thieu.md`, và cập nhật `HANDOFF-CHO-TEAM.md` (số bộ trước/sau, khác gì).
7. Viết `tools/kiem-mau-mau.py`: `presets.json` phải có `#012B1D`, `#01B36C`, `#FF6A1F` cùng một bộ, mỗi bộ có `ten_bo` khác nhau và `thu_tu`, `t_bat_dau`, `t_ket_thuc`; không bộ nào chứa hex của hai bộ khác nhau trong cùng video trừ khi thẻ thật sự cùng hiện một lúc; in `OK` hoặc lỗi, thoát mã ≠ 0 khi thiếu. Video còn trong `thieu.md` phải có lý do cụ thể (vd "0 thẻ màu trong 40 khung quét").

## Dọn cuốn chiếu (bắt buộc, tránh đầy ổ)
- Xử lý theo TỪNG video, xong video nào dọn video đó ngay, không đợi cuối. Thứ tự mỗi video: chép lời → trích khung → quét thẻ → OCR → tách bộ → ghi kết quả vào `presets.json` (ghi từng phần, an toàn nếu bị ngắt) → mới dọn.
- Khi một video đã ghi xong kết quả: XOÁ `khung2/<id>/` và `khung/<id>/` trừ tối đa 6 khung bằng chứng (khung có thẻ màu, mỗi bộ ≥ 1 khung, kèm nhãn hex rõ nhất) chuyển vào `bang-chung/<id>/` đổi tên `bo<thu_tu>-t<giay>.png`; xoá luôn `ocr/<id>` ảnh phóng to trung gian (giữ `ocr/<id>.json`). Giữ `loi2/<id>.json` và `video/<id>.mp4`.
- Video không ra mã: giữ đúng 3 khung tiêu biểu cho `thieu.md`, xoá phần còn lại.
- Trước mỗi video kiểm ổ: nếu trống < 4 GB (ổ hiện chỉ còn khoảng 10 GB, nên dọn kỹ, đừng để khung tích tụ) thì dừng, ghi `status=blocked` kèm số GB còn lại, đừng xoá thứ gì ngoài phạm vi.
- CHỈ xoá trong `work/2026-12-06-hoanganh-thrive/khung*/` và ảnh trung gian của chính task này; cấm xoá `video/`, `loi*/`, `presets*`, `bang-chung/`, và mọi thứ ngoài `write_scope`. Mỗi lần xoá ghi một dòng vào `don-dep.log` (đường dẫn, số file, MB giải phóng).
- Cuối task: báo tổng dung lượng thư mục, và `kiem.py` phải kiểm `bang-chung/` có khung cho mọi bộ trong `presets.json`.

## Ràng buộc
Không dùng model Claude hay API trả phí; không Figma (không cần). Không cài gói. Chỉ nội dung công khai đã tải. Chạy nền, log `chay3.log`, chạy lại và tiếp tục được.

## Lệch spec
Ghi mọi chỗ làm khác; không lệch thì ghi `không`.

## Báo cáo cần có
`RESULT.md` ≤ 40 dòng: số bộ trước/sau, danh sách tên bộ mới, video còn thiếu và lý do, kết quả 2 lệnh `qc=`.
