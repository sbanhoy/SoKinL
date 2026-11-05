# SPEC · <tên video>

<!--
Port từ spec-template.md của github/spec-kit v1.3.0 (MIT).
Ánh xạ: User Story = beat khán giả; Given/When/Then = mốc giây trên màn hình;
Functional Requirement = ràng buộc bắt buộc; Success Criteria = số đo sau khi render.
Đặt file thật cạnh dự án: <project>/spec.md. brief.md vẫn giữ vai trò ghi nguồn và quyết định thô.
Luật: beat nào không tự đứng được một mình thì chưa phải beat, chỉ là cảnh phụ.
-->

## 1. Mục tiêu

<1-3 câu: video này tồn tại để làm gì, ai xem, xem xong nghĩ gì.>

## 2. Beat khán giả (bắt buộc)

<!--
Mỗi beat phải: cắt riêng ra đăng một mình vẫn hiểu, vẫn đáng xem.
P1 là beat làm nên video; không có nó thì không nên đăng.
-->

### Beat 1 · <tên ngắn> (P1)

<Mô tả beat bằng lời thường, không dùng thuật ngữ dựng phim.>

**Vì sao P1**: <giá trị của beat này, vì sao nó phải có trước.>

**Kiểm độc lập**: cắt từ giây <a> tới giây <b>, đăng một mình vẫn hiểu và vẫn có lý do xem hết.

**Kịch bản kiểm**:

1. Cho trước <khung hình/âm thanh ở giây nào>, khi <việc gì xảy ra>, thì <thứ xuất hiện trên màn hình hoặc trong tai nghe>.
2. Cho trước ..., khi ..., thì ...

### Beat 2 · <tên ngắn> (P2)

<Mô tả.>

**Vì sao P2**: <vì sao sau beat 1, bỏ đi thì mất gì.>

**Kiểm độc lập**: <cắt đoạn nào, đăng một mình còn đứng được không.>

**Kịch bản kiểm**:

1. Cho trước ..., khi ..., thì ...

## 3. Yêu cầu bắt buộc

<!--
Đánh số, mỗi dòng một yêu cầu kiểm được. Chỗ chưa biết thì ghi CẦN LÀM RÕ, không đoán.
-->

- **R-001**: Video PHẢI <ràng buộc cụ thể>.
- **R-002**: Mọi chữ trên màn hình PHẢI lấy từ <nguồn cụ thể, ví dụ audio đã nghe lại>.
- **R-003**: Độ dài PHẢI trong khoảng <a>-<b> giây.
- **R-004**: Âm lượng PHẢI đạt <số đo>.
- **R-005**: <ràng buộc pháp lý/brand nếu có>.
- **R-006**: PHẢI <...> [CẦN LÀM RÕ: <thiếu thông tin gì, ai quyết>].

## 4. Tài nguyên

| Tài nguyên | Vai trò | License / nguồn | Ghi chú |
|---|---|---|---|
| <footage> | nguồn hình | <drive id / ngày nhận> | |
| <kit> | khung dựng | <kit id + version> | |
| <nhạc> | nền | <CC0 / link> | |
| <font> | chữ | <license> | |

## 5. Tiêu chí đạt (đo được)

<!--
Số đo lấy được bằng lệnh hoặc bằng mắt trong 1 lần xem. Không viết "hấp dẫn", "tự nhiên".
-->

- **SC-001**: `ffprobe` trả 1080×1920, 30fps, dài <n>±1s.
- **SC-002**: `loudnorm` trả I = −14 ±0.5 LUFS, TP ≤ −1 dBTP.
- **SC-003**: 0 câu thoại không có nguồn trong Điều I của constitution.
- **SC-004**: Mỗi cụm phụ đề ≤ 5 từ, không đè lên mặt người trong 3 khung hình liên tiếp.
- **SC-005**: <chỉ số giữ chân nếu đo được, hoặc bỏ dòng này thay vì bịa số>.

## 6. Giả định và lỗ hổng đã biết

- Giả định: <điều đang coi là đúng, nếu sai thì phải làm lại gì>.
- Lỗ hổng: <thứ thiếu và cách xử lý, ví dụ "không có CTA vì footage không có địa chỉ">.
