# Task: Render tech-brief (READY C, chưa đóng gói)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=30
risk=normal
approved_by=lead
approved_at=2026-10-23T13:47+07:00
write_scope=test5-tech-brief-9x16/renders/**
write_scope=test5-tech-brief-9x16/review/**
write_scope=test5-tech-brief-9x16/snapshots/**
qc=test -f test5-tech-brief-9x16/renders/sokinl-ai.mp4
qc=test -f test5-tech-brief-9x16/renders/sokinl-ai-social.mp4
qc=test -f test5-tech-brief-9x16/review/render-receipt.json
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 test5-tech-brief-9x16/renders/sokinl-ai.mp4 | grep -q '^1080,1920$'
-->

## Mục tiêu
Render và verify video `test5-tech-brief-9x16` (kit tech-brief), xuất master + social, **báo READY C** — KHÔNG đóng gói `out/` (Lead sẽ stamp gate C trước).

## Input
- Project: `test5-tech-brief-9x16/` — đã có gate A/B pass bởi reviewer `lead-reviewer` (stamp trong `review/gates.json`), brand SoKinL AI, không còn AgentVid.
- Lệnh chuẩn: `node scripts/render-and-verify.mjs --social --require-review` (script của kit trong project).

## Việc phải làm
1. Kiểm tra nhanh: `node -e "const g=require('./test5-tech-brief-9x16/review/gates.json');if(g.A.verdict!=='pass'||g.B.verdict!=='pass')process.exit(1)"`.
2. Tạo render lock: `mkdir -p agentvid-kits-2026-10/.claims/render` (nếu đã tồn tại thì dừng, báo BLOCKED). Giữ lock tới khi render xong, sau đó `rmdir agentvid-kits-2026-10/.claims/render`.
3. `cd test5-tech-brief-9x16 && node scripts/render-and-verify.mjs --social --require-review`.
4. Nếu render fail: không sửa nội dung; giữ lock? (nhả lock) và báo lỗi kèm log 20 dòng cuối.
5. **KHÔNG** sửa `index.html`, `data/script.json`, `data/storyboard.json`, `data/timeline.json`, `data/timeline-config.json`, theme/css sau khi đã có stamp A/B.
6. **KHÔNG** tạo `out/` — chỉ để `renders/sokinl-ai.mp4`, `renders/sokinl-ai-social.mp4`, `review/render-receipt.json`.
7. Báo READY C: đường dẫn master/social, receipt sha, probe (1080x1920/30fps/duration), LUFS/TP nếu render-and-verify in ra, danh sách gate đã pass.

## Acceptance (đo được)
- [ ] `renders/sokinl-ai.mp4` + `renders/sokinl-ai-social.mp4` tồn tại; master 1080×1920 30fps.
- [ ] `review/render-receipt.json` tồn tại, `artifactSha` = sha256 master, `inputsSha` = `gates.json` B.dataSha.
- [ ] Tất cả `qc=` pass.
- [ ] Không sửa input A/B; không tạo `out/`; nhả render lock sau khi xong.

## Báo cáo cần có
- READY C + file/sha/probe/LUFS/TP; gate status; xác nhận không sửa inputs, không đóng gói; cảnh báo nếu có.
