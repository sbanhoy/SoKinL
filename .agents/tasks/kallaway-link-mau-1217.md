# Task: chọn 2–3 link video đẹp của Kallaway làm tư liệu so sánh cho Gem

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=25
risk=R0
approved_by=chi-huy
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-17T11:40+07:00
map_note=khong-doi: chỉ tra cứu link tham khảo, không đổi hệ thống
muc_tieu_cha=M1208-TAP1
write_scope=work/2026-12-17-gem/kallaway-mau/**
write_scope=.agents/runs/kallaway-link-mau-1217/**
qc=D="$PWD/work/2026-12-17-gem/kallaway-mau"; python3 -c "import json,sys;L=json.load(open('$D/links.json'));print(len(L));sys.exit(0 if 2<=len(L)<=3 else 1)"
qc=D="$PWD/work/2026-12-17-gem/kallaway-mau"; python3 -c "import json,subprocess,sys;L=json.load(open('$D/links.json'));bad=[]
for x in L:
  r=subprocess.run(['yt-dlp','--skip-download','--print','%(uploader_id)s|%(channel)s|%(duration)s',x['url']],capture_output=True,text=True,timeout=90);o=r.stdout.strip().lower();print(x['url'],o)
  if r.returncode or 'kallaway' not in o: bad.append(x['url'])
sys.exit(1 if bad else 0)"
qc=D="$PWD/work/2026-12-17-gem/kallaway-mau"; python3 -c "import json,os,sys;L=json.load(open('$D/links.json'));m=[x['id'] for x in L if not os.path.getsize('$D/luoi-%s.jpg'%x['id'])];sys.exit(1 if m else 0)"
-->

## Mục tiêu
Anh Long cần 2–3 link video **đẹp** của tác giả Kallaway (YouTube `@kallaway`) để Gem lấy làm tư liệu so sánh theme/bố cục với bản v2 `vid1214.v2-kallaway.mp4`. Chỉ tra cứu + trích khung, không tải bản nặng giữ lại.

## Input
- Kênh: `https://www.youtube.com/@kallaway/shorts` (ưu tiên Shorts dọc 9:16).
- Tư liệu cũ (chỉ đọc, được dùng lại): `work/2026-11-30-tham-khao-kallaway/` (`so_lieu.json`, `tong_hop.json`, `the-phan-loai.md`, `reels*/`).

## Việc phải làm
1. Liệt kê ~30 Shorts mới nhất bằng `yt-dlp --flat-playlist --print "%(id)s|%(title)s|%(view_count)s|%(duration)s" <kênh>/shorts`.
2. Lọc: dọc, 30–120 s, kiểu **nói vào máy + đồ hoạ minh hoạ** (không phải clip phỏng vấn, không meme thuần). Xếp theo `view_count`, lấy 6 ứng viên cao nhất.
3. Mỗi ứng viên: lấy bản thấp (≤ 480p) vào `.agents/runs/kallaway-link-mau-1217/tmp/`, trích lưới 1 khung/3 s (ffmpeg `fps=1/3,scale=270:-1,tile=6x4`) ra `work/2026-12-17-gem/kallaway-mau/luoi-<id>.jpg`. Xong thì **xoá mp4 tạm**.
4. Chọn 2–3 video có đồ hoạ rõ nhất, nhiều cảnh khác nhau (thẻ, chữ nhấn, khung mặt + B-roll), ưu tiên khác nhau về bảng màu. Xoá lưới của ứng viên không chọn.
5. Ghi `links.json`: mảng `{id, url, title, views, duration_s, upload_date, ly_do}` (`ly_do` 1 câu, tả thứ nhìn thấy trên lưới: nền màu gì, chữ nhấn kiểu gì, khung mặt thế nào). Ghi `LINKS.md` dạng bảng cho người đọc.

## Acceptance (đo được)
- [ ] `links.json` có 2–3 mục; mỗi URL `yt-dlp` trả uploader/channel chứa `kallaway`.
- [ ] Mỗi mục có `luoi-<id>.jpg` không rỗng.
- [ ] Không còn mp4 trong `write_scope`.
- [ ] Mọi `qc=` xanh; không ghi ngoài `write_scope`.

## Ràng buộc
- Không đánh giá gu ngoài mô tả thứ nhìn thấy; không sửa file nào khác. YouTube chặn (403) → thử `--extractor-args youtube:player_client=web_safari`, vẫn chặn thì dừng, ghi RESULT, không lấy link chưa kiểm.

## Lệch spec
- Ghi từng dòng, hoặc chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
