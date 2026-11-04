# BRIEF — Option compare 9:16 "CapCut, Premiere, After Effects hay AI agent?"

- **Dự án:** `option-compare-editors-9x16` · **Skill:** `~/.claude/skills/agentvid-motion-option-compare-basic-9x16` v1.1.0 (Basic, look `crt-signal-hud`)
- **Ngày:** 2026-10-23 · **Builder:** `comic-builder` · **Reviewer độc lập:** `gate-reviewer` (stamp A/B/C)
- **Định dạng:** 1080×1920 (9:16), 30 fps, **40–56 s** (aim ~46–50 s), H.264 + AAC 48 kHz stereo, −14 LUFS ±1, true peak ≤ −1 dBTP.
- **Ngôn ngữ:** tiếng Việt · Voice VieNeu `Hải Đăng`, tempo 1.0, **1 take** · caption karaoke · bed bundled 116 BPM + 3 SFX (không chạy generate-sfx-and-music; `data/sfx.json` rỗng).

## 1. Mục tiêu

Video so sánh **4 cách dựng video hay bị lẫn**: CAPCUT (app điện thoại/máy tính), PREMIERE (dựng phim chuyên
nghiệp của Adobe), AFTER FX (motion graphics/VFX của Adobe) và AI AGENT (mô tả → video dọc theo template).
Câu chốt: **"Không có công cụ nào hợp mọi việc. Chọn theo việc, không theo tên. Việc lặp lại thì giao cho agent."**

Giọng **trung lập, không quảng cáo trá hình**: không giá trên hình, không logo CapCut/Adobe, không nói AI agent
thay thế editor — chỉ nêu đúng tài liệu (mô tả → video dọc theo mẫu, cần người duyệt).

## 2. 4 lựa chọn (thứ tự bắt buộc — option 4 = "chỉ khi...")

| # | Tên | Icon | Định nghĩa ngắn | Điều kiện | Nguồn (đọc 23/10/2026) |
|---|---|---|---|---|---|
| 1 | CAPCUT | smartphone | App dựng video điện thoại/máy tính/web | Free đủ cơ bản; template/AI nâng cao cần Pro | capcut.com/pricing |
| 2 | PREMIERE | laptop | Phần mềm dựng phim chuyên nghiệp của Adobe | Mạnh timeline/audio/màu; thuê bao Creative Cloud | adobe.com/products/premiere.html |
| 3 | AFTER FX | sliders-horizontal | Motion graphics + VFX của Adobe | Adobe: cắt/dựng chính vẫn là Premiere; thuê bao | adobe.com/products/aftereffects.html |
| 4 | AI AGENT | bot | Mô tả/bài viết → tự dựng video dọc theo template | Chỉ khi cần hàng loạt video ngắn theo mẫu; không sửa từng khung; cần người duyệt | Tài liệu skill AgentVid + demo receipts 2026-10-22 |

Facts duy nhất: `agentvid-kits-2026-10/FACTS-option-compare-editors.md` → trace trong `data/facts.md`.
Không absolute ("tốt nhất/nhanh nhất/số 1/an toàn 100%/luôn luôn/không bao giờ/thay thế editor"), không giá trên hình,
không logo bên thứ ba.

## 3. Cấu trúc 9 scene (bỏ teaser)

| # | Scene | Type | Nội dung |
|---|---|---|---|
| 1 | `s01-stack` | stack | 4 tên + counter "4 CÁCH" + stamp "DỄ CHỌN NHẦM" |
| 2 | `s02-capcut` | option 1 | App điện thoại/máy tính; chips ĐIỆN THOẠI / TEMPLATE CÓ SẴN / BẢN FREE CƠ BẢN |
| 3 | `s03-premiere` | option 2 | Dựng phim chuyên nghiệp; chips TIMELINE MẠNH / AUDIO, CHỈNH MÀU / THUÊ BAO ADOBE |
| 4 | `s04-after` | option 3 | Chuyển động, hiệu ứng; chips CHUYỂN ĐỘNG, VFX / KHÔNG PHẢI CẮT DỰNG / THUÊ BAO ADOBE |
| 5 | `s05-ai` | option 4 | Mô tả → video dọc theo mẫu; chips TỪ MÔ TẢ / VOICE + PHỤ ĐỀ / THEO TEMPLATE |
| 6 | `s06-pick` | pick | CHỌN NHANH: CẮT NHANH TRÊN ĐIỆN THOẠI / VIDEO DÀI, NHIỀU LỚP / HIỆU ỨNG, CHUYỂN ĐỘNG / "?" |
| 7 | `s07-focus` | focus 4 | CÒN AI AGENT? kicker "CHỈ KHI CẦN HÀNG LOẠT" + 3 bullet |
| 8 | `s08-rule` | rule | 3 dòng chốt (dòng cuối accent màu option 4) |
| 9 | `s09-outro` | outro | Wordmark AgentVid + "Lưu lại khi chọn công cụ." |

Ngân sách lời: **~190 âm tiết VI**, mỗi dòng ≤18 âm tiết. Voice take 46.83 s; video **50.17 s** (97 beat @116 BPM).

## 4. Audio & look

- Bed bundled `assets/audio/music/bgm-raw.mp3` (116.00 BPM, beat0 0.000) — **không** chạy `generate-sfx-and-music`.
- SFX bundled: `sfx-glitch` mỗi cut, `sfx-stamp` từ "nhầm", `sfx-tick` ở 4 option scene.
- Music: 1 segment `[0, 97]`, `fadeOut.beat = 93`; verify-arrangement lag 0.0 ms. Mix **musicDb −0.5** → busy **5.3 dB** dưới voice.
- Look CRT signal HUD: option n giữ màu `--opt-n` (1 mint · 2 blue · 3 magenta · 4 tangerine) xuyên suốt; caption karaoke tô màu option hiện tại.

## 5. Gate protocol

1. Gate A (`review-motion-script.py`) → `READY A/B` cho Lead, **không tự stamp/render**.
2. Reviewer `gate-reviewer` stamp A+B trên đúng file hiện tại.
3. Sau stamp: `review-ui.py --capture` (pinned hyperframes@0.8.75) → `render-and-verify.mjs --social --require-review` → `READY C`.
4. Reviewer stamp C trên MP4 + receipt; sau đó mới đóng gói `out/` (copy nguyên byte).
5. Sửa bất kỳ input nào sau stamp = stamp stale → review lại.

## 6. Tiêu chí xong

- 1080×1920, 30 fps, 40–56 s, −14 LUFS ±1, TP ≤ −1 dBTP, không black >0.2 s; mix 4–6 dB dưới voice.
- Option 4 = AI agent "chỉ khi..."; không claim thay thế editor; không giá/logo trên hình; mọi claim trace `data/facts.md`.
- Gate A/B/C pass do reviewer độc lập stamp.
- `out/`: master-9x16.mp4, master-9x16-social.mp4, poster.jpg (frame stack ~4.2 s), captions.srt, qc-report.txt, README.md.
