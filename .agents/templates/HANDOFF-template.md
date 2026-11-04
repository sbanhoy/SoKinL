# HANDOFF HO-<id> — <lane>: <mục tiêu 1 dòng>

> **Dành cho agent GUI (Gemini app / Argon).** Đọc hết file này rồi làm. Không cần hỏi lại nếu mục 8 trống.
> Trả bài bằng file `HO-<id>-result.md` cùng thư mục. Không cài tool toàn cục — thiếu gì ghi vào result.

## 1. Mục tiêu (1 dòng, kết quả cuối)
<...>

## 2. Trạng thái & checkpoint
- **Làn:** `<lane>` — chỉ được ghi trong làn này.
- **Checkpoint:** commit `<hash>` — trước khi sửa, mọi thay đổi của DSH đã commit.
- **Được ghi:** `<path/**>`
- **Cấm chạm:** `<path>`, `.agents/**`, `~/.claude/skills/**`, `agentvid-kits-2026-10/**`
- **Chế độ chạy:** `file` (tại Mac — task phải gắn thư mục `Content Creater` bằng nút +) · `inline` (điện thoại — dán nguyên khối này vào chat, app trả kết quả trong chat)

## 3. Việc phải làm (≤ 6 bước)
1. ...
2. ...

## 4. Quyết định đã chốt (KHÔNG hỏi lại)
- ...
- Mặc định khi lưỡng lự: giữ nguyên cái đang chạy được, ghi lựa chọn vào result.

## 5. Acceptance (đo được — bắt buộc)
- [ ] `<lệnh verify>` → PASS
- [ ] Artifact `<đường dẫn>` tồn tại, đặc điểm: `<kích thước/nội dung/thông số>`
- [ ] Không có file nào bị đổi ngoài mục 2

## 6. Môi trường đã sẵn sàng
- Phiên bản/chỗ có tool: xem `.agents/ENV.md`
- DSH đã cài trước: `<...>`
- Lệnh preview: `<...>` (port `<4399+>`, không đụng 4317/4318)

## 7. Ràng buộc
- Video: 9:16 · 1080×1920 · 30fps · tiếng Việt đúng dấu · brand SoKinL AI; captions 2–5 từ/cụm.
- Không restart studio live, không sửa kit đã đóng băng, không render song song (giữ `.claims/render` nếu có render).
- Không cài dependency toàn cục; cần thì ghi vào result mục "Cần DSH cài".

## 8. Câu hỏi mở (tối đa 2, để trống nếu không có)
- ...

## 9. Cách trả kết quả (≤ 15 dòng)
Ghi `HO-<id>-result.md`:
1. Việc đã làm
2. File đã ghi (đường dẫn)
3. Lệnh verify + kết quả
4. Phần chưa xong / rủi ro
5. Cần DSH cài gì (nếu có)
