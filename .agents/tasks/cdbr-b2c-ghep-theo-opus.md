# Task: B2c GHÉP cơ học theo danh sách clip Opus đã chọn (DSH không được tự đổi clip)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=anh-long-0412
resource=render
depends_on=cdbr-b2b-broll-theo-y
subagents=no
constitution=
approved_at=2026-12-04T20:00+07:00
map_note=khong-doi: bài ghép cơ học, Opus chọn clip
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2c/**
qc=cd work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts && shasum -a 256 -c SHA256SUMS > /dev/null
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2c; test -s $B/preview_540.mp4 && test -s $B/edl.json && test -s $B/nhan_khai.tsv && test -s $B/SOURCES.md && ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $B/preview_540.mp4 | grep -qx '540,960' && ffprobe -v error -show_entries format=duration -of csv=p=0 $B/preview_540.mp4 | awk '{exit !($1>=11.5 && $1<=12.5)}'
qc=K=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts; B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2c; bash $K/kiem_video.sh $B/preview_540.mp4 $B/nhan_khai.tsv /tmp/cdbr-b2c-qc b2c --luat CD4,CD5,CD7,BR1,BR2,BR3,BR4,BR5
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2c; jq -e '.chen | length >= 4' $B/edl.json > /dev/null && for s in s27 s28 s29a s29b; do f=$(jq -r --arg c $s '.chen[]|select(.canh==$c)|.file' $B/edl.json); g=$(jq -r --arg c $s '.[$c].clip' $B/chon-opus.json); test "$(basename $f)" = "$(basename $g)" || exit 1; done
-->

## Mục tiêu
Ghép bản xem nhanh 540p 12 s (giây 58-70 của bản v6 bare), thay hình ba vế bằng đúng clip và đoạn trong `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2c/chon-opus.json` (Opus đã chọn theo ý câu; anh Long chốt DSH không quyết phần thẩm mỹ). DSH KHÔNG đổi clip, KHÔNG đổi in/out, KHÔNG thay thế khi thấy "đẹp hơn". Mọi chỗ không ghép được đúng như file thì ghi `blocked` rồi dừng, không tự xoay xở.

## Input
- `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2c/chon-opus.json` (s27, s28, s29a, s29b: clip, in, out; đường clip tính từ `chay/b2b/`).
- Quy trình và lệnh ghép tham khảo `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2b/dung.sh`, luật `02-luat-cho-dsh.md`. Mốc bản xem nhanh: aroll 0-4,60 · s27 4,60-6,20 · s28 6,20-7,73 · s29a 7,73-9,10 · s29b 9,10-10,47 · aroll 10,47-12,00; chèn 0,6-1,6 s mỗi cái; cắt cứng; giữ tiếng A-roll.

## Việc phải làm
1. Đọc `chon-opus.json`; ghi `b2c/edl.json` đúng `{"nguon","t0":58.0,"t1":70.0,"chen":[{"canh","file","in","out","tai","den"}],"blocked":[]}`, `canh` là s27|s28|s29a|s29b.
2. Ghép `b2c/preview_540.mp4` 540×960, 30 fps, một lệnh ffmpeg mỗi lúc. Điểm vào/ra đúng `in/out` của Opus (sai số ≤ 1 khung); chỗ vượt độ dài clip thì ghi `blocked`.
3. `b2c/nhan_khai.tsv` (t0 t1 nhan ma, `broll` cho mỗi chèn), `b2c/SOURCES.md` một dòng mỗi clip (tên file, URL, license, tác giả, ngày; lấy từ `chay/b2b/SOURCES.md`).
4. `b2c/KET-LUAN.md` ≤ 10 dòng: kết quả `kiem_video.sh` và các chỗ lệch. KHÔNG có mục tự duyệt M3 ở bài này; không nhận xét hay thẩm mỹ.

## Acceptance
- [ ] 4 chèn khớp đúng clip và đoạn trong `chon-opus.json`; bản xem nhanh 540×960, 11,5-12,5 s, có tiếng; 8 luật CD4, CD5, CD7, BR1-BR5 đạt.

## Ràng buộc
- Không sửa `scripts/`, bộ kiểm, `skills/`; không gọi mạng, không gọi M3; chỉ file trong `write_scope`.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro.
