**Gói sửa skill 2: lỗi nhỏ nhóm A + C** (soạn 05/12/2026 từ `team/goi-sua-skill/loi-nho-chua-sua.md`). **Chưa áp vào skill.** Chỉ chạy `chep-vao-skill.sh` sau khi anh duyệt cả gói.

Bỏ qua: nhóm B (mục 3, 10, 19: giấy tờ trong `work/`, không vào skill) và nhóm D (mục 4, 8: hết hiệu lực từ commit ea71eee).

| File trong gói | Dùng để |
|---|---|
| `ban-sao/SKILL.md`, `ban-sao/skill_knowledge/Rule Book - bo sung long-ghep.md`, `ban-sao/checks/check-mth-long-ghep.py` | bản đầy đủ đã sửa của 3 file (gốc là HEAD, chỗ `NGAY_DUYET` script điền ngày anh duyệt) |
| `ban-sao/skill.patch` | `diff -U1` so với HEAD: 3 file, 26 hunk, +89/−22 dòng; tên file có dấu cách nên dòng `---`/`+++` có tab + ngày để `patch` của macOS đọc đúng |
| `chep-vao-skill.sh` | lệnh áp + hoàn tác |
| `tu-kiem.sh` | 20 ca tự kiểm cho bộ kiểm nhánh (cũ ↔ mới) |
| `hoi-quy.txt` | kết quả hồi quy 05/12 (bài thử 1, bài thử 2 v3, luồng 1) |

## Từng mục (dòng theo file HEAD)

