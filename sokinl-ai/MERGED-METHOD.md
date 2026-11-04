# MERGED METHOD — một cách làm chung cho cả hai bộ video

Tài liệu này là bản gộp cách làm của 5 kit SoKinL AI độc lập đã cài
(`agentvid-motion-farm-market-9x16` + `agentvid-motion-tech-brief-9x16`) thành **một pipeline 12 bước**.
App `sokinl-ai` chính là bộ chạy của pipeline này.

## 1. Hai kit khác nhau ở đâu, giống nhau ở đâu

| | Farm market | Tech brief |
|---|---|---|
| Mục đích | bán **1 sản phẩm nông sản** | giải thích **1 tin/chủ đề công nghệ** |
| Đầu vào | mô tả + 3–8 ảnh + 1 clip điện thoại của người bán | chủ đề/link + nguồn (facts) + ảnh chụp nguồn |
| Độ dài | 25–45 s | 60–240 s |
| Style | `kraft`, `gift`, `fresh` | `night-teal`, `grid-whiteboard` |
| Cảnh | hook, label, photo, illus, howto, tips, offer | title, tree, stack, compare, bars, segments, flow, stat, shot, quote, code, meme, outro |
| Nhạc | bed có license, xếp lại theo beat grid | synth bed tự soạn (0 key), drop theo cảnh |
| Ảnh bịa? | không được bịa ảnh người bán | không được bịa quote/avatar/số |
| Giọng | VieNeu (nữ Bắc mặc định) | VieNeu (nam Bắc mặc định) |

**Giống nhau (95% pipeline):** cùng dựng bằng HyperFrames + GSAP timeline seek theo frame, cùng khung dữ liệu
`data/facts.md`, `script.json`, `storyboard.json`, `cues.json`, `timeline-config.json`; cùng bước voice một take,
align word timings, mix −14 LUFS, snapshot stills, gate A/B/C, render `--require-review`, đóng gói MP4 + poster + SRT + QC.

## 2. Pipeline hợp nhất (12 bước)

| # | Bước | Làm gì | Ai làm |
|---|---|---|---|
| 0 | **Intake 8 slot** | chủ thể · mục tiêu · đối tượng · nền tảng/tỉ lệ/thời lượng · ngôn ngữ · tone · asset · CTA. Thiếu thì điền default và ghi “Giả định”. | người + agent |
| 1 | **Facts** | `data/facts.md`: từng claim/số/ngày + nguồn + ngày truy cập + trạng thái `verified/derived/illustrative`. Farm: claim từ mô tả người bán. Tech: mở nguồn, chụp screenshot nếu cần. | agent |
| 2 | **Script** | `data/script.json`: 6–14 cảnh, mỗi dòng ngắn; số viết bằng chữ trong `say`; cảnh cuối `outro: true`. | agent |
| 3 | **Storyboard** | `data/storyboard.json`: chọn scene type theo *ý định*, không theo “cho đẹp”; anchor vào từ được đọc; 2–3 lớp/frame; SFX `data/cues.json`. | agent |
| 4 | **Voice** | 1 take cho cả script (không bao giờ voice từng cảnh), `generate-voiceover.mjs`. | máy |
| 5 | **Align** | word timings → `data/vo-lines.json`; anchor nào recogniser không nghe thấy thì đổi anchor sang từ tiếng Việt chắc chắn nghe được. | máy |
| 6 | **Music** — nhánh A | track có license → `fit-beat-grid` → `music-arrangement.json` → `arrange-music` → `verify-arrangement` | máy |
| 6 | **Music** — nhánh B | `compose-synth-music.mjs`: synth bed CC0, dropScene/climax, tự sinh `synth-*` SFX, ghi beat grid | máy |
| 7 | **Timeline + mix** | `build-timeline --stems`: caption karaoke, SFX, mix nhạc dưới giọng 4–6 dB, −14 LUFS; đo bằng `measure-mix-balance` | máy |
| 8 | **Stills** | snapshot 85% mỗi cảnh → contact sheet để soi layout | máy + mắt người |
| 9 | **Gate A — nội dung** | report tự động + reviewer khác người dựng đọc facts/script/storyboard và stamp. | **reviewer độc lập** |
| 10 | **Gate B — UI frames** | capture pinned `hyperframes@0.8.75 --no-end` (tránh lỗi end-frame), `review-ui.py`, mở contact sheet + toàn bộ frame, stamp. | **reviewer độc lập** |
| 11 | **Render + Gate C** | `render-and-verify --social --require-review`; reviewer xem MP4 (hook, 85% từng cảnh, outro), đối chiếu gate B, đọc transcript/SRT, stamp C. | máy + reviewer |
| 12 | **Deliver + learnings** | `out/`: master, social, poster, captions.srt, qc-report; ghi 2–4 bài học vào `content-kit/learnings.md`. | máy + agent |

