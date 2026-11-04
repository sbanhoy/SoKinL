# Studio CLI

**Studio CLI** (`studio`) là công cụ dòng lệnh (Node.js ESM thuần, 0 dependency ngoài) giúp người dùng kiểm tra môi trường máy trạm, quản lý cấu hình bí mật và gửi phản hồi/báo cáo lỗi cục bộ về trung tâm một cách nhanh chóng.

---

## 1. Cài đặt nhanh bằng 1 lệnh

Trong thư mục workspace:

```bash
bash studio-cli/install.sh
```

Hoặc kiểm tra trước các hành động sẽ thực hiện (dry-run):

```bash
bash studio-cli/install.sh --dry-run
```

Sau khi cài đặt xong, nạp lại cấu hình shell:

```bash
source ~/.zshrc
studio doctor
```

Để gỡ cài đặt:

```bash
bash studio-cli/install.sh --uninstall
```

---

## 2. Các lệnh chức năng chính

### 2.1. `studio doctor` — Chẩn đoán môi trường máy

Kiểm tra đúng 19 tiêu chí thành phần thuộc 6 nhóm: `runtime`, `media`, `render`, `audio`, `storage`, `workspace`.

```bash
# Kiểm tra định dạng bảng trực quan
studio doctor

# Kiểm tra tóm tắt gọn
studio doctor --brief

# Kiểm tra bao gồm kết nối mạng
studio doctor --network

# Xuất định dạng chuẩn JSON (schema: studio.doctor/1, luôn exit 0)
studio doctor --json
```

**Bảng 19 kiểm tra môi trường:**

| Nhóm | ID | Nhãn kiểm tra | Mô tả & Điều kiện đạt |
|---|---|---|---|
| `runtime` | `node` | Node.js (>= 18) | Node.js phiên bản >= 18 |
| `runtime` | `python` | Python 3 | Python phiên bản >= 3.10 |
| `runtime` | `git` | Git version control | Git đã cài đặt trong PATH |
| `runtime` | `jq` | jq JSON processor | jq JSON parser trong PATH |
| `media` | `ffmpeg` | FFmpeg media encoder | FFmpeg CLI có sẵn |
| `media` | `ffprobe` | FFprobe media analyzer | FFprobe CLI có sẵn |
| `media` | `loudnorm` | FFmpeg loudnorm filter | Hỗ trợ chuẩn chuẩn hóa âm lượng EBU R128 |
| `render` | `chrome` | Chrome / Chromium | Trình duyệt để render Remotion |
| `render` | `vn_fonts` | Font tiếng Việt | Font hệ thống hỗ trợ tiếng Việt |
| `render` | `render_lock` | Render lock (.claims/render) | Trạng thái lock tiến trình render |
| `audio` | `tts_vi` | Giọng đọc (VieNeu, bắt buộc) | Engine TTS VieNeu chuẩn trong venv ~/.agentvid/vieneu-env (100% offline) |
| `audio` | `tts_vieneu` | VieNeu TTS (local, offline) | Kiểm tra venv VieNeu và phiên bản cài đặt qua importlib.metadata |
| `audio` | `whisper` | Whisper speech-to-text | Whisper CLI hoặc python module |
| `storage` | `ram` | Dung lượng RAM | RAM khả dụng (khuyến nghị >= 8 GB) |
| `storage` | `disk` | Dung lượng đĩa trống | Ổ cứng trống (khuyến nghị >= 10 GB) |
| `storage` | `studio_home` | Thư mục ~/.studio | Thư mục cấu hình có quyền ghi |
| `storage` | `keys` | Kho lưu trữ key (~/.studio/keys) | Kho key API phân quyền an toàn 600 |
| `workspace` | `workspace_kits` | Kits video workspace | Thư mục các kit video AgentVid |
| `workspace` | `network` | Kết nối mạng | Kiểm tra kết nối internet (chỉ chạy với `--network`) |

### 2.2. `studio setup` — Khởi tạo cấu hình Studio

Khởi tạo các thư mục làm việc trong `~/.studio` (`bin`, `keys`, `feedback`, `reports`), đánh giá mức độ sẵn sàng và lưu kết quả vào `~/.studio/setup.json`.

```bash
# Xem báo cáo thiết lập trên terminal
studio setup

# Xuất kết quả dạng JSON cho công cụ tích hợp
studio setup --json
```

### 2.3. `studio tts` — Giọng đọc: VieNeu (Engine duy nhất)

