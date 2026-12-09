# Tiêu đề YouTube = tên chủ đề (cách B)

- Ngày: 2026-11-12 · Loại: small change · Trạng thái: **chờ anh duyệt**

## Ý định và vì sao

Anh Long chốt: kho chủ đề dùng cho **mọi kit**; tiêu đề video đăng YouTube lấy đúng **tên chủ đề của
ngày**, kèm hậu tố brand (cách B); và codex phải viết tên chủ đề theo chuẩn tiêu đề YouTube để không
bị cắt.

Hiện trạng đọc từ code: `titleFor()` ưu tiên `scriptTitle` (Studio viết theo kịch bản), rồi mới cắt từ
`topic` lấy 10 từ. Tên chủ đề thật nằm ở `queue.dayTopic.title`. Prompt sinh kho đang luật "title 8–20
từ", nên tiêu đề thực tế 74–89 ký tự; cộng hậu tố ` | SoKinL Studio` (16 ký tự) thành 90–105, tức có bản
**vượt trần 100 ký tự** của YouTube.

## Mục tiêu

1. Prompt sinh kho: `title` viết như tiêu đề YouTube — 8–14 từ, **≤ 80 ký tự**, có từ khoá tìm kiếm,
   không hashtag, không ngoặc kép, không emoji, không dấu `|`, không viết hoa cả câu.
2. Schema chặn `title` quá 80 ký tự hoặc quá 14 từ.
3. `titleFor()`: tiêu đề = `queue.dayTopic.title` + ` | SoKinL Studio`, tổng ≤ 100, vượt thì cắt ở
   ranh giới từ.
4. Kho đủ 41 kit × 3 chủ đề, không trùng tiêu đề toàn kho; 7 kit đã sinh bằng luật cũ được sinh lại.

## Ngoài phạm vi

`descriptionFor`, tên playlist, cách chọn kit/ca, `upload.mjs`, `subject.mjs`, rubric A/B.

## Chống mục tiêu (thất bại dù chạy được)

- Tiêu đề bị cắt giữa từ hoặc cụt nghĩa.
- Tiêu đề đăng khác chủ đề dùng để viết kịch bản (phải cùng một nguồn `dayTopic`).
- Sinh lại kho làm mất chủ đề đang tốt mà không cần.

## Cách đã cân nhắc

- **A** — tiêu đề trơn, không hậu tố brand. Loại: anh chọn B.
- **B** — `tên chủ đề + " | SoKinL Studio"`. **Chọn.**
- Trong B còn hai biến thể: (i) siết luôn trường `title` trong schema; (ii) thêm trường `ytTitle` riêng.
  **Chọn (i)**: một nguồn tên duy nhất, ít chỗ lệch; `ytTitle` sẽ tạo hai tên cho cùng một chủ đề.

## Ràng buộc

- YouTube: tiêu đề ≤ 100 ký tự. Hậu tố ` | SoKinL Studio` = 16 ký tự → trần an toàn cho tên chủ đề là 80.
- Giữ sàn 8 từ: dưới 8 từ mất ngữ cảnh người xem.
- Không đổi API công khai của module; chỉ thêm luật và đổi cách ghép tiêu đề.
- Test hiện có phải xanh: `schema.test`, `prompt.test`, `queue-writer.test`, `build.test`.

## Việc builder làm

1. `tools/youtube/topic-bank/prompt.mjs`: sửa luật 3 + mẫu JSON (8–14 từ, ≤ 80 ký tự, chuẩn tiêu đề
   YouTube, cấm hashtag/emoji/`|`).
2. `tools/youtube/topic-bank/schema.mjs`: `TOPIC.MAX_WORDS` 20 → 14, thêm `TOPIC.MAX_CHARS = 80` + kiểm.
3. `tools/youtube/user-loop/queue-writer.mjs`: `titleFor` nhận tên chủ đề của ngày (từ `queue.dayTopic`),
   ưu tiên nó trước `scriptTitle`; ghép hậu tố; cắt phần chủ đề theo ranh giới từ để tổng ≤ 100; không có
   `dayTopic` thì giữ đường lui hiện tại.
4. Sinh lại 7 kit đã có bằng `--kit <id> --next` (sau khi prompt đổi), rồi chạy tiếp `--missing` cho 34
   kit còn thiếu.
5. Test thêm: title 81 ký tự bị chặn; `titleFor` ghép hậu tố đúng và cắt đúng khi vượt 100.

## Kiểm nghiệm

- `node --test tools/youtube/topic-bank/` và `node --test tools/youtube/user-loop/` xanh.
- Verify kho: 41 kit × 3 chủ đề, mọi `title` ≤ 80 ký tự, không trùng tiêu đề.
- `node tools/youtube/user-loop/run-user-shift.mjs --shift 17h --dry-run` đọc kho, không ném lỗi.
- Đọc queue JSON sau ca mẫu: `selectedWinner.title` = `"<tên chủ đề> | SoKinL Studio"`, ≤ 100 ký tự.

## Để builder tự quyết

- Tên tham số khi truyền `dayTopic` vào `titleFor`.
- Cách cắt an toàn (bỏ nguyên từ cuối, không cắt giữa từ, không để dấu câu lơ lửng).
- Có log cảnh báo khi buộc phải cắt.

## Cập nhật 2026-11-12 21:30 — giọng tiêu đề

Anh Long chê tiêu đề đang "chán": kiểu mô tả catalog `<đối tượng> + <nhu cầu> + <sản phẩm>`
(vd "Nhân viên văn phòng mua cà chua bi Đà Lạt cho bữa trưa nhanh"). Anh đưa 3 mẫu giọng mới:

1. `3 điều hay từ cà chua bi Đà Lạt mà dân văn phòng không nên bỏ qua`
2. `Google passkey! Mẹo nhớ mật khẩu mà bạn nên biết`
3. `Hai điều phải thử khi dùng tai nghe chống ồn Sony`

Luật mới cho `title`: mở bằng chi tiết cụ thể (con số / tên sản phẩm / món việc), kết bằng một vế
khuyên-tò mò (`mà ... nên biết`, `mà ... không nên bỏ qua`, `phải thử khi dùng ...`, `đừng ... khi
chưa ...`), cấm khuôn catalog, được một dấu `!`, không giật tít bẩn. Trần từ nới 14 → **18** (mẫu của
anh dài 17 từ; ràng buộc thật vẫn là **≤ 80 ký tự** để cộng hậu tố brand vừa 100 của YouTube).

Ba mẫu giọng được nhét nguyên văn vào prompt làm few-shot. Kịch bản không mất chất liệu: `topicPrompt`
vẫn đưa sản phẩm, chi tiết, 3 nhịp, từ khoá.
