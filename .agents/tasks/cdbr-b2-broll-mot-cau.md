# Task: B2 lấp 3 cảnh B-roll của một câu bằng clip thật, cắt cứng (giáo trình cdbr, PHIẾU NHÁP)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=anh-long-0112
resource=render
depends_on=cdbr-b0-chan-doan
subagents=no
constitution=
approved_at=2026-12-01T16:28+07:00
map_note=khong-doi: bài luyện DSH, không đổi hệ thống
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2/**
qc=cd work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts && shasum -a 256 -c SHA256SUMS > /dev/null
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2; test -s $B/preview_540.mp4 && test -s $B/edl.json && test -s $B/nhan_khai.tsv && test -s $B/SOURCES.md && test -s $B/luoi.jpg
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2; ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 $B/preview_540.mp4 | grep -qx '540,960' && ffprobe -v error -show_entries format=duration -of csv=p=0 $B/preview_540.mp4 | awk '{exit !($1>=11.5 && $1<=12.5)}' && ffprobe -v error -select_streams a -show_entries stream=codec_type -of csv=p=0 $B/preview_540.mp4 | grep -q audio
qc=K=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts; B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2; bash $K/kiem_video.sh $B/preview_540.mp4 $B/nhan_khai.tsv /tmp/cdbr-b2-qc b2 --luat CD4,CD5,CD7,BR1,BR2,BR3,BR4,BR5
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2; jq -e '.chen | length >= 3' $B/edl.json > /dev/null && test "$(awk -F'\t' '$3=="broll"' $B/nhan_khai.tsv | wc -l)" -eq "$(jq '.chen | length' $B/edl.json)"
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2; jq -r '.chen[].file' $B/edl.json | sort -u | while read -r f; do grep -q "$(basename "$f")" $B/SOURCES.md || echo THIEU; done | grep -c THIEU | grep -qx 0
qc=B=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/chay/b2; ls $B/tu-duyet/vong*.json > /dev/null && jq -e '.ok == true and .model == "MiniMaxAI/MiniMax-M3" and (.usage.prompt_tokens > 0)' $(ls $B/tu-duyet/vong*.json | tail -1) > /dev/null && test "$(grep -c '"caller":"tu-duyet-m3"' .agents/state/llm-usage.jsonl)" -ge "$(ls $B/tu-duyet/vong*.json | wc -l)"
-->

## Mục tiêu
Trong 12 s người nói (bare v6, giây 58-70), ba vế đã khai B-roll nhưng v4 vẫn để mặt người nói. Thay hình ở ba vế đó bằng clip thật đúng việc, cắt cứng, giữ nguyên tiếng, ra bản xem nhanh 540p đạt luật máy.

## Vũ khí bắt buộc
Đọc `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/02-luat-cho-dsh.md` (luật CD4, CD5, CD7, BR1-BR5 và mục 3). Không dùng Power Bundle GSAP (dựng bằng ffmpeg).

## Input
- A-roll + tiếng: `work/2026-11-30-mth-luot3-kin/video/visual_render_1080p.v6.bare.mp4`, đoạn 58,0-70,0 s.
- Ba vế khai B-roll (giây trong đoạn = giây bản dựng − 58): s27 4,60-6,20 "chưa trả đủ" (ví không đủ tiền); s28 6,20-7,73 "trả nhiều nhất" (tiền thật rời tay); s29 7,73-10,47 "ngưng quẹt" (hành động dứt khoát với thẻ).
- Clip có sẵn (chỉ đọc): `work/2026-11-30-mth-luot3-kin/broll/pexels/vd1_vi_35072497.mp4` (Pexels 35072497), `vd3_the_6956640.mp4` (Pexels 6956640). Clip tiền mặt cho s28: tự tìm trên Pexels (miễn phí, không đăng nhập); không tìm được thì ghi `"blocked"` trong `edl.json`, KHÔNG lấp bằng người nói.

## Việc phải làm
1. Xem khung từng clip bằng `luoi_khung.py --doan 0:<độ dài>:0.5` trước khi chọn đoạn; chọn đoạn có hành động nhận ra ngay từ giây đầu.
2. Mỗi chèn dài 0,6-1,6 s; vế dài hơn 2 s thì chẻ thành 2 clip. Clip đứng im thì thêm đẩy máy 3-5 % trong 1,2 s.
3. Ghép bằng ffmpeg: hình clip thay hình người nói ở đúng các vế, tiếng giữ của A-roll, cắt cứng (không nhoè, không hoà tan), 540×960, 30 khung/giây → `b2/preview_540.mp4`.
4. Ghi `b2/edl.json`: `{"nguon": "<bare v6>", "t0": 58.0, "t1": 70.0, "chen": [{"canh": "s27", "file": "<đường dẫn clip>", "in": 1.2, "out": 2.3, "tai": 4.6, "den": 5.7}], "blocked": []}`; `b2/nhan_khai.tsv` (dòng đầu `t0 t1 nhan ma`, mỗi chèn một dòng `broll`, phần còn lại `aroll`, giây theo bản xem nhanh); `b2/SOURCES.md` một dòng mỗi clip (tên file · URL · license · tác giả · ngày); `b2/luoi.jpg` = `luoi_khung.py --luc` ở giữa mỗi chèn.
5. **Tự duyệt bằng MiniMax M3** (`03-giao-trinh.md` mục 6): sau khi có `preview_540.mp4`, `luoi_khung.py` ra lưới (cạnh dài ≥ 2400 px, ≤ 15 ô một hàng, ≤ 2 hàng), rồi `node work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/tu_duyet_m3.mjs --anh <lưới> --luat <luật CD4,CD5,CD7,BR1-BR5 trích từ 02> --ra b2/tu-duyet/vong<N>.json --hop-le "<nhãn thật>"`. Sửa theo `sua[]`, tối đa 3 vòng; vòng cuối còn `TRUOT` thì `status=blocked`. Mã thoát 2 (M3 bịa nhãn) thì gọi lại, không dùng kết quả đó.

## Acceptance (đo được)
- [ ] `kiem_video.sh` PASS 8 luật CD4, CD5, CD7, BR1, BR2, BR3, BR4, BR5 trên bản xem nhanh.
- [ ] ≥ 3 chèn; số dòng `broll` trong nhãn khai bằng số chèn; mọi clip có dòng SOURCES.
- [ ] `b2/tu-duyet/vong<N>.json` có mặt, vòng cuối `ok=true` và `tong` khác `TRUOT` (hoặc `status=blocked`); số vòng ≤ 3.
- [ ] Bản xem nhanh 540×960, 11,5-12,5 s, có tiếng. Không đụng file ngoài `write_scope`.

## Ràng buộc
- Không sửa bộ kiểm; không ghi vào `skills/` (AGENTS §16) hay `work/2026-11-30-mth-luot3-kin/`.
- Một lệnh ffmpeg mỗi lúc, giữ khoá render; không render 1080p.
- Lỗi ffmpeg 2 lần liền thì dừng, ghi log, báo.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do; không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
