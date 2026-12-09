# Task: dọn nhóm B (anh Long duyệt 09/12) — cache thư mục nhà, ~7,9 GB

<!-- meta
mode=accept-edits
model=
timeout_min=30
risk=R2
approved_by=anh-long
resource=normal
depends_on=disk-dryrun-0812
subagents=no
constitution=
approved_at=2026-12-09T07:45+07:00
map_note=map/du-lieu/o-dia-va-don-dep.md
muc_tieu_cha=M-NEN
write_scope=.agents/runs/disk-apply-b-0912/**
write_scope=/Users/luongthanhvanlong/Library/Caches/BraveSoftware
write_scope=/Users/luongthanhvanlong/Library/Caches/com.vng.zalo.ShipIt
write_scope=/Users/luongthanhvanlong/Library/Caches/@deepseek-aidsh-desktop-updater
write_scope=/Users/luongthanhvanlong/Library/Caches/com.anthropic.claudefordesktop.ShipIt
write_scope=/Users/luongthanhvanlong/Library/Caches/com.intsig.CamScannerDesktop.ShipIt
write_scope=/Users/luongthanhvanlong/Library/Caches/Homebrew
write_scope=/Users/luongthanhvanlong/.cache/uv
write_scope=/Users/luongthanhvanlong/.cache/huggingface
write_scope=/Users/luongthanhvanlong/.cache/hyperframes
write_scope=/Users/luongthanhvanlong/.cache/vieneu-local
write_scope=/Users/luongthanhvanlong/.npm/_cacache
qc=test -s .agents/runs/disk-apply-b-0912/deleted.txt && test $(grep -c . .agents/runs/disk-apply-b-0912/deleted.txt) -ge 11
qc=test -d /Users/luongthanhvanlong/Library/Caches/ms-playwright && test -d "/Users/luongthanhvanlong/Movies/CapCut/User Data" && test -d work/2026-12-01-minimal-nang-cao && test -d skills/minimal-talking-head
qc=n=0; for d in BraveSoftware com.vng.zalo.ShipIt @deepseek-aidsh-desktop-updater com.anthropic.claudefordesktop.ShipIt com.intsig.CamScannerDesktop.ShipIt Homebrew; do s=$(du -sk "/Users/luongthanhvanlong/Library/Caches/$d" 2>/dev/null | cut -f1); n=$((n+${s:-0})); done; for d in uv huggingface hyperframes vieneu-local; do s=$(du -sk "/Users/luongthanhvanlong/.cache/$d" 2>/dev/null | cut -f1); n=$((n+${s:-0})); done; echo "con lai $n KB"; test $n -lt 1500000
-->

## Mục tiêu
Anh Long duyệt "nhóm B" trong `.agents/runs/disk-dryrun-0812/de-xuat.md`. Ổ còn ~3,6 GB, gấp. Xoá NỘI DUNG đúng 11 thư mục cache dưới, không gì khác.

## Danh sách (xoá nội dung bên trong, giữ thư mục rỗng)
1. `~/Library/Caches/BraveSoftware`
2. `~/Library/Caches/com.vng.zalo.ShipIt`
3. `~/Library/Caches/@deepseek-aidsh-desktop-updater`
4. `~/Library/Caches/com.anthropic.claudefordesktop.ShipIt`
5. `~/Library/Caches/com.intsig.CamScannerDesktop.ShipIt`
6. `~/Library/Caches/Homebrew` (dùng `brew cleanup -s --prune=all` nếu chạy được, không thì xoá nội dung)
7. `~/.cache/uv` (ưu tiên `uv cache clean` nếu có lệnh uv)
8. `~/.cache/huggingface`
9. `~/.cache/hyperframes`
10. `~/.cache/vieneu-local`
11. `~/.npm/_cacache` (ưu tiên `npm cache clean --force`)

## Trước mỗi mục
- `/usr/sbin/lsof +D <dir>` có tiến trình giữ file → BỎ QUA mục đó, ghi tên tiến trình. (Brave/Zalo đang mở thì chỉ bỏ file bị giữ là được; nếu lsof +D quá chậm > 60 s thì bỏ qua mục, ghi lý do.)
- `test -L` là symlink → bỏ qua. `realpath` phải đúng đường dẫn đã liệt kê.

## Cấm
- KHÔNG đụng: `~/Library/Caches/ms-playwright` (trình duyệt nghiệm thu), `~/Movies/CapCut/**` (có thể là bản nháp của anh), `~/.dsh`, `~/mth-env`, `~/.agentvid`, `~/.framejam`, `~/.gemini`, `~/output`, `~/Downloads`, mọi thứ trong workspace.
- Không glob rộng (`rm -rf ~/Library/Caches/*`); gõ đúng từng đường dẫn trong ngoặc kép. Không tắt/mở app. Không `launchctl`.

## Ghi kết quả
- `.agents/runs/disk-apply-b-0912/deleted.txt`: mỗi mục 1 dòng `<đường dẫn>\t<du -sk trước>\t<du -sk sau>\t<đã xoá|bỏ qua: lý do>` (đủ 11 dòng).
- RESULT.md: `df -k /` trước/sau (cột Available).