#### Vì sao chỉ dùng VieNeu 100%?
Studio chuẩn hóa **VieNeu là engine đọc giọng duy nhất (100%)**, loại bỏ hoàn toàn các engine phụ thuộc bên ngoài hoặc chất lượng thấp (edge-tts, gtts-cli, macOS say).
- **Chất lượng tự nhiên vượt trội:** VieNeu-TTS v3 Turbo cho giọng đọc tiếng Việt truyền cảm, giàu ngữ điệu 3 miền (Bắc, Trung, Nam) chuẩn phát thanh và sáng tạo nội dung video ngắn.
- **100% Offline & Tự chủ:** Mô hình chạy trực tiếp trên CPU qua ONNX Runtime (torch-free), không phụ thuộc kết nối internet khi render video, không lo giới hạn rate-limit hay đứt cáp.
- **Tiết kiệm chi phí (0đ):** Hoàn toàn miễn phí, không tốn credit API thương mại.

#### 3 lệnh quản lý: `status`, `update`, `voices`

1. **`studio tts status`** — Kiểm tra trạng thái môi trường VieNeu (không gọi mạng):
```bash
# Xem dạng trực quan trên terminal
studio tts status

# Xuất định dạng chuẩn JSON (schema: studio.tts/1)
studio tts status --json
```
Trả về thông tin chi tiết: phiên bản VieNeu đang cài, đường dẫn venv/python, cờ kiểm tra pip/uv và trạng thái cache mô hình trong HuggingFace Hub (`~/.cache/huggingface/hub`).

2. **`studio tts update`** — Cập nhật phiên bản VieNeu:
```bash
# Kiểm tra phiên bản mới trên PyPI mà không cập nhật
studio tts update --check

# Kiểm tra phiên bản chế độ offline (không gọi mạng, trả latest/updateAvailable là null)
studio tts update --check --offline --json

# Cập nhật thật và chạy smoke test tổng hợp 1 câu mẫu kiểm tra file WAV > 20 KB
studio tts update --smoke
```
- **Cơ chế cập nhật:** Tự động phát hiện và kích hoạt pip trong venv (`python -m ensurepip --upgrade` nếu thiếu pip), sau đó nâng cấp: `python -m pip install --upgrade "vieneu" "onnxruntime<1.23"`.
- **Cờ `--smoke`:** Sau khi cập nhật, tổng hợp câu đọc mẫu ra file WAV tạm, xác minh dung lượng > 20 KB rồi dọn dẹp file an toàn. Timeout 180s.

3. **`studio tts voices`** — Liệt kê danh sách giọng đọc có sẵn:
```bash
# Xem danh sách giọng đọc định dạng trực quan kèm ID và biểu tượng đề xuất ⭐
studio tts voices

# Xuất danh sách giọng đọc dạng JSON (schema: studio.tts-voices/1)
studio tts voices --json
```

4. **`studio tts map`** — Bảng phân loại giọng theo **loại video** (`voice-map.json` của `ds-tao-video`, nguồn giọng duy nhất cho mọi kit):
```bash
studio tts map          # tech-brief -> Mai Anh, comic-hype -> Adam bựa, ... kèm lý do
studio tts map --json   # schema: studio.tts-map/1
STUDIO_VOICE_MAP=/path/voice-map.json studio tts map   # trỏ bảng khác
```
Muốn đổi giọng cho cả dây chuyền: sửa `voice-map.json`, các kit (`new-project.mjs --profile=…`) và
`voiceover.py --profile …` tự theo — **không sửa trong kit**.

#### Ghi chú ràng buộc phiên bản: `onnxruntime<1.23`
VieNeu-TTS sử dụng ONNX Runtime lite cho đường suy luận trên CPU torch-free. Các bản build mới `onnxruntime >= 1.23` gây lỗi không tương thích khi nạp mô hình VieNeu/Kokoro. Do đó, quy trình cài đặt và cập nhật luôn ghim chặt điều kiện `"onnxruntime<1.23"`.

### 2.4. `studio keys` — Quản lý API Key an toàn

Lưu trữ các key API trong `~/.studio/keys/` với phân quyền `600`. **Tuyệt đối không bao giờ hiển thị giá trị key ra terminal hoặc log.**

```bash
# Nhập key ẩn (không echo ký tự ra terminal)
studio keys set GEMINI_API_KEY
studio keys set telegram.token

# Liệt kê danh sách các key đã được cấu hình (chỉ hiển thị tên)
studio keys list

# Xoá một key đã lưu
studio keys rm GEMINI_API_KEY
```

