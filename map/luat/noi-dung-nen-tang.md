---
loai: luat
cap_nhat: 2026-12-08
nguon: plans/claudeteam-th-suy-ngh-polished-fox.md §0, §1b, §8; CLAUDE.md luật an toàn 4
chu_so_huu: anh-long
---
# Nội dung và nền tảng

## Sự thật nền (đã kiểm 24/11)
- YPP kênh nộp từ 1/2/2027 cần 1.000 sub + 8.000 giờ. Fan funding cần 500 sub + 3.000 giờ.
- FB Stars mở ở VN. TikTok Creator Rewards không mở ở VN.
- RPM YouTube VN khoảng 0,16 USD/1.000 view.

## Luật chống "inauthentic" và "reused"
- Anh thật dẫn (mặt hoặc giọng) trong mọi video dài.
- Template chỉ làm b-roll. Mỗi video có góc nhìn riêng và nguồn.
- Cấm sản xuất hàng loạt theo mẫu. Cấm TTS + slideshow. Cấm đọc lại tin hay bài của người khác.
- Cấm highlight hay clip của người khác. "Highlight" chỉ từ chính video của kênh.
- Mỗi nền tảng một bản sạch.
- Kênh "Robert Kin" (@sbanhoy): kiểm kê 24/11 chỉ có 1 video public từ 12/11 (xem [[lich-chay]]). Số video cũ phải xử lý: chưa xác minh. Kênh có nhiều video kit theo template thì dễ dính inauthentic. Quyết định đổi tên và xoá video cũ là R3, anh xác nhận từng video.

## Nhãn AI
- Bắt buộc gắn nhãn nội dung tổng hợp theo từng nền tảng.
- `tools/youtube/upload.mjs` đã gắn cờ `status.containsSyntheticMedia` (mặc định bật, tắt bằng `--no-ai-label`); `tools/youtube/upload.test.mjs` 21/21 xanh (kiểm 08/12). Còn chạy thật trên video đầu.
- Ảnh AI gắn tem "ảnh minh hoạ". Cấm dựng giả giao diện app thật.
- Logo sản phẩm được nhắc: được dùng bản thật theo các điều kiện ở CLAUDE.md (anh quyết 14/11), không dùng làm nhận diện kênh.

## Một kênh, nhiều ngách (anh chốt)
- Mỗi ngách một danh sách phát, tiền tố series (vd "Kin soi |").
- Chủ lực: AI + tiền bạc. 12 tập đầu ≥2/3 thuộc ngách này.
- Nhịp không tăng: 1 video dài + 1 bản dọc mỗi tuần. Ngách mới là xoay vòng.
- Thêm ngách từ tuần 4, mỗi lần 1 ngách, sau khi DSH nghiên cứu và anh chọn.
- Ưu tiên ngách nối với khán giả hiện có (lịch sử tiền tệ, kiến thức tài chính đời thường).

## Rào chắn
- Đo sau 4 video của ngách mới, so 4 video AI + tiền bạc gần nhất: CTR, giữ chân, % view từ người đã đăng ký, sub.
- Tụt ≥30% hoặc mất sub: dừng ngách trên kênh chính.
- Có cảnh báo chính sách (inauthentic, reused, Content ID): dừng ngay ngách gây ra.
- Loại đề: bóng đá, phim, nhạc (Content ID), vụ án, chính trị.

## Tài khoản và đăng
- Xác thực SĐT VN, 2FA passkey.
- YouTube đăng unlisted, anh bật public. FB và TikTok anh tự đăng. Agent không đăng. Upload thử cũng là R3 ([[r0-r3]]).
- Không đăng hàng loạt: 1–5 video/ngày/kênh là trần, kế hoạch hiện chỉ 1 dài/tuần.

Liên quan: [[ngan-hang-ymyl]], [[anh-long]].
