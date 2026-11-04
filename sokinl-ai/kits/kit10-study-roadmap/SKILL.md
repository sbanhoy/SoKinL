---
name: sokinl-kit-study-roadmap
description: "Playbook video Lộ trình học 30 giây: hook, ba mốc kiểm tra và CTA; có voiceover, captions và gate A/B/C. Dùng cho lộ trình tự học có mốc thời gian và sản phẩm luyện tập rõ ràng."
metadata:
  version: 0.1.0-docs
  kitId: study-roadmap
  roadmapSlot: 17
  engine: "chưa cài"
  brandDefault: SoKinL AI
  output: "1080x1920 @30fps, 30 giây, có voice và captions"
---

# Lộ trình học — hook → 3 mốc → CTA

> Trạng thái: **baseline tài liệu, chưa live và chưa có engine render**. Một video chỉ dùng kit này; không trộn look hoặc audio với kit khác. Router và luật chung: `~/.claude/skills/sokinl-video/SKILL.md`.

## 1. Khi nào dùng / không dùng

- **Dùng:** hướng dẫn một lộ trình tự học có đúng ba mốc thời gian; mỗi mốc nêu kỹ năng cần luyện và một cách tự kiểm tra.
- **Không dùng:** sửa lỗi phát âm hoặc câu tiếng Anh theo bài học (`english-learning`); giải thích quy trình ba bước chung (`explainer`); so sánh lựa chọn (`option-compare`); hứa đầu ra tuyệt đối hoặc bán khóa học bằng claim chưa kiểm chứng.
- Ba mốc là **mục tiêu luyện tập**, không phải cam kết kết quả. Không thêm giá, testimonial, số liệu nghiên cứu hoặc giải thưởng nếu không có nguồn đã mở và đối chiếu.

## 2. Input cần có

| Trường | Bắt buộc | Quy ước |
|---|---:|---|
| `topic` | Có | Chủ đề học cụ thể, ví dụ tiếng Anh giao tiếp cho người đi làm. |
| `audience` | Có | Một nhóm người học; không mở rộng sang mọi đối tượng. |
| `durationDays` | Có | Tổng số ngày của lộ trình do brief cung cấp. |
| `milestones[3]` | Có | Mỗi mốc gồm `day`, `skill`, `practice`; không suy diễn kết quả. |
| `cta` | Có | Một hành động duy nhất: lưu lộ trình, bình luận hoặc xem hướng dẫn. |
| `facts` | Khi có claim | Nguồn và ngày truy cập cho mọi claim ngoài brief. |
| Logo, nhạc, icon | Khi dùng | Asset có license; dùng brand SoKinL AI mặc định. |

Nếu thiếu một trong ba mốc, dừng ở Gate A và yêu cầu bổ sung; không tự bịa mốc thay brief.

## 3. Cấu trúc 30 giây — 5 khối

| Khối | Thời gian | Nhiệm vụ | Scene type |
|---|---|---|---|
| Hook | 0–3 s | Nêu đúng đối tượng, chủ đề và tổng thời gian; timeline xuất hiện ngay. | `roadmap-hook` |
| Mốc 1 | 3–10 s | Ngày 30: kỹ năng nền và hoạt động luyện tập. | `milestone` |
| Mốc 2 | 10–17 s | Ngày 60: chuyển sang bối cảnh giao tiếp công việc. | `milestone` |
| Mốc 3 | 17–24 s | Ngày 90: sản phẩm thực hành để tự xem lại. | `milestone` |
| CTA | 24–30 s | Nhắc tiến độ tùy nhịp luyện tập và kêu gọi lưu lộ trình. | `roadmap-cta` |

- Giữ một đường timeline xuyên suốt; tô sáng lần lượt nút 30, 60, 90. Mỗi cảnh chỉ một ý chính.
- Hook phải có nội dung ngay trong 3 giây đầu, không mở bằng logo ba giây.
- Script tối đa 90 từ theo `wc -w script.md`; CTA nằm ở khối cuối.
- Voiceover là một take; captions cuối cùng phải align lại từ âm thanh thật trước Gate B.

## 4. Design tokens SoKinL AI

Nguồn: `sokinl-brand/brand.default.json` và `sokinl-brand/README.md`.

