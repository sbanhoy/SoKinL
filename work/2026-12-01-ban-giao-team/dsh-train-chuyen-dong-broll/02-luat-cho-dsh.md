# Luật chuyển động + B-roll cho DSH (BẢN NHÁP, chờ anh duyệt)

Bản nháp để chỉ huy chép vào skill sau khi anh duyệt; em không ghi vào `skills/`. Mỗi luật là một mệnh đề đo được bằng script trong `scripts/`. Ngưỡng máy lấy từ đo 10 video chuẩn (A = P06-P11, Bs = 4 reel Arthur Brooks có dựng hình): cả 10 đạt 13/13, l1v3 đạt 12/13, v4 đạt 1/13 (`do-duoc/kiem-luat.tsv`). Phần nào là gu thì ghi "cần Opus/anh", không đặt ngưỡng.

## 1. Chạy bộ đo trên một video

```
K=work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts   # DSH chỉ đọc, khoá bằng SHA256SUMS
bash $K/kiem_video.sh <video.mp4> <scene_manifest.json | -> <thư mục ra> <tag>
```

`kiem_video.sh` chạy lần lượt `nhan.py` → `do_cat.py` → `do_broll.py` → `do_cat.py --nhan` → `do_chuyen_dong.py --dau` → `kiem_luat.py`, in PASS/FAIL từng luật, exit 1 nếu có luật trượt. Một video 75 s mất ~25 s. Muốn nhìn bằng mắt: `luoi_khung.py --luc <các giây>`.

## 2. Luật đo bằng máy

| Mã | Mệnh đề (luật) | Ngưỡng máy | Đo ở | Xấu | Tốt |
|---|---|---|---|---|---|
| CD1 | Hình đổi thật thường xuyên: không để một hình đứng quá lâu chỉ vì lời chưa hết | ≥ 28 điểm cắt/phút (đích 35-50) | `do_cat` `cat_moi_phut` | v4 19,8 | B3 45,3 · P07 38,4 |
| CD2 | Người nói không đứng yên một cỡ khung quá 4,5 s (Rule Book N03) | khối dài nhất ≤ 6,0 s (dung sai máy dò) | `do_cat` `aroll_khoi_dai_nhat` | v4 8,13 s ở 60,33-68,47 | P09 3,93 |
| CD3 | Thẻ đồ hoạ đổi hình sau ~1-2 s; thẻ dài thì phải có vật mới vào (đổi hình thật) | khối thẻ trung vị ≤ 3,4 s | `do_cat` `do-hoa_khoi_trung_vi` | v4 4,1 (thẻ kem 12,53-18,07) | S3 1,17 · P11 0,87 |
| CD4 | Cắt cứng là mặc định; nhoè vào chỉ khi về mặt người nói sau cảnh minh hoạ hoặc đổi người nói | ≥ 60 % điểm cắt là cắt cứng | `do_cat` `ti_le_cat_cung` | v4 4 % · l1v3 25,7 % | P08 90,2 % · B3 72,7 % |
| CD5 | Không dùng nhoè để giả một cú cắt khi hình không đổi | ≤ 3 lần "nhoè tại chỗ" | `do_cat` `so_nhoe_tai_cho`, dòng `su_kien` có `doi_khung=0` | v4 6 lần (7,93 · 19,13 · 27,87 · 62,60 · 64,20 · 65,73 s) | P06 0 |
| CD6 | Đầu người nói ở giữa khung | tâm mặt X 42-55 % (luật SKILL 46-52 %, Haar lệch vài điểm) | `do_chuyen_dong --dau` `dau_x_tv` | v4 56,7 | P09 49,0 |
| CD7 | B-roll phải có chuyển động: người/vật làm việc, máy lia, đẩy máy | ≥ 40 % cửa sổ 0,4 s của hình quay thật có chuyển động | `do_chuyen_dong` nhãn `quay-that` | v4 không có B-roll | P07 82,8 · B3 72,2 |
| BR1 | Có hình quay thật (B-roll, ảnh chụp, film still) xen người nói | ≥ 14 % thời lượng (đích 20-36, Rule Book N01) | `do_broll` `ti_le_quay-that` | v4 0 % | P11 40,7 · B3 34,4 |
| BR2 | Cảnh khai B-roll phải là HÌNH KHÁC người nói (không giữ A-roll tạm) | ≤ 60 % thời lượng khai B-roll bị nhận là mặt người nói, và lưới khung của mọi cảnh BR không có mặt người nói | `do_broll` `khai_broll_ma_la_aroll` + `luoi_khung.py` | v4 100 % (15,74/15,74 s) | l1v3 0 % |
| BR3 | B-roll đủ dày | ≥ 6 clip/phút (đích 10-20) | `do_broll` `clip_moi_phut` | v4 0 · l1v3 8,0 | S1 24,4 · P08 20,5 |
| BR4 | Clip ngắn, đọc trong một nhịp | clip trung vị 0,4-2,0 s (đích ~1 s) | `do_broll` `clip_trung_vi` | l1v3 1,74 (giữ lâu) | P07 0,97 · S3 1,00 |
| BR5 | Cụm B-roll liền không kéo dài | cụm dài nhất ≤ 9 s (đích ≤ 6 s, Rule Book) | `do_broll` `cum_dai_nhat` | | P10 8,8 |
| BR6 | Không để người nói chiếm liền quá lâu | đoạn người nói liền dài nhất ≤ 14,5 s (đích ≤ 8 s) | `do_broll` `aroll_lien_dai_nhat` | v4 21,5 s (51,60-73,07) | B3 7,7 · P09 5,4 |

