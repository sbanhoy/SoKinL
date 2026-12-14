# Task: Dựng kit `paper-collage` (slot #32) — tư liệu cắt dán giấy kiểu Vox, 60–90s

<!-- meta
mode=accept-edits
effort=high
timeout_min=150
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-paper-collage/**
write_scope=out/paper-collage/**
qc=test -f out/paper-collage/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/paper-collage/master-9x16.mp4 --kit paper-collage --expect-sec 75
qc=node -e "const q=require('./out/paper-collage/qc.json');process.exit(q.verdict==='pass'?0:1)"
qc=node tools/power-gate.mjs --check kits/kit-paper-collage
qc=node tools/gsap-gate/check.mjs --path kits/kit-paper-collage --strict
qc=bash tools/impeccable-agent.sh check kits/kit-paper-collage
approved_at=2026-11-05T11:42+07:00
-->

## Mục tiêu
Kit #32 chạy end-to-end: giải thích **một chuỗi nhân quả** bằng ngôn ngữ **cắt dán giấy** — ảnh cắt viền
(bán sắc 2 tông), mảnh giấy kraft, mũi tên giấy, **một dây đỏ** nối nhân → quả, **con dấu đỏ** ở chỗ ngoặt.
9:16 1080×1920, **60–90 giây**, 12–20 mảnh, voice Việt + caption. Giao: `out/paper-collage/master-9x16.mp4` + `qc.json` pass.

**Chủ đề mẫu (đã chốt, không đổi):** "Chai nhựa của bạn đi đâu sau khi bỏ vào thùng?" — chuỗi: thùng phân loại
→ trạm thu gom → băm thành mảnh (flakes) → rửa, nấu chảy thành hạt nhựa → sợi/hạt tái sinh → sản phẩm mới.
Kiến thức đồng thuận (Wikipedia PET/plastic recycling). **Cấm con số không nguồn**, cấm hứa "tái chế là sạch tuyệt đối".

## Đọc trước khi viết code (bắt buộc)
- `sokinl-ai/docs/research/KIT-PAPER-COLLAGE.md` — G1: 4 nhịp, chất liệu, màu, số liệu, claim cấm, luật tách.
- `kits/kit-paper-collage/PLAYBOOK.md` — bản copy từ kit cinematic, **phải viết lại** theo kit này.
- `sokinl-ai/docs/GSAP-CONTRACT.md` — `paused: true`, `window.renderAt(t)`, seek-safe, mỗi section tự tắt khi cảnh kế vào.
- Khung có sẵn (copy từ kit cinematic đã pass): `runtime/{motion-runtime,karaoke-captions,scene-registry,brand-signature}.js`,
  `scripts/{generate-voiceover,align-voiceover,build-timeline,render-and-verify,snapshot-scenes}.mjs`, `scripts/lib/`,
  `scripts/tts-vieneu-batch.py`, `fonts.css`, `brand.json`, `hyperframes.json`, `assets/{brand,fonts,vendor,audio/music}`.
  `index.html` đã trỏ `paper-collage.css` + `scenes/paper-collage-scenes.js` (2 file đang rỗng — bạn viết).
  **Đọc file thật rồi dùng đúng API có sẵn, không đoán tên hàm.** `runtime/`, `scripts/lib/` chỉ đọc.
- POWER BUNDLE: `~/.agents/skills/ds-tao-video/SKILL.md`, `motion-design/SKILL.md`, `gsap-core/SKILL.md`,
  `gsap-timeline/SKILL.md`, `gsap-plugins/SKILL.md`, `gsap-performance/SKILL.md`, `quy-luat-content-viet/SKILL.md`,
  `ds-viet-writing/SKILL.md`, `impeccable/SKILL.md`.

## Việc phải làm
1. `data/`: `script.json` (thoại Việt **140–200 từ**, câu ≤ 14 từ, 5s đầu là câu hỏi, không chào hỏi),
   `storyboard.json` (12–20 mảnh: `photo`, `credit`, `label` ≤ 5 từ, `kind` = photo|paper|arrow|stamp|string),
   `facts.md` (chuỗi bước + ≥ 2 URL nguồn mở được), `credits.md` (từng ảnh: tác giả + license + URL).
   **Thay hết dữ liệu mẫu của kit cinematic còn sót trong `data/`**, không để lại cảnh Apollo/hook hoàng hôn.
2. Ảnh: lấy 8–12 ảnh Wikimedia Commons **qua API** (đừng đoán thumb URL):
   `curl -s "https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=File%3A<TÊN>&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1440" -H "User-Agent: SoKinL-kit/1.0"`
   rồi tải `thumburl` vào `assets/images/collage/`. Ảnh phải là vật thể/quy trình (chai, thùng, nhà máy, hạt nhựa),
   **cấm ảnh người thật bị cắt ghép thành câu nói**.
3. `paper-collage.css`: nền giấy kraft, mảnh giấy `clip-path` mép hơi răng cưa, bóng đổ mềm 8–12px,
   **3 màu tổng** (giấy nền, mực, dấu đỏ), cấm gradient. Chữ in hoa kiểu cắt giấy, ≤ 5 từ/khung.
4. `scenes/paper-collage-scenes.js`: GSAP timeline `paused:true`; mỗi mảnh vào bằng **trượt 0,25s + xoay ±2°**
   (`power2.out`), giữ ≥ 1,5s; **một dây đỏ** vẽ bằng `DrawSVGPlugin` nối các mắt xích nhân → quả;
   **≤ 3 con dấu đỏ** (scale 1,4 → 1 + settle, dùng `MotionTiers` nếu runtime có); hook dùng `SplitText`.
   Mỗi 20 giây phải có mảnh mới vào khung; section tự tắt khi cảnh kế bắt đầu.
5. `PLAYBOOK.md`: viết lại theo kit này — khi nào dùng/không, input tối thiểu, 4 nhịp 60–90s, 3 lỗi hay gặp,
   gate nội dung (claim cấm), luật tách với `woodcut-film`/`system-decode`/`documentary`/`cinematic-explain`.
6. Dây chuyền: voice (vieneu hoặc engine có trong `scripts/`) → align → `build-timeline.mjs` → `render-and-verify.mjs`
   ra `out/paper-collage/master-9x16.mp4`. Âm thanh **−14 LUFS ±1**, true peak ≤ −1 dBTP, nhạc nền dưới giọng 12–18 dB.
   Tiếng giấy sột soạt không bắt buộc; nếu có thì tạo bằng ffmpeg từ noise, đừng tải file lạ.
7. Đóng gói: `out/paper-collage/paper-collage.v1-chai-nhua.mp4` (chép từ master), `poster.jpg` (khung 3s), `captions.srt`.
8. `node tools/kit-gate/qc-kit.mjs out/paper-collage/master-9x16.mp4 --kit paper-collage --expect-sec 75` phải PASS
   (0 khung đen, 0 freeze > 1s, `motionEnergy: true`).

## Acceptance (đo được)
- [ ] `out/paper-collage/master-9x16.mp4`: 1080×1920, 30fps, **60–90s**, có tiếng.
- [ ] `out/paper-collage/qc.json`: `"verdict": "pass"`, `motionEnergy: true`.
- [ ] `node tools/power-gate.mjs --check kits/kit-paper-collage` → PASS, ≥ 3 tín hiệu (bắt buộc SplitText + DrawSVG).
- [ ] `node tools/gsap-gate/check.mjs --path kits/kit-paper-collage --strict` → 0 error.
- [ ] `bash tools/impeccable-agent.sh check kits/kit-paper-collage` → không FAIL.
- [ ] `data/credits.md` khớp từng ảnh; `data/facts.md` có ≥ 2 URL mở được; không còn dữ liệu mẫu Apollo/hoàng hôn.
- [ ] Không sửa file ngoài `write_scope`; không sửa `runtime/`, `scripts/lib/`.

## Khi xong
`RESULT.md`: đã làm gì, số đo thật (duration/LUFS/peak/freeze/motionEnergy), lệnh QC + exit code, phần chưa xong.
**Không báo "xong" nếu chưa có mp4 + qc.json pass.**
