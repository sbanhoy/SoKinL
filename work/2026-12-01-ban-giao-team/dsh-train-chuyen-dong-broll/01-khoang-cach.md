# Khoảng cách v4 lượt 3 ↔ chuẩn: chuyển động và B-roll (01/12/2026)

Opus, nhánh L1. Chỉ phân tích, chưa sửa video hay skill. Số liệu chạy lại bằng `bash scripts/chay_lai.sh` (~2,5 phút, giải mã 180 px), bảng gộp `do-duoc/tong-hop.tsv`.

## 0. Chuẩn so

- **"Brook" = ông Arthur Brooks (@arthurcbrooks), người nói trong reel mẫu: đã xác nhận 01/12.** Bộ P01-P11 và 65 `ref_*.mp4` của skill là của tác giả khác: 65/65 `S/ref_raw/*.info.json` ghi uploader "Ankush Goyal | Visual Strategist". Bảng dưới so với cả hai bộ.
- **Bs (Brooks có dựng hình, 4 reel):** S1 `DecF6dTMe5S`, S2 `DfFVwjtsr7v`, S3 `DeP8bWAsUNZ` (minh hoạ gần như toàn phần, giọng đọc trên hình) và B3 `DfXtF3AlbTc` (người nói + B-roll + thẻ xanh, **cùng dạng với v4**), trong `work/2026-12-01-minimal-nang-cao/reels/`.
- Đa số 66 reel Brooks là clip podcast thô chỉ có phụ đề: 5/6 reel em lấy theo lượt thích là loại này (soi lưới), ví dụ B5 `DehPK3lsJ6J`: 10 điểm cắt/phút, 100 % người nói, đứng liền 59,9 s. Quét 52 reel dọc 20-130 s (`do-duoc/brooks_quet66.tsv`, chạy lại bằng `chay_lai.sh --quet66`): 5 reel ≥ 39 điểm cắt/phút, gồm 4 reel trên (soi lưới thấy có dựng hình) và `DgVqfRiJAq8` (đăng chung Peterson Academy, em chưa soi). **Chuẩn Brook = các reel có dựng hình, không phải clip thô.**
- **A (tác giả skill):** P06-P11 = `ref_11, ref_12, ref_14, ref_30, ref_39, ref_57`, 9:16 toàn khung, có nhãn cảnh trong `Inspiration Guide/index.json`.
- **v4** = `work/2026-11-30-mth-luot3-kin/output/final_master_1080x1920.v4.mp4` (75,6 s, khoá = `video/visual_render_1080p.v6.mp4`). **l1v3** = `S/luot1-ban-giao/output/final_master_1080x1920.v3.mp4` (anh duyệt "Ổn rồi").

## 1. Đo bằng gì, tin tới đâu

| Script | Đo | Độ tin đã kiểm |
|---|---|---|
| `do_cat.py` | điểm cắt (đổi hình thật), độ dài khối, kiểu vào cảnh (cứng / nhoè), nhoè tại chỗ không đổi hình | so mốc thật: v4 chính xác 100 %, phủ 72,3 % (mốc sót đều là mốc chỉ đổi chữ, hình không đổi); l1v3 phủ 100 %, chính xác 80 % (dư = cắt nhảy trong cảnh) |
| `do_broll.py` | loại hình từng khối theo HÌNH THẬT: người nói (mặt Haar) / thẻ đồ hoạ (ô phẳng) / quay thật; độ dài clip, cụm, sáng, bão hoà | Haar chỉ bắt mặt nhìn thẳng: ở bộ A, 12-50 % thời lượng B-roll có mặt người bị tính là người nói; người nói nghiêng 3/4 bị tính quay thật |
| `do_chuyen_dong.py` | luồng quang cửa sổ 0,4 s: zoom %/s, lia %H/s, vùng có vật động %; tâm đầu X | nhạy với trôi ≥ ~0,5 %/s; chữ hiện dần cũng góp vào "vùng động" (thẻ chữ tĩnh của v4 vẫn ra 23,6 %) |

Số nhóm là trung vị (khoảng min-max trong ngoặc). Cột "loại": **M** = đo bằng máy, chạy lại được; **P** = phán đoán thẩm mỹ của em, kèm độ chắc. Ảnh đã mở: 3 lưới khung (6 reel Brooks đầu, 5 reel ứng viên).

## 2. Trục chuyển động

