# PLAYBOOK — kit `documentary` (phim tư liệu dọc 8–10 phút)

Slot #33 · 9:16 1080×1920 · **480–600 giây** · ảnh lưu trữ có giấy phép + ảnh báo chí + đồ hoạ số + TTS Việt.
Research G1: `sokinl-ai/docs/research/KIT-DOCUMENTARY.md`. Luật 1 video = 1 kit, không trộn kit.

Bản mẫu đã dựng: **“Cầu Long Biên: cây cầu sống lâu hơn nước Việt Nam hiện đại”** · 46 cảnh · 480,0 s ·
46 ảnh Wikimedia Commons (CC0 / CC BY / CC BY-SA / PD) · giọng VieNeu `Thiện Minh`, tempo 0,94.

---

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Chủ đề có **hồ sơ thật**: mốc thời gian, con số, tên riêng tra được trên báo/Wikipedia.
- Có **>= 40 ảnh lưu trữ có giấy phép rõ** (Commons, bảo tàng, kho báo cho phép) — đếm trước, không hứa.
- Muốn khán giả ngồi 8 phút: thương hiệu kể câu chuyện nguồn gốc, nhà báo không có footage quay, kênh chiều sâu.

**Không dùng — sang kit khác:**
- Một hiện tượng, một câu trả lời, 30 giây → `cinematic-explain`.
- Phim luận bằng tranh tự vẽ, giọng triết → `woodcut-film`.
- Giải thích cơ chế bằng cắt giấy 60–120 giây → `paper-collage`.
- Mổ một hệ thống đang chạy ở thì hiện tại → `system-decode`.
- Tin nóng nhiều diễn biến, dưới 90 giây → `news-reel`.

## 2. Luật dữ kiện (cứng, không thương lượng)

1. **Mọi mốc thời gian, con số, tên người trong lời thoại phải có URL nguồn mở được** trong `data/facts.md`.
   Không xác minh được → **bỏ mốc đó**, kể bằng hình hoặc cắt hẳn.
2. Cấm: “nghiên cứu cho thấy”, “nhiều người nói rằng”, “được cho là”, số liệu không nguồn.
3. Cấm suy diễn động cơ nhân vật, cấm đặt lời thoại vào miệng người thật.
4. Ảnh: chỉ CC0 / CC BY / CC BY-SA / Public domain, chiều rộng **>= 1200 px**; mỗi ảnh một dòng trong
   `data/credits.md` (tác giả + giấy phép + URL Commons). Ảnh mờ, ảnh có watermark báo, ảnh chụp màn hình
   bài báo → **không dùng**.
5. Cấm kết bằng bán hàng. Tư liệu không phải video quảng cáo.

## 3. Năm hồi (khung 480 giây của bản này)

| Hồi | Thời gian | Việc | Số cảnh |
|---|---|---|---|
| 1 — Mở | 0–40 s | **một chi tiết cụ thể**: vết gỉ, tiếng tàu, lối hẹp, sạp rau. Đặt **câu hỏi chạy suốt** ở cuối hồi | 4 |
| 2 — Bối cảnh | 40–135 s | cầu là gì: dài, rộng, mấy nhịp, tên cũ, biển thi công | 9 |
| 3 — Thân | 135–370 s | **ba mốc có bằng chứng**: ① xây 1897–1902 ② chiến tranh 1967–1972 ③ xây lại + cầu mới | 22 |
| 4 — Hệ quả + mặt trái | 370–449 s | xuống cấp, chặn lối, xe nặng, hộ dưới gầm cầu, dự án trùng tu | 8 |
| 5 — Đóng | 449–480 s | trả lời **đúng** câu hỏi đã mở, không CTA | 3 |

Khung 600 giây thì giãn hồi 3 và hồi 4 theo cùng tỉ lệ; **không** thêm hồi 6.

## 4. Bốn bước làm (theo đúng thứ tự)

1. **Đếm ảnh trước khi viết script.** `data/image-sources.json` là danh sách phải tải; chạy
   `node scripts/fetch-wikimedia.mjs` (chỉ giữ ảnh đủ giấy phép + >= 1200 px). Thiếu ảnh → **cắt cảnh**,
   không lặp ảnh, không dùng ảnh mờ.
2. **Viết lời thoại theo ảnh**, rồi `node scripts/check-brief.mjs`:
   1150–1250 âm tiết cho 480 s (<= 2,6 âm tiết/giây), câu <= 14 từ, tiêu đề <= 7 từ, mỗi cảnh có ảnh + credit.
3. **Sinh giọng → canh từ → chia nhịp → dựng hình:**
   ```bash
   node scripts/generate-voiceover.mjs     # 1 take cho cả phim, cắt theo cảnh (align: local)
   node scripts/align-voiceover.mjs        # data/vo-lines.json
   node scripts/plan-rhythm.mjs            # đo giọng thật → anchors 8–12,5 s/cảnh, tổng = duration
   node scripts/build-storyboard.mjs       # scenes.json + image-sources + manifest → storyboard + credits
   node scripts/build-timeline.mjs         # mix −14 LUFS, captions, TIMING/BRAND/STORYBOARD
   ```
4. **Soi khung rồi mới render.** `npx hyperframes snapshot --at 3,137,300,455` → xem contact sheet:
   tiêu đề có hiện, credit có hiện 4 s đầu mỗi ảnh, không chữ nào đè mặt người.
   Render: `node scripts/render-and-verify.mjs --skip-check --out ../../out/documentary/master-9x16.mp4`
   rồi `node tools/kit-gate/qc-kit.mjs out/documentary/master-9x16.mp4 --kit documentary --expect-sec 480`.

## 5. Ba lớp hình (engine `scenes/documentary-scenes.js`)