### 2.5. `studio config` — Quản lý cấu hình Studio

Đọc và ghi các thiết lập vào `~/.studio/config.json`.

```bash
# Thiết lập giá trị cấu hình
studio config set telegram.chat 123456789

# Đọc giá trị cấu hình
studio config get telegram.chat

# Xem danh sách tất cả các cấu hình đã lưu
studio config list
studio config list --json
```

### 2.6. `studio feedback` — Ghi nhận phản hồi và góp ý

Ghi nhận các ý kiến đóng góp hoặc vấn đề gặp phải vào `~/.studio/feedback/inbox.jsonl` và tự động chuyển tiếp tới Telegram nếu đã cấu hình.

```bash
# Ghi nhận và tự động gửi tới Telegram (nếu đủ cấu hình telegram.token và telegram.chat)
studio feedback "Tốc độ render Remotion rất mượt mà"

# Ghi nhận phản hồi chỉ lưu cục bộ, không gửi qua mạng
studio feedback "Ghi chú nội bộ" --no-send

# Xuất kết quả ghi nhận dạng JSON ({saved:true, path, sent:boolean, reason?})
studio feedback "Thử nghiệm góp ý" --no-send --json

# Liệt kê danh sách các phản hồi đã ghi nhận (mặc định 20 mục mới nhất)
studio feedback --list

# Giới hạn số lượng phản hồi hiển thị
studio feedback --list --limit 10

# Xuất danh sách phản hồi dạng JSON array
studio feedback --list --json
```

### 2.7. `studio report` — Đóng gói báo cáo tình trạng hệ thống

Tổng hợp tình trạng chẩn đoán (`doctor`) và toàn bộ góp ý (`feedback`) thành một gói dữ liệu chuẩn `studio.report/1`.

```bash
# Tạo file báo cáo tại ~/.studio/reports/<timestamp>.json
studio report

# Chỉ in JSON ra stdout mà không ghi file (dry-run)
studio report --dry-run

# Đóng gói và gửi báo cáo lên máy chủ tiếp nhận
studio report --send
```

### 2.8. `studio help` — Hướng dẫn sử dụng

```bash
studio help
# hoặc
studio --version
```

---

## 3. Gửi góp ý về Telegram

Khi thực hiện lệnh `studio feedback "<nội dung>"`, công cụ sẽ tự động chuyển tiếp góp ý tới Telegram bot để nhóm kỹ thuật tiếp nhận và xử lý.

### 2 lệnh seed cấu hình nhanh:

```bash
# 1. Lưu token của Telegram Bot vào kho khóa an toàn mode 600
studio keys set telegram.token

# 2. Lưu Chat ID nhận tin nhắn vào config.json
studio config set telegram.chat <ID_CHAT_CUA_BAN>
```

### Cấu hình qua biến môi trường (tùy chọn):

Ngoài ra, bạn cũng có thể cấu hình trực tiếp thông qua các biến môi trường:
```bash
export STUDIO_TG_TOKEN="123456789:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
export STUDIO_TG_CHAT="-1001234567890"
```

### Cơ chế hoạt động & An toàn:
- **Ưu tiên cấu hình:** Token lấy từ `STUDIO_TG_TOKEN` -> `~/.studio/keys/telegram.token`. Chat ID lấy từ `STUDIO_TG_CHAT` -> `~/.studio/config.json` khóa `telegram.chat`.
- **An toàn mạng:** Nếu chưa đủ cấu hình token hoặc chat ID, CLI **tuyệt đối không gọi mạng**, in hướng dẫn cấu hình và thoát an toàn với mã `0`.
- **Bảo mật tuyệt đối:** Token không bao giờ được ghi vào log, in ra terminal hay hiển thị trong mã lỗi.
- **Định dạng tin nhắn:** `🎬 Góp ý studio v<ver>\n\n<nội dung>\n\n· <os>/<arch>` (cắt an toàn theo Unicode code point, tối đa 3900 ký tự).
- **Khả năng chịu lỗi:** Lỗi mạng hoặc HTTP được bắt an toàn, hiển thị cảnh báo nhẹ và không gây crash tiến trình. Mục phản hồi luôn được lưu trữ an toàn trong `~/.studio/feedback/inbox.jsonl` với cờ `sent: false`.

---

## 4. Chạy kiểm thử tự động

Studio CLI sử dụng bộ test runner tiêu chuẩn có sẵn trong Node.js (`node:test`), không cần cài đặt thêm thư viện:

```bash
node --test studio-cli/tests/
```
