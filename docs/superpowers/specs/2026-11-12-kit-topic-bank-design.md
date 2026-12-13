# Kho 3 chủ đề cho 41 kit (kit topic bank)

- Ngày: 2026-11-12
- Người duyệt: anh Long
- Trạng thái: chờ duyệt
- Người thi công: DSH giữ spec/verify, codex viết nội dung, ca chạy tự lấy

## Ý định

Mỗi kit có 3 chủ đề đúng nghiệp vụ của chính kit, do codex viết và suy nghĩ sâu. Ca 06h/17h lấy thẳng chủ đề từ kho thay vì ghép tên kit với 12 góc kể chung rồi cho vision nhìn ảnh mẫu của kit. Lý do: ảnh mẫu của kit comic chính là kit comic, nên chủ đề hiện tại sinh ra video nói về kit, không hữu dụng cho người xem mua hàng.

Ví dụ kit comic (Turn any product update into a high-energy Comic Book launch video): chủ đề phải là một lần ra mắt sản phẩm thật của một shop cụ thể, không phải "Kit Comic: Cắt Hay Auto?".

## Mục tiêu

- Kho `.agents/state/kit-topic-bank.json`: 41 kit, mỗi kit 3 chủ đề. Mỗi chủ đề có: đề bài, đối tượng demo (tên sản phẩm/dịch vụ + 2 chi tiết cụ thể), 3 nhịp nội dung bắt buộc, 3-5 từ khoá.
- Codex viết theo lô 6 kit (7 lượt), ép suy nghĩ sâu trước khi viết, trả JSON đúng schema.
- Kiểm tự động từng lô; lô hỏng thì gửi lại kèm danh sách lỗi, tối đa 2 lần; lưu bản cũ trước khi ghi.
- Ca chạy pick chủ đề chưa dùng của kit, ghi lại đã dùng (ca, ngày, video) để 3 vòng liên tiếp không lặp.
- Hết 3 chủ đề thì codex sinh bộ 3 mới (generation + 1), chạy ngoài ca để không chặn render.

## Không làm

- Không viết sẵn kịch bản cho từng chủ đề. Kịch bản vẫn sinh lúc chạy vì hook, CTA, độ dài phải theo ca và theo kết quả A/B.
- Không sửa tầng kit đóng băng `~/.claude/skills/**`, không đổi schema storyboard.
- Không đụng skill sửa video nhảy.
- Không đổi luật chấm điểm, không đổi lịch chạy ca.

## Ràng buộc

- Key codex đọc từ `.agents/state/fosta.env`, không in ra log hay báo cáo.
- Ghi file kiểu atomic (ghi tmp rồi rename), giữ `kit-topic-bank.bak.json`.
- 7 lượt codex chạy nền, log `/tmp/topic-bank-*.log`, mỗi lượt một dòng trạng thái; DSH chỉ đọc dòng tổng kết.
- Pick chủ đề tất định, không random, để test được.
- Kho thiếu kit, codex lỗi, hay mạng chết thì ca chạy rơi về đường cũ `buildTopic()` và vẫn ra video. Không được chết ca.

## Cách làm (đã chốt với anh)

### 1. Codex viết chủ đề

Chia 41 kit thành 7 lô 6 kit (lô cuối 5 kit). Mỗi lô gửi codex: tên kit, subtitle đầy đủ, kind, aspect, input cần, outputLength, và 4 câu bắt buộc tự trả lời trước khi viết:

1. Ai xem video này và họ đang cân nhắc mua gì?
2. Sản phẩm/dịch vụ demo nào là cụ thể (tên shop, mặt hàng, mức giá nếu có)?
3. 3 nhịp nội dung nào khiến video hữu dụng với người xem đó?
4. Vì sao chủ đề này chỉ kit này làm được, kit khác làm sẽ sai?

Sau 4 câu đó codex trả JSON array 3 mục đúng schema. Nếu gateway nhận `reasoning_effort: high` thì bật (kiểm bằng lô thử đầu tiên), không nhận thì ép bằng 4 câu trên.
Không được nhắc chữ "kit" trong nội dung chủ đề; không trùng đề bài giữa các kit, trừ khi khác đối tượng demo.

### 2. Kiểm (module thuần, test offline)

`schema.mjs` kiểm: đủ trường, tiếng Việt có dấu, đề bài 8-20 từ, đối tượng demo không rỗng + 2 chi tiết, beats đúng 3 mục, keywords 3-5, không chứa "kit", không trùng đề bài trong cùng lô và với kho hiện có.

### 3. Chọn lúc chạy

`pick.mjs` (thuần): `pickTopic(bank, kitId)` trả chủ đề `status: "new"` đầu tiên, kèm câu đề bài ghép sẵn cho não viết kịch bản. Ca chạy gọi hàm này ở chỗ hiện đang gọi `buildTopic()` trong `run-user-shift.mjs`, rồi ghi `usedAt`, `shift`, `videoPath` vào kho.

Hết cả 3: trả chủ đề dùng lâu nhất (đổi góc kể theo ca) để ca vẫn chạy, đồng thời bật cờ `needsNextGeneration`. Ca 00h thấy cờ thì chạy `build.mjs --kit <id> --next` ở nền; xong thì tắt cờ.

### 4. File

- `tools/youtube/topic-bank/schema.mjs`, `pick.mjs`, `build.mjs` + test cạnh mỗi file.
- `.agents/state/kit-topic-bank.json` (kho), `.bak.json` (bản trước).
- Sửa `tools/youtube/user-loop/run-user-shift.mjs` (một chỗ gọi topic), `queue-writer.mjs` nếu cần ghi lịch sử chủ đề.

## Rủi ro

- Codex trả JSON hỏng hoặc lẫn tiếng Anh: lô nhỏ, validate chặt, gửi lại kèm lỗi.
- Chất lượng chủ đề không đều: soi tay 41 kit sau khi chạy (mất khoảng 10 phút đọc).
- Tốn thời gian: 7 lượt, 15-25 phút chạy nền; không chặn việc khác.

## Việc để builder tự quyết

Thứ tự chia lô, nội dung chính xác của prompt, tham số gọi gateway, tên trường trong JSON (miễn khớp schema và test).
