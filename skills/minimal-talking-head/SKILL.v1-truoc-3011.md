---
name: minimal-short-form-editing
description: Minimal Short-Form Editing Skill của xưởng anh Long. Nhận clip talking-head NGANG anh tự quay, dựng thành video dọc 9:16 (1080×1920, 35–60 s) đúng Gu "premium minimal" trong Rule Book — ít mà chất, mỗi hiệu ứng có lý do gắn với lời nói. Có 6 điểm dừng chờ anh Long quyết (màu + font, ô cảnh, asset, mẫu chữ, bản hình, nhạc). Dùng khi anh nói "dựng footage", "làm video minimal", "dựng clip này theo Gu", hoặc đưa một clip talking-head kèm chủ đề.
---

# Minimal Short-Form Editing Skill (Gu anh Long)

Skill này dựa trên quy trình của tác giả gốc (`ANH LONG\00-moi-quay\THEM\SKILL.md`), nhưng **bỏ chế độ "không người duyệt"**: ở mọi chỗ ảnh hưởng tới Gu, anh Long là người quyết. Người thi hành là Opus (hoặc model yếu hơn) — làm đúng từng bước, không đoán, không tự thêm hiệu ứng.

## 0. Đọc trước khi làm

| File | Dùng để |
|---|---|
| `gu\minimal\Rule Book.md` | Bộ luật. Mục 3 (từng loại cảnh) + mục 5.2 (bảng quyết định) khi viết kế hoạch; mục 8 (checklist) khi QA. |
| `gu\minimal\Lookbook\palette_and_fonts.md` | 5 bước lấy bảng màu, cặp font, bảng cỡ chữ px. |
| `gu\minimal\Inspiration Guide\` | Ảnh tĩnh + dải khung + ghi chú của ~240 animation mẫu, xếp theo mã cảnh. Mở tối đa 3 mẫu cho mỗi cảnh định dựng (id ghi trong Rule Book). |

**Thứ tự ưu tiên:** lời anh Long > luật `CỨNG` > `MẶC ĐỊNH` > SKILL.md gốc > `TUỲ CHỌN`.
**Luật gốc:** mỗi cảnh không phải `BODY` phải ghi được 1 câu lý do gắn với lời nói. Không có lý do → `BODY`.

## 1. Luật của xưởng (bắt buộc, đứng trên mọi thông số kỹ thuật)

1. **Không tự đăng.** Sản phẩm cuối là file MP4 + báo cáo; anh xem, nghe, rồi tự đăng.
2. **Nhạc nhỏ hơn hẳn giọng:** nhạc nền −25 dB dưới giọng (giữ theo bản gốc).
3. **Một miền ngôn ngữ mỗi video:** chữ trên màn hình theo đúng từ ngữ anh nói; khi biên tập chữ không trộn từ miền khác.
4. **Ảnh / B-roll / nhạc / font chỉ lấy nguồn có license rõ** (Pexels, Pixabay, Wikimedia Commons, footage của chính anh, tư liệu khách đưa). Mỗi asset một dòng trong `SOURCES.md`: tên file · nguồn (URL) · license · tác giả · ngày lấy.
5. **Logo và ảnh chụp thật của sản phẩm đang nói tới: được dùng** (logo nguyên bản không chế, ảnh chụp ghi ngày chụp, giá/số là bản hiện hành). **Không dựng giả giao diện app thật như thể là thật.** Không làm như video chính thức/được tài trợ.
6. **Số liệu phải có nguồn** (lời anh nói hoặc nguồn ghi trong `SOURCES.md`). Không bịa số, testimonial, giải thưởng.
7. **Không chép nhận diện kênh nguồn** (tên kênh, thẻ "Comment …", thẻ kết, nhãn "EDITED BY …").
8. **Render bằng Remotion trên Mac mini, một render mỗi lúc** (giữ khoá render của xưởng trước khi chạy, thả khi xong). Render có phiên bản: `<id>.vN-<nhãn>.mp4`, giữ bản cũ, báo rõ bản nào là bản giao.
9. **Gặp lỗi thì dừng, ghi log, báo.** Không thử lại quá 2 lần. Không tiêu credit trả phí khi chưa được duyệt.
10. **Chỉ báo "xong" khi có bằng chứng:** file MP4 + kết quả QA + ảnh lưới 12 khung. Chưa kiểm thì ghi "chưa nghiệm thu".

## 2. Cây thư mục

```
E:\AI\Claude\gu\minimal\                 # Gu dùng chung, KHÔNG sửa khi đang dựng
├── SKILL.md                             # file này
├── Rule Book.md
├── Lookbook\palette_and_fonts.md
└── Inspiration Guide\<MÃ CẢNH>\<Pxx-Ann>\{still.png, strip.jpg, notes.md}

