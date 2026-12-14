# Task: Dựng kit `cinematic-explain` (slot #27) — clip giải thích điện ảnh 28–32s, Power Stack đầy đủ

<!-- meta
mode=accept-edits
effort=high
timeout_min=100
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-cinematic-explain/**
write_scope=out/cinematic-explain/**
qc=test -f out/cinematic-explain/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/cinematic-explain/master-9x16.mp4 --kit cinematic-explain --expect-sec 30
qc=node -e "const q=require('./out/cinematic-explain/qc.json');process.exit(q.verdict==='pass'?0:1)"
qc=node tools/power-gate.mjs --check kits/kit-cinematic-explain
qc=node tools/gsap-gate/check.mjs --path kits/kit-cinematic-explain --strict
qc=bash tools/impeccable-agent.sh check kits/kit-cinematic-explain
approved_at=2026-11-05T11:20+07:00
-->

## Mục tiêu
Kit #27 chạy end-to-end: từ `topic + facts[] + photos[]` dựng ra clip giải thích **một hiện tượng** dài
**28–32s**, 1080×1920 / 30fps, 4–5 cảnh ảnh Ken Burns chậm (1,04–1,08x), màu grade điện ảnh, voice Việt +
caption cháy máy, `SplitText` trồi từng từ ở hook, `DrawSVG` gạch chân câu chốt cơ chế.
Giao: `out/cinematic-explain/master-9x16.mp4` + `qc.json` verdict `pass`.

**Chủ đề mẫu (đã chốt, không đổi):** "Vì sao hoàng hôn lại đỏ?" — cơ chế **tán xạ Rayleigh**: khi Mặt Trời
thấp, ánh sáng đi qua lớp khí quyển dày hơn, bước sóng ngắn (xanh, tím) bị tán xạ mạnh ra khỏi đường nhìn,
phần còn tới mắt là đỏ–cam. Đây là kiến thức đã đồng thuận, **được phép nói cơ chế, cấm phán số liệu không nguồn**.

## Đọc trước khi viết code (bắt buộc)
- `sokinl-ai/docs/research/KIT-CINEMATIC-EXPLAIN.md` — G1: 4 nhịp 30s, khuôn nội dung, claim bị cấm, luật tách.
- `kits/kit-cinematic-explain/PLAYBOOK.md` — bản copy từ news-reel, **phải viết lại** theo kit này (mục 1–6).
- `sokinl-ai/docs/GSAP-CONTRACT.md` — `paused: true`, `window.renderAt(t)`, seek-safe (cấm `useFrame`, cấm timeline chạy thật).
- Khung có sẵn trong `kits/kit-cinematic-explain/`: `runtime/{motion-runtime,karaoke-captions,scene-registry,brand-signature}.js`,
  `scripts/{generate-voiceover,align-voiceover,build-timeline,render-and-verify,snapshot-scenes}.mjs`, `scripts/lib/`,
  `scripts/tts-vieneu-batch.py`, `index.html`, `cinematic.css`, `fonts.css`, `brand.json`, `hyperframes.json`, `assets/{brand,fonts,vendor,audio/music}`.
  **Đọc file thật rồi dùng đúng API có sẵn, không đoán tên hàm.** `runtime/` và `scripts/lib/` chỉ đọc, không sửa.
- POWER BUNDLE (đọc trước khi thi công, không làm chay): `~/.agents/skills/ds-tao-video/SKILL.md`,
  `motion-design/SKILL.md`, `gsap-core/SKILL.md`, `gsap-timeline/SKILL.md`, `gsap-plugins/SKILL.md`,
  `gsap-performance/SKILL.md`, `quy-luat-content-viet/SKILL.md`, `ds-viet-writing/SKILL.md`, `impeccable/SKILL.md`.

## Việc phải làm
1. `data/`: `script.json` (thoại tiếng Việt **60–75 từ**, câu ≤ 12 từ, 3 giây đầu là câu hỏi hiện tượng,
   không chào hỏi, không logo mở), `storyboard.json` (4–5 cảnh: `photo`, `credit`, `focus`, `title`),
   `facts.md` (cơ chế + **URL nguồn mở được**: NASA/NOAA/Britannica về tán xạ Rayleigh), `credits.md`
   (từng ảnh: tác giả + license + URL). Cấm bịa nguồn, cấm bịa số.
2. Ảnh hoàng hôn: lấy từ Wikimedia Commons **qua API** (đừng đoán đường dẫn thumb):
   `curl -s "https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=File%3A<TÊN>&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1440" -H "User-Agent: SoKinL-kit/1.0"`,
   tải `thumburl` vào `assets/images/cinematic/`, ghi license trong `credits.md`. Mạng hỏng thì dùng ảnh có sẵn
   trong repo và ghi đúng nguồn thật, **không bịa credit**.
3. `scenes/cinematic-explain-scenes.js`: GSAP timeline `paused:true`; mỗi cảnh = ảnh Ken Burns 1,04→1,08x
   `power1.inOut` + grade (độ tương phản/tint ấm bằng CSS filter hoặc overlay) + crossfade ≤ 0,5s;
   dòng credit nhỏ góc dưới mỗi ảnh; hook dùng `SplitText` trồi từng từ; câu chốt cơ chế có `DrawSVG` gạch chân;
   nhịp ăn khớp lời đọc. Ảnh AI (nếu có) phải có chip "HÌNH MINH HOẠ" suốt video.
4. `cinematic.css` + `index.html`: viết lại theo kit (đổi brand slug thành `cinematic-explain`, giữ cấu trúc
   `window.__timelines.main`, giữ 2 script gsap CDN sẵn có).
5. `PLAYBOOK.md`: viết lại theo kit này — khi nào dùng/không, input tối thiểu, 4 nhịp 30s, 3 lỗi hay gặp,
   gate nội dung, luật tách với `explainer` / `life-problem` / `news-reel`.
6. Chạy dây chuyền có sẵn: voice (VieNeu hoặc engine giọng có trong `scripts/`) → align → `build-timeline.mjs`
   → `render-and-verify.mjs` ra `out/cinematic-explain/master-9x16.mp4`. Âm thanh: **−14 LUFS ±1**, true peak ≤ −1 dBTP,
   nhạc nền thấp hơn giọng 12–18 dB.
7. Đặt bản demo đúng luật phiên bản: `out/cinematic-explain/cinematic-explain.v1-hoang-hon.mp4` (chép từ master,
   không thay master). Thêm `poster.jpg` (khung 1s) + `captions.srt`.
8. `node tools/kit-gate/qc-kit.mjs out/cinematic-explain/master-9x16.mp4 --kit cinematic-explain --expect-sec 30`
   phải `PASS`: 0 khung đen, 0 freeze > 1s, `motionEnergy: true`.

## Acceptance (đo được)
- [ ] `out/cinematic-explain/master-9x16.mp4`: 1080×1920, 30fps, **28–32s**, có tiếng.
- [ ] `out/cinematic-explain/qc.json` có `"verdict": "pass"` và `motionEnergy: true`.
- [ ] `node tools/power-gate.mjs --check kits/kit-cinematic-explain` → PASS, **≥ 3 tín hiệu** vũ khí
      (bắt buộc có GSAP Plugins: SplitText + DrawSVG).
- [ ] `node tools/gsap-gate/check.mjs --path kits/kit-cinematic-explain --strict` → 0 error.
- [ ] `bash tools/impeccable-agent.sh check kits/kit-cinematic-explain` → không FAIL.
- [ ] Mỗi cảnh có dòng credit trên hình; `data/credits.md` khớp từng ảnh; `data/facts.md` có ≥ 2 URL mở được.
- [ ] Thoại 60–75 từ, câu ≤ 12 từ, 3 giây đầu là câu hỏi hiện tượng (không chào hỏi, không logo).
- [ ] Không sửa file ngoài `write_scope`; không sửa `runtime/`, `scripts/lib/`.

## Khi xong
Ghi `RESULT.md` theo schema: đã làm gì, số đo thật (duration/LUFS/peak/freeze/motionEnergy), lệnh QC đã chạy
kèm exit code, phần chưa làm được và lý do. **Không báo "xong" nếu chưa có mp4 + qc.json pass.**
