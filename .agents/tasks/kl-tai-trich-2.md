# Task: Tham khảo phong cách Kallaway — PHA 1 (chạy lại sau khi dọn ổ): tải video nguồn + 20 reels, trích khung, lập lưới, đo nhịp
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=100
risk=R1
approved_by=anh-long-3011
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-30T23:15+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-11-30-tham-khao-kallaway/**
qc=K="$PWD/work/2026-11-30-tham-khao-kallaway"; test -s "$K/RESULT_tai.md" && test -s "$K/reels/danh_sach.json" && test -s "$K/so_lieu.json"
qc=K="$PWD/work/2026-11-30-tham-khao-kallaway"; /usr/bin/python3 ~/claude-bridge/checks/check-kl-tai.py "$K"
-->

**Chạy lại:** lần 1 (`.agents/runs/kl-tai-trich/`) dừng đúng luật vì ổ < 5 GB. Điều phối đã dọn (anh duyệt): ổ còn ~42 GB. `K/RESULT_tai.md` cũ → đổi tên `RESULT_tai.v1.md` trước khi ghi.

**Mục đích:** anh Long giao nghiên cứu sâu **17 loại cảnh** trong phong cách Kallaway, theo video phân tích của Joseph (`TxiP5B4TzTU`). Pha này chỉ làm việc máy: tải, trích khung, lập lưới, đo nhịp. Không phân tích nội dung, không gắn nhãn.

**Anh Long đã duyệt tải (30/11):** video nguồn + reels công khai của Kallaway, **chỉ để tham khảo nội bộ**. Không đăng lại, không đưa GitHub, không chép vào video nào.

`K` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-11-30-tham-khao-kallaway`. Công cụ: `/opt/homebrew/bin/{yt-dlp,ffmpeg,ffprobe}`, `/usr/bin/python3`. Mạng chỉ tới youtube.com. **Không** dùng Instagram, không đăng nhập, không dùng cookie trình duyệt. Viết script của em vào `K/scripts/`.

## Việc
0. **Ổ đĩa:** `df -g /` — còn < 5 GB trống thì dừng ngay (ghi `DUNG: ổ đĩa` vào RESULT). Kiểm lại trước mỗi lần tải.
1. **Video nguồn:**
   - Lệnh: `yt-dlp -f 137+140 --merge-output-format mp4 --write-info-json -o "$K/src/TxiP5B4TzTU.%(ext)s" "https://www.youtube.com/watch?v=TxiP5B4TzTU"` (~304 MB).
2. **Chọn 20 reels:**
   - Liệt kê `https://www.youtube.com/@kallaway/shorts` (`--flat-playlist`, lấy 80 mục đầu).
   - Lấy metadata từng mục: `--skip-download --print "%(id)s\t%(upload_date)s\t%(view_count)s\t%(duration)s\t%(title)s"`, `--sleep-requests 2`.
   - Lọc: đăng từ **2026-06-01**, dài ≤ 180 s, xếp theo view giảm dần, lấy **20**. Thiếu thì bù bằng bài mới nhất trước 2026-06-01 cho đủ 20, ghi rõ bài nào là bù.
   - Ghi `K/reels/danh_sach.json`: `{"tieu_chi": "...", "reels": [{"id","title","upload_date","view_count","duration","url","bu": false}]}`.
3. **Tải 20 reels:**
   - Lệnh: `yt-dlp -f "bv*[height<=1920]+ba/b" --merge-output-format mp4 --sleep-interval 3 --max-sleep-interval 6 --download-archive "$K/reels/archive.txt" -o "$K/reels/%(id)s.%(ext)s"`.
   - Lỗi 1 bài thì bỏ qua, ghi lý do; **bị chặn / đòi đăng nhập thì dừng** (ghi `DUNG: <lý do>`), không vượt rào.
4. **Cắt đoạn mỗi reel** (đổi phần tử / đổi cảnh):
   - Lệnh: `ffmpeg -i <reel> -an -vf "select='gt(scene,0.12)',metadata=print:file=<tmp>" -f null -`.
   - Ranh giới = [0, các mốc, độ dài]; gộp đoạn < 0,15 s vào đoạn trước.
   - Ghi `K/frames/<id>/segments.json`: `{"nguong": 0.12, "segments": [{"i","start","end","dur"}]}`.
   - Mỗi đoạn trích 1 khung giữa đoạn, 360×640, JPG → `K/frames/<id>/seg_<iii>.jpg`.
   - Chạy thêm ngưỡng 0,30 (cắt cứng) chỉ để đếm, không trích khung.
5. **Lưới reels:**
   - Mỗi lưới 4 cột × 3 hàng = 12 ô 360×640 (1440×1920).
   - Mỗi ô in số đoạn + giây bắt đầu, góc trên trái, chữ trắng nền đen.
   - Ghi `K/grids/<id>/g<NN>.jpg` + `g<NN>.json` (`{"o": [{"o":1,"seg":i,"start":s,"end":e,"frame":"frames/<id>/seg_iii.jpg"}]}`).
   - JPG ≤ 400 KB (hạ chất lượng nếu cần, không hạ kích thước ô).
6. **Lưới video nguồn** (khung 1080p thu về ô 640×360, in mm:ss góc trên trái; mỗi lưới 3 cột × tối đa 6 hàng, ≤ 400 KB, kèm `.json` map ô → giây):
   - `grids/nguon/co_ban*.jpg`: 2:25–4:13, 1 khung/giây (5 nền tảng).
   - `grids/nguon/loai_NN*.jpg`: 2 khung/giây trong khung giờ dưới đây (đã nới ±1 s). Nhiều hơn 18 khung thì tách `loai_NN_a.jpg`, `loai_NN_b.jpg`…
     | NN | loại | khung giờ |
     |---|---|---|
     | 01 | vật thật | 4:12–4:31 |
     | 02 | iPhone / video | 4:29–4:46 |
     | 03 | nhiều video / vòng tròn | 4:43–4:59 |
     | 04 | danh sách / chương | 4:57–5:11 |
     | 05 | khung kịch bản | 5:09–5:25 |
     | 06 | biểu đồ / số | 5:23–5:36 |
     | 07 | thương hiệu cá nhân | 5:34–5:46 |
     | 08 | Claude / prompt AI | 5:44–6:00 |
     | 09 | chuỗi phần tử | 6:12–6:29 |
     | 10 | UI chọn lựa | 6:27–6:41 |
     | 11 | minh hoạ người dùng | 6:39–6:51 |
     | 12 | não | 6:49–7:02 |
     | 13 | đường tròn liên kết | 7:00–7:12 |
     | 14 | lộ trình đường thẳng | 7:10–7:20 |
     | 15 | lịch | 7:18–7:29 |
     | 16 | minh hoạ nghệ thuật | 7:27–7:43 |
     | 17 | thẻ CTA cuối | 7:41–7:53 |
   - `grids/nguon/ban_dung*.jpg`: 19:33–20:30 (bản dựng mẫu cuối video), 2 khung/giây.
7. **Đo nhịp** → `K/so_lieu.json`: `{"reels": [{"id","dur","n_doan","trung_vi_doan_s","tb_doan_s","doan_moi_giay","cat_cung_0_30","cat_cung_moi_giay"}]}` + dòng tổng (trung vị toàn bộ).
8. Chạy 2 lệnh qc. Bộ kiểm `~/claude-bridge/checks/check-kl-tai.py` của Claude, **không sửa**. FAIL thì sửa sản phẩm, tối đa 2 vòng.

## Nộp
`K/RESULT_tai.md` (≤ 40 dòng):
- số reels tải được + tiêu chí chọn (bù bao nhiêu);
- dung lượng;
- tổng số đoạn, nhịp trung vị;
- lỗi / bỏ qua;
- thời gian;
- `TONG` bộ kiểm.

Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/kl-tai-trich/`.