<job>\                                   # 1 video = 1 thư mục việc (PC: jobs\<ngày>-<tên>\ ; Mac: work/<ngày>-<tên>/)
├── status.md                            # giờ từng bước, đang chờ ai
├── raw_clip.mp4                         # clip ngang anh quay
├── work\
│   ├── transcript_ms.json               # P1: từng từ, mốc ms
│   ├── preprocessed_9x16.mp4            # P1: đã cắt lặng, 9:16, bám mũi
│   ├── look.md                          # P2: 4 token màu + cặp font anh đã chọn
│   ├── type_specimen.png                # P2: bảng mẫu chữ (đủ dấu tiếng Việt)
│   ├── planning_document.md             # P2: bản kế hoạch 2 cột, anh duyệt
│   ├── assets\                          # P3: clip, ảnh, logo, icon
│   ├── SOURCES.md                       # P3: nguồn + license từng asset
│   ├── remotion\                        # P3: dự án Remotion (tokens.ts, scenes\)
│   ├── qa_frames\                       # P3: 12 khung + lưới
│   ├── visual_render_1080p.vN.mp4       # P3: bản hình (chỉ có giọng gốc)
│   └── music_tests\                     # P4: 10 bản thử nhạc 10–15 s
├── output\final_master_1080x1920.vN.mp4 # P4
└── RESULT.md                            # P5: báo cáo, % bám sát, bài học
```

## 3. Sáu điểm dừng chờ anh Long

| # | Ở pha | Anh quyết gì | Em đưa anh cái gì |
|---|---|---|---|
| D1 | P2 đầu | Bảng màu (4 token) + cặp font + "preset" chữ | 2–3 ảnh mẫu 1080×1920 trên khung thật + `type_specimen.png` + ảnh preset chữ trên 3 loại nền (Rule Book L14) |
| D2 | P2 cuối | Điền / sửa / duyệt từng ô cảnh trong bản kế hoạch | `planning_document.md` (ô trái là ĐỀ XUẤT của em, anh sửa thẳng) |
| D3 | P3 đầu | Gật danh sách asset | bảng asset: ảnh thu nhỏ · dùng cho cảnh nào · nguồn · license |
| D4 | P3 đầu | Xem bảng mẫu chữ đã áp vào 3 cảnh thật | 3 khung tĩnh: HOOK, 1 BODY, 1 cảnh toàn màn hình |
| D5 | P3 cuối | Xem bản hình TRƯỚC khi làm tiếng | `visual_render_1080p.vN.mp4` + lưới 12 khung + kết quả QA |
| D6 | P4 giữa | Chọn 1 trong 10 nhạc thử | 10 đoạn 10–15 s đã trộn dưới giọng thật ở −25 dB |

Ở mỗi điểm dừng: ghi `status.md` "chờ anh", hỏi tối đa 3 câu kèm phương án mặc định, rồi DỪNG. Không làm trước pha sau. Anh nói "làm nhanh" thì gộp D3 + D4 vào D2.

---

## PHA P1 — Xử lý footage

**Lời nhắc gốc (nguyên văn):**
> "Do a word-by-word, millisecond-level transcript of this clip. Then create a frame-by-frame breakdown of the video. Cut out all the silences and bring it down to 60 seconds. Then turn it into a vertical 9:16 video for Instagram, always keeping the speaker in the center of the screen: track the speaker's nose and keep it on the vertical center of the screen. Then deliver the full raw clip, ready to be edited."

**Thông số:**
- Transcript từng từ, mốc ms (whisper chạy local) → `work/transcript_ms.json`. Soát tay tên riêng, số, thuật ngữ (whisper hay sai).
- Cắt khoảng lặng > `250 ms` (ngưỡng `−35 dB`), nối bằng crossfade tiếng `15 ms`. Khoảng ngừng ≥ 0,8 s còn lại sau cắt phải được đánh dấu để P2 lấp bằng B-roll (Rule Book T06).
- Thời lượng đích: **35–60 s** (bản gốc: 55,0–60,0 s; Rule Book mục 7 chốt rộng hơn vì video mẫu trung vị ~39 s). Nếu phải bỏ câu để vừa thời lượng: đề xuất câu bỏ, ANH duyệt — không tự cắt ý.
- Khung 9:16 `1080×1920`, 30 khung/giây. Bám điểm mũi `(nose_x, nose_y)` từng khung, `damping = 0.85` trong một cảnh, nhảy tức thì khi cắt; `nose_x` khoá ở `X = 540 px`.
- **Khác bản gốc (theo Rule Book V04):** mắt ở `Y = 400–560 px` (bản gốc 480–640), cằm không thấp hơn `Y = 806 px` — để dải chữ Y 44–66 % không che mặt.
- Không làm mịn da, không đổi màu da; chỉ cân trắng + phơi sáng nếu cần (Rule Book L13).
- Xuất thêm bản phóng 110 % và 120 % (cùng tâm mũi) để P3 dùng cho cắt nhảy đổi cỡ khung.

**Xong khi:** có `preprocessed_9x16.mp4` (đúng kích thước, thời lượng trong khoảng, tiếng không lệch hình > 1 khung) + `transcript_ms.json` đã soát + 1 lưới khung 2 hình/giây để kiểm mũi luôn ở X 540 ± 30 px. Ghi `status.md`.

---

## PHA P2 — Bản kế hoạch (có D1, D2)

**Lời nhắc gốc (nguyên văn):**
> "Use the transcript you just created to create a planning document for me. On the right side I want to see each line of the script, and on the left side I want empty boxes where I can plan out what each scene needs to look like."

**Bước P2.1 — The Look (→ D1).** Làm đúng 5 bước trong Lookbook mục 1: trích 12 khung, lấy ứng viên màu nhấn từ cảnh quay, suy 4 token (`ACCENT_BRIGHT`, `ACCENT_DARK`, `WARM_WHITE` = trắng pha 6 %, `WARM_BLACK` = đen pha 6 %), kiểm tương phản, dựng 2–3 ảnh mẫu. Dựng `type_specimen.png` cho font (câu thử đủ dấu tiếng Việt). **Anh chốt 16/11: dùng đúng font của bản gốc** — `FONT_BODY`: PP Neue Montreal (nếu anh đã có file) → Urbanist → Montserrat; `FONT_ACCENT`: PP Editorial New Italic / Moguine Serif / ITC Bauhaus hoặc bản đậm của `FONT_BODY` (Rule Book F02–F04). Font lỗi dấu → KHÔNG tự đổi font: báo anh tên font + ký tự lỗi, chờ anh gửi bản Việt hoá. Chế độ từ khoá: TRẮNG (anh chốt, Rule Book L06). Dựng thêm **ảnh "preset" chữ** trên 3 loại nền của chính video (A-roll, B-roll, nền đồ hoạ tối) theo Rule Book L14, và đề xuất lớp chiều sâu cho nền tối (L08). **DỪNG D1.** Ghi kết quả anh chọn vào `work/look.md`.

**Bước P2.2 — Chia câu.** Chia transcript thành dòng theo vế câu (mỗi dòng 1 cảnh hoặc 1 khối chữ, 0,5–4 s), ghi mốc `t0–t1`.

**Bước P2.3 — Điền ĐỀ XUẤT vào ô trái.** Với từng dòng, tra Rule Book mục 5.2 (bảng quyết định) → chọn mã cảnh. Không khớp dòng nào → `BODY`. Mẫu `planning_document.md`:

```
# Bản kế hoạch — <tên video> · <thời lượng> s
THE LOOK: ACCENT_BRIGHT #…… · ACCENT_DARK #…… · WARM_WHITE #…… · WARM_BLACK #……
FONT_BODY: … · FONT_ACCENT: … · chế độ từ khoá: TRẮNG · lớp chiều sâu nền tối: …
CTA (anh đưa nội dung): <dòng kêu gọi ≤ 6 từ> · <dòng liên hệ>
Mô-típ lặp (1–2): …            Giọng chữ dùng (≤ 4): …
Tỉ lệ dự kiến: A-roll …% / B-roll+ảnh …% / toàn màn hình …%   (đích 55 / 27 / 18)
% bám sát Rule Book: …% cảnh không lệch luật MẶC ĐỊNH · Lệch (ghi lý do): …

