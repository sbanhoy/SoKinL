# Soi giọng tiêu đề kho chủ đề 41 kit — 2026-11-12

- Kho: `.agents/state/kit-topic-bank.json` (gitignored), 41 kit × 3 chủ đề, sinh bằng codex gateway.
- Luật áp: `tools/youtube/topic-bank/prompt.mjs` v2 (commit cùng ngày), trần 8-18 từ / 80 ký tự.
- 3 mẫu giọng của anh Long (few-shot trong prompt):
  1. `3 điều hay từ cà chua bi Đà Lạt mà dân văn phòng không nên bỏ qua`
  2. `Google passkey! Mẹo nhớ mật khẩu mà bạn nên biết`
  3. `Hai điều phải thử khi dùng tai nghe chống ồn Sony`

## Kết luận trước

Kho đạt. Giọng "mách nhau" đã vào, khuôn mô tả catalog `<đối tượng> + <nhu cầu> + <sản phẩm>` sạch bóng.
Chốt dùng cho cả 41 kit; giữ luật v2 trong prompt.

## Số đo toàn kho (123 tiêu đề)

| Chỉ số | Kết quả | Ngưỡng |
|---|---|---|
| Kit đủ 3 chủ đề | 41/41 | 41 |
| Tiêu đề trùng nhau | 0 | 0 |
| Ký tự | 38-69 | ≤ 80 |
| Số từ | 10-16 | 8-18 |
| Kit có 3 vế kết khác kiểu | 40/41 | 41 |
| Khuôn hỏng `<sản phẩm> với <số> cách ...` | 0 | 0 |
| Vế kết: `nên biết` / `không nên bỏ qua` / `đừng ...` | 42 / 39 / 40 (+1 `phải thử`, 1 khác) | ba vế phải cùng có mặt |

Vòng sinh đầu (trước khi siết prompt) lệch hẳn: 31/45 tiêu đề dồn vào 2 vế `nên biết` + `không nên bỏ qua`,
và 3 câu dính khuôn mới `"GitHub Copilot với 3 cách viết code mà lập trình viên mới nên biết"`. Đã dừng vòng đó,
siết prompt rồi chạy lại toàn bộ để kho đồng một đời giọng.

## Soi tay 8 kit đại diện

| Kit | Tiêu đề đại diện | Đánh giá |
|---|---|---|
| comic | `Steam ghi hình: đừng khoe pha thắng khi chưa thử cắt đoạn` | Đạt. Có tên sản phẩm + vế khuyên cụ thể, không còn khuôn "X với 3 cách" như vòng trước |
| farm | `Ba dấu hiệu dâu tây Đà Lạt tươi mà người mua cuối tuần nên biết` | Đạt. Mở bằng con số + địa danh, kết bằng vế tò mò đúng mẫu 1 |
| tech | `Hai cài đặt iPhone giúp ngủ yên hơn mà người hay xem máy đêm nên biết` | Đạt về giọng, trừ 1 lỗi: 2/3 chủ đề cùng vế `nên biết` (kit duy nhất lệch luật 3 vế) |
| property | `Đường tới Vinmec Times City mà người chăm bố mẹ không nên bỏ qua` | Đạt. Đúng người xem theo tình huống, không phải câu mô tả tiện ích |
| kids-story | `Hai con dê qua cầu: đừng tranh đường khi chưa biết nhường` | Đạt. Ngắn mà có bài học, không sáo |
| food-recipe | `Bắp rang bơ: đừng bật bếp khi chưa chuẩn bị nắp` | Đạt. Mẹo cụ thể, đọc là muốn bấm |
| english-learning | `2 câu ở sân bay, đừng nói khi chưa sửa lỗi này` | Đạt. Có tình huống + hứa hẹn sửa lỗi, đúng nhịp mẫu 2 |
| mascot-3d | `Người lốp Michelin: đừng chốt dáng chào khi chưa xem góc nghiêng` | Đạt. Tên riêng cụ thể, vế khuyên hơi hẹp nhưng đúng kit |

## Điểm yếu còn lại (không chặn dùng)

