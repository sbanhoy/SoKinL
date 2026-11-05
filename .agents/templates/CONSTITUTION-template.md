# CONSTITUTION · <tên dự án>

<!--
Port từ github/spec-kit v1.3.0 (MIT), phần constitution + "Constitution Check".
Đã bỏ phần quản trị code (branch, PR, test framework), thay bằng ràng buộc nội dung.
Đặt file thật ở: .agents/state/CONSTITUTION-<project>.md (1 file/dự án, sửa khi luật đổi).
Mỗi task trong .agents/tasks/ phải ghi nó tuân điều nào: meta `constitution=` + mục Ràng buộc.
Điều nào không kiểm được bằng mắt hoặc bằng lệnh thì đừng đưa vào đây.
-->

## Điều I. Sự thật trước hình thức

Mọi số liệu, thành tích, trích dẫn, giá, tên riêng phải có nguồn ghi kèm (đường dẫn file hoặc URL).
Không có nguồn thì cắt bỏ, không được làm mờ bằng "nhiều người nói" hay "theo nghiên cứu".
Cách kiểm: đọc từng câu thoại và từng chữ trên màn hình, câu nào không dẫn được nguồn thì xoá.

## Điều II. Quyền tài nguyên

Mỗi file nhạc, ảnh, font, footage phải có dòng license và nguồn trong brief.
Không rõ license là không dùng, kể cả khi chỉ dùng 2 giây.
Footage có trẻ em: cần sự đồng ý của phụ huynh trước khi đăng công khai, ghi lại ngày và kênh xin phép.

## Điều III. Khung hình và tiếng

9:16 · 1080×1920 · 30fps (60 nếu chuyển động nhiều) · tiếng Việt đúng dấu.
Audio: loudnorm −14 LUFS, TP ≤ −1 dBTP, nhạc thấp hơn giọng 12-18 dB.
Phụ đề: 2-5 từ mỗi cụm, không che mặt và không che sản phẩm.

## Điều IV. Một video một kit

Mỗi video dùng đúng một kit (AGENTS.md §9). Không trộn kit, không sửa kit khi agent khác đang render.
Nếu kit không đủ cho ý tưởng thì đổi ý tưởng hoặc xin duyệt kit mới, không tự chế trong lúc dựng.

## Điều V. Bản có phiên bản

Trước khi render phải giữ bản cũ; tên bản giao `<id>.vN-<nhãn>.mp4` (AGENTS.md §14.2).
Báo cáo phải nói rõ bản nào là bản giao, bản nào là mốc so sánh, khác nhau ở chỗ nào.

## Điều VI. Không hứa thay người

Không CTA bịa, không cam kết kết quả, không mạo danh chuyên gia hay tổ chức.
Câu chốt chỉ lấy từ lời có thật trong footage, hoặc từ brief đã được duyệt.

## Constitution Check

Điền bảng này trong plan và trong tasks, trước khi render. Fail một dòng là dừng, không render.

| Điều | Cách kiểm (lệnh hoặc mắt) | Kết quả |
|---|---|---|
| I | `grep -rn "NGUỒN:" <brief>` đủ cho mọi con số | |
| II | mọi asset có dòng license; consent trẻ em có ngày | |
| III | `ffprobe` ra 1080×1920/30fps; `loudnorm` ra −14 LUFS | |
| IV | brief ghi đúng 1 kit, không có file kit bị sửa | |
| V | `ls out/history` có bản cũ trước lần render này | |
| VI | đọc 5 giây cuối, không có lời hứa nào ngoài nguồn | |
