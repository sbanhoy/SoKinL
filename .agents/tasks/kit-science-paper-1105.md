# Task: Dựng kit `science-paper` (slot #29) — engine biểu đồ SVG hiện theo lời đọc

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=120
risk=normal
approved_by=lead
# render: cần render độc quyền (hyperframes/Chrome không chạy song song toàn máy)
resource=render
depends_on=
subagents=no
constitution=
approved_at=2026-11-05T07:20+07:00
write_scope=kits/kit-science-paper/**
write_scope=out/science-paper/**
write_scope=sokinl-ai/web/thumbs/science-paper.jpg
qc=test -f out/science-paper/master-9x16.mp4
qc=node tools/kit-gate/qc-kit.mjs out/science-paper/master-9x16.mp4 --kit science-paper
qc=node -e "const q=require('./out/science-paper/qc.json');process.exit(q.verdict==='pass'?0:1)"
qc=bash tools/impeccable-agent.sh check kits/kit-science-paper
-->

## Mục tiêu
Có kit thứ 29 chạy được end-to-end: từ một bài báo khoa học (số liệu + 2–4 biểu đồ) dựng ra video dọc
3–5 phút, biểu đồ SVG hiện dần đúng lúc giọng đọc nói tới con số, kèm `out/science-paper/` có
`master-9x16.mp4` + `qc.json` verdict `pass` và thumb 720×1280.

## Input
- Spec nội dung đã chốt (đọc hết trước khi viết code): `sokinl-ai/docs/research/KIT-SCIENCE-PAPER.md`
  — 6 nhịp, 180–300s, 7–9 cảnh, 2–4 biểu đồ, mỗi biểu đồ ≤ 8 điểm dữ liệu, trục trước → cột/đường sau → nhãn số cuối.
- Khung gần nhất để copy cấu trúc (đừng copy nội dung): `kits/kit-math-formula/` (KaTeX/SVG, 9:16, TTS Việt)
  và `kits/kit-whiteboard-draw/` (nét vẽ SVG hiện dần theo `when: [dòng, chờ]`).
- Luật kit: `sokinl-ai/docs/KIT-FORMATION-RULE.md` (G0–G3). Slot #29 đã có trong `.agents/state/kit-roadmap.md`.
- Âm thanh: dùng đúng các script có sẵn của khung (`scripts/generate-voiceover.mjs`, `align-voiceover.mjs`,
  `build-timeline.mjs`, `render-and-verify.mjs`) — không tự viết lại chuỗi TTS/mix.

## Việc phải làm
1. Tạo `kits/kit-science-paper/` từ khung `kits/kit-math-formula/` (copy rồi sửa): `index.html`, `scripts/`,
   `scenes/science-paper-scenes.js`, `brand.json`, `data/` mẫu, `fonts.css`, `hyperframes.json`, `PLAYBOOK.md`.
2. Engine biểu đồ: SVG thuần (không thêm thư viện chart ngoài GSAP đã có). Mỗi biểu đồ một function nhận
   `{ data, unit, label, when }`; vẽ trục trước, cột/đường theo `when` của từng cảnh, nhãn số hiện sau cùng.
   Bắt buộc dùng `window.renderAt(t)` + timeline GSAP `paused: true` theo `sokinl-ai/docs/GSAP-CONTRACT.md`.
3. `data/` mẫu: chọn **một** bài báo thật, mở được, có số liệu công khai; ghi DOI + nguồn vào `data/facts.md`.
   Không bịa số. Nếu không mở được nguồn thì đổi bài khác, không đoán.
4. `PLAYBOOK.md` viết theo đúng khuôn của `kits/kit-math-formula/PLAYBOOK.md` (khi nào dùng/không dùng, input
   tối thiểu, 6 nhịp, biểu đồ, QC, luật tách với `math-formula` / `explainer` / `whiteboard-draw`).
5. Chạy đủ dây chuyền trong `kits/kit-science-paper/` (voice → align → timeline → render) ra
   `out/science-paper/master-9x16.mp4` 1080×1920 30fps 180–300s, loudness −14 LUFS ±1, TP ≤ −1.5 dBTP.
6. Chạy QC và thumb:
   `node tools/kit-gate/qc-kit.mjs out/science-paper/master-9x16.mp4 --kit science-paper` (phải `PASS`),
   rồi `ffmpeg -y -i out/science-paper/master-9x16.mp4 -frames:v 1 -vf scale=720:-2 sokinl-ai/web/thumbs/science-paper.jpg`.

## Acceptance (đo được)
- [ ] `kits/kit-science-paper/` tự chạy được dây chuyền, không cần file ngoài kit.
- [ ] `out/science-paper/master-9x16.mp4` đúng 1080×1920, 30fps, 180–300s, có track tiếng.
- [ ] `out/science-paper/qc.json` có `"verdict": "pass"` (schema `tools/kit-gate/qc-kit.mjs`).
- [ ] Video có ≥ 2 biểu đồ SVG hiện dần; mỗi biểu đồ ≤ 8 điểm dữ liệu và có nhãn đơn vị.
- [ ] `data/facts.md` ghi DOI + nguồn từng con số; mọi số trong script khớp nguồn.
- [ ] `PLAYBOOK.md` có mục "Luật tách" nói rõ khác `math-formula`, `explainer`, `whiteboard-draw` ở đâu.
- [ ] `sokinl-ai/web/thumbs/science-paper.jpg` tồn tại, 720×1280.
- [ ] Tất cả `qc=` pass; không đụng file ngoài `write_scope`.

## Ràng buộc
- **Không sửa** `sokinl-ai/app/**` (registry `kits.mjs`, `server.mjs`, UI `TYPES`) — việc golive để DSH làm sau khi anh duyệt.
- Không sửa kit khác; không cài thêm package; không dùng ảnh/font không rõ license.
- 9:16 · 1080×1920 · 30fps · tiếng Việt đúng dấu · brand SoKinL AI.
- Render độc quyền: trước khi render kiểm tra không có job render khác đang chạy
  (`pgrep -f "hyperframes|render-and-verify"`), nếu có thì chờ.
- Không bật `check` bỏ qua: `node scripts/render-and-verify.mjs` phải pass `hyperframes check`.
- Thời gian tối đa 120 phút; quá thì dừng, ghi rõ đang ở bước nào.

## Gợi ý kỹ thuật (worker được tự do hơn)
- Biểu đồ cột: `<rect>` mọc từ trục bằng `attr: { height, y }`; biểu đồ đường: `strokeDasharray` +
  `strokeDashoffset` để nét vẽ dần (hoặc DrawSVGPlugin đã có trong khung).
- Đặt `when: [lineIndex, delay]` giống `draw[]` của whiteboard để mọi thứ bám lời đọc, không dùng giây tuyệt đối.
- Nếu video quá 300s, cắt bớt cảnh bối cảnh trước, giữ nguyên cảnh kết quả.

## Báo cáo cần có
- Bài báo dùng (DOI), 2–4 biểu đồ + số điểm dữ liệu mỗi cái.
- Thời lượng thật, LUFS, true peak, dung lượng file; kết quả `qc-kit` (PASS/FAIL + checks).
- Lệnh chạy lại từ đầu; file đã ghi; rủi ro; việc còn thiếu để golive.