Hai luật chưa chấm: **CD8** (không clip nào đứng im) bỏ vì chuẩn cũng dùng ảnh tĩnh, film still: S3 có 15 clip đứng im, P09 có 3; **BR8** (độ sáng B-roll 45-120, cả 10 video chuẩn nằm trong khoảng) chờ anh vì trái bổ sung lượt 1 mục D13 "sáng TB 33-45" (l1v3 đo 40,4).

## 3. Luật quy trình (kiểm được, không phải số đo hình)

1. **Không có clip thì báo, không lấp.** Cảnh khai BR mà chưa có clip: ghi `status=blocked` + danh sách cảnh thiếu, KHÔNG dựng A-roll tạm. Kiểm: BR2 + mọi clip khai trong kế hoạch có file trong `write_scope`.
2. **Mỗi clip một dòng `SOURCES.md`** (tên file · URL · license · tác giả · ngày). Kiểm: `grep -c` tên từng file clip trong `SOURCES.md` bằng số clip. Bài học v4: 3 clip Pexels đã tải mà không có dòng nào.
3. **Nộp lưới khung, không nộp lời tả, và tự duyệt bằng MiniMax M3** (anh chốt 01/12). Mỗi cảnh BR một ô ở giây t0 + 0,5 s (`luoi_khung.py --luc`). Sau mỗi bản dựng DSH gọi `scripts/tu_duyet_m3.mjs` với `--hop-le`, tối đa 3 vòng, sửa theo `sua[]`; hết vòng còn `TRUOT` thì `status=blocked`. M3 chỉ cho ý kiến; số đo của `kiem_video.sh` vẫn là cổng, Opus/anh soi vòng cuối phần gu. Chi tiết và quy tắc lưới: `03-giao-trinh.md` mục 6.
4. **Kiểm mù khớp nghĩa** (cho "nhận ra hành động trong 1 giây"). Một phiên DSH khác, không đọc kế hoạch, xem khung t0 + 0,5 s của từng clip và chọn 1 trong 4 từ khoá (1 đúng, 3 nhiễu do chỉ huy soạn, đáp án để ngoài workspace). Đạt khi chọn đúng ≥ 80 % clip; chấm bằng `jq` so đáp án. Máy chỉ chấm đúng/sai, còn bộ từ nhiễu do người soạn.

## 4. Phần là gu: cần Opus/anh, DSH không tự quyết

- **Bám chuẩn nào cho từng video.** A và Bs khác nhau ở ba chỗ: chữ trên B-roll (A chữ NHỎ "để hình nói"; Bs chữ serif LỚN giữa khung, B3 giây 13 "painful", 23 "rejected."); đồ hoạ chỉ dẫn (A 10/60 cảnh B-roll; Bs gần như không); thẻ minh hoạ (A 6 % thời lượng; Bs 56 %: thẻ xanh nét vẽ, trang trắng sơ đồ, ảnh khắc).
- **Chọn clip đúng tâm trạng, góc máy lạ** (Rule Book 3.3: anh ghi "góc quay" 5 lần; P07-A14 20,03-22,80 s "đúng tâm trạng"). Máy chỉ chặn sàn (CD7, BR4, kiểm mù), không chấm được cái hay.
- **Tông và độ sáng B-roll** (BR8) và **thiết kế thẻ đồ hoạ** (vật nói đúng nghĩa, chiều sâu): DSH làm thẻ chữ phẳng thì bị chấm 2/5 (SKILL §2).
- **Chọn 1-3 chỗ nhoè vào** trong giới hạn CD4/CD5: luật cho trần, còn đặt ở bước ngoặt nào là gu.

## 5. Ví dụ để DSH xem (đường dẫn + giây, mở bằng `luoi_khung.py --luc`)

| Loại | Video | Giây | Xem để thấy |
|---|---|---|---|
| Xấu | v4 `work/2026-11-30-mth-luot3-kin/output/final_master_1080x1920.v4.mp4` | 6,5 · 20 · 63,5 · 66,5 | cảnh khai BR1 mà hình là người nói (BR2) |
| Xấu | v4 | 13 · 15 · 17 | thẻ kem đứng 5,5 s (CD3) |
| Tốt | B3 `work/2026-12-01-minimal-nang-cao/reels/DfXtF3AlbTc.mp4` | 5 · 9 · 11 · 13 · 23 · 25 · 41 | người nói xen film still, thẻ xanh nét vẽ, footage có người làm việc, mỗi hình ~1 s |
| Tốt | P07 `S/Reference folder/ref_12.mp4` | 17,9-22,8 | cụm B-roll người thật, chữ nhỏ giữ qua điểm cắt (BR1 Rule Book) |
| Tốt | S1 `work/2026-12-01-minimal-nang-cao/reels/DecF6dTMe5S.mp4` | 1,5-25,5 mỗi 3 s | đổi loại hình liên tục: thẻ xanh, trang trắng, footage tối |
