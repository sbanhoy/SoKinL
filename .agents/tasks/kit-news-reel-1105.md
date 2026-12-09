# Task: Dựng kit `news-reel` (slot #18) — bản tin ảnh dọc 40–55s, Power Stack đầy đủ

<!-- meta
mode=accept-edits
effort=high
model=reflection/beam:free
timeout_min=90
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
write_scope=kits/kit-news-reel/**
write_scope=out/news-reel/**
qc=test -f out/news-reel/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/news-reel/master-9x16.mp4 --kit news-reel
qc=node -e "const q=require('./out/news-reel/qc.json');process.exit(q.verdict==='pass'?0:1)"
qc=node tools/power-gate.mjs --check kits/kit-news-reel
qc=node tools/gsap-gate/check.mjs --path kits/kit-news-reel --strict
qc=bash tools/impeccable-agent.sh check kits/kit-news-reel
approved_at=2026-11-05T10:45+07:00
-->

## Mục tiêu
Kit thứ 18 chạy end-to-end: từ `topic + facts[] + photos[]` dựng ra bản tin dọc **40–55s**,
**1080×1920 / 30fps**, thanh tiêu đề cố định, chữ `SplitText` trồi từng từ, `DrawSVG` gạch chân
trích dẫn, hiệu ứng soi (`magnifier`/zoom + clip-path) vào tiêu đề nguồn tin, Ken Burns 1,05–1,08x,
crossfade ≤ 0,5s, mỗi ảnh có dòng credit. Kết quả giao: `out/news-reel/master-9x16.mp4` + `qc.json` verdict `pass`.

## Đọc trước khi viết code (bắt buộc, đừng bỏ qua)
- `kits/kit-news-reel/PLAYBOOK.md` — khuôn 4 nhịp, 3 lỗi hay gặp, gate nội dung.
- `sokinl-ai/docs/research/KIT-NEWS-REEL.md` — G1 research (nguồn, thời lượng ảnh, 4 nhịp).
- `sokinl-ai/docs/GSAP-CONTRACT.md` — luật timeline `paused: true`, `window.renderAt(t)`, seek-safe.
- Khung đã copy sẵn trong `kits/kit-news-reel/`: `runtime/motion-runtime.js`, `runtime/karaoke-captions.js`,
  `runtime/scene-registry.js`, `runtime/brand-signature.js`, `scripts/{generate-voiceover,align-voiceover,build-timeline,render-and-verify,snapshot-scenes}.mjs` + `scripts/lib/`.
  **Đọc file thật rồi dùng đúng API có sẵn**, không đoán tên hàm.
- POWER BUNDLE (đọc SKILL.md trước khi thi công, không làm chay):
  `~/.agents/skills/ds-tao-video/SKILL.md`, `motion-design/SKILL.md`, `gsap-core/SKILL.md`,
  `gsap-timeline/SKILL.md`, `gsap-plugins/SKILL.md`, `gsap-performance/SKILL.md`,
  `quy-luat-content-viet/SKILL.md`, `ds-viet-writing/SKILL.md`, `impeccable/SKILL.md`.

## Việc phải làm
1. `data/`: `script.json` (lời đọc tiếng Việt, câu ≤ 12 từ, 3 giây đầu là chính tin, không chào hỏi),
   `storyboard.json` (8–12 cảnh ảnh, mỗi cảnh `photo`, `credit`, `focus`, `dur`), `facts.md`
   (3–5 mốc, **mỗi mốc kèm URL nguồn mở được**), `credits.md` (từng ảnh: tác giả + license + URL).
   **Cấm bịa số.** Không mở được nguồn thì đổi chủ đề, không đoán.
2. Ảnh: thử tải 6–8 ảnh có license rõ (Wikimedia Commons CC) bằng `curl` vào `assets/images/news/`.
   Mạng bị chặn thì dùng ảnh/asset có sẵn trong `assets/` và ghi rõ `demo` trong `credits.md`,
   **không bịa credit**.
3. `scenes/news-reel-scenes.js`: dựng timeline GSAP `paused:true`; mỗi cảnh = ảnh Ken Burns
   (`scale 1.05→1.08`, `power1.inOut`) + dòng credit góc dưới + chuyển cảnh crossfade ≤ 0.5s.
   Thanh headline cố định trên cùng (chừa 120px safe top), chữ chạy `SplitText` khi vào cảnh mở.
   Trích dẫn nguồn: `DrawSVGPlugin` vẽ nét gạch chân; "soi" tiêu đề bằng scale + clip-path (nếu
   `runtime/motion-runtime.js` không có sẵn hàm magnifier thì tự viết trong scenes, không sửa runtime).
4. `index.html` + css riêng của kit: nạp brand, timing, storyboard, scenes; giữ đúng cấu trúc
   `window.__timelines.main` như khung đã copy.
5. Chạy dây chuyền có sẵn: voice → align → timeline → render ra `out/news-reel/master-9x16.mp4`.
   Âm thanh: loudness −14 LUFS ±1, true peak ≤ −1 dBTP, có nhạc nền ≤ −18 dB dưới giọng.
6. `node tools/kit-gate/qc-kit.mjs out/news-reel/master-9x16.mp4 --kit news-reel` phải `PASS`
   (0 khung đen, 0 freeze > 1s, `motionEnergy: true`).

## Acceptance (đo được)
- [ ] `out/news-reel/master-9x16.mp4`: 1080×1920, 30fps, dài 40–55s, có tiếng.
- [ ] `out/news-reel/qc.json` có `"verdict": "pass"` và `motionEnergy: true`.
- [ ] `node tools/power-gate.mjs --check kits/kit-news-reel` → PASS, ≥ 4 tín hiệu vũ khí.
- [ ] `node tools/gsap-gate/check.mjs --path kits/kit-news-reel --strict` → 0 error.
- [ ] Mỗi cảnh ảnh có dòng credit hiện trên hình; `data/credits.md` khớp từng ảnh.
- [ ] 3 giây đầu là câu chính tin, không chào hỏi; không câu nào quá 12 từ.
- [ ] Không sửa file ngoài `write_scope`; không sửa `runtime/` (chỉ đọc và dùng).
