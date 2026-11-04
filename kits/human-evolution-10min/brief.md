# BRIEF — Phim tài liệu 10 phút: "Từ vượn đến người"

Cập nhật: 2026-10-27 · Lead: DSH · Trạng thái: đang sản xuất

## 1. Yêu cầu gốc (từ anh Long)
Video dài 10 phút về **tiến hoá của loài người từ thời tiền sử đến hiện tại**, phong cách **kênh truyền hình Discovery**,
có **TTS**, **karaoke** (caption chạy theo lời), **nhạc nền**, **nội dung lấy từ Wikimedia**, văn phong **humanize / anti-AI**,
**logo SoKinL AI**. Đồng thời là bài kiểm tra các repo mới cài (studio-groups): video-shotcraft, mg-styles-15, printfilm,
lemo-opuscar, anatomy + video-lib/shots đã port.

## 2. Giả định (không hỏi lại)
- **Tỉ lệ 16:9 1920×1080, 30 fps** (Discovery là TV ngang; YouTube 10 phút là nền tảng đích). Không làm 9:16.
- **Thời lượng đúng 600,0 s** (10:00), sai số ±2 s. Tổng frame = 18000.
- **Ngôn ngữ: tiếng Việt**, giọng nam kể chuyện (VieNeu local "Thiền Tâm Đức"), phụ đề tiếng Việt.
- **Nguồn nội dung**: Wikipedia tiếng Việt + tiếng Anh (bài "Tiến hóa loài người"/"Human evolution" và các bài nhân vật),
  hình ảnh: Wikimedia Commons, chỉ dùng giấy phép PD/CC0/CC BY/CC BY-SA (có ghi công). Không lấy nguồn ngoài Wikimedia
  ngoại trừ dữ kiện được Wikipedia dẫn lại.
- **Nhạc + SFX tự soạn 100% bằng numpy/scipy (CC0)**, không sample, không AI-music service.
- **Logo SoKinL AI**: watermark nhỏ góc phải dưới suốt phim + end card logo lớn. Không đổi màu/logo brand.
- Không bịa số liệu; mọi con số trong lời phải trace được về `facts.md`.

## 3. Đầu ra bàn giao
```
human-evolution-10min/
├── out/master-16x9.mp4        # 1920×1080, 30fps, 600 s, H.264 yuv420p, AAC 192k, −16 LUFS, TP ≤ −1.5
├── out/poster.jpg             # frame poster 1920×1080
├── out/captions-karaoke.srt   # phụ đề theo cụm (karaoke dùng word timing nội bộ)
├── out/captions.srt
├── out/contact-sheet.jpg      # 12 ảnh đại diện (mỗi chương 1-2)
├── out/qc-report.txt
├── brief.md, CONTRACTS.md, CONTENT-SPEC.md
├── facts.md                   # mọi dữ kiện + URL nguồn + ngày truy cập
├── CREDITS.md                 # credit ảnh Commons (file, tác giả, license, URL)
├── data/                      # script.json, shotlist.json, assets.json, timeline.json, captions.json
├── src/                       # Remotion composition
├── public/images, brand, fonts, fx
├── assets/audio/…             # voice, music, sfx, mix
├── scripts/                   # fetch + audio + render + verify
└── README.md                  # lệnh tái lập
```

## 4. Phong cách: Discovery documentary (visual & sound Bible)

### 4.1 Look
- Nền tối than chì **#0B0E0F**, chữ ngà **#EDE6D6**, vàng hổ phách **#C9A227**, xanh rêu **#2F4547**; accent brand chỉ dùng
  cho watermark/karaoke active **#FFC21A**.
- **Grade điện ảnh**: giảm saturation 15–25%, highlight ấm, shadow hơi teal, contrast mềm; mỗi ảnh phủ lớp grain 35mm
  (opacity 6–10%), vignette 18–26%, letterbox mảnh 2.39:1 optional (chỉ dùng cho shot "điện ảnh", không cho chapter card).
- **Typography**: serif có chân cho tiêu đề (Playfair Display / Cormorant Garamond — có tiếng Việt), sans hình học cho
  nhãn nhỏ (Be Vietnam Pro / Oswald in hoa, letter-spacing +3–6%). Không dùng font mặc định hệ thống.
