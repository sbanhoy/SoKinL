# Task: F7-B6a — video mẫu kit `kinetic-type` (G3)

<!-- meta
mode=accept-edits
effort=high
model=claude-sonnet-4-6
timeout_min=90
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:46+07:00
write_scope=out/kinetic-type/**
write_scope=kits/kit-samples-1103/kinetic-type/**
qc=node tools/kit-gate/qc-kit.mjs out/kinetic-type/kinetic-type.v1-sample.mp4 --kit kinetic-type
-->

## Mục tiêu

Kit `kinetic-type` (Chữ động theo nhạc) nợ G3. Làm **video mẫu 15–20s, 1080×1920 @30fps**: chữ chạy khớp phách, `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-kinetic-type/SKILL.md`
- Engine: `~/.claude/skills/agentvid-motion-kinetic-type-9x16` (`scripts/new-project.mjs`, `scripts/compose-synth-music.mjs`, `scripts/render-and-verify.mjs`)
- Research: `sokinl-ai/docs/research/KIT-kinetic-type-2026-11.md`

## Nội dung mẫu (không bịa số)

Chuỗi chữ: **"LÀM VIDEO / BẰNG CODE"** + 3 dòng phụ ngắn ("16 kiểu dựng sẵn", "xuất 9:16", "QC tự động").
Nhạc: synth CC0 do engine `compose-synth-music.mjs` sinh; nhịp 120–130 BPM. Không lời Việt hát, không sample bản quyền.

## Việc phải làm

1. `kits/kit-samples-1103/kinetic-type/` — tạo bằng `new-project.mjs` (đọc `--help`).
2. Sinh nhạc bằng `compose-synth-music.mjs`; đo beatgrid (`tools/beat-sync/beatcut.py` nếu có) và snap chữ theo phách, lệch ≤ 40 ms.
3. Chữ to, tương phản cao, không tràn safe-zone; mỗi cụm 2–5 từ.
4. Render `render-and-verify.mjs` (không `--skip-check`) → `out/kinetic-type/kinetic-type.v1-sample.mp4`.
5. `node tools/kit-gate/qc-kit.mjs out/kinetic-type/kinetic-type.v1-sample.mp4 --kit kinetic-type` → PASS.

## Acceptance (đo được)

- [ ] File giao 1080×1920, 30/1, 15–20s, có audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9 (đặc biệt `noFrozenFrames` vì chữ hay đứng).
- [ ] Có báo cáo `on_beat_ratio` (hoặc số mốc chữ khớp phách) trong `RESULT.md`.
- [ ] Không ghi ngoài `write_scope`.

## Dừng khi

- Không đo được beatgrid (thiếu python deps) sau 2 vòng → dừng, ghi lỗi; không bỏ bước snap mà vẫn báo xong.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, `on_beat_ratio` và cách đo.

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.

## Bổ sung 2026-11-04 09:20 — retry 1, đọc kỹ trước khi chạy

Lần chạy 08:59 bị STOP ở lượt 1, chưa có project. Sự thật đo trên máy này:

- Engine: `~/.claude/skills/agentvid-motion-kinetic-type-9x16`. Trong `out/` đã có `proof-10s.mp4`
  (1080×1920, 30/1, có aac) — dùng làm **mốc tham chiếu nhịp/chữ**, KHÔNG copy làm file giao (chỉ 10s, thiếu độ dài).
- Tạo project: `node scripts/new-project.mjs --help` rồi chạy đúng cú pháp nó in ra, đích `kits/kit-samples-1103/kinetic-type/`.
- Nhạc: `node scripts/compose-synth-music.mjs` (synth CC0, 120–130 BPM), không tải nhạc ngoài.
- Chống `noFrozenFrames`: mỗi khung hình phải có chuyển động (camera drift 1–2 px/s, chữ trượt nhẹ). Cấm giữ tĩnh ≥ 2s.
- Render: `node scripts/render-and-verify.mjs` (**không** `--skip-check`) → `out/kinetic-type/kinetic-type.v1-sample.mp4`.
- Bắt buộc trước khi kết luận: `ffprobe` ra `1080,1920,30/1`, duration 15–20, có audio;
  `node tools/kit-gate/qc-kit.mjs out/kinetic-type/kinetic-type.v1-sample.mp4 --kit kinetic-type` → PASS 9/9,
  và ghi `on_beat_ratio` (hoặc số mốc chữ khớp phách) vào `RESULT.md`.
  Thiếu 1 trong 2 = status blocked, không được báo xong.
