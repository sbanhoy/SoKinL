# Task: Dựng kit `animated-lecture` (slot #28) — bài giảng hoạt hình 3 phút

<!-- meta
mode=accept-edits
effort=high
timeout_min=200
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-animated-lecture/**
write_scope=out/animated-lecture/**
qc=test -f out/animated-lecture/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/animated-lecture/master-9x16.mp4 --kit animated-lecture --expect-sec 180
qc=node -e "const q=require('./out/animated-lecture/qc.json');process.exit(q.verdict==='pass'?0:1)"
qc=node tools/power-gate.mjs --check kits/kit-animated-lecture
qc=node tools/gsap-gate/check.mjs --path kits/kit-animated-lecture --strict
qc=bash tools/impeccable-agent.sh check kits/kit-animated-lecture
approved_at=2026-11-05T14:20+07:00
-->

## Mục tiêu
Kit #28 chạy end-to-end: một **bài giảng hoạt hình 9:16, 170–190 giây**, có **nhân vật hoạt hình** đứng cạnh
một bảng giấy và vẽ dần hình theo lời giảng, giọng TTS + phụ đề cháy máy. Giao: `out/animated-lecture/master-9x16.mp4`
+ `qc.json` pass.

**Khác `whiteboard-draw` (bắt buộc):** whiteboard chỉ có bảng trắng và bút, không nhân vật, không bối cảnh.
Kit này **phải có nhân vật** (người dạy) và **bối cảnh** (bàn/ lớp/ góc giấy), nhân vật cử động theo lời
(gật, nháy mắt, chỉ tay vào hình vừa vẽ, bước sang khi đổi section).

**Chủ đề mẫu (đã chốt, không đổi):** "Học một kỹ năng mới: chia nhỏ, đo, rồi sửa."
Không hứa kết quả, không số liệu khoa học, không nghiên cứu. Ba section:
(1) chia việc tới mức làm xong trong một buổi; (2) đo bằng một dấu hiệu nhìn thấy được; (3) mỗi tuần sửa đúng một chỗ.
Kết: một câu gói bài + **một** CTA ("chọn một kỹ năng, chia thành bốn việc, bắt đầu tuần này").

## Đọc trước khi viết code (bắt buộc)
- `sokinl-ai/docs/research/KIT-ANIMATED-LECTURE.md` — G1: 4 nhịp, 10–16 cảnh 12–25s, claim cấm, luật tách.
- `sokinl-ai/docs/GSAP-CONTRACT.md` — `paused: true`, `window.renderAt(t)`, seek-safe, section tự tắt khi cảnh kế vào.
- Khung có sẵn (copy từ `cinematic-explain`, `assets/images` và `assets/audio` đã bỏ trống):
  `runtime/{motion-runtime,karaoke-captions,scene-registry,brand-signature}.js`,
  `scripts/{generate-voiceover,align-voiceover,build-timeline,render-and-verify,snapshot-scenes}.mjs`, `scripts/lib/`,
  `scripts/tts-vieneu-batch.py`, `fonts.css`, `brand.json`, `hyperframes.json`, `assets/{brand,fonts,vendor}`.
  `index.html` đã trỏ `animated-lecture.css` + `scenes/animated-lecture-scenes.js` (2 file rỗng — bạn viết) và gọi
  `window.LectureScenes.build(window.TIMING, window.STORYBOARD, window.BRAND)`. **Đọc file thật, dùng đúng API có sẵn.**
  `runtime/`, `scripts/lib/` chỉ đọc, không sửa. `PLAYBOOK.md` viết lại theo kit này.
- POWER BUNDLE: `~/.agents/skills/ds-tao-video/SKILL.md`, `motion-design/SKILL.md`, `gsap-core/SKILL.md`,
  `gsap-timeline/SKILL.md`, `gsap-plugins/SKILL.md`, `gsap-performance/SKILL.md`, `quy-luat-content-viet/SKILL.md`,
  `ds-viet-writing/SKILL.md`, `impeccable/SKILL.md`.

## Việc phải làm
1. `data/`: `script.json` (thoại Việt **430–500 âm tiết**, câu ≤ 14 từ, nhịp ≤ 2,8 âm tiết/giây, 8 giây đầu là
   câu hỏi/nỗi đau, không chào hỏi), `storyboard.json` (12–14 cảnh, mỗi cảnh 12–25s; mỗi cảnh ghi `section`,
   `title` ≤ 6 từ, danh sách nét vẽ), `facts.md` (luận điểm + 3 section + câu chốt + CTA, **không số liệu**),
   `credits.md` (không dùng ảnh ngoài — ghi rõ "hình vẽ dựng bằng SVG, không dùng ảnh tư liệu").
   **Xoá hết dữ liệu mẫu "giá vốn ba phần" còn sót trong `data/` và trong khối `BRAND/STORYBOARD` của `index.html`.**
2. `animated-lecture.css`: nền giấy ấm `#f3efe6`, mực `#1b1b1f`, một màu nhấn `#d4543c`, tối đa 2 cỡ chữ
   (chữ viết tay/tiêu đề ≥ 48px trên khung 1080×1920), bảng giấy có bóng mềm, không gradient cầu vồng.
   Vùng an toàn: chừa 120px trên, 220px dưới; phụ đề nằm trong `#nr-captions`.
3. Nhân vật (SVG vector, vẽ bằng path — **không tải ảnh ngoài**): "Cô Bút" — đầu tròn, mắt chấm, tóc, áo,
   một tay cầm bút. Nhóm `#lec-char` gồm thân/tay/mắt tách rời để animate: nháy mắt mỗi 3–4s, gật đầu khi
   chốt ý, tay chỉ vào hình vừa vẽ (dùng `transform-origin` ở vai), bước 40px khi đổi section.
   Nhân vật đứng nửa dưới khung hoặc góc trái, **không che bảng và không che phụ đề**.
4. `scenes/animated-lecture-scenes.js`: GSAP timeline `paused: true`, seek-safe, `window.renderAt(t)`.
   Nét vẽ hiện bằng `DrawSVGPlugin` (hoặc stroke-dash) **đúng nhịp từng câu** (lấy mốc từ `TIMING.scenes[id].lines`),
   chữ viết tay hiện theo cụm bằng `SplitText`; mỗi section có thẻ tên section 0,5s; **khung hình không được đứng
   yên > 1s** (luôn có nét vẽ hoặc nhân vật cử động); section cũ tự tắt khi cảnh kế vào.
5. `PLAYBOOK.md`: khi nào dùng/không dùng, input tối thiểu (chủ đề + khán giả + 3 section + câu chốt + CTA),
   4 nhịp 180s, 3 lỗi hay gặp, gate nội dung, **luật tách với `whiteboard-draw`, `tech`, `big-canvas`, `explainer`**.
6. Dây chuyền: voice (`scripts/generate-voiceover.mjs`, tempo 0,96–1,0, **nghỉ 0,5s giữa section**) →
   `align-voiceover.mjs` → `build-timeline.mjs` → `render-and-verify.mjs` ra `out/animated-lecture/master-9x16.mp4`.
   Âm thanh **−14 LUFS ±1**, true peak ≤ −1 dBTP, nhạc nền −18 dB dưới giọng.
   Khi render: `npm_config_cache=/tmp/npmcache2` và `--skip-check` (hyperframes check không ổn định, cổng thật là `qc-kit.mjs`).
7. **Trước khi render, giữ cổng máy:** `ls agentvid-kits-2026-10/.claims/render/` — nếu có file của kit khác thì
   chờ (kiểm tra lại mỗi 60s, tối đa 40 phút), rồi `touch agentvid-kits-2026-10/.claims/render/animated-lecture`;
   render xong `rm -f` file đó. Không render song song với kit khác.
8. Đóng gói: `out/animated-lecture/animated-lecture.v1-chia-nho.mp4` (chép từ master), `poster.jpg` (khung 3s),
   `captions.srt`, `qc.json`.
9. `node tools/kit-gate/qc-kit.mjs out/animated-lecture/master-9x16.mp4 --kit animated-lecture --expect-sec 180` phải PASS.

## Acceptance (đo được)
- [ ] `out/animated-lecture/master-9x16.mp4`: 1080×1920, 30fps, **170–190s**, có tiếng.
- [ ] `out/animated-lecture/qc.json`: `"verdict": "pass"`, `motionEnergy: true`, freeze = 0.
- [ ] Nhân vật có mặt trong ≥ 80% cảnh và có ít nhất 3 loại cử động khác nhau (nháy mắt, gật, chỉ tay).
- [ ] `node tools/power-gate.mjs --check kits/kit-animated-lecture` → PASS, ≥ 3 tín hiệu.
- [ ] `node tools/gsap-gate/check.mjs --path kits/kit-animated-lecture --strict` → 0 error.
- [ ] `bash tools/impeccable-agent.sh check kits/kit-animated-lecture` → không FAIL.
- [ ] Không có số liệu/nghiên cứu/cam kết kết quả trong lời thoại; không ảnh ngoài.
- [ ] Không sửa file ngoài `write_scope`; không sửa `runtime/`, `scripts/lib/`.

## Khi xong
`RESULT.md`: đã làm gì, số đo thật, lệnh QC + exit code, phần chưa xong. **Không báo "xong" nếu chưa có mp4 + qc.json pass.**
