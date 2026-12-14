# Task: Dựng kit `documentary` (slot #33) — phim tư liệu dọc 8 phút

<!-- meta
mode=accept-edits
effort=high
timeout_min=240
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-documentary/**
write_scope=out/documentary/**
qc=test -f out/documentary/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/documentary/master-9x16.mp4 --kit documentary --expect-sec 480
qc=node -e "const q=require('./out/documentary/qc.json');process.exit(q.verdict==='pass'?0:1)"
qc=node tools/power-gate.mjs --check kits/kit-documentary
qc=node tools/gsap-gate/check.mjs --path kits/kit-documentary --strict
qc=bash tools/impeccable-agent.sh check kits/kit-documentary
approved_at=2026-11-05T14:30+07:00
-->

## Mục tiêu
Kit #33 chạy end-to-end: **phim tư liệu 9:16 dài 480–540 giây**, ảnh lưu trữ thật có phép, năm hồi, một câu hỏi
chạy suốt phim, không CTA thương mại. Giao `out/documentary/master-9x16.mp4` + `qc.json` pass.

**Đề bài mẫu (đã chốt):** "Cầu Long Biên: cây cầu đã sống lâu hơn nước Việt Nam hiện đại."
Câu hỏi chạy suốt: **vì sao một cây cầu xây để chở tàu lại thành chỗ người ta đi bộ, bán rau, chụp ảnh?**
Năm hồi theo `KIT-DOCUMENTARY.md` §3: (1) 0–40s một chi tiết cụ thể (nhịp cầu, tiếng tàu, vết gỉ);
(2) 40s–2,5 phút bối cảnh + câu hỏi; (3) 2,5–6 phút thân: 3 mốc có bằng chứng; (4) 6–8,5 phút hệ quả + mặt trái
(xuống cấp, câu chuyện sửa chữa, cầu mới); (5) 8,5–9 phút đóng đúng câu hỏi đã mở.

**Luật dữ kiện (cứng):** mọi mốc thời gian, con số, tên người trong lời thoại **phải** có URL nguồn mở được ghi
trong `data/facts.md` (Wikipedia tiếng Việt/Anh, trang báo lớn). Không xác minh được thì **bỏ mốc đó**, kể bằng hình.
Cấm "nghiên cứu cho thấy", cấm số liệu không nguồn, cấm ảnh không rõ giấy phép.

## Đọc trước khi viết code (bắt buộc)
- `sokinl-ai/docs/research/KIT-DOCUMENTARY.md` — năm hồi, 55–75 cảnh 6–12s, ba lớp hình,
  credit hiện ngay khi ảnh xuất hiện, luật tách.
- `sokinl-ai/docs/GSAP-CONTRACT.md` — timeline `paused: true`, `window.renderAt(t)`, seek-safe.
- Khung có sẵn: copy từ `kits/kit-cinematic-explain` (`runtime/`, `scripts/`, `scripts/lib/`, `fonts.css`,
  `brand.json`, `hyperframes.json`, `assets/{brand,fonts,vendor}`). Giữ nguyên `runtime/`, `scripts/lib/`.
- POWER BUNDLE: `~/.agents/skills/ds-tao-video/SKILL.md`, `motion-design/SKILL.md`, `gsap-core/SKILL.md`,
  `gsap-timeline/SKILL.md`, `gsap-performance/SKILL.md`, `ds-viet-writing/SKILL.md`, `impeccable/SKILL.md`.

## Việc phải làm
1. Scaffold `kits/kit-documentary/`: `index.html` trỏ `documentary.css` + `scenes/documentary-scenes.js`,
   gọi `window.DocumentaryScenes.build(window.TIMING, window.STORYBOARD, window.BRAND)`; blobs TIMING/BRAND để
   `build-timeline.mjs` bơm, STORYBOARD để trống `{"meta":{},"scenes":[]}` rồi bạn điền.
2. `data/`: `script.json` (**~1150–1250 âm tiết**, câu ≤ 14 từ, nhịp ≤ 2,6 âm tiết/giây, tempo 0,94–1,0),
   `storyboard.json` (**40–48 cảnh**, mỗi cảnh 8–12s, mỗi cảnh ghi `photo`, `credit`, `year`/`place` nếu có,
   `title` ≤ 7 từ), `facts.md` (5 hồi + ≥ 3 URL mốc thời gian + câu hỏi chạy suốt), `credits.md`
   (từng ảnh: tác giả + license + URL Commons).
3. Ảnh: tải từ Wikimedia Commons qua API, **chỉ ảnh có license rõ** (CC0/CC BY/CC BY-SA/PD), độ phân giải ≥ 1200px:
   `curl -s "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=categorymembers&gcmtitle=Category:Long_Bi%C3%AAn_Bridge&gcmtype=file&gcmlimit=50&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1440" -H "User-Agent: SoKinL-kit/1.0"`
   → tải `thumburl` vào `assets/images/documentary/`, ghi metadata vào `credits.md`. Thiếu ảnh cùng chủ đề thì
   mở rộng sang `Category:Hanoi`, `Category:Red River (Asia)`, nhưng **mỗi ảnh phải đúng là cái đang nói**.
   Không đủ 40 ảnh có phép → **giảm số cảnh, không lặp ảnh, không dùng ảnh mờ nguồn**.
4. `documentary.css`: ba lớp hình — ảnh lưu trữ (nền, khung 3:4 hoặc 4:5, viền giấy), cắt báo/trang giấy
   (lớp bằng chứng, xoay nhẹ 2–4°), đồ hoạ số liệu (dải mốc thời gian, chấm mốc). Chữ ≤ 7 từ/khung, 2 cỡ;
   credit ảnh cỡ nhỏ ở đáy trái, hiện 4s mỗi ảnh mới; chừa 120px trên, 220px dưới.
5. `scenes/documentary-scenes.js`: GSAP `paused:true`, Ken Burns 1,03–1,06x hoặc pan ngang mỗi ảnh, cắt mềm
   0,4–0,6s, im lặng 1,5–2s trước mỗi mốc lớn, một nét gạch chân `DrawSVG` cho mốc thời gian. Không đứng yên > 1s.
6. `PLAYBOOK.md`: viết lại cho kit này (năm hồi, đếm ảnh trước khi viết script, credit ngay, luật tách với
   `cinematic-explain`/`woodcut-film`/`paper-collage`/`system-decode`).
7. Dây chuyền: voice (`generate-voiceover.mjs`, tempo 0,94–1,0) → `align-voiceover.mjs` → `build-timeline.mjs` →
   `render-and-verify.mjs` → `out/documentary/master-9x16.mp4`. Âm thanh **−14 LUFS ±1**, true peak ≤ −1 dBTP,
   nhạc nền −20 đến −24 dB dưới giọng. Render: `npm_config_cache=/tmp/npmcache2`, `--skip-check`.
   **Trước khi render:** `ls agentvid-kits-2026-10/.claims/render/` — có file kit khác thì chờ (60s/lần, tối đa 60 phút),
   rồi `touch .../documentary`; xong `rm -f`. Render 480s rất lâu (≈45–70 phút), chạy nền và kiểm tra bằng `tail`.
8. Đóng gói: `out/documentary/documentary.v1-long-bien.mp4`, `poster.jpg`, `captions.srt`, `qc.json`;
   `qc-kit.mjs ... --expect-sec 480` phải PASS.

## Acceptance (đo được)
- [ ] `out/documentary/master-9x16.mp4`: 1080×1920, 30fps, **480–540s**, có tiếng.
- [ ] `out/documentary/qc.json`: `"verdict": "pass"`, `motionEnergy: true`, freeze = 0.
- [ ] ≥ 40 ảnh khác nhau, không lặp; `credits.md` khớp từng ảnh và mọi ảnh có license rõ.
- [ ] Mỗi mốc thời gian/số trong lời thoại có URL trong `facts.md`; không có mốc nào không nguồn.
- [ ] `node tools/power-gate.mjs --check kits/kit-documentary` → PASS; `gsap-gate --strict` → 0 error;
      `impeccable check` → không FAIL.
- [ ] Không sửa file ngoài `write_scope`; không sửa `runtime/`, `scripts/lib/`.

## Khi xong
`RESULT.md`: đã làm gì, số đo thật (số ảnh, số mốc có nguồn, loudness), lệnh QC + exit code, phần chưa xong.
**Không báo "xong" nếu chưa có mp4 + qc.json pass.**