| Mục | File:dòng | Sửa | Kiểm bằng |
|---|---|---|---|
| 1 khai nhánh | `check-mth-long-ghep.py:111-121`, Rule Book :14 | Không sửa: ea71eee đã thêm cổng LG-R0 đọc dòng `Nhánh:`. Chỉ thêm ca giữ | `tu-kiem.sh` ca 1: thiếu dòng `Nhánh:` thì cả bản cũ lẫn mới FAIL |
| 2 FS-T → A-roll, treo khung | Rule Book :20 (luật 7), :27 (luật 12), :37 (luật 20), :80; `SKILL.md:113` | Cắt thẳng HAI chiều, chiều ra dẫn bài thử 2 v3 (anh duyệt 04/12, `thu2/work/RESULT_thu2.v3.md:4`); "không treo khung" hạ xuống `TUỲ CHỌN`, chỉ còn vế "lúc còn lời"; bỏ "chưa chốt" ở :80 | đọc diff; giong-check 0 lỗi |
| 5 + 17 thứ tự thắng | `SKILL.md:31`, Rule Book :5 | SKILL.md:31 chỉ chèn "bổ sung long-ghep (chỉ khi job khai nhánh, không thắng `CỨNG` của Rule Book.md) >" và câu "luật không gắn mức trong hai file bổ sung tính là `MẶC ĐỊNH`". Rule Book :5 viết thứ tự theo file, kê 6 luật `CỨNG` vẫn giữ: N02, N03, N04, V01, F08, FS3 | `grep -c CỨNG` hai file bổ sung = 0, nên câu "không gắn mức = MẶC ĐỊNH" phủ hết |
| 6 kiểu vào gu-kit | Rule Book :29 (luật 14) | Gọi đúng tham số trong `remotion/src/gu/FSObject.tsx:17,60-62`: `enter='grow'` (mọc 0,6 → 1, không nhoè) + `enterMs`; cấm mặc định `enter='zoom'` (nhoè 16 px từ khung 0). `FSNumber` không có kiểu vào, dùng `startFrame` 12-18 (`FSNumber.tsx:52,62`). gu-kit của skill và của `thu2/remotion/src/gu/` giống nhau ở `FSObject.tsx` | `diff -q` hai `FSObject.tsx`: không khác |
| 7 cổng luật 12 | checker: lệnh mới `cat-thang` (sau :272), argparse :348, :356; Rule Book :36, lệnh 3b sau :54 | LG-L12: mọi nhát A-roll ↔ FS-T (hai chiều) phải có cảnh sau khai `transitionIn == "cut"`; đọc `--plan` hoặc `--manifest`, FS-T từ `--planning` hoặc `--fst`. CD4 giữ làm cổng phụ, số 60 không đổi | `tu-kiem.sh` 8 ca; bài thử 2: PASS 12/12 (plan và manifest v3); bài thử 1: FAIL 14/15 (đúng: nhát 7→8 khai `blur`, ngoại lệ gu đã duyệt) |
| 9 cây thư mục (nhóm C) | `SKILL.md:65` | "+ bổ sung long-ghep (chỉ khi khai nhánh)" | đọc diff |
| 11 tỉ số Laplacian | Rule Book :41 (luật 22) | Ghi rõ là TỈ SỐ bản mờ / bản chưa mờ cùng khung; render thêm ảnh tĩnh chưa mờ; cột nền/mặt theo mặt trong footage mới | đọc diff |
| 12 LG-L6b | checker :148-165, :182; Rule Book :31 (luật 16), :51 | Đếm số cảnh trên mỗi chuỗi không phải A-roll (bất kỳ loại); in thêm dòng `DH_LIEN`. Luật 16 viết lại theo định nghĩa này | `tu-kiem.sh` ca 12: chuỗi FS-T, FS, FS-T, FS: cũ PASS (`FST_LIEN 1`), mới FAIL `LG-L6b 4`; chuỗi 2 cảnh: cả hai PASS |
| 13 nhận FS-T | checker :40 (thêm `PHU_DINH_FST`), hàm mới `la_fst`, :102; Rule Book :18 (luật 5) | Bỏ ô có "không", "không có/dùng/cần/kèm/gắn/mang" đứng ngay trước "thẻ người nói"; luật 5 dặn FS không thẻ thì không viết cụm này | `tu-kiem.sh` ca 13: FS 4,0 s ghi "FS không thẻ người nói": cũ PASS 7/7 (tính nhầm FS-T), mới FAIL `LG-L1`; FS 2,0 s: cả hai PASS |
| 14 C1 dưới 60 px | Rule Book :24 (luật 11) | Chữ < 60 px: C1 không dùng được (ước tính lệch 1 px nét ≈ 0,045 tỉ lệ ở chữ 42 px, ghi rõ là ước tính), chỉ đọc C2, C3 + soi mắt | đọc `check-mth-chu.py:5-6` (C1 hiệu chuẩn ở chữ cận) |
| 15 dấu thập phân `--luc` | Rule Book :37 (luật 20), :64 (lệnh 8) | Mẫu dấu chấm `--luc 13.90,14.20,14.50,15.40,16.90,17.07`, cấm `13,9,14,2`; chép lệnh vào luật 20 | `luoi_khung.py:66` tách theo dấu phẩy rồi `float()` |
| 16 0,3 hay 0,4 s | Rule Book :29 (luật 14) | FS-T có số: 0,4-0,6 s, khớp `SKILL.md:112` (FS số 400-600 ms); vật/tiêu đề không số giữ 0,3-0,6 s | đọc diff |
| 18 lệnh 3-5 FAIL | Rule Book :36 (luật 19) | "Mọi mục Q khác Q14 giữ như P3 bước 5; lệnh 3, 3b, 4, 5 FAIL = sửa rồi chạy lại, tối đa 3 vòng, KHÔNG ghi thành lệch có lý do" | đọc diff |

## Áp (sau khi anh duyệt)

```bash
WS="/Users/luongthanhvanlong/VScode/Content Creater"; G="$WS/work/2026-12-01-minimal-long-ghep/team/goi-sua-skill-2"
bash "$G/chep-vao-skill.sh" 0612 06/12/2026     # VÍ DỤ: <N = ddmm ngày chép> <ngày anh duyệt>; in "XONG chép gói 2" hoặc "DỪNG: ..."
```

