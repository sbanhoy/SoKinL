# Task: Package tech-brief (out/ byte-identical)

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=20
risk=normal
approved_by=lead
approved_at=2026-10-23T14:20+07:00
write_scope=test5-tech-brief-9x16/out/**
write_scope=test5-tech-brief-9x16/renders/**
write_scope=test5-tech-brief-9x16/review/**
qc=test -f test5-tech-brief-9x16/out/master-9x16.mp4
qc=test -f test5-tech-brief-9x16/out/master-9x16-social.mp4
qc=test -f test5-tech-brief-9x16/out/poster.jpg
qc=test -f test5-tech-brief-9x16/out/captions.srt
qc=test -f test5-tech-brief-9x16/out/qc-report.txt
qc=test -f test5-tech-brief-9x16/out/README.md
qc=node -e "const c=require('child_process');const sha=c.execSync('shasum -a 256 test5-tech-brief-9x16/out/master-9x16.mp4').toString().slice(0,64);const g=require('./test5-tech-brief-9x16/review/gates.json');process.exit(sha===g.C.artifactSha?0:1)"
-->

## Mục tiêu
Đóng gói `test5-tech-brief-9x16/out/` chuẩn kit tech-brief. Gate A/B/C đã PASS (C stamp reviewer `lead-reviewer`, artifactSha `fc542950c5d917720554e042583714a193440d003eba2d4d072cb780938f48ac`). Master **copy nguyên byte** từ `renders/sokinl-ai.mp4` (không re-encode), social từ `renders/sokinl-ai-social.mp4`.

## Việc phải làm
1. Kiểm tra `review/gates.json`: A/B/C đều `pass`; artifactSha C khớp sha256 `renders/sokinl-ai.mp4`. Nếu không khớp → dừng, báo BLOCKED.
2. `mkdir -p test5-tech-brief-9x16/out`; copy master + social **nguyên byte**:
   - `out/master-9x16.mp4` ← `renders/sokinl-ai.mp4`
   - `out/master-9x16-social.mp4` ← `renders/sokinl-ai-social.mp4`
3. `out/poster.jpg` = frame hook mạnh: `ffmpeg -v error -y -ss 4.2 -i renders/sokinl-ai.mp4 -frames:v 1 -q:v 2 out/poster.jpg` (1080×1920).
4. `out/captions.srt`: nếu thiếu `scripts-local/gen-srt.py` thì copy từ `~/.claude/skills/sokinl-video/scripts/gen-srt.py` rồi chạy `python scripts-local/gen-srt.py .`; đảm bảo cue đầu `00:00:00,000`.
5. `out/qc-report.txt`: ghi probe (1080x1920/30fps/86s), ebur128 (I −14.2 LUFS, TP −2.2), blackdetect 0, gates A/B/C pass (reviewer + timestamp), mix balance (chạy `python scripts/measure-mix-balance.py .`), license assets.
6. `out/README.md`: spec; nguồn asset: screenshot `assets/shots/wfa-press.png` từ Wi-Fi Alliance press release 08/01/2024 + Wikipedia Wi-Fi 7 (ghi credit rõ), fonts OFL, music/SFX CC0; reviewer ≠ builder; lệnh tái tạo; ghi chú screenshot chỉ dùng minh hoạ tin cậy, không sửa nội dung.
7. Không sửa input (index/data/theme/scenes), không re-encode master; giữ render lock free; không đụng project khác.

## Acceptance (đo được)
- [ ] 6 file `out/` tồn tại; master sha == `gates.json` C.artifactSha == sha `renders/sokinl-ai.mp4`.
- [ ] SRT cue đầu `00:00:00,000`; poster 1080×1920.
- [ ] Tất cả `qc=` pass; không ghi ngoài `write_scope`.

## Báo cáo cần có
- DONE PACKAGE: file list + size, sha master, kết quả gates, SRT cue count, poster frame time; rủi ro/ghi chú license.
