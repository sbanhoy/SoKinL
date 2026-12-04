---
loai: kenh
cap_nhat: 2026-11-25
nguon: kế hoạch SoKinL v3 §3, §5; khảo sát sản xuất video 24/11; kiểm Mac 25/11
chu_so_huu: claude-chi-huy
---

# Dây chuyền 1 video/tuần

Một video dài 8–12 phút + một bản dọc. Làm hết trên Mac. Anh dành ~3,5 giờ/tuần (trần 4 giờ). Tuần 0 (25–30/11) được vượt. Anh bỏ một cổng thì việc dừng chờ, không tự đi tiếp.

## 9 bước
| # | Bước | Ai | Công cụ | Cổng |
|---|---|---|---|---|
| 1 | Đề (CN): trend + Gemini tay, Claude lọc 4 đề | DSH, Claude, anh | `tools/trends/pull.mjs` (chưa có), Gemini TK-1 | **G1** anh chọn 1 |
| 2 | Kịch bản: anh ghi âm 5 phút, DSH dựng dàn ý, Claude sửa góc nhìn và kiểm số có nguồn | anh, DSH, Claude | — | **G2** anh chốt (tối T3/T4) |
| 3 | Quay (T7, 60–90 phút): ngang 4K30, tắt HDR, mic cài áo, 5 biểu cảm cho thumbnail | anh | Điện thoại | — |
| 4 | Prep trên Mac: bóc lời, cắt, matte, grade | máy | `tools/vfx/footage/prep.py` | Kiểm sàn đĩa trước |
| 5 | Master 16:9 | DSH, máy | `tools/vfx/long16/` (**chưa có**, hạn v0 trước 05/12) | — |
| 6 | QC | máy, Claude, anh | `verify-task.sh`, bộ kiểm 16:9 (Claude viết trước khi DSH code) | **G3** anh nghe hết (tối T3/T4) |
| 7 | Bản dọc | máy, Claude | Công cụ cắt Short của YouTube Studio. F1 dự phòng | — |
| 8 | Đóng gói và đăng: 3 tiêu đề, 2 thumbnail | Claude, anh | `tools/youtube/upload.mjs`, `publish-gate.mjs` | **G4** anh bật public (CN tối) |
| 9 | Lưu trữ lên Google Drive sau khi đăng | máy | Xem [[sao-luu]] | Kiểm sha256 |

## Chi tiết cần nhớ
- **Footage vào Mac thẳng.** Cách chuyển (AirDrop, Drive, cáp) chốt ở tuần 0. Không kéo về PC.
- Footage cũ dùng: thả vào `E:\AI\Claude\ANH LONG\00-moi-quay`, rồi `.\tools\footage.ps1 -Topic "<chủ đề>"`. Lệnh này chưa thử thật với footage mới.
- Prep tốn ổ: job chatgpt-wallet (footage 181 s theo kế hoạch; ghi chú cũ ghi 131 s: chưa xác minh) dùng 7,6 GB. 81 s footage mất ~5,5 phút máy. Xoá `matte/` và frames ngay sau khi render. Sàn ổ xem [[o-dia-va-don-dep]].
- `long16`: module mới, chép logic cắt từ `prep_cut.py`, **không sửa F1** (luật 0b, tới bàn giao 15/12). Ghép bằng ffmpeg + phụ đề + lower-third, giữ ngừng 120–300 ms. v1 (trước 24/12) thêm b-roll HyperFrames.
- F1 mới chỉ chạy với footage dọc 1080×1920. Chưa thử nguồn ngang.
- Bước 6: lệch tiếng <40 ms; −14 LUFS; true peak ≤ −1,5 dBTP; nhạc thấp hơn giọng 8–10 dB; whisper khớp lời; mọi số có nguồn. Kiểm `start_time` hai luồng.
- Bước 8: **nhãn AI** `containsSyntheticMedia` trong `upload.mjs`: `grep -c` = 0 ngày 25/11, **chưa vá**. Phải vá trước video đầu. YouTube đăng `unlisted`, anh bật public. Duyệt phát hành: `node tools/youtube/publish-gate.mjs approve`, chỉ chạy khi anh nói rõ trong chat. Render lại thì sha mới, duyệt lại.
- FB/TikTok anh tự đăng. Agent không tự đăng. Upload thử cũng là R3.
- Khuôn 8–12 phút: 0–10 s kết quả hoặc câu hỏi; 10–40 s vì sao tin anh; 3 ý mỗi ý 1,5–2 phút, cứ 10–20 s đổi khung; payoff; CTA 10 s. (Khuôn do Claude đề xuất, không phải số liệu của YouTube.)
- Rủi ro đã gặp: lệch hình–tiếng 2,53 s (minimal v1–v3), sai số trên thẻ giá, chữ tràn vùng an toàn. Bộ kiểm xanh vẫn phải soi lưới khung.

