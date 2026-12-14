# Task: Dựng kit `woodcut-film` (slot #31) — phim tranh khắc sepia 2,5–3 phút

<!-- meta
mode=accept-edits
effort=high
timeout_min=180
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-woodcut-film/**
write_scope=out/woodcut-film/**
qc=test -f out/woodcut-film/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/woodcut-film/master-9x16.mp4 --kit woodcut-film --expect-sec 165
qc=node -e "const q=require('./out/woodcut-film/qc.json');process.exit(q.verdict==='pass'?0:1)"
qc=node tools/power-gate.mjs --check kits/kit-woodcut-film
qc=node tools/gsap-gate/check.mjs --path kits/kit-woodcut-film --strict
qc=bash tools/impeccable-agent.sh check kits/kit-woodcut-film
approved_at=2026-11-05T11:48+07:00
-->

## Mục tiêu
Kit #31 chạy end-to-end: một **phim luận 2,5–3 phút** bằng ngôn ngữ **tranh khắc gỗ**: nét dày, mảng đen lớn,
tông sepia `#2a1f16` trên `#efe6d4`, hạt giấy + lệch in 0,5px, chữ serif, giọng đọc chậm. 9:16 1080×1920,
**150–180 giây**, 12–18 cảnh, mỗi cảnh 8–15 giây. Giao: `out/woodcut-film/master-9x16.mp4` + `qc.json` pass.

**Chủ đề mẫu (đã chốt, không đổi):** "Lửa — thứ đầu tiên dạy con người biết chờ."
Luận điểm: lửa buộc con người học chờ (giữ lửa, nấu, sưởi, thức khuya), và chính cái chờ ấy đổi cách sống.
3 luận cứ: (1) nấu làm thức ăn dễ tiêu và giữ được lâu; (2) sưởi mở ra vùng sống lạnh; (3) ánh sáng kéo dài
ngày thành đêm có việc. Phản đề: lửa cũng là vũ khí và nỗi sợ, không chỉ là tiến bộ. Chốt bằng một câu, không khẩu hiệu.
**Cấm số liệu, cấm mốc thời gian cụ thể** (không "1 triệu năm", không "năm 400.000 TCN") trừ khi có URL nguồn mở được.

## Đọc trước khi viết code (bắt buộc)
- `sokinl-ai/docs/research/KIT-WOODCUT-FILM.md` — G1: 5 nhịp, chất liệu, màu, số liệu, claim cấm, luật tách.
- `kits/kit-woodcut-film/PLAYBOOK.md` — bản copy từ kit cinematic, **phải viết lại** theo kit này.
- `sokinl-ai/docs/GSAP-CONTRACT.md` — `paused: true`, `window.renderAt(t)`, seek-safe, section tự tắt khi cảnh kế vào.
- Khung có sẵn: `runtime/{motion-runtime,karaoke-captions,scene-registry,brand-signature}.js`,
  `scripts/{generate-voiceover,align-voiceover,build-timeline,render-and-verify,snapshot-scenes}.mjs`, `scripts/lib/`,
  `scripts/tts-vieneu-batch.py`, `fonts.css`, `brand.json`, `hyperframes.json`, `assets/{brand,fonts,vendor,audio/music}`.
  `index.html` đã trỏ `woodcut.css` + `scenes/woodcut-scenes.js` (2 file rỗng — bạn viết).
  **Đọc file thật, dùng đúng API có sẵn.** `runtime/`, `scripts/lib/` chỉ đọc.
- POWER BUNDLE: `~/.agents/skills/ds-tao-video/SKILL.md`, `motion-design/SKILL.md`, `gsap-core/SKILL.md`,
  `gsap-timeline/SKILL.md`, `gsap-plugins/SKILL.md`, `gsap-performance/SKILL.md`, `quy-luat-content-viet/SKILL.md`,
  `ds-viet-writing/SKILL.md`, `impeccable/SKILL.md`.

## Việc phải làm
1. `data/`: `script.json` (thoại Việt **~380–460 từ**, câu ≤ 14 từ, nhịp đọc ≤ 2,6 từ/giây, 12s đầu là một
   hình mạnh + câu hỏi), `storyboard.json` (12–18 cảnh: `photo`, `credit`, `title` ≤ 6 từ), `facts.md`
   (luận điểm + 3 luận cứ + phản đề + ≥ 2 URL nguồn mở được), `credits.md` (từng hình: tác giả + license + URL).
   **Xoá hết dữ liệu mẫu hoàng hôn/Apollo còn sót trong `data/` và trong khối `BRAND/STORYBOARD` của `index.html`.**
2. Hình: dùng **tranh khắc gỗ/khắc kim loại thật, phạm vi công cộng** (Wikimedia Commons, thế kỷ 15–19: lò sưởi,
   lò rèn, bếp, lửa trại) tải qua API:
   `curl -s "https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=File%3A<TÊN>&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1440" -H "User-Agent: SoKinL-kit/1.0"`
   tải `thumburl` vào `assets/images/woodcut/`. Không đủ hình cùng chủ đề thì **dựng hình SVG khắc** trong kit.
   Mọi cảnh phải ghi "hình dựng theo tranh khắc" ở credit nhỏ, để không ai nhầm là tư liệu gốc.
3. `woodcut.css`: tông sepia, mảng đen 35–50% khung, hạt giấy + lệch in 0,5px (dùng SVG feTurbulence),
   chữ serif ≤ 6 từ/khung, ≤ 2 cỡ chữ, cấm gradient màu.
4. `scenes/woodcut-scenes.js`: GSAP timeline `paused:true`; chuyển động **chỉ drift 1,02–1,03x** hoặc mờ dần,
   không zoom nhanh, không xoay; `SplitText` cho câu hỏi mở, `DrawSVGPlugin` cho một nét khắc/nét gạch chân
   xuất hiện chậm; mỗi cảnh 8–15s, section tự tắt khi cảnh kế bắt đầu.
5. `PLAYBOOK.md`: viết lại — khi nào dùng/không, input tối thiểu, 5 nhịp 150–180s, 3 lỗi hay gặp,
   gate nội dung (claim cấm), luật tách với `paper-collage`/`documentary`/`animated-lecture`.
6. Dây chuyền: voice (tempo 0,9–0,94) → align → `build-timeline.mjs` → `render-and-verify.mjs` ra
   `out/woodcut-film/master-9x16.mp4`. Âm thanh **−14 LUFS ±1**, true peak ≤ −1 dBTP, nhạc dây/đàn rất nhẹ
   (−22 dB dưới giọng) hoặc im lặng.
7. Đóng gói: `out/woodcut-film/woodcut-film.v1-lua.mp4` (chép từ master), `poster.jpg` (khung 3s), `captions.srt`.
8. `node tools/kit-gate/qc-kit.mjs out/woodcut-film/master-9x16.mp4 --kit woodcut-film --expect-sec 165` phải PASS.

## Acceptance (đo được)
- [ ] `out/woodcut-film/master-9x16.mp4`: 1080×1920, 30fps, **150–180s**, có tiếng.
- [ ] `out/woodcut-film/qc.json`: `"verdict": "pass"`, `motionEnergy: true`.
- [ ] `node tools/power-gate.mjs --check kits/kit-woodcut-film` → PASS, ≥ 3 tín hiệu.
- [ ] `node tools/gsap-gate/check.mjs --path kits/kit-woodcut-film --strict` → 0 error.
- [ ] `bash tools/impeccable-agent.sh check kits/kit-woodcut-film` → không FAIL.
- [ ] `data/credits.md` khớp từng hình; `data/facts.md` ≥ 2 URL mở được; không còn dữ liệu mẫu hoàng hôn.
- [ ] Không có mốc thời gian/số liệu không nguồn trong lời thoại.
- [ ] Không sửa file ngoài `write_scope`; không sửa `runtime/`, `scripts/lib/`.

## Khi xong
`RESULT.md`: đã làm gì, số đo thật, lệnh QC + exit code, phần chưa xong. **Không báo "xong" nếu chưa có mp4 + qc.json pass.**
