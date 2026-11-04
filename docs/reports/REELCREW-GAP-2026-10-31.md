# Reelcrew vs Studio mình — gap matrix (2026-10-31)

> Nguồn: **bề mặt công khai** của reelcrew.io (trang chủ, /huong-dan, /cap-nhat).
> Không lấy, không dịch ngược, không copy mã/skill/tài nguyên của họ. Đây là so sánh **năng lực**, để mình tự dựng bản của mình.

## 1. Họ có gì (theo công bố)

| Thành phần | Nội dung công bố |
|---|---|
| CLI/toolkit | `reelcrew` + `doctor` + `setup --json` + `keys set` + `login [--cloud]` + `install --host` + `license sync` + `report --send` |
| 17 công cụ | lấy nguồn web · TTS Việt local · STT mốc từng chữ · nhạc nền · SFX · tạo ảnh · ảnh tư liệu license · bản đồ thật · tách người · hiệu ứng chuyển động · dựng cảnh · ghép video+phụ đề · trộn âm · xuất + loudness · QC video · phân tích file · thư viện tài nguyên |
| 19 skill | 7 starter + 12 pro, mỗi skill version riêng |
| AgentVid bundle | 3 skill + 10 mẫu theo ngành |
| Thương mại | Starter 1,9tr · Pro 2,9tr · 1 máy · affiliate 20–30% |

## 2. Mình đang có gì

| Năng lực | Trạng thái | Bằng chứng |
|---|---|---|
| TTS tiếng Việt | ⚠️ **cloud, không local** | `~/.claude/skills/ds-tao-video/scripts/tts-vi.sh` → engine `edge-tts` (cần mạng), dự phòng `gtts`, offline `say -v Linh`. `tools/voice-gen.py` chỉ **viết lời đọc**, không tạo audio. VieNeu **chưa cài** |
| STT + phụ đề mốc từng chữ | ✅ | `tools/srt-from-align.py`, `srt-qc.py` |
| Nhạc nền | ✅ | `tools/music-pick.sh`, `ace-step-local/` |
| Cắt footage / talking-head | ✅ | `tools/auto-cut-footage.py`, `beat-sync/` |
| Render + dựng cảnh | ✅ | 9 kit SoKinL + 8 kit agentvid-motion |
| QC trước khi giao | ✅ | `qc-video.sh`, `review-gemini.py` |
| Router skill | ✅ | `tools/skill-router.sh`, `skill-tiers.py` |
| Doctor | ⚠️ chưa đóng gói | `tools/env-doctor.sh` |
| URL → short | ✅ | `tools/product-url-to-shorts.py` |
| Bản đồ thật / ảnh tư liệu | ❓ | chưa có wrapper |
| SFX theo từng chữ | ❓ | có trong 1 kit, chưa thành tool |
| Tách người (matting) | ❌ | không thấy |
| Bảng trắng / mascot 3D | ⚠️ một phần | `tools/blender-turntable.sh` |
| Installer 1 lệnh | ❌ | repo nội bộ, không có |

## 3. Kết luận

Không thiếu tay nghề dựng. Thiếu đúng 3 thứ họ bán được tiền: installer/doctor/onboarding; 3 tool trống (matting, bản đồ, SFX-per-word); đóng gói kit có version + changelog.

## 4. Intel moi từ changelog công khai (không cần mua)

Họ đăng **toàn bộ quyết định sản phẩm** lên /cap-nhat — giá trị hơn source code, vì nó là *lý do* đằng sau code.

- **Nhịp:** 0.2.31 (13/10) → 0.2.39 (27/10) = 9 bản/14 ngày; trước đó 26 cập nhật/10 ngày. Đây là mức phải bám.
- **Kiến trúc suy ra:** CLI tách rời skill, mỗi skill là package có version riêng. Render = headless Chrome, 0,3–1 GB/luồng (Remotion/Puppeteer — trùng stack mình). Skill chạy Python + ffmpeg.
- **Chiến lược tool:** free/local trước (VieNeu, Kokoro, Whisper, Pixabay), trả phí sau. "0 đồng mặc định".
- **5 quy tắc craft đáng port (ý tưởng, không phải code):**
  1. Duyệt từng bước có đóng dấu: nội dung → animatic → khung hình → bản cuối; render chỉ chạy khi đã duyệt, kèm biên nhận buộc bản render với bản đã duyệt.
  2. QC chữ trên mọi khung hình: không chữ lẻ cuối dòng, không bị nút TikTok/Reels che, dấu tiếng Việt không chạm dòng trên.
  3. Chuẩn −14 LUFS mọi output.
  4. Tự che PII trước khi dựng: biển số, CCCD, SĐT, QR, số tài khoản.
  5. Kiểm lời đọc trước khi dựng: cụm sáo rỗng kiểu AI, câu > 25 chữ, câu mở đầu lặp.

## 5. Điểm yếu của họ → chỗ mình thắng

- 2,9tr, **1 máy**, license gate, hoàn tiền chỉ khi chưa kích hoạt → bản free thắng tuyệt đối.
- Nhưng **free thì càng cần installer**: không có bước thanh toán ép đi qua setup, cài khó là mất người ngay cửa. Vì vậy installer là ưu tiên 1, không phải ưu tiên 3.
- Vòng phản hồi của họ là đánh giá xác minh + Telegram trả phí → mình cần vòng nhẹ hơn: 1 form + log lỗi tự gửi.

## 6. Điều KHÔNG làm

Bẻ license/giả lập phiên mua; dịch ngược bundle CLI; copy skill/template/asset của họ. Rủi ro pháp lý + hỏng uy tín studio, và không cần thiết vì ta tự dựng được.