| # | Chỉ số (đơn vị) | A | Bs | l1v3 | v4 | Bằng chứng | Loại |
|---|---|---|---|---|---|---|---|
| M1 | điểm cắt / phút | 37,2 (28,4-56,5) | 44,8 (43,4-49,3) | 31,3 | **19,8** | `*_cat.tsv` dòng `tom` | M |
| M2 | khối hình trung vị / dài nhất (s) | 1,50 / 3,87 | 1,06 / 5,63 | 1,93 / 3,6 | **2,50 / 8,13** (60,33-68,47 s) | `v4_cat.tsv` | M |
| M3 | khối thẻ đồ hoạ trung vị (s) | 1,53 | 1,33 | 2,2 | **4,1** (thẻ kem 12,53-18,07; 46,47-51,60 s) | `v4_broll.tsv` | M |
| M4 | % điểm cắt là cắt cứng | 83,7 (62,5-90,2) | 68,5 (62,1-78) | 25,7 | **4,0** (24/25 vào bằng nhoè 200 ms) | `cat_ti_le_cat_cung` | M |
| M5 | nhoè tại chỗ, hình không đổi (lần) | 0 | 3 | 0 | **6**, cả 6 ở mép cảnh khai BR1: 7,93 · 19,13 · 27,87 · 62,60 · 64,20 · 65,73 s | dòng `su_kien` có `doi_khung=0` | M |
| M6 | % cửa sổ có chuyển động, cả video | 71,8 (59,7-74,5) | 39,5 (29-54,2) | 64,1 | 39,8 | `cd_tat-ca_*` | M |
| M7 | người nói: % cửa sổ có cử động | 71,9 (64,7-81,8) | 55,7 (B3) | 69,5 | 44,7 | `cd_aroll_*` | M |
| M8 | người nói: % cửa sổ zoom liên tục ≥ 1 %/s | 3,95 (0-16,7) | 0 | 1,7 | 0 | `aroll_zoom_ge1_%` | M |
| M9 | tâm đầu X (% bề ngang, trung vị) | 47,4 (42,1-53,9) | 42,6 (B3) | 43,9 | **56,7** (p10-p90 51,4-61,1) | `cd_aroll_dau_x_tv` | M |
| M10 | thẻ đồ hoạ: % cửa sổ có vật động | 52,7 (0-100) | 23,0 | 44,9 | 23,6 | `do-hoa_vat_dong_%` | M |
| M11 | Bs đổi loại hình liên tục: film still đen trắng, thẻ xanh nét vẽ, trang trắng sơ đồ, ảnh khắc não, footage điện ảnh; mỗi hình ~1 s | | có | không | không | lưới B3 giây 5, 9, 13, 15, 19, 23, 33, 41; S1-S3 | P, chắc vừa |

Đọc bảng: M6-M8 không tách được v4 với Brooks (Brooks cũng ít zoom, thẻ khá tĩnh). Cái tách được là **nhịp đổi hình** (M1-M3), **kiểu đổi hình** (M4-M5) và **độ đa dạng hình** (M11). Đẩy máy liên tục trên A-roll gần như không có ở cả hai chuẩn, nên không cần thêm. M9 là lỗi khung riêng (luật SKILL: tâm đầu X 46-52 %).

## 3. Trục B-roll

| # | Chỉ số (đơn vị) | A | Bs | l1v3 | v4 | Bằng chứng | Loại |
|---|---|---|---|---|---|---|---|
| B1 | % thời lượng là hình quay thật (không phải người nói, không phải thẻ) | 29,0 (14,8-40,7) | 35,7 (25,8-46,9) | 23,5 | **0,0** | `br_ti_le_quay-that` | M |
| B2 | B-roll khai trong manifest mà hình là người nói (s) | 1,1-6,7 (Haar bắt mặt trong B-roll) | không có nhãn | 0 | **15,74 / 15,74** | `v4_broll.tsv`; `Main.tsx` dòng 17 | M |
| B3 | clip B-roll / phút | 14,5 (6,8-28,3) | 20,7 (16,5-25) | 8,0 | 0 | `br_clip_moi_phut` | M |
| B4 | độ dài 1 clip, trung vị (p10-p90) s | 1,05 (0,45-1,78) | 0,93 (0,38-1,73) | 1,74 (1,06-2,31) | không có | `br_clip_*` | M |
| B5 | cụm B-roll liền dài nhất (s) | 5,5 (2,9-8,8) | 6,6 (4,4-8,3) | 4,2 | không có | `br_cum_dai_nhat` | M |
| B6 | người nói liền dài nhất, không chèn hình (s) | 8,8 (5,4-14,1) | 2,4 (0,3-7,7) | 6,3 | **21,5** (51,60-73,07 s) | `br_aroll_lien_dai_nhat` | M |
| B7 | clip đầu tiên lúc (s) | 2,5 | 3,3 | 5,4 | không có | `br_clip_dau_luc` | M |
| B8 | độ sáng B-roll 0-255, trung vị | 89 (46-115) | 71 (52-92) | **40** | không có | `br_broll_sang_tv` | M |
| B9 | B-roll có chuyển động: % cửa sổ (máy động % · vật động %) | 74 (20 · 62) | 64 (12 · 55) | 78 (26 · 72) | không có | `quay-that_*` | M |
| B10 | đồ hoạ chỉ dẫn đi kèm B-roll | 10/60 animation B-roll là BR2/BR3 (17 %) | gần như không; nhấn bằng chữ serif lớn trên hình (B3 giây 13 "painful", 23 "rejected.", 41 "most couples") | có ở mỗi cảnh | không có | `index.json`; lưới B3 | M (A), P (Bs, chắc vừa) |
| B11 | nhận ra hành động trong 1 giây, khớp nghĩa lời | | B3: người ôm đầu ↔ "painful", cặp đôi ↔ "supposed to" | cặp 8 tốt, cặp 3 kém (anh 30/11) | không có clip để chấm | lưới B3; lời anh | P, chắc vừa |

