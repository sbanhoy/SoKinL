# BRIEF — 2 gói skill AgentVid mới → 2 video demo thật (9:16)

Ngày: 2026-10-22 · Lead: `lead` · Workspace: `~/Documents/VScode/Content Creater`

## 0. Trạng thái

- [x] Lead đã cài 2 skill vào `~/.claude/skills/`:
  - `agentvid-motion-comic-hype-9x16` (comic hype, có voice VieNeu + captions karaoke)
  - `explainer-ai-for-business-music` (explainer robot phác chì, chỉ nhạc nền, không voice/caption)
- [x] Môi trường: Node v26, FFmpeg/ffprobe 9.0.2, ImageMagick 7.1.2, `npx hyperframes@0.8.75` chạy được (Chrome cache sẵn), Python `$HOME/.agentvid/py/bin/python3` (3.12 + numpy/scipy/Pillow), VieNeu env `$HOME/.agentvid/vieneu-env/bin/python`, faster-whisper model đã có.
- [ ] Không có API key (không `GEMINI_API_KEY`, `ELEVENLABS_API_KEY`, `KEY4U_API_KEY`, `SONIOX_API_KEY`) → **chỉ dùng VieNeu local + nhạc/SFX tự soạn CC0**.

## 1. Sản phẩm giao

| # | Video | Nơi làm | Người làm |
|---|---|---|---|
| A | Comic hype 9:16, ~35–45 s, tiếng Việt, nhạc hip-hop 110 BPM tự soạn CC0 | `comic-hype-free-music-sfx-9x16/` | `comic-builder` |
| B | Explainer music-only 9:16, 70–85 s, tiếng Việt, không lời đọc/caption | `explainer-ai-music-license-9x16/` | `explainer-builder` |
| — | Audio CC0 cho video A (nhạc + 9 SFX) | `agentvid-kits-2026-10/audio-cc0/` | `audio-smith` |
| — | Review gate A/B/C độc lập cho cả 2 video | `*/review/` | `gate-reviewer` |

## 2. Nội dung 2 video (đúng facts, xem `FACTS-free-music-sfx.md`)

**Video A — Comic hype "9 KHO NHẠC & SFX MIỄN PHÍ"** cho cộng đồng người làm video ngắn.
- Cover: "9 KHO NHẠC & SFX" / "Cho video ngắn" (issue, version tuỳ style).
- Stats: 9 nguồn = 5 kho nhạc + 4 kho SFX (số liệu đúng theo facts).
- Power #01: 5 kho nhạc nền (list tên nguồn).
- Power #02: 4 kho SFX (list tên nguồn).
- Statement trên drop nhạc: "HẾT MÒ!" / sub "Kiểm tra giấy phép trước khi xuất".
- Outro: "Lưu lại để dùng" + "Ebook tổng hợp ở bài viết của team".
- Giọng: VieNeu `Thanh Bình` (nam, Bắc), tempo 1.0. Captions karaoke tiếng Việt.
- Hype vui, KHÔNG claim quá: không hứa "an toàn 100%", không xếp hạng, không bịa số. Mọi chữ trên hình phải truy được về facts. Chỗ nào nói "miễn phí" thì kèm ý "đọc giấy phép từng bài" (Bensound/Freesound/Jamendo/YouTube Audio Library có điều kiện riêng).

**Video B — Explainer "AI agent thay bạn tìm nhạc + kiểm tra bản quyền"** (kể cho chủ shop/agency làm video, không rành kỹ thuật).
- Fixed story của skill: intro (notifications dồn) → một ngày bị ăn giờ → trước/sau → agent làm 3 bước → chat mẫu → tiết kiệm (ví dụ) → ví von đời thường → bắt đầu từ đâu → outro.
- Nhân vật: người làm video cho shop/agency; nỗi đau: mỗi video mất 2–3 tiếng mò nhạc + đọc giấy phép, sợ bị tắt tiếng/gậy bản quyền.
- Tuyệt đối KHÔNG đưa tên thương hiệu thật lên màn hình (kể cả nền tảng); dùng "kho nhạc miễn phí", "thư viện âm thanh", "mạng xã hội".
- Số liệu là VÍ DỤ, phải có credit "Số liệu là ví dụ minh hoạ, không phải cam kết" trong scene stat hoặc outro.
- Không hứa kết quả; ngôn ngữ đời thường: "agent nghe yêu cầu", "agent lọc bài có giấy phép", "agent báo lại".

