# Nghiệm thu GEM-15 (chỉ huy, 09/12): trả lại cả 3 vá, sửa tại chỗ

Đã kiểm độc lập (bản sao `tmp/cv-15/{before,after}`): `git apply` tuần tự sạch; 11 test đỏ trước vá, xanh sau vá; khớp báo cáo. Tốt. Nhưng thử thêm ca biên thì lộ 3 lỗi. Chạy lại: `node tmp/cv-15/probe.mjs`.

## (a) Cắt từ "treo" cả khi không cắt: làm hỏng tiêu đề đúng
`validateDraft` gọi `trimTitleSemantically` cả khi tiêu đề đã ≤ 22 ký tự (`|| hasDanglingTitleEnd(src)`). Danh sách từ treo có cả `làm, được, ra, về, lên, qua...` và mọi chữ số, nên:
- "Ai cũng làm được" → "Ai cũng"
- "Bí mật lộ ra" → "Bí mật lộ"
- "Top 5" → "Top"
- "iPhone 16" → "iPhone"
- "Tiền về" → "Tiền"

Lỗi này cũng chạm `english-learning`. Sửa:
1. Chỉ lùi qua từ treo khi **thật sự phải cắt** (tiêu đề > max). Tiêu đề ≤ max thì giữ nguyên, kể cả ca đã cụt sẵn "11 phút mỗi tối thay 2". Ca đó do engine sinh, nên sửa ở chỗ sinh chứ không ở validate. Bỏ hoặc đổi test "tiêu đề 22 ký tự đã bị cụt sẵn cũng được sửa" cho hợp.
2. Danh sách từ treo chỉ giữ từ nối thật: thay, và, hay, hoặc, nhưng, mà, cho, để, với, của, bằng, từ, tại, khi, nếu, vì, do, nên, thì, là, các, những, một, mỗi, từng. Bỏ các động từ hướng và động từ thường: làm, được, ra, về, lên, xuống, qua, vào, sang, giúp, khiến, bị, theo, như, cùng, trong, trên, dưới. Chữ số chỉ coi là treo khi nó **đi sau một từ nối** (ví dụ "thay 2"), không phải mọi số ở cuối.
3. Thêm test: 5 tiêu đề trên giữ nguyên.

## (b) Stat bị bỏ hết thì còn checklist rỗng
Cảnh không có `before`/`after` ra `{"kind":"checklist","heading":"Số liệu","items":[]}`: khung rỗng mà tiêu đề vẫn là "Số liệu". Sửa: không còn mục nào thì **xoá hẳn `widget`** khỏi cảnh. Nhớ kiểm renderer explainer chịu được cảnh không có widget; ghi `file:dòng` chứng minh. Thêm test cho ca này.

## (c) Cắt nhầm ngày tháng
`stripSchedulePrefix("Ngày 30-4 có gì vui")` ra `{dayIndex:30, prompt:"4 có gì vui"}`. Dấu `-` và `.` làm vỡ đề bài thật của người dùng. Sửa: chỉ nhận dấu `:` sau "Ngày N" và sau "Chủ đề". Thêm test: "Ngày 30-4 có gì vui" và "Ngày 2. Học" giữ nguyên.

## Cách nộp
Sửa tại chỗ 3 diff và 3 test trong `work/2026-12-09-gem/de-xuat-va/`. Thêm mục "Sửa sau nghiệm thu" vào `VA-GEM-15.md`, dán output đỏ trước vá, xanh sau vá. Báo 1 dòng vào `.agents/inbox/claude/TU-GEM-2026-12-09-15b.md`. Ranh giới giữ như phiếu GEM-15.

## Vòng 2 (chỉ huy, 09/12 tối): ĐẠT, đã áp
- (a), (c) đạt nguyên bản Gem. Đã chạy lại 5 tiêu đề hợp lệ, "Ngày 30-4", "Ngày 2." đều đúng.
- (b) chỉ huy sửa nhánh cuối: renderer explainer ném lỗi khi thiếu widget (Gem đã ghi đúng ở VA-GEM-15 §5), nên không xoá widget mà thay bằng checklist rút từ lời thoại. Đã sửa test tương ứng. Bản Gem lưu ở `tmp/cv-15/b.gem-orig.diff`, `tmp/cv-15/b-test.gem-orig.mjs`.
- Bài học cho phiếu sau: thấy chính bằng chứng của mình cho thấy yêu cầu trong phiếu gây lỗi thì dừng và báo, đừng làm theo phiếu. Lỗi gốc nằm ở phiếu của chỉ huy.
- Đã áp vào mã thật (bản lưu `tmp/gem15-bak/`). 12/12 test, sokinl-ai 42/42, topic-bank 52/52, studio CI PASS 17, còn FAIL 1: `run-user-shift.test.mjs:335` vẫn đòi "Ngày 2" trong đề (luật cũ; file do chat khác giữ scope).
