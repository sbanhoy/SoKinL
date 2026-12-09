---
name: ds-tao-anh
description: Tạo hoặc sửa ảnh bằng gateway codex.fosta.app. Dùng khi anh Long gõ /ds-tao-anh kèm mô tả, hoặc khi anh nhờ vẽ ảnh, sửa ảnh, "tạo ảnh", "vẽ cho anh". Chạy script nền, retry theo nhịp server, trả file PNG nằm trong workspace.
metadata:
  version: 1.0.0
  tags: image, gpt-image-2, fosta, codex
---

# /ds-tao-anh — vẽ ảnh qua codex.fosta.app

## 0. Luật cứng

- Không tự đổi model (`gpt-image-2`), không tự gọi dịch vụ khác (Flow, DALL·E, stock), không tự thêm vòng retry bằng LLM. Script đã lo retry.
- Không in key ra chat, không `cat` file `.agents/state/fosta.env`.
- Không báo "xong" khi chưa mở được file PNG bằng `read_image`. HTTP 200 không phải bằng chứng.
- Server từ chối hết lượt thì báo đúng lỗi nó trả về, nói rõ đây là lỗi quota của gateway bán lại, và nói anh có thể chạy lại sau. Không vẽ bù bằng code.

## 1. Lệnh

```bash
bash tools/anh-fosta/gen-anh.sh -p "<mô tả nguyên văn của anh>" -d anh -s <square|portrait|landscape> -q <low|medium|high>
```

- Thêm `-r <đường dẫn ảnh>` (lặp được) khi anh đưa ảnh mẫu để sửa hoặc giữ nhân vật. Có `-r` thì script gọi `/images/edits`.
- `-n <số>` chỉ dùng khi anh nói rõ, mặc định 6 lần thử.
- Chạy dạng nền (`run_in_background: true`): script có thể chờ vài phút, đừng giữ lượt chat.
- Xong nó in đúng một dòng: `OK <đường dẫn PNG>` hoặc `FAIL <mã> <lý do>`.

## 2. Tỉ lệ: chọn theo lời anh

| Lời anh | `-s` | Kích thước |
|---|---|---|
| không nói gì, "ảnh vuông", avatar, 1:1 | `square` | 1024×1024 |
| "dọc", "9:16", TikTok, Reels, Shorts, story | `portrait` | 1024×1536 |
| "ngang", "16:9", bìa, thumbnail, YouTube | `landscape` | 1536×1024 |

Chất lượng: mặc định `medium`. Anh nói "nét", "chất lượng cao", "in ấn" thì `high`. Anh nói "nháp", "xem thử", "nhanh" thì `low`.

## 2b. Nhịp chờ

Sau khi chạy nền, đọc `anh/<thư mục>/.status` cách 15 giây, tối đa 40 lần (10 phút).
Quá 10 phút chưa có dòng kết quả: báo anh đúng câu "server chưa trả lời, script vẫn chạy" kèm đường dẫn
`log.txt`, **không** kill job, không chạy thêm lần thứ hai. Script tự có trần 20 phút (`FOSTA_TIMEOUT`),
hết trần nó thoát mã 4 và `.status` ghi rõ lý do.

## 3. Đọc kết quả

| Mã | Nghĩa | Làm gì |
|---|---|---|
| 0 | có PNG | `read_image` file đó, rồi `present` |
| 1 | sai tham số | sửa lệnh, chạy lại ngay |
| 2 | thiếu hoặc sai key | báo anh, đừng lặp lại |
| 3 | server từ chối hết 6 lần | báo nguyên văn lỗi trong `anh/<thư mục>/.status` |
| 4 | lỗi mạng, JSON hỏng, không ra PNG | xem `log.txt` cùng thư mục, báo đúng lỗi |

File phụ trong mỗi thư mục: `meta.json` (prompt, size, quality, số lần thử, giây), `log.txt` (từng lần gọi), `.status` (một dòng kết quả).

## 4. Giao cho anh

1. `read_image <png>` để chắc ảnh mở được và đúng ý.
2. `present` file PNG.
3. Hỏi một câu: có gửi Telegram không. Chỉ gửi khi anh đồng ý: `bash tools/tg.sh file <png> "<chú thích>"`.
4. Ảnh dọc 1024×1536 chưa phải 1080×1920. Nếu anh dùng cho video thì nói rõ muốn scale lên thì em scale.

## 5. Khiếu nại của gateway

Gateway bán lại, quota ảnh có thể cạn bất cứ lúc nào (`502 server_is_overloaded`, `429 usage limit has been reached`, có lần treo không trả byte). Gặp là báo thật, đừng thử vòng vo. Đường chat và tool của cùng key vẫn sống, chỉ ảnh là hay chết.
