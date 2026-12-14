# Task: F7-B2a — video mẫu kit `farm` (G3)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=90
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:35+07:00
write_scope=out/farm/**
write_scope=kits/kit-samples-1103/farm/**
qc=node tools/kit-gate/qc-kit.mjs out/farm/farm.v1-sample.mp4 --kit farm
-->

## Mục tiêu

Kit `farm` (Bán nông sản / Farm market) nợ G3. Làm **video mẫu 15–25s, 1080×1920 @30fps**, đúng playbook farm-market, rồi `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-farm-market/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-farm-market-9x16` (`scripts/new-project.mjs`, `scripts/render-and-verify.mjs`, `theme.json`)
- Research + claim bị cấm: `sokinl-ai/docs/research/KIT-farm-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"Chọn mít Thái khi mua: 3 dấu hiệu"** (gai nở đều, cuống còn nhựa, vai tròn đầy).
Ảnh: dùng ảnh có sẵn trong engine/`public/` nếu có; nếu phải sinh ảnh AI thì bắt buộc giữ disclosure "ẢNH TẠO BẰNG AI".
Cấm: giá bán, sản lượng, cam kết "ngọt nhất", số liệu không nguồn.

## Việc phải làm

1. `kits/kit-samples-1103/farm/` — tạo bằng `new-project.mjs` (đọc `--help`, chọn style farm mặc định).
2. 3–4 cảnh, mỗi cảnh 1 dấu hiệu + hình minh hoạ; caption 2–5 từ/cụm.
3. Nhạc CC0 có sẵn; mix −14 LUFS, true peak ≤ −1.
4. Render `render-and-verify.mjs` (không `--skip-check`) → `out/farm/farm.v1-sample.mp4`.
5. `node tools/kit-gate/qc-kit.mjs out/farm/farm.v1-sample.mp4 --kit farm` → PASS.

## Acceptance (đo được)

- [ ] File giao 1080×1920, 30/1, 15–25s, có audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9.
- [ ] Không có giá/số liệu không nguồn; nếu có ảnh AI thì trong video có dòng disclosure.
- [ ] Không ghi ngoài `write_scope`.

## Dừng khi

- Không có ảnh phù hợp và sinh ảnh AI cũng không được (thiếu mạng) → chuyển phương án typography-only, ghi rõ trong `RESULT.md`; vẫn phải đạt qc.
- 2 vòng vẫn fail qc → dừng, ghi số đo.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, nguồn ảnh (sẵn/AI + disclosure).

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
