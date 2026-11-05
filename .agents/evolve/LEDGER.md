# LEDGER — sổ tiến hoá harness của DSH (append-only)

Quy ước: 1 dòng/cycle, mới nhất ở dưới. Ghi bằng `bash tools/evolve.sh ledger <cycle> "<mutant 1 dòng>"`.
Không sửa/xoá dòng cũ. Revert thì thêm dòng mới ghi `REVERT <cycle lý do>`.

| ngày | cycle | mutant | verdict |
|---|---|---|---|
| 2026-11-03 | 2026-11-03-plan-cong-chan-plan-no | thêm plan-gate chặn handoff khi plan mở còn ô chưa tick/thiếu .progress.md | A  qc=0.000 first_try=0.000 tokens=0 min |
| 2026-11-04 | 2026-11-04-kiem-tra-3 | mutant hook góc khác + preset nhịp mạnh (viral A=21 B=21, motion A=14 B=21, verdict 2026-11-04 22:22) | A  qc=0.667 first_try=0.000 tokens=0 min |
| 2026-11-05 | 2026-11-05-editorial-qa-gate | cổng qa_check bắt buộc trước khi giao (probe 1/3, chưa đủ để ADOPT) | (chưa verdict) |
| 2026-11-05 | 2026-11-05-evolve-video-so-dung | sửa đường ghi sổ EVOLVE (cycleId thay slug, bỏ metric viral sai định dạng, đọc verdict theo nội dung; ledger lấy đúng dòng verdict) | ADOPT — được phép sửa artifact, |