## Định dạng từng nền tảng
| Nền tảng | Định dạng | Trạng thái nguồn |
|---|---|---|
| YouTube dài | 16:9 1920×1080 (quay 4K), 30 fps, H.264, SDR BT.709, AAC 48 kHz. Thumbnail 1280×720. Có chương, bật nhãn AI | Có nguồn YouTube Help. Bitrate 8 Mbps, giới hạn 2 MB thumbnail: chưa xác minh |
| YouTube Shorts | 9:16 hoặc vuông, tối đa 3 phút | Có nguồn YouTube Help |
| FB Reels | 9:16 1080×1920 | Nguồn bên thứ ba, chưa xác minh trang Meta |
| TikTok | 9:16 1080×1920 | Nguồn bên thứ ba, chưa xác minh |
| IG Reels | 9:16, tối đa 3 phút | Báo chí |
| Zalo Video | Tạm 9:16 dưới 60 s | Chưa xác minh |
- 60 ngày đầu: YouTube + FB + TikTok.

## Thiết bị (R3, anh tự mua, kiểm giá trước)
- Mic cài áo, chân máy, đèn mini. Tổng khoảng 1,6–3,0 triệu đồng. Ngân sách: ≤3 triệu một lần, ≤500k/tháng. Giá tham khảo từ trang bán lẻ, chưa kiểm lại.
- Đồng bộ hình–tiếng: vỗ tay một lần đầu clip.

## Mặc định sản xuất (chuyển từ AGENTS.md §2, §4, §6, §7 — anh duyệt 04/12/2026)
- **Mặc định:** 9:16 (1080×1920) cho TikTok/Reels/Shorts · 15 s quảng cáo, 30 s explainer · tiếng Việt đúng dấu · 30 fps (60 nếu nhiều chuyển động) · caption 2-5 từ/cụm, không che mặt/sản phẩm · nhạc có license, thấp hơn giọng 12-18 dB · tone rõ ràng, không giật tít bẩn.
- **Quy trình tối thiểu:** viết `brief.md` + `shotlist.md` → chọn stack tối giản (6 kit SoKinL bằng HyperFrames theo playbook; video ngoài kit dùng Remotion + FFmpeg) → dựng bản 5-10 s chạy được trước, preview, rồi mở rộng → render master → chạy `~/.claude/skills/ds-tao-video/scripts/qc-video.sh` → giao MP4 + poster + SRT + brief + source + lệnh render → ghi 1-3 bài học vào `content-kit/learnings.md`.
- **Artifact mỗi dự án một thư mục:** `brief.md`, `shotlist.md`, `content-kit/{brand,learnings}.md`, `public/`, `src/`, `out/` (`master-9x16.mp4`, `poster.jpg`, `captions.srt`, `qc-report.txt`).
- **Brand memory:** có `content-kit/brand.md` thì đọc trước khi làm; chưa có mà người dùng cho logo/màu/font/tone thì tạo. Giữ một brand cả chiến dịch; đổi giữa các video phải có anh duyệt. Cập nhật `learnings.md` sau mỗi dự án.

Xem [[dinh-vi]], [[nhan-dien]], [[lo-trinh]].
