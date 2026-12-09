# /ds-tao-anh — tạo ảnh qua codex.fosta.app (spec ngắn)

Ngày: 2026-11-10 · Trạng thái: chờ anh Long duyệt · Việc nhỏ (2 file mới + 1 skill)

## 1. Ý và lý do

Anh Long đang phải mở ChatGPT để vẽ ảnh. Thay vào đó: gõ `/ds-tao-anh <mô tả>` ngay trong DSH,
em đẩy prompt sang gateway `codex.fosta.app` (key `sk-00eab...7d3d`), nhận PNG, lưu trong workspace,
trả file cho anh xem. Mục tiêu là bỏ hẳn thao tác chuyển app.

## 2. Đích

- Một lệnh, một ảnh, một file PNG nằm trong workspace, có đường dẫn rõ ràng.
- Chờ server ảnh được tách khỏi lượt chat: script chạy nền, retry theo nhịp "reset after Ns", xong mới báo.
- Hiểu được 3 nhu cầu thường gặp: ảnh vuông (1:1), ảnh dọc cho TikTok/Reels (9:16), ảnh ngang (16:9).
- Sửa ảnh từ ảnh mẫu (giữ nhân vật, đổi nền) nếu server cho phép.

## 3. Không làm (non-goals)

- Không phải dịch vụ ảnh chính chủ. Key là gateway bán lại, hỏng là chuyện thường, không cam kết uptime.
- Không batch nhiều ảnh trong một lệnh, không sinh cả bộ storyboard.
- Không lưu lịch sử/thư viện ảnh, không làm UI xem ảnh.

## 4. Anti-goals (làm xong vẫn tính là hỏng)

- Chat treo vài phút chờ server ảnh.
- Key lộ ra log, chat, hay file được commit.
- Server ảnh chết mà báo "xong" hoặc trả file rỗng.

## 5. Ràng buộc đã đo được (2026-11-10)

- Endpoint thật: `https://codex.fosta.app/v1`, xác thực `Authorization: Bearer <key>`.
- Tạo mới: `POST /v1/images/generations`, model `gpt-image-2`, `size` ∈ `1024x1024 | 1536x1024 | 1024x1536`,
  `quality` ∈ `low | medium | high`, trả `data[0].b64_json`.
- Sửa ảnh: `POST /v1/images/edits`, multipart, `model=gpt-image-2`, `image[]=@ref.png`.
- **Quota ảnh đang cạn**: 502 `server_is_overloaded`, 429 `usage limit has been reached`, có lần treo 120s
  không trả byte nào. Vì vậy chưa nghiệm thu được đường vẽ thật; spec này chấp nhận rủi ro đó và
  script phải báo lỗi thật thay vì giả vờ thành công.
- Ảnh trả về là PNG base64, 1024px cạnh ngắn, chưa đúng 1080×1920 cho video; muốn dùng cho video phải scale.

## 6. Cách làm đã cân nhắc

| Cách | Được | Mất | Kết luận |
|---|---|---|---|
| 1. Script bash + skill mỏng | Retry nền, chat không treo, token thấp | Hai file phải khớp nhau | **Anh chốt** |
| 2. Skill gọi curl trực tiếp | Ít file | Mỗi vòng chờ là một bước LLM, vi phạm §0.2 | Loại |
| 3. MCP server riêng | Gọi được từ mọi client | Thêm process và cấu hình, nặng cho một lệnh | Để sau |

## 7. Phần anh đã quyết

- Khi server từ chối: **tự retry nền rồi báo kết quả**, không dừng ngay, không chuyển sang dịch vụ khác.
- Cách 1: script + skill.

## 8. Phần em tự quyết (anh soi giúp, sai thì em sửa)

- Key lưu ở `.agents/state/fosta.env` (`umask 077`, thư mục đã gitignore), biến `FOSTA_KEY`.
  Script đọc env trước, thiếu mới đọc file. Không in key ra bất kỳ đâu.
- Ảnh lưu ở `anh/<YYYYMMDD-HHMMSS>-<slug>/<slug>.png` kèm `meta.json` (prompt, model, size, quality,
  số lần thử, thời gian). Thêm `anh/` vào `.gitignore`.
- Mặc định 1:1 (`1024x1024`). Prompt có "dọc", "9:16", "tiktok", "reel", "short" → `1024x1536`.
  Có "ngang", "16:9", "bìa", "thumbnail", "youtube" → `1536x1024`.
- Số lần thử tối đa 6, đọc `reset after (\d+)s` trong lỗi để đợi đúng nhịp, mặc định 30s, timeout cứng 20 phút.
- Mã thoát: 0 xong, 2 thiếu key, 3 server từ chối hết 6 lần, 4 lỗi mạng/JSON.
  Mỗi mã đi kèm một dòng lý do đọc được, ghi vào `.status` cạnh ảnh.
- Skill chỉ làm 3 việc: dịch prompt thành tham số, chạy script nền, đọc `.status` một dòng rồi trả file.
  Ảnh xong thì `present` và hỏi anh có muốn gửi Telegram không, không tự gửi.

## 9. Còn để builder (em) lo khi thi công

- Nghiệm thu thật: khi quota ảnh sống lại phải có ít nhất 1 PNG mở được bằng `read_image`, không chỉ HTTP 200.
- Nếu `/images/edits` không chạy, lệnh vẫn phải dùng được cho tạo mới, và nói rõ sửa ảnh chưa hỗ trợ.
- Ghi 1–3 dòng vào `content-kit/learnings.md` sau lần chạy thật đầu tiên.