Ghi chú đo: B2 ở bộ A là sai số của Haar (B-roll có mặt người), còn v4 là 100 %: code ghi rõ `AROLL = new Set(['HOOK','BODY','SPK','BR1'])`, "B-roll anh tự quay CHƯA có → giữ A-roll tạm". Ba clip Pexels đã tải ở `broll/pexels/` (vd1_vi, vd2_lich, vd3_the) không được dùng và không có dòng nào trong `SOURCES.md`.

## 4. So ba bên: lùi hay chưa từng có

- **v4 lùi so với l1v3:** B-roll thật 23,5 → 0 %; điểm cắt 31,3 → 19,8 / phút; người nói liền dài nhất 6,3 → 21,5 s; khối thẻ 2,2 → 4,1 s; người nói có cử động 69,5 → 44,7 %; tâm đầu X 43,9 → 56,7 %.
- **Cả l1v3 cũng chưa từng có:** cắt cứng (l1v3 25,7 % so với 68-84 %); clip ngắn ~1 s (l1v3 1,74 s); mật độ 14-21 clip/phút (l1v3 8); loại hình đa dạng kiểu Brooks (M11); độ sáng B-roll của chuẩn (l1v3 40 so với 71-89).
- **Hai chuẩn khác nhau, cần anh chọn:** chữ trên B-roll (A: chữ NHỎ, "để hình nói"; Bs: chữ serif LỚN giữa khung); đồ hoạ chỉ dẫn (A: 17 % cảnh B-roll; Bs gần như không); tỉ lệ thẻ đồ hoạ (A 6 %; Bs 56 %, vì 3/4 reel là minh hoạ toàn phần).

## 5. Nguyên nhân gốc, xếp theo ảnh hưởng

1. **B-roll bị thay bằng người nói mà không gì chặn lại (chắc: cao, đo + mã nguồn).** Kế hoạch khai 8 cảnh BR1 (15,7 s); mã giữ A-roll tạm; bộ kiểm P3 xanh 31/32 vì không phép nào hỏi "cảnh khai B-roll có phải hình khác người nói không". Hệ quả: 78,5 % thời lượng là mặt người nói, đoạn liền 21,5 s. Cùng họ lỗi với lg-cl1 (QC chỉ `test -s`).
2. **Nhịp đổi hình chậm (chắc: cao).** 19,8 điểm cắt/phút so với 37-45; thẻ kem đứng 3-5,5 s so với ~1,3-1,5 s mỗi hình đồ hoạ ở chuẩn. Kế hoạch theo dòng lời 0,5-4 s nhưng không có luật trần cho độ dài một hình đồ hoạ.
3. **Một kiểu chuyển cảnh cho mọi điểm cắt (chắc: cao).** 24/25 điểm cắt vào bằng nhoè, thêm 6 lần nhoè mà hình không đổi: nhịp giả thay cho đổi hình thật. Gốc nằm ở luật: bổ sung lượt 1 mục B5 ("nhoè ở mọi điểm cắt, tác giả 18/19") mâu thuẫn Rule Book T01 (≥ 85 % cắt cứng); số đo bộ A (84 %) và Bs (68 %) đứng về phía T01.
4. **Kho hình nghèo, chỉ một loại thẻ (chắc: vừa, phần lớn là phán đoán).** v4 có 3 thẻ kem; Bs đổi giữa 5 loại hình. Chủ đề tài chính Việt không có kho B-roll (bổ sung lượt 2 mục 11), lượt 3 lại chờ anh quay 8 cảnh tay/vật.
5. **Luật B-roll cũ kéo lệch chuẩn (chắc: vừa).** Bổ sung lượt 1 mục D13 "grade sáng TB 33-45" làm B-roll tối hơn cả hai chuẩn (71-89); clip l1v3 giữ 1,74 s so với ~1 s. Khi dựng lại B-roll theo luật cũ thì vẫn lệch.

Muốn xem bằng mắt các mốc trên: `"$MTH_PY" -I scripts/luoi_khung.py --video <video> --luc 6.5,20,63.5,66.5 --nhan do-duoc/v4_nhan_khai.tsv --ra /tmp/x.jpg` (v4: cảnh khai BR1 hiện mặt người nói).