## 3. Quy tắc chung (giữ nguyên từ cả hai kit)

1. **Một video = một ý.** Farm: một sản phẩm. Tech: một tin/khái niệm.
2. **Không bịa.** Mọi số/ngày/quote/ảnh phải có nguồn hoặc dán nhãn “minh hoạ”. Farm: không bịa ảnh người bán; Tech: không bịa tweet/avatar/benchmark.
3. **Một take voice**, align toàn bộ một lần; không voice song song từng cảnh.
4. **Nhạc dưới giọng 4–6 dB**, mix −14 LUFS, true peak ≤ −1 dBTP; tắt tiếng vẫn hiểu.
5. **Caption 1 dòng**, 3–6 từ/cụm; chừa safe zone của nền tảng (farm: bottom 420 px; tech: bottom third + caption y≈1335).
6. **Reviewer ≠ builder.** Gate A/B/C stamp bằng tên người/máy khác; app chỉ ghi nhận, không tự duyệt.
7. **Render có guard.** `--require-review` từ chối render nếu A/B chưa pass trên đúng file hiện tại.
8. **Deliver kèm nguồn + QC.** Không giao MP4 trần.

## 4. Ý định cảnh → scene type của từng kit

| Ý định | Farm market | Tech brief |
|---|---|---|
| Hook | `hook` (chữ trên ảnh/clip) | `title` (chữ lớn + sub) |
| Bối cảnh / vấn đề | `label`, `photo` | `stack`, `compare` |
| Cơ chế / nguyên liệu | `photo`, `illus` | `tree`, `flow`, `segments`, `code` |
| Bằng chứng | ảnh người bán, `tips` | `bars`, `stat`, `shot` (ảnh chụp nguồn), `quote` |
| Giới hạn / cảnh báo | (`tips` bảo quản) | `stat` chữ “Không”, `compare` |
| Áp dụng | `howto` | `flow`, `stack` |
| Chốt | `offer` (giá + CTA) | `outro` (câu hỏi comment + credit + nguồn) |

## 5. Chọn kit nào?

- Có **sản phẩm + ảnh/clip thật + giá** → Farm.
- Có **chủ đề/tin + nguồn công khai** → Tech.
- Có cả hai (ví dụ video giới thiệu gadget vừa bán vừa giải thích) → làm **Tech** cho phần giải thích, **Farm** cho phần bán; đừng nhồi cả hai vào một video 45 s.
- Không có nguồn cho số liệu → bỏ số, dùng chữ; không chuyển sang kit kia để lách luật.

## 6. App ánh xạ pipeline này thế nào

`sokinl-ai` đọc `data/theme.json` của project để biết kit, rồi:
- **Build** = bước 4→10 (voice → align → music → timeline → snapshot → gate A report → gate B frames),
- **Review gates** = bước 9–10 (reviewer stamp A/B) + gate C sau render,
- **Render** = bước 11, **Đóng gói** = bước 12.
App không viết thay nội dung (facts/script/storyboard) — phần đó cần agent/người, vì mỗi con số phải có nguồn thật.
