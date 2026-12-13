# PHIEU-PRO-05: K9 đỏ ở mth3ban-pro-p1b3b, xét lại nguồn đối chiếu

- Giao: chỉ huy, 12/12/2026. Bậc R1. write_scope: `work/2026-12-08-mth-3ban/pro/qc/**`, `pro/**`, phiếu DSH trong `.agents/tasks/mth3ban-pro-*`.
- Kết quả: `.agents/runs/mth3ban-pro-p1b3b/RESULT.md`: qc 10/11, chỉ K9 chỗ nối đỏ (5/6 nối khớp 0,54–0,70 < 0,80). Video: 122,40 s, −14,0 LUFS, tp −1,5, mép không thiếu chữ, khớp toàn bài 0,90. Chưa nghiệm thu bằng tai.
- DSH nói K9 đỏ vì K9 so với `transcript_prompt.json` có chữ ma («24»/«khuya» chồng, «Group», «người»…). Chỉ huy CHƯA kiểm điều này.

## Việc
1. Kiểm khẳng định của DSH: đối chiếu 6 nối với **lời gốc `nguon/transcript.txt`** và với whisper large-v3 không prompt trên chính `preprocessed_9x16.mp4` (công cụ chung `qc/nghe_whisper.py`). Chỉ rõ nối nào thật sự đứt câu, nối nào chỉ là chữ ma của nguồn đối chiếu.
2. Nếu K9 đo sai nguồn: sửa K9 (nguồn đối chiếu = lời duyệt trong keep v3 + whisper không prompt trên bản cắt), ghi lý do. Nếu nối đứt thật (A1→A2, A3b→A4 nghi nhất): sửa keep và phiếu cắt lại. Không nới ngưỡng 0,80.
3. Chạy lại qc trên bản hiện có; báo chỉ huy ở `.agents/inbox/claude/TU-PRO-*.md`. Chỉ huy sẽ chạy lại độc lập. Xong thì làm P1c → P2.