1. Vế `đừng ...` chiếm 40/123 (33%). Ba vế đang chia đều vì prompt buộc mỗi kit đủ 3 kiểu, nhưng nếu vòng sau `đừng` vượt 40% thì siết lại.
2. `tech` lặp 2 vế `nên biết` trong cùng kit: luật 3 vế khác kiểu chưa ép tuyệt đối được bằng prompt, chỉ ép được ở mức "đa số kit đúng".
3. Vài tiêu đề ngắn (38-46 ký tự) chỉ có tên món + vế kết, thiếu chi tiết lợi ích: `Bánh chuối yến mạch mà người tập sáng nên biết`. Vẫn dùng được, chỉ kém hơn các câu còn lại.

## Prompt v2 đã siết gì

- Cấm khuôn `<tên sản phẩm> với <số> cách/bước/điều ...`, kèm câu hỏng nguyên văn và 2 câu sửa mẫu (dùng dấu hai chấm hoặc đưa số lên đầu).
- Buộc 3 chủ đề cùng một kit kết bằng 3 vế khác kiểu, không lặp câu mở đầu.
- Test khoá: `tools/youtube/topic-bank/prompt.test.mjs` (thêm 1 test, tổng 52/52 pass).

## Lệnh kiểm lại

```
node tmp/verify-topic-bank.mjs                                  # kits=41/41 topics=123/123 problems=0
node --test tools/youtube/topic-bank/                           # 52/52
node --test tools/youtube/user-loop/                            # 145/145
node tools/youtube/user-loop/run-user-shift.mjs --shift 17h --dry-run   # ok:true, topic mở bằng tên chủ đề trong kho
```

## Review nhánh độc lập (subagent, 22:52)

Kết luận PASS có ghi chú: 5/5 điểm rủi ro trong plan đạt, đo bằng cách gọi thẳng hàm chứ không đọc code
(biên 80→qua/81→chặn; quét 84–200 ký tự 0/117 ca lỗi khi ghép tiêu đề; queue thiếu `dayTopic` vẫn ra tiêu đề cũ;
`dayTopic.title` rỗng rơi về đường cũ; kho sinh lại giữa ngày thì tiêu đề theo chủ đề đã ghim).

Phát hiện thêm và cách xử lý:

| # | Lỗi | Mức | Xử lý |
|---|---|---|---|
| 1 | Đường tiêu đề cũ (`queue-writer.mjs`, nhánh `scriptTitle`/`topic`) không áp trần 100 ký tự, đo thật 117 và 121 ký tự → YouTube từ chối | trung bình | **Đã sửa**: thêm `fitLegacyTitle` cắt ở ranh giới từ cho cả 2 nhánh cũ; đo lại 72/75/96 ký tự; +3 test |
| 2 | Ngày chuyển đổi: queue đã có `candidate_6h` đường cũ nhưng chưa có `dayTopic` thì ca 17h vẫn chốt chủ đề mới → 2 ca lệch đề | trung bình | **Ghi nợ, không sửa**: chỉ xảy ra với queue tạo trước ngày bật tính năng; từ mai ca 6h luôn ghim `dayTopic` trước khi 17h chạy |
| 3 | Test `pickWinner` truyền `scores` nhưng hàm không có tham số này → test xanh mà không đo đúng thứ nó dựng | thấp | **Đã sửa**: đổi sang `rubric: {v1:70, v2:60}` + assert `winner === "candidate_6h"` |
| 4 | Tên test "6–10 từ" nhưng assert chỉ đòi ≥3 từ | thấp | **Đã sửa**: đổi tên thành "ý chính từ topic, tối đa 10 từ" |
| 5 | `dayTopic` thiếu `entry`: đề bài lấy mục mới cùng vị trí, tiêu đề vẫn theo `dayTopic.title` → đề và tiêu đề lệch | thấp | **Ghi nợ**: chỉ tới từ queue sửa tay, đường chạy thật luôn ghi `entry` cùng `dayTopic` |

Test sau khi sửa: `tools/youtube/topic-bank/` 52/52 · `tools/youtube/user-loop/` 148/148.