| Token | Giá trị | Cách dùng |
|---|---|---|
| Nền | `#080d10` | Nền chính toàn video. |
| Chữ chính / ink | `#e9f1ee` | Headline, nhãn mốc, caption. |
| Primary mint | `#52d6a4` | Đường timeline, nút đang active, chữ nhấn. |
| Secondary teal | `#264a40` | Card và vùng nền phụ. |
| Accent amber | `#ffc21a` | Chỉ dùng cho điểm nhấn hoặc CTA. |
| Font | Be Vietnam Pro | Weight 800 cho headline; 700–800 cho caption; font brand dùng OFL. |

- Khung: 1080×1920, 30 fps, 30 giây; headline 120–180 px, chữ phụ 56–72 px, caption 42–56 px.
- Giữ chữ và CTA ngoài vùng UI: trên 120 px, dưới 320 px, phải 120 px. Caption nằm ngay phía trên vùng loại trừ dưới và không che mặt, tay hoặc sản phẩm.
- Logo nền tối: `sokinl-brand/assets/logo-dark-bg.png`; watermark: `sokinl-brand/assets/watermark.png`. Signature xuất hiện từ khoảng 1 giây và ở outro, không chiếm hook.
- Tương phản chữ tối thiểu 4.5:1; kiểm tra trên frame thật, không chỉ trên bảng màu.

## 5. Pipeline và gate A/B/C

1. Hoàn thiện `brief.md`, `script.md`, `shotlist.md`, facts nếu có; kiểm tra số mốc khớp brief.
2. Dựng project từ engine của kit khi engine đã được cài; tạo voice một take, nhạc có license và timeline.
3. **Gate A — nội dung:** chạy validator của engine; reviewer khác author đọc script, facts và claim. Không tự stamp. Sửa input sau stamp thì stamp bị stale.
4. **Gate B — UI/frames:** chụp ít nhất hook, từng mốc và CTA; reviewer mở contact sheet lẫn frame full-size. Kiểm tra dấu Việt, safe area, contrast, timeline 30/60/90, captions đã align và không che chủ thể. Chỉ render sau stamp B hợp lệ.
5. Render bằng script có receipt; không dùng lệnh render trơn để bypass gate.
6. **Gate C — MP4:** reviewer kiểm tra receipt/hash, `ffprobe`, loudness, true peak, black frames và các frame trích từ MP4. Master vào `out/` phải copy nguyên byte; không re-encode hoặc trim sau stamp.
7. Đóng gói `master-9x16.mp4`, `poster.jpg`, `captions.srt`, `brief.md`, `shotlist.md`, source, license và `qc-report.txt`.

## 6. Checklist QC

### Tài liệu trước engine

- [ ] Đủ `SKILL.md`, `brief.md`, `script.md`, `shotlist.md`, `captions.srt`.
- [ ] `wc -w script.md` ≤ 90; hook ≤ 3 giây; CTA ở cuối.
- [ ] SRT có ít nhất 8 cue, mỗi cue 2–5 từ, timecode tăng dần, không cue quá 6 giây.
- [ ] Ba mốc 30/60/90 và thuyết trình hai phút khớp brief; không có giá hoặc lời hứa tuyệt đối.

### Trước và sau render

- [ ] Voice, nhạc, icon và font có nguồn/license; captions được align lại từ voice thật.
- [ ] Gate A/B/C do reviewer khác author stamp trên input hiện tại.
- [ ] MP4: 1080×1920, 30 fps, đúng thời lượng, H.264/yuv420p, AAC 48 kHz stereo.
- [ ] Social: khoảng −14 LUFS, true peak ≤ −1 dBTP, không có black frame quá 0,2 giây.
- [ ] Tắt tiếng vẫn hiểu lộ trình; caption không che mặt/sản phẩm; logo đúng SoKinL AI.
- [ ] `python3 tools/srt-qc.py <captions.srt> --video <master.mp4>` pass trước khi giao.

## 7. Lỗi thường gặp

- Viết “thành thạo sau 90 ngày” hoặc biến mốc luyện tập thành cam kết kết quả.
- Nhồi quá 90 từ, để hook dài, hoặc thêm CTA thứ hai.
- Đổi 30/60/90 giữa script, chữ trên màn hình và captions.
- Caption dài hơn 5 từ, chồng timecode, lệch voice hoặc nằm trong vùng UI dưới.
- Dùng màu ngoài brand, font thiếu dấu Việt, logo AgentVid hoặc trộn scene của kit khác.
- Coi SRT nháp là caption final khi chưa có voice; render trước Gate A/B; tự review rồi tự stamp.
- Đánh “live” khi mới có tài liệu mà chưa có engine, video mẫu và đủ Gate A/B/C.
