# Task: lấy video Brooks chưa soi + tờ khung để Opus chọn video thử hướng dẫn 3.5
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=90
risk=R1
approved_by=anh-long-1512-giao-dsh-bo-sung-kho
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-15T17:10+07:00
map_note=khong-doi: chay script co san bo_sung_yt.py, xuat to khung
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-minimal-nang-cao/reels/**
write_scope=work/2026-12-01-minimal-nang-cao/vong2/loc/**
write_scope=work/2026-12-01-minimal-nang-cao/team/n12-ffprobe.tsv
write_scope=work/2026-12-01-minimal-nang-cao/thu-35/**
qc=python3 -c "import csv,os;W='work/2026-12-01-minimal-nang-cao';r=list(csv.DictReader(open(W+'/thu-35/chon/danh-sach.tsv'),delimiter='\t'));assert len(r)>=7,len(r);[(_ for _ in ()).throw(AssertionError(x['id'])) for x in r if not (os.path.getsize(W+'/reels/'+x['id']+'.mp4')>100000 and os.path.getsize(W+'/thu-35/chon/'+x['id']+'.jpg')>20000)]"
qc=python3 -c "W='work/2026-12-01-minimal-nang-cao/vong2/loc/';d={l.split(chr(9))[0] for l in open(W+'bo-sung-yt.tsv')};ids=[l.split(chr(9))[0].split(chr(92)+'t')[0] for l in open(W+'yt-shorts-1512.tsv') if l.strip()];m=[i for i in ids if i not in d];assert len(ids)>=315 and not m,(len(ids),m[:5])"
qc=! ls work/2026-12-01-minimal-nang-cao/vong2/loc/tmp-yt/*.mp4 2>/dev/null | grep -q .
-->

Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md`. Thư mục gốc dưới đây: `W=work/2026-12-01-minimal-nang-cao`. Việc cơ khí, không chấm phong cách, không gán nhãn cảnh.

## Bối cảnh
Ngày 07/12 `team/scripts/vong/bo_sung_yt.py` đã lọc 315 Shorts của `@drarthurbrooks` (`vong2/loc/bo-sung-yt.tsv`, 22 dòng `vao-kho`). Bảy video `vao-kho` **chưa từng soi**: `_TP6MEGM-Js 8jssje9jicw fIweUN5LoUU ktwKW7mRBX4 l8ekgnw4_E0 poQOOHAcKlA udFt_gyLGKw`. Trong `reels/`, các file `.mp4` của chúng đã bị dọn, chỉ còn `yt_<id>.info.json`.

## Việc
1. **Tải lại 7 video trên** vào `$W/reels/yt_<id>.mp4`. Dùng đúng lệnh tải bản đẹp trong `bo_sung_yt.py` (`uvx yt-dlp -f "bv*[height<=1920][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b" --merge-output-format mp4`), nghỉ 2-5 s giữa các lần tải. KHÔNG ghi đè `info.json` đã có.
2. **Quét Shorts mới:** `uvx yt-dlp --flat-playlist --print "%(id)s\t%(duration)s\t%(title)s" https://www.youtube.com/@drarthurbrooks/shorts > $W/vong2/loc/yt-shorts-1512.tsv`. Rồi chạy `python3 $W/team/scripts/vong/bo_sung_yt.py $W/vong2/loc/yt-shorts-1512.tsv`, chạy nền, log ở `/tmp/mnc-chon35.log`. Script tự bỏ qua id đã có trong `bo-sung-yt.tsv`, nên chỉ những Shorts mới được lọc. Có lỗi 403/429 thì chờ 60 s rồi chạy lại đúng lệnh đó (tối đa 3 lần). Còn lỗi thì ghi vào RESULT, KHÔNG sửa script.
3. **Tờ khung:** mọi video `vao-kho` chưa soi (7 video ở bước 1 cộng các video mới `vao-kho` ở bước 2), mỗi video ra một ảnh `$W/thu-35/chon/yt_<id>.jpg`. Ảnh gồm 12 khung chia đều từ 0,3 s tới `duration − 0,3 s`, lưới 6 cột × 2 hàng, mỗi khung rộng 270 px, góc dưới mỗi khung ghi mốc giây (2 số lẻ), làm bằng ffmpeg.
4. `$W/thu-35/chon/danh-sach.tsv` có header `id	giay	tieu_de	nguon`: `id` = `yt_<id>`, `giay` lấy từ ffprobe, `tieu_de` lấy từ info.json, `nguon` = `cu-chua-soi` hoặc `moi-1512`.
5. Xoá file tạm trong `vong2/loc/tmp-yt/`. Không đụng `vong2/so-phu.json`, hướng dẫn, các script.

## Điều kiện dừng
Không tải được ≥ 4/7 video ở bước 1 (mạng hoặc yt-dlp hỏng) thì dừng, ghi `status: blocked` kèm 3 dòng stderr cuối.

## RESULT.md (≤ 25 dòng)
status · số video tải lại được /7 · số Shorts trong danh sách mới, số `vao-kho` mới · số tờ khung · kết quả từng qc.
