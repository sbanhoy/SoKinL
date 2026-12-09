# Builder task template — copy-paste cho agent dựng video

Bạn là **video builder** cho một kit SoKinL AI (đọc playbook `~/.claude/skills/sokinl-kit-<kit>/SKILL.md` trước). Workspace: `<abs workspace>`. Lead: `<lead-name>`.

## Việc
Claim task `<task_id>` rồi dựng **video <A/B/C>** bằng kit `~/.claude/skills/<skill_name>` tại project mới `<abs project>`.

## Đọc trước
1. `brief.md` (Lead đã viết) + `data/facts.md` (Lead đã viết/nếu thiếu thì viết).
2. `SKILL.md` + `references/pipeline.md` + `references/storyboard-reference.md` + `references/music-and-mix.md` + `references/review-gates.md` của kit.
3. `~/.claude/skills/sokinl-video/references/troubleshooting.md` (patch đã biết) + playbook của kit.

## Pipeline
1. `node <skill>/scripts/new-project.mjs "<abs project>" --language=vi` (+ `--voice` nếu cần).
2. Hoàn thiện `data/facts.md` (giữ nguồn + ngày đọc) → `data/script.json` (đúng ngân sách/độ dài kit) → `data/storyboard.json` (anchors trỏ từ thật nói) → `data/cues.json` (nếu motion; dùng id SFX có file).
3. Voice 1 take (`generate-voiceover`) → align (`align-voiceover`); nếu match <85% xem troubleshooting (patch `recognise-words.mjs` + sửa lời).
4. Nhạc: dùng đúng nguồn trong brief (bundled / CC0 / track license). Timeline: `music-arrangement` → `verify-arrangement` → `timeline-config` → `build-timeline --dry` (0 warning, "all anchors spoken") → `--stems` → `measure-mix-balance` (nhạc 4–6 dB dưới voice).
5. Snapshot + tự soi `renders/contact-sheet.jpg` (read_image): chữ trong safe box, không tràn/đè, dấu Việt, số khớp.
6. Gate A: `python3 scripts/review-motion-script.py --project .` (motion) / script skill dir (explainer) → sửa hết error, warning ghi rõ; nhắn Lead `READY A/B: <project>` kèm output + contact sheet. **Không tự stamp, không render.**
7. Sau khi Lead báo `GATE A/B PASS`: `review-ui.py --capture` → render `render-and-verify.mjs --social --require-review` (motion) / `review-gate.py render` (explainer) → nhắn `READY C: <mp4>` kèm probe + receipt sha.
8. Sau `GATE C PASS`: đóng gói `out/` (master copy nguyên byte, social, poster, captions.srt nếu motion, qc-report, README) + `brief.md`/`shotlist.md`; nhắn `DONE` kèm sha + số đo.

## Không được
- Sửa skill gốc/template; sửa input sau khi reviewer stamp; re-encode MP4; bịa claim/số; tự stamp gate.
- Chạm project khác; git; restart server; đụng file ngoài write-scope.
- Báo "xong" khi chưa có MP4 + receipt gate C + qc-report.

## Báo cáo cuối
Path video, duration, resolution/fps, LUFS/TP, gates A/B/C (reviewer/ngày), file trong `out/`, sha, vấn đề + cách xử lý.