- **A. Trước khi ghi:** đủ file gói; `scope-claim claim skills/minimal-talking-head` (BỊ GIỮ thì dừng); chưa có `sao-luu-$N/`; `patch -p1 -F0 -N --dry-run` sạch (khớp ngữ cảnh tuyệt đối; chỗ khác của file đổi thì vẫn áp được). Dừng ở A: tự trả khoá, không ghi gì.
- **B. Ghi:** sao lưu 3 file vào `$G/sao-luu-$N/` (ngoài skill), `patch -F0`, điền ngày vào Rule Book, ghi `SHA-SAU.txt`, lưu `da-ap-$N-skill.patch`.
- **C. Kiểm:** `patch -R --dry-run -F0` sạch; bộ kiểm khớp bản sao; không `NGAY_DUYET`, không `.orig/.rej`; sha `check-mth-p2.py` `ce0cb08587915419`, `check-mth-p3.py` `81b85e7b2cf9a4db`; luồng 1 `TỔNG 14/14`; bài thử 1 `TONG ti-le 7/7`; bài thử 2 `TONG ti-le 7/7` + `PASS LG-L12`; `tu-kiem.sh` (cũ = bản sao lưu) `TU-KIEM 20/20`; giong-check 0 lỗi. Dừng ở C: giữ khoá, in lệnh hoàn tác.

Đã thử 05/12 trên bản sao workspace ở `/tmp` (git riêng, skill bỏ media; đã xoá): chạy đúng ra `XONG`, diff 3 file +89/−22. Các ca dừng đều đúng: chạy lại cùng N; gói đã áp rồi (N khác); sai tham số; scope bị chat khác giữ; dòng "Thứ tự ưu tiên" bị sửa trước (dry-run trượt 1/3 hunk). SKILL.md có thêm dòng ở chỗ khác vẫn áp được, hoàn tác giữ dòng đó. Sửa file sau khi áp rồi hoàn tác thì dừng, không đè.

## Hoàn tác

Trước commit: `bash "$G/chep-vao-skill.sh" --hoan-tac <N>` (kiểm 3 file còn đúng `SHA-SAU.txt`, trả về bản sao lưu, bản đã áp chuyển ra gói thành `huy-$N-*`, không xoá, trả khoá). Sau commit: `git revert <hash>`.
Commit (anh xem diff trước, theo đường dẫn): `git add -- "skills/minimal-talking-head/SKILL.md" "skills/minimal-talking-head/skill_knowledge/Rule Book - bo sung long-ghep.md" "skills/minimal-talking-head/checks/check-mth-long-ghep.py"`. Không kéo `skills/minimal-talking-head/scripts/plan_words.txt` (file nhánh khác).

## Hồi quy 05/12 (`hoi-quy.txt`, bộ kiểm MỚI trong bản sao skill đã áp patch)

| Job | Lệnh | Kết quả |
|---|---|---|
| Bài thử 2 `thu2` (v3: `p3/plan.json` = plan v3, `scene_manifest.v3.json`) | qc 2-5 của `lg-thu2c.md` | `ti-le` exit 0, `--cong` 7/7, `DH_LIEN 1`; `cat` LG-L3 13/13; `CHUOI_A max 14.5`; LG-N1 PASS 85 lớp, đáy 1431 px |
| Bài thử 2 | `cat-thang` (mới) | PASS 12/12 với plan.json và với manifest v3 |
| Bài thử 1 `longghep_v3/plan.json` | `ti-le --fst ... --fs 12 --cong` | 7/7 (như gói 1) |
| Bài thử 1 | `cat-thang` (mới) | FAIL 14/15: đúng, bài thử 1 là ngoại lệ gu, không làm mẫu |
| Luồng 1 `luot1-ban-giao` | `check-mth-p2.py --sau-d2 --nen-sang-theo-anh` | `TỔNG 14/14`; sha p2/p3 không đổi |

Chưa làm: chưa chạy `check-mth-p3.py` của luồng 1 (bản sao `/tmp` bỏ media); chưa soi khung (gói không đổi hình). LG-L12 đọc số khai, không đo khung: soi từng nhát theo luật 20 vẫn bắt buộc.