| # | Ô CẢNH (anh sửa / duyệt) | LỜI NÓI (t0–t1) |
|---|---|---|
| 01 | Mã: HOOK+SPK · Chữ: "<dẫn>" / **<nhấn>** · Bố cục: … · Chuyển động: … · Asset: – · Lý do: câu mở · Mẫu: P06-A01 · [ ] duyệt | 0,00–2,10 "…" |
| 02 | Mã: FS2 · Chữ: … · Asset: A03 (ảnh chụp …, ngày …) · Lý do: có số "…" · Mẫu: P06-A06 · [ ] duyệt | 2,10–4,30 "…" |
```

Mỗi ô cảnh phải có đủ: **mã · chữ trên màn hình nguyên văn (đã biên tập, đánh dấu cụm nhấn) · bố cục · chuyển động · asset · lý do · id mẫu · ô duyệt**.

**Bước P2.4 — Tự kiểm trước khi đưa anh** (Rule Book mục 2 và 8): tỉ lệ 50–62 / 20–36 / 12–22, A-roll ≥ 45 % · không đoạn A-roll cùng cỡ khung > 4,5 s · không rời mặt > 6 s · mỗi khối ≤ 6 từ (≤ 7 tiếng Việt), ≤ 1 cụm nhấn ≤ 3 từ · 26–38 cảnh / 60 s · đúng 1 HOOK, 1 SPK mỗi người · ≤ 2 chuyển cảnh có hiệu ứng · ≤ 2 cảnh nền tối · ≤ 2 lần chữ sau chủ thể · 1–2 mô-típ lặp ≥ 3 lần · cảnh cuối khép vòng với hook · mọi số có nguồn · chữ biên tập không đổi nghĩa lời anh.

**DỪNG D2.** Anh sửa thẳng vào ô trái. Ô nào anh để trống → `BODY`. Sau khi anh duyệt, bản kế hoạch là hợp đồng: P3 không thêm, không bớt cảnh.

**Xong khi:** mọi ô có dấu duyệt của anh; `look.md` có 4 hex + font; checklist P2.4 đạt hết.

---

## PHA P3 — Dựng + QA 12 khung (có D3, D4, D5)

**Lời nhắc gốc (nguyên văn):**
> "Edit the video."

**Bước P3.1 — Asset (→ D3).** Lập danh sách asset từ bản kế hoạch. Tìm ở nguồn có license rõ; clip ≥ 1080p, không watermark; kiểm bằng `ffprobe`. Chọn B-roll theo Rule Book 3.3: khớp nghĩa đen + đúng tâm trạng + góc máy lạ (thấp / nghiêng / tối có vệt sáng / chủ thể nhỏ). Logo, ảnh chụp màn hình: bản thật, ghi ngày chụp. Ghi `SOURCES.md`. Không tìm được asset hợp → đề xuất đổi cảnh đó sang đồ hoạ nổi trên `BODY` hoặc `BODY`, không dùng stock chung chung. **DỪNG D3.**

**Bước P3.2 — Mẫu chữ trên cảnh thật (→ D4).** Dựng 3 khung tĩnh (HOOK, 1 BODY có cụm nhấn tiếng Việt có dấu, 1 cảnh toàn màn hình) bằng đúng token + font + cỡ chữ trong Lookbook mục 4. **DỪNG D4.** Anh có thể chỉnh cỡ chữ ±15 %.

**Bước P3.3 — Dựng bằng Remotion.**
- `remotion/tokens.ts`: 4 token màu, font, bảng cỡ chữ, vùng an toàn, easing (`outCubic`, `outExpo = bezier(0.16,1,0.3,1)`, `inOutCubic`). Mọi cảnh chỉ lấy màu và cỡ từ file này — không ghi mã màu rời trong cảnh.
- Mỗi mã cảnh một component trong `remotion/scenes/` (`Hook`, `Body`, `BR1`…`FS4`, `Spk`, `Trans`), tham số lấy từ bản kế hoạch.
- Thông số chuyển động chốt (Rule Book mục 4): từ mới mờ 40–50 % → 100 % trong `150 ms` · chữ vào sớm `67 ms` (2 khung) so với mốc từ, không trễ quá `100 ms` · chữ không trượt/nảy, không hiệu ứng ra · hộp/viên thuốc quét trái → phải `300 ms`, nền trước chữ `100 ms` · gạch chân/mũi tên vẽ `200 ms` · vật lớn vào `600 ms` `outExpo` rồi trôi 2–3 % tới hết cảnh · phần tử lặp so le `100 ms` · vào A-roll nhoè → nét `250 ms` · cắt cứng ≥ 85 % điểm cắt · thẻ tên lộ từ sau vạch màu `500 ms`, giữ `2,5–3,5 s`.
- Mở video: khung 0 nhoè → nét `250 ms` + thu `108 → 100 %` trong `600 ms`; từ đầu tiên của hook có mặt ≤ `200 ms`. (Bản gốc: thu 117 → 100 % trong 0,80 s, chữ hook ở ~0,50 s — Rule Book chốt khác, theo Rule Book.)
- Thẻ tên: không hộp, mép trái `X = 86 px`, `Y = 1270–1380 px`, 1 lần mỗi người. (Bản gốc: hộp trắng ở X 80 px, Y 1580 px — theo Rule Book.)
- Cảnh toàn màn hình (anh chốt 16/11 "theo bản gốc"): nền TỐI `WARM_BLACK` + quầng `ACCENT_DARK` + 1 lớp chiều sâu; chữ `WARM_WHITE`; vật thật ưu tiên, khối 3D đổ bóng chỉ khi mỗi khối mang nội dung; nền sáng ≤ 2 cảnh có ghi lý do (Rule Book L07–L09).
- Kết video bằng **thẻ CTA của anh** dài 2,0–3,0 s (anh chốt 16/11): nền, font, preset chữ và chi tiết màu nhấn lấy đúng của video đó; nội dung CTA lấy từ đầu bản kế hoạch; không chép thẻ kết của kênh nguồn (Rule Book T07).
- Chuyển sắc đáy khung A-roll: `WARM_BLACK` 0 % ở Y 1152 px → 90 % ở Y 1920 px.
- Render trên Mac mini: `1080×1920`, `H.264 High Profile`, `CRF 16`, 30 khung/giây → `work/visual_render_1080p.vN.mp4` (kèm giọng gốc để kiểm khớp chữ – tiếng). Giữ khoá render; một render mỗi lúc; chạy detached, mỗi lần kiểm đọc 1 dòng trạng thái.

**Bước P3.4 — QA 12 khung.** Trích 12 khung vào `work/qa_frames/`: `0,2 s`, `0,6 s`, mỗi lần đổi người nói, mỗi cảnh toàn màn hình, mỗi cảnh có khung chọn / chữ sau chủ thể, 2 màn chữ dày nhất, khung cuối. Ghép 1 ảnh lưới. Chạy toàn bộ checklist Rule Book mục 8 (Q01–Q34): phần "Máy" bằng script, phần "Mắt" soi trên lưới (có thể giao DSH soi sơ bộ bằng đường dẫn tuyệt đối, em duyệt cuối 1 ảnh lưới). Bắt buộc đạt: không chữ trong `90 px` mép trái/phải, `180 px` trên, `240 px` dưới · chữ lời nói trong Y 44–66 %, không che mặt · đúng chính tả và đủ dấu so với bản kế hoạch · màu chỉ gồm 4 token. Lỗi → sửa và render lại, tối đa 3 vòng; vòng 3 còn lỗi thì dừng, báo anh lỗi còn lại.

**DỪNG D5.** Đưa anh: bản hình, lưới 12 khung, bảng QA (đạt / chưa), danh sách chỗ lệch Rule Book kèm lý do. Anh sửa gì → cập nhật bản kế hoạch trước, rồi mới dựng lại. Chưa có "khoá hình" của anh thì KHÔNG sang P4.

**Xong khi:** anh nói khoá hình; QA đạt 100 % mục `CỨNG`; `SOURCES.md` đủ dòng cho mọi asset.

---

## PHA P4 — Âm thanh (có D6)

**Lời nhắc gốc (nguyên văn):**
> "Begin the sound design."

Em không nghe được âm thanh → mọi quyết định về tiếng do anh nghe và duyệt; em chỉ đo bằng máy (LUFS, dB, độ dài).

**Bước P4.1 — Giọng.** Chuẩn hoá lời thoại `−14 LUFS`, nén `3:1`, lọc cắt dưới `80 Hz`.

**Bước P4.2 — Nhạc (→ D6).** Tìm 10 bản không lời, license rõ (ghi `SOURCES.md`), nhịp `90–115 BPM`, kiểu điện tử tối giản / ambient, hợp tốc độ nói. Cắt mỗi bản 10–15 s, trộn dưới giọng thật ở `−25 dB` → `work/music_tests/01…10`. **DỪNG D6**, anh chọn 1. Sau đó: lặp/cắt khít thời lượng video, fade cuối `1,5 s`; nhạc ở `−25 dB` dưới giọng khi có lời, nâng mượt (`300 ms`) lên `−16 dB` ở đoạn chỉ có hình. Xưởng: nhạc phải nhỏ hơn hẳn giọng — nếu anh vẫn thấy to, hạ thêm, không tăng.

**Bước P4.3 — SFX.** Mỗi sự kiện hình tối đa 1 SFX; KHÔNG đặt SFX cho từng từ chữ hiện (Gu "ít mà chất"; bản gốc soát "85 cue" — chỉ đặt cue cho sự kiện có trong bản kế hoạch). Mức theo bản gốc:

| Sự kiện hình | SFX | Mức |
|---|---|---|
| 0,00 s mở video | tiếng gió dài, nhẹ | `−17 dB` |
| Thẻ tên vào | tiếng "pluck" tròn mềm + vang ngắn | `−14 dB` |
| Từ khoá / hộp từ khoá hiện | tick điện tử rất nhỏ | `−12` đến `−13 dB` |
| Cắt cứng giữa 2 người nói | gió chuyển cảnh | `−19 dB` |
| Vào B-roll / chuỗi ảnh | whoosh có hướng, nhanh | `−11 dB` |
| Khung chọn / ảnh bật | tiếng màn trập máy ảnh | `−9 dB` |
| Nút / vật bật trong cảnh toàn màn hình | thud trầm mềm + chime | `−13 dB` |
| Cao trào / số cán đích | sweep đi lên + impact sạch | `−10 dB` |

SFX cũng phải có license rõ, ghi `SOURCES.md`.

**Bước P4.4 — Xuất.** `output/final_master_1080x1920.vN.mp4` (`1080×1920`, `AAC 320 kbps`, `48 kHz`). Đo lại bằng máy: giọng `−14 LUFS` ± 1; chênh nhạc – giọng ≥ 25 dB ở đoạn có lời; không clip (đỉnh ≤ −1 dBTP); hình trùng khít bản đã khoá.

**Xong khi:** có file master + số đo tiếng + anh đã NGHE và nói ổn. Trước đó ghi "chưa nghiệm thu phần tiếng".

---

## PHA P5 — So và học lại

**Lời nhắc gốc:** bản gốc không có lời nhắc riêng cho pha này; gốc của nó là lời nhắc huấn luyện ở Phase 0 (nguyên văn):
> "I want you to learn this premium minimal editing style. We've uploaded 10 references of what this editing style looks like and a full Figma board breaking down its design fundamentals. First, take the references and do a frame-by-frame breakdown with a word-by-word transcript on each of the 10 videos. Then, study three things. First, analyze the designs, colors, layouts, effects, proportions, and fonts. Then analyze the animation logic, types of animations, timing, speed, and motion curve. And finally, analyze the animation behavior in relation to the script. After you do all of that, I want you to scan the Figma board we uploaded and use the full breakdown we've given you of every scene to write a complete rule book of this editing style. And after doing all of this, create the Minimal Short-Form Editing Skill, the skill that can take raw videos and with our help in planning the edit, create the stunning edits in this exact editing style."

Áp cho bản mình vừa dựng (làm với bản master, coi nó như một video tham chiếu thứ 12):
1. **Đo lại bản mình** như đã đo video mẫu: lưới 2 hình/giây, dải 0,1 s quanh điểm cắt, tỉ lệ A-roll / B-roll+ảnh / toàn màn hình, độ dài cảnh trung vị, số từ mỗi khối, bảng màu.
2. **So với Rule Book:** điền bảng `thông số | Rule Book chốt | bản mình đo | lệch | lý do`. Tính **% bám sát** = số mục checklist mục 8 đạt ÷ 34.
3. **So với mẫu:** với 5 cảnh quan trọng nhất (hook, 2 cảnh toàn màn hình, 1 cụm B-roll, cảnh kết), đặt khung của mình cạnh `still.png` của id mẫu đã ghi trong bản kế hoạch; ghi 1–2 câu khác biệt nhìn thấy được.
4. **Thu lời anh:** ghi NGUYÊN VĂN mọi nhận xét của anh ở D1–D6 và sau khi xem bản cuối vào `RESULT.md`, gắn với số cảnh.
5. **Đề xuất sửa luật** (không tự sửa): mỗi đề xuất 1 dòng `luật nào · sửa thành gì · bằng chứng (lời anh / số đo)`. Chỉ khi anh duyệt mới sửa `Rule Book.md` (ghi ngày + lý do ở cuối file). Luật `CỨNG` chỉ đổi theo lời anh.
6. **Cập nhật `status.md`** và bảng việc (`trang_thai`, `cho_ai`, `viec_tiep`).

**Xong khi:** `RESULT.md` có: bản giao là file nào, % bám sát, bảng lệch, lời anh, đề xuất sửa luật, thời gian từng pha.

---

## Bảng tra nhanh (số hay dùng nhất)

| Hạng mục | Giá trị |
|---|---|
| Khung | 1080×1920, 30 khung/giây, 35–60 s |
| Tỉ lệ | A-roll 55 % (≥ 45) · B-roll+ảnh 27 % · toàn màn hình 18 % |
| Nhịp | 26–38 cảnh / 60 s · A-roll cùng cỡ khung ≤ 4,5 s · rời mặt ≤ 6 s · khối chữ 0,5–1,5 s |
| Chữ | dẫn 44 px · nhấn 120 px · hook 150 px · tên 60 px · chức danh 28 px · nhãn 38 px · số lớn 136 px · nhỏ nhất 26 px |
| Vị trí | chữ lời nói tâm X 540, Y 1037 (dải Y 845–1267) · thẻ tên X 86, Y 1270–1380 · mắt Y 400–560 |
| Vùng an toàn | 90 px trái/phải · 180 px trên · 240 px dưới · không chữ dưới Y 1460 |
| Khối chữ | ≤ 6 từ (≤ 7 tiếng Việt) · ≤ 3 dòng · 1 cụm nhấn ≤ 3 từ · rộng ≤ 864 px |
| Chuyển động | từ mới 150 ms · chữ sớm 67 ms · quét hộp 300 ms · nét ngắn 200 ms · vật lớn 600 ms `outExpo` · so le 100 ms · vào A-roll nhoè 250 ms |
| Màu | 1 họ màu nhấn · 4 token · màu nhấn ≤ 5 % khung A-roll · nền đồ hoạ sáng |
| Font | ≤ 2 họ (+ mono cho thẻ tên) · không viền · không hộp phụ đề |
| Tiếng | giọng −14 LUFS · nhạc −25 dB dưới giọng, −16 dB khi chỉ có hình (300 ms) · fade cuối 1,5 s · AAC 320 kbps 48 kHz |

## Không được làm

- Không bỏ qua điểm dừng D1–D6; không tự điền rồi coi như anh đã duyệt.
- Không thêm cảnh / hiệu ứng ngoài bản kế hoạch đã duyệt; không tự nghĩ mã cảnh mới.
- Không dùng: chữ nảy, chữ trượt từ ngoài khung, glitch, viền chữ, hộp phụ đề karaoke, chuyển cảnh template 3D, quả cầu 3D trang trí, icon vẽ thay vật thật.
- Không dùng asset không rõ license; không dựng giả giao diện app; không bịa số.
- Không sửa file trong `gu\minimal\` khi đang dựng một video (chỉ sửa ở P5, sau khi anh duyệt).
- Không tự đăng, không tự gửi cho ai.