## 3. Quy tắc sự thật & bản quyền

- Facts duy nhất: `FACTS-free-music-sfx.md`. Không tự thêm nguồn, số, tên mới.
- Nhạc/SFX video A: CC0 tự soạn (audio-smith) — ghi rõ trong README.
- Video B: dùng bed mặc định đóng gói trong skill (`assets/audio/bgm-default.m4a`), license skill cho phép video thương mại; nếu chạy quảng cáo trả phí phải thay bằng track có license (ghi chú trong README).
- Template/font/art: chỉ dùng asset đóng gói trong skill (OFL/font + art gốc AgentVid), không tải asset ngoài.
- Không bịa testimonial, không logo bên thứ ba, không nhân vật comic có bản quyền.

## 4. Môi trường & lệnh chuẩn

```bash
# Python có numpy/scipy/Pillow (review-ui cần Pillow):
export PATH="$HOME/.agentvid/py/bin:$PATH"
python3 -V   # 3.12.13
# VieNeu voice (comic): env riêng
$HOME/.agentvid/vieneu-env/bin/python -V
# Comic pipeline dùng hyperframes cố định 0.8.75 (scripts tự gọi)
# Explainer pipeline dùng `npx hyperframes` (bản mới nhất, đã có 0.8.185)
```

- Skill dirs (KHÔNG sửa): `~/.claude/skills/agentvid-motion-comic-hype-9x16`, `~/.claude/skills/explainer-ai-for-business-music`.
- Dự án tạo MỚI, không ghi đè project nào đang có. Không đụng `sokinl-ai/`, `demo-*`, `tech-brief-*`, `xin-gioi-thieu-*`, `flow-projects/`.
- Không restart server SoKinL / cloudflared / tunnel. Không `git`.
- Render có thể chạy chậm: dùng timeout lớn / chạy background job rồi lấy output.

## 5. Review gate (BẮT BUỘC — không tự duyệt)

1. Builder làm xong nội dung + frame → chạy gate script (A) → nhắn Lead `READY A/B: <path>` kèm output gate + đường dẫn contact sheet.
2. `gate-reviewer` độc lập đọc report, mở contact sheet/frames, đối chiếu facts, stamp A/B (reviewer ≠ builder). Builder KHÔNG được stamp.
3. Chỉ sau khi A+B pass trên đúng file hiện tại: builder render.
4. Render xong → builder nhắn Lead `READY C: <mp4 path>` → reviewer xem MP4 (hook/mid/outro) + probe, stamp C.
5. Mọi thay đổi script/timing sau stamp làm stamp stale → phải review lại. Không render khi gate fail.

Stamp mẫu (reviewer chạy, không phải builder):
```bash
python3 scripts/review-gate.py stamp --project . --gate A --reviewer gate-reviewer --author comic-builder --verdict pass --notes "đã mở facts + nguồn license, số liệu khớp"
```

## 6. Tiêu chí bàn giao từng video

```
<project>/
├── brief.md, shotlist.md (hoặc script.json cho explainer)
├── data/facts.md            # trace mọi claim
├── out/
│   ├── master-9x16.mp4            # 1080×1920, 30fps, H.264/AAC 48k stereo, −14 LUFS ±1, TP ≤ −1 dBTP
│   ├── master-9x16-social.mp4     # bản upload (nếu pack có)
│   ├── poster.jpg                 # frame cover/hook
│   ├── captions.srt (chỉ video A — video B không có caption)
│   └── qc-report.txt              # probe, loudness, black, gate status
├── renders/ + review/             # output gốc + report + stamp
└── README.md                      # mô tả, lệnh chạy, nguồn/license, số đo thật
```

## 7. Báo cáo cho Lead (cuối mỗi teardown)

- Video: path, duration, kích thước, fps, LUFS, true peak, has audio.
- Gate A/B/C: trạng thái + reviewer + notes.
- Ảnh contact sheet/poster paths.
- Vấn đề gặp + cách xử lý; điều gì cần Lead quyết.
- Không tự nhận "xong" nếu chưa có MP4 + gates.