| Lớp | DOM | Luật hình |
|---|---|---|
| 1. Ảnh lưu trữ | `.plate > .plate-in > img` | khung giấy 3:4 có viền kem, xoay ±0,4°, Ken Burns 1,03–1,06x **hoặc pan ngang** mỗi cảnh thứ ba; cắt mềm 0,5 s |
| 2. Bằng chứng | `.evidence` | mảnh giấy/bản cắt, xoay 2–4°, mực đen trên giấy kem; hiện đúng lúc **câu thoại thứ hai** bắt đầu |
| 3. Đồ hoạ số | `.figure` | thước chia đoạn / thanh tỉ lệ / danh sách mốc; vẽ bằng `scaleX` + `DrawSVG`, không nhảy số |

Chrome cố định: nhãn hồi (trái trên), nhãn thương hiệu (phải trên), **credit ảnh đáy trái — hiện 4 s mỗi ảnh mới**,
dải mốc thời gian (chỉ hồi 3, chấm chạy cùng thang với các vạch), phụ đề karaoke. Chừa **120 px trên, 220 px dưới**.

Chữ trên hình: **<= 7 từ mỗi khung**, hai cỡ (tiêu đề Playfair 62 px + tem/caption Be Vietnam Pro).

## 6. Nhịp và tiếng

- Mỗi cảnh 8–12,5 s = giọng đọc + khoảng thở; **không cảnh nào dài quá 12,5 s** (người xem bắt đầu trôi).
- **Im lặng có chủ đích 1,7 s** trước câu đầu của mỗi mốc lớn (4 mốc trong bản mẫu) — `plan-rhythm.mjs` lo.
- Giọng: tempo **0,94–1,0** (chậm hơn kit tin). Nhạc nền **−20 đến −24 dB dưới giọng** đo bằng stem
  (`--stems`, `stem-music` so với `stem-voice` trong cùng cửa sổ có thoại).
- Mix chuẩn **−14 LUFS ±1**, true peak <= −1 dBTP (pipeline tự chuẩn hoá 2 pass + limiter).
- **Không** mở/đóng phim bằng khung đen: `qc-kit` tính khung đen là lỗi. Kết bằng cách cho tấm ảnh tan vào nền
  tối, thẻ kết còn trên nền.

## 7. Lỗi hay gặp (đã trả giá)

1. **Sai cắt cảnh khi canh giọng** → dùng `align: "local"` (faster-whisper) chứ đừng để `estimate` với phim 40+ cảnh.
2. **SplitText + `autoAlpha:0` trên phần tử cha** → các từ con cũng bị ẩn, tiêu đề không bao giờ hiện.
   Phải cho cha hiện trước khi split, rồi ẩn từng từ.
3. **Đặt khối `.figure` theo `bottom` của khung 1920** trong khi nó nằm trong khung ảnh → đè lên phụ đề.
   Mọi thứ trang trí nằm **trong** `.plate` phải tính theo hệ toạ độ của `.plate`.
4. **`data/scenes.json` và `data/storyboard.json` lệch nhau** → luôn chạy `build-storyboard.mjs` trước
   `build-timeline.mjs`; `build-timeline` cảnh báo “voiced scene has no storyboard entry” khi quên.
5. **Nới duration bằng cách kéo cảnh cuối** → phim lê 30–60 s cuối. `plan-rhythm.mjs` chia đều theo giọng thật.
6. **Ảnh đẹp nhưng không phải bằng chứng** → mỗi ảnh phải trả lời “cảnh này nói gì”, nếu chỉ là phong cảnh
   chung thì bỏ.

## 8. Luật tách (khác gì các kit gần)

- **cinematic-explain**: một hiện tượng, một câu trả lời, 30 s, nhịp nhanh. Documentary là **hồ sơ nhiều mốc**,
  có giấy tờ và mặt trái, 8–10 phút.
- **woodcut-film**: hình là tranh khắc tự vẽ, giọng triết. Documentary dùng **ảnh chụp thật + báo chí thật**,
  nên khâu nặng nhất là giấy phép, không phải vẽ.
- **paper-collage**: cắt dán giấy giải thích cơ chế trong 60–120 s. Documentary **không minh hoạ cơ chế**,
  kể chuỗi sự kiện có thật.
- **system-decode**: mổ hệ thống đang chạy (thì hiện tại). Documentary kể chuyện **đã xảy ra** (thì quá khứ).
- **big-canvas**: người xem tự nhìn bản đồ tư duy. Documentary là phim tuyến tính có giọng kể dẫn.

## 9. Gate kiểm (bắt buộc PASS trước khi giao)

```bash
node scripts/check-brief.mjs                                            # lời thoại + ảnh + nguồn
node tools/gsap-gate/check.mjs --path kits/kit-documentary --strict      # 0 error, 0 warn
bash tools/impeccable-agent.sh check kits/kit-documentary                # không FAIL a11y
node tools/kit-gate/qc-kit.mjs out/documentary/master-9x16.mp4 --kit documentary --expect-sec 480
node tools/power-gate.mjs --check kits/kit-documentary
```

Điều kiện giao: MP4 1080×1920 · 30 fps · 480±1 s · có tiếng · −14 LUFS ±1 · true peak <= −1 dBTP ·
0 khung đen · 0 freeze · `motionEnergy: true` · >= 40 ảnh khác nhau, không lặp, credit khớp từng ảnh.

## 10. Chỗ đã đóng băng (không sửa khi dựng video)

`runtime/`, `scripts/lib/`, `fonts.css`, `assets/brand/**`, `assets/fonts/**` — copy từ `kit-cinematic-explain`
và giữ nguyên. Chỉ sửa: `index.html`, `documentary.css`, `scenes/documentary-scenes.js`, `data/*`, `scripts/*.mjs`
mức ngoài `lib/`.
