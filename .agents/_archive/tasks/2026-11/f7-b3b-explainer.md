# Task: F7-B3b — video mẫu kit `explainer` (G3)

<!-- meta
mode=accept-edits
effort=high
model=claude-sonnet-4-6
timeout_min=75
risk=normal
approved_by=lead
resource=render
depends_on=
subagents=no
approved_at=2026-11-03T17:40+07:00
write_scope=out/explainer/**
write_scope=kits/kit-samples-1103/explainer/**
qc=node tools/kit-gate/qc-kit.mjs out/explainer/explainer.v1-sample.mp4 --kit explainer
-->

## Mục tiêu

Kit `explainer` (Giải thích quy trình, music-only) nợ G3. Làm **video mẫu 20–30s, 1080×1920 @30fps**, đúng playbook explainer, đi qua gate A/B/C của engine rồi `qc.json` pass.

## Input

- Playbook: `~/.claude/skills/sokinl-kit-explainer/SKILL.md` (đọc kỹ mục 4 pipeline + gate A/B/C)
- Engine: `~/.claude/skills/explainer-ai-for-business-music` (`template/index.html`, `scripts/sync-narration.py`, `scripts/review-gate.py`)
- Research: `sokinl-ai/docs/research/KIT-explainer-2026-11.md`

## Nội dung mẫu (không bịa số)

Chủ đề: **"Quy trình duyệt nội dung 5 bước của SoKinL"** (nhận brief → viết script → gate nội dung → render → QC + bàn giao).
Đây là quy trình nội bộ có thật trong `AGENTS.md §4`; không thêm số liệu khách hàng, không hứa "nhanh gấp X lần".

## Việc phải làm

1. Tạo project `kits/kit-samples-1103/explainer/` theo playbook (copy `template/`, viết `script.json` đúng schema 1.1).
2. `python3 scripts/validate-script.py` (hoặc tên tương đương trong playbook) → pass.
3. Đồng bộ nhịp: `python3 scripts/sync-narration.py`; snapshot `npx --yes hyperframes@0.8.75 snapshot ...`.
4. Gate A (script) + B (UI) bằng `scripts/review-gate.py`/`review-ui.py`; gate C sau render.
5. Render **bằng `review-gate.py render`** (playbook cấm `npx hyperframes render` trơn) → `renders/master-9x16.mp4`.
6. Copy nguyên byte sang `out/explainer/explainer.v1-sample.mp4`, chạy `node tools/kit-gate/qc-kit.mjs ... --kit explainer`.
   Nếu loudness lệch: tăng gain + limiter **trước** sync rồi làm lại gate B và C (không trim file sau render).

## Acceptance (đo được)

- [ ] File giao 1080×1920, 30/1, 20–30s, có track audio.
- [ ] `qc-kit` exit 0, `verdict: "pass"`, 9/9.
- [ ] Có receipt gate C (`review/render-receipt.json`) và ảnh contact sheet gate B.
- [ ] Không ghi ngoài `write_scope`; không sửa engine.

## Dừng khi

- `review-gate.py render` từ chối vì thiếu gate A/B mà không stamp được → dừng, ghi lỗi + đường dẫn log, **không** render trơn để lách.
- 2 vòng vẫn fail qc → dừng, ghi số đo.

## Báo cáo cần có

`RESULT.md`: file giao, `ffprobe` 1 dòng, `qc-kit` kết quả, gate A/B/C đã stamp (đường dẫn receipt).

## Luật chạy (bắt buộc, thêm 19:05)

- **Không được kết thúc task khi chưa có file giao + `qc-kit` PASS.** Không viết "hệ thống sẽ tự thông báo khi xong".
- Mọi lệnh dài (voice, align, render) chạy **foreground**. Nếu buộc phải chạy nền thì phải tự `sleep 30` rồi kiểm file,
  lặp lại trong cùng lượt, tới khi có artifact rồi mới kết luận.
- Trả kết quả cuối chỉ khi: (a) đã đạt Acceptance, hoặc (b) ghi `status: blocked` + lý do cụ thể + lệnh đã chạy.
