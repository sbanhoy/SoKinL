# Task: Audit toàn bộ artifact video/kit (option 3)

<!-- meta
mode=yolo
role=summarize
timeout_min=15
risk=low
approved_by=lead
write_scope=.agents/reports/**
qc=test -s .agents/reports/AUDIT-1030.md
qc=test $(grep -c '^| ' .agents/reports/AUDIT-1030.md) -ge 10
-->

## Mục tiêu
Biết chính xác workspace đang có gì chạy được, cái gì hỏng/thiếu, để chốt việc tiếp theo.
Chỉ ĐỌC + chạy lệnh kiểm tra; không render, không sửa code, không xoá gì.

## Việc phải làm
1. Liệt kê các thư mục project video ở gốc workspace (thư mục có `out/` hoặc `src/` hoặc `brief.md`).
   Với mỗi project ghi: có `out/master-9x16.mp4`? có `out/poster.jpg`? có `out/captions.srt`?
   có `out/qc-report.txt`? dung lượng mp4 (MB) và thời lượng (dùng `ffprobe` nếu có file).
2. Kiểm tra `video-lib/forge/`: `bash video-lib/forge/build.sh` (nếu chạy < 60s) rồi ghi số file
   sinh ra (bed/sfx/icon) và có khớp `video-lib/forge/CATALOG.md` không.
3. Kiểm tra 9 kit SoKinL: kit nào có playbook (`~/.claude/skills/sokinl-kit-*/SKILL.md`) và kit nào
   trong lộ trình 20 slot (`.agents/state/kit-roadmap.md`) còn trống.
4. Chạy `bash tools/verify-tasks.sh 2>/dev/null | tail -20` (nếu có) và ghi PASS/FAIL.
5. Viết `.agents/reports/AUDIT-1030.md`:
   - Bảng markdown ≥ 10 dòng `| ... |`: `| project | mp4 | poster | srt | qc | MB | giây | ghi chú |`
   - Mục "Kit & lộ trình": kit có playbook / slot trống.
   - Mục "5 việc nên làm tiếp" xếp theo (a) rẻ trước, (b) chặn việc khác, (c) đang hỏng.
   - Mục "Rủi ro": file thiếu, kit lệch catalog, gì cần anh Long quyết.

## Acceptance
- [ ] `.agents/reports/AUDIT-1030.md` tồn tại, có bảng ≥ 10 dòng bắt đầu bằng `| `
- [ ] qc pass
- [ ] RESULT ≤ 20 dòng, nêu 3 con số: số project, số project thiếu mp4, số kit thiếu playbook
