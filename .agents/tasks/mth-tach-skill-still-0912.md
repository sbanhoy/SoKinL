# Task: thử xuất 1 ảnh tĩnh minimal với JOB_DIR (kiểm tách skill / hàng dựng)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-09T19:30+07:00
map_note=khong-doi: chi chay thu, chi huy sua map
muc_tieu_cha=M-NEN
write_scope=work/2026-12-09-tach-skill-thu/**
qc=test -s "$WS/work/2026-12-09-tach-skill-thu/remotion/out/gu/TypeSpecimen-f0.png"
qc=test -f "$WS/work/2026-12-09-tach-skill-thu/moc"
qc=bash -c 'cd "$WS" && [ -z "$(find skills/minimal-talking-head -path "*/node_modules" -prune -o -type f -newer work/2026-12-09-tach-skill-thu/moc -print)" ]'
-->

## Mục tiêu
Chứng minh mã Remotion của skill `minimal-talking-head` ghi đầu ra vào thư mục job, KHÔNG ghi gì vào `skills/minimal-talking-head/` (trừ cache trong `node_modules`). Đây là ảnh tĩnh (renderStill), không phải video.

## Việc phải làm (đúng thứ tự, không sửa file nào trong skill)
1. `mkdir -p "$WS/work/2026-12-09-tach-skill-thu" && touch "$WS/work/2026-12-09-tach-skill-thu/moc" && sleep 2`
2. Kiểm không có tiến trình Remotion/ffmpeg khác đang chạy (`pgrep -fl remotion; pgrep -fl ffmpeg`); có thì chờ, quá 10 phút thì dừng báo.
3. Chạy (một lệnh, nguyên văn):
   `cd "$WS/skills/minimal-talking-head/remotion" && export PATH=/opt/homebrew/bin:$PATH && export JOB_DIR=work/2026-12-09-tach-skill-thu && . ../render/job_env.sh && perl -e 'alarm 600; exec @ARGV' node src/gu/stills.mjs TypeSpecimen:0 > "$JL/stills-thu.log" 2>&1; echo "exit=$?" >> "$JL/stills-thu.log"`
4. Chạy lệnh qc thứ 3 ở meta, ghi kết quả (danh sách file nếu có) vào RESULT.
5. Lỗi thì KHÔNG tự sửa mã skill; chép 20 dòng cuối log vào RESULT, dừng.

## Acceptance (đo được)
- [ ] `work/2026-12-09-tach-skill-thu/remotion/out/gu/TypeSpecimen-f0.png` > 0 byte
- [ ] `find skills/minimal-talking-head -newer moc` (bỏ node_modules) = rỗng
- [ ] Không đụng file ngoài `write_scope`