- **Overlay hệ thống** (nhất quán toàn phim):
  - Era label góc trái trên: `≈ 3,2 TRIỆU NĂM TRƯỚC`
  - Location label dưới era: `LAETOLI · TANZANIA`
  - Source line góc trái dưới (chỉ 6 s đầu mỗi ảnh): `Wikimedia Commons` (nhỏ, 40% opacity)
  - Watermark SoKinL AI góc phải dưới, cao 28 px, opacity 55%.
  - Karaoke subtitle dưới giữa, tối đa 2 dòng, ~44 ký tự/dòng; từ đang đọc màu #FFC21A, đã đọc #EDE6D6,
    chưa đọc #EDE6D6 @ 45% opacity; không nền hộp đặc, chỉ shadow mềm.
- **Chuyển động**: Ken Burns chậm (100→106–112% trong 8–14 s), pan/tilt theo tỉ lệ vàng, không whip-pan; cắt theo nhịp
  lời (mỗi câu/cụm là một shot); transition mềm 0.3–0.5 s hoặc hard cut có tiếng gió.
- **Chapter card**: full-bleed tối, số chương lớn (Didot-like), tiêu đề serif, era + location nhỏ, chuyển động chậm,
  1.2–1.6 s trước khi vào shot đầu.
- **Title sequence**: 20–24 s, montage 6–8 ảnh cổ + chữ lớn "7 TRIỆU NĂM" → "TỪ VƯỢN ĐẾN NGƯỜI", grain + dust.
- **Map scene**: bản đồ PD từ Commons hoặc SVG tự vẽ (đường đi nét mảnh, điểm sáng, nhãn năm), animate route theo path.
- **Diagram scene**: so sánh hộp sọ/tỉ lệ cơ thể, timeline ngang các mốc lớn; nếu dùng được repo `anatomy` thì ghi rõ.

### 4.2 Sound
- Bed: ambient cinematic tự soạn ~62 BPM, Dm–Bb–F–C, drone trầm + pad + piano thưa + heartbeat nhẹ ở chương căng;
  riser/boom ở chapter card; whoosh ở chuyển cảnh; page/tick cho overlay.
- Mix: voice −14 đến −16 LUFS ngắn hạn; nhạc **thấp hơn voice 16–20 dB** ở đoạn có lời, nâng lên −10 dB ở đoạn không lời;
  master −16 LUFS ±1, TP ≤ −1.5 dBTP. Không clip.

### 4.3 Viết (humanize / anti-AI)
- Giọng kể ngôi thứ hai đan xen ("bạn", "chúng ta"), câu ngắn dài đan xen, chi tiết cụ thể (tên đất, mốc năm, mùi, tiếng),
  không sáo ngữ, không "không chỉ… mà còn", không liệt kê 3 ý song song liên tiếp, tối đa 1 câu hỏi tu từ/chương.
- Mỗi chương có một **turn** (điều bất ngờ) và kết bằng một câu móc sang chương sau.
- Chỉ số bắt buộc: không hit danh sách cliché của `ds-viet-writing`; mật độ từ AI (<25 từ cấm) = 0; độ dài câu
  trung bình 16–26 âm tiết, độ lệch chuẩn ≥ 8; dash dài ≤ 1/100 âm tiết.

## 5. Phân vai & gate
| Gate | Việc | Người làm | Người duyệt |
|---|---|---|---|
| G0 — kỹ thuật | TTS/karaoke/remotion chạy được (smoke) | audio-dev, render-dev | Lead |
| G1 — nội dung | facts.md + script humanize pass máy kiểm | content-writer | Lead |
| G2 — style | ảnh thật + 20 s demo đúng look Discovery | media-scout + render-dev | Lead |
| G3 — master | render 600 s + QC (ffprobe, loudness, frame check, captions) | Lead điều phối | Lead |

## 6. Rủi ro & đối sách
- **VieNeu chậm** (~3× realtime): 560 s lời ≈ 25–35 phút synth → chạy 1 take background job. Whisper medium align ≈ 5–10 phút.
- **Render 18000 frame**: render từng chương (7–9 segment), concat; không render song song nhiều process Remotion.
- **Ảnh Commons thiếu/ sai license**: fallback query; thiếu ảnh → shot chuyển thành "map/diagram/card" thay vì ảnh.
- **Đồng bộ karaoke**: word timing từ faster-whisper medium, hiệu chỉnh bằng anchor câu; QC bằng mắt trên 6 still.
