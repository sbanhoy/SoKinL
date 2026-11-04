# Task: gate C (xem MP4 đã render) + stamp

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=10
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T13:52+07:00
write_scope=big-canvas-sample-9x16/review/**
qc=cd big-canvas-sample-9x16 && python3 scripts/review-gate.py require --project . --gates A,B,C
-->

## Bối cảnh
`big-canvas-sample-9x16` đã có gate A + B pass (review/gates.json, reviewer `gemini-3.8-flash-high (worker)`). MP4 đã render LẠI bằng `render-and-verify.mjs --require-review` → có `review/render-receipt.json` (điều kiện để stamp gate C). **Bundle đã chuẩn bị sẵn — KHÔNG chạy render, KHÔNG chạy script gate, KHÔNG chạy lệnh nền.**

## Input (đọc trực tiếp)
- `review/gatec/transcript.txt` — 9 mốc frame (hook, 7 scene, outro) + thoại từng scene + 84 caption chunk kèm thời điểm.
- `review/gatec/gateB-approved.txt` — tóm tắt gate B đã duyệt.
- `review/gatec/c01-*.jpg … c09-*.jpg` — frame từ MP4 thật (đọc ảnh).
- `review/ui-review.md`, `review/content-review.md`, `data/storyboard.json`, `data/script.json`.

## Việc phải làm
1. Đọc 9 frame + transcript. Đối chiếu **gate C** (theo `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/references/review-gates.md` mục gate C):
   - frame hook (t=2,0 s) phải đọc được ý chính trong <3 giây;
   - mỗi frame scene phải khớp với thoại scene đó (map hiện đúng nhánh/phần voice nói, không cắt chữ, dấu tiếng Việt nguyên vẹn);
   - frame outro/recap phải là bản đồ đầy đủ + sticky chốt;
   - caption chunk khớp thời điểm thoại (transcript.txt), không lệch/nhảy scene;
   - khớp với những gì **gate B đã duyệt** (không xuất hiện lỗi mới do render).
2. Ghi kết quả vào `review/gatec/gate-c-review.md`: mỗi mục `- [x] ok — <bằng chứng: frame nào, thấy gì>`, hoặc ghi lỗi kèm frame + mô tả nếu thấy sai. Nếu có lỗi blocking: ghi rõ và **không** stamp pass.
3. Stamp:
   ```bash
   cd big-canvas-sample-9x16
   python3 scripts/review-gate.py stamp --project . --gate C --artifact renders/sokinl-ai.mp4 --reviewer "gemini-3.8-flash-high (worker)" --reviewer-kind model --author "lead (DSH)" --verdict pass --notes "<tóm tắt: 9 frame, khớp gate B, caption khớp thoại>"
   ```
4. Verify: `python3 scripts/review-gate.py status --project .` (A/B/C đều pass) và `python3 scripts/review-gate.py require --project . --gates A,B,C` phải exit 0.

## Acceptance
- [ ] `review/gatec/gate-c-review.md` có checklist tick + bằng chứng từng frame.
- [ ] Stamp C tồn tại (artifact = `renders/sokinl-ai.mp4`, reviewer kind model ≠ author).
- [ ] `require --gates A,B,C` exit 0; báo cáo PASS/FAIL + lỗi (nếu có).

## Ràng buộc
- **KHÔNG** render lại, **KHÔNG** sửa `data/**`, `index.html`, `out/**`, `renders/**`, `assets/**`, `sokinl-ai/**`; chỉ ghi `review/**`.
- Không chạy lệnh nền/song song (lần trước worker treo vì chạy `review-ui.py --capture` nền).
- Nếu không mở được ảnh: báo `blocked`, không stamp C.
