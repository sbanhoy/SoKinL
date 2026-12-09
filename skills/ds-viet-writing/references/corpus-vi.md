# Corpus tiếng Việt — xây giọng, không copy

## 0. Nguyên tắc

- Corpus để **học hình ảnh, nhịp, giọng**, không để tái bản.
- Ưu tiên **công cộng / hết hạn bản quyền**; tác phẩm còn bản quyền chỉ dùng **trích ngắn** để phân tích, không đưa nguyên văn vào output.
- Không scrape trang có bản quyền; không đưa text vào repo công khai nếu chưa rõ license.
- Với phim/kịch bản: chỉ dùng bản có quyền xem; không copy script.

## 1. Nguồn nên dùng

### Công cộng / cổ điển
| Nguồn | Dùng cho |
|---|---|
| Truyện Kiều — Nguyễn Du | lục bát, hình ảnh, điển cố, nhịp |
| Chinh phụ ngâm | song thất lục bát, giọng bi |
| Cung oán ngâm khúc | thể thơ, từ ngữ cung đình |
| Lục Vân Tiên | lục bát kể chuyện, thoại |
| Ca dao, tục ngữ | hình ảnh đời thường, so sánh, điệp |
| Thơ Đường luật bản dịch | cấu trúc 5/7 chữ, đối, tứ |
| Truyện ngắn/trích đoạn trước 1945 hết hạn | giọng văn xuôi cũ |

Nguồn đọc: `vi.wikisource.org`, VNPF (Hán-Nôm), các bản in công cộng. Kiểm tra năm mất tác giả + luật bản quyền trước khi dùng.

### Còn bản quyền — chỉ trích ngắn
- Thơ mới, thơ hiện đại, truyện ngắn đương đại.
- Chỉ dùng 2–4 câu để phân tích nhịp/hình; không đưa vào sản phẩm cuối.

### Kịch bản/phim
- Phim có quyền xem; dùng `lapian-notes` để học cấu trúc.
- Không copy thoại/scene; chỉ học beat, turn, thủ pháp.

## 2. Cách xây style bank (30–60 phút)

1. Chọn **1 thể/giọng** muốn học.
2. Thu **5–10 đoạn** cùng thể.
3. Với mỗi đoạn, ghi:
   - Tứ (1 câu).
   - 3 hình ảnh cụ thể.
   - Nhịp: số chữ/câu, chỗ ngắt.
   - 5 từ/giọng đặc trưng.
   - 1 cliché cần tránh.
4. Viết 1 đoạn **bắt chước** cùng thể.
5. Chạy `viet_style_check.py`; so với mẫu.
6. Lưu vào `content-kit/voice-bank.md` (không lưu nguyên văn dài).

## 3. Nhịp Việt — ghi nhớ

### Lục bát
- Câu 6 + câu 8.
- Vần chân: chữ cuối câu 6 vần chữ 6 câu 8; chữ cuối câu 8 vần chữ cuối câu 6 tiếp.
- Thanh: thường 2/4/6 bằng, 4 trắc; linh hoạt.
- Nhịp 2/2/2 hoặc 3/3; tránh nhịp đều như đếm.

### Song thất lục bát
- 7/7/6/8; vần giữa câu 7 và câu 6; giọng thường bi, trầm.

### Thơ tự do
- Không cần số chữ; nhịp theo hơi thở.
- Vẫn cần **chỗ ngắt** và **hình**; không phải văn xuôi chia dòng.

### Ca dao
- Hình ảnh đời thường; so sánh; điệp; nói ít.
- Học cách **không giải thích cảm xúc**.

## 4. Bài tập corpus

1. Chọn 3 đoạn Truyện Kiều; gạch mọi hình ảnh cụ thể.
2. Viết 2 câu lục bát về một cảnh hiện đại, không dùng từ cổ.
3. Chọn 1 bài ca dao; viết lại bằng bối cảnh của bạn, giữ nhịp.
4. So 2 bản: bản gốc dùng hình gì, bản mình dùng hình gì.
5. Đọc to; gạch chỗ phải lấy hơi giữa từ.

## 5. Với kịch bản Việt

- Nguồn học: phim Việt có quyền xem, scene hay; không copy.
- Ghi **beat** của 1 scene: mục tiêu, conflict, turn, subtext.
- Viết lại scene bằng bối cảnh Việt; giữ cấu trúc, đổi câu chữ.
- Chú ý **thoại Việt**: người Việt nói ngắn, hay dùng câu tỉnh lược; tránh dịch thoại Tây.

## 6. Những gì không làm

- Không dùng novel generator để tạo “văn mẫu” rồi bắt chước.
- Không lấy nguyên đoạn thơ còn bản quyền vào video/bài đăng.
- Không trộn tiếng Trung/tiếng Anh vào câu Việt để “cho sang”.
- Không dùng từ Hán-Việt nếu không hiểu điển cố.
