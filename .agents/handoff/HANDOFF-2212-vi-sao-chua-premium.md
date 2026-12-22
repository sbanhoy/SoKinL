# Handoff 22/12/2026: vì sao thư viện hiệu ứng chưa premium

- Anh hỏi: học hơn 50 hiệu ứng rồi, sao chưa premium. Chat này chỉ đọc và soi khung, không sửa mã.
- Số thật: 74 file hiệu ứng trong skill; đã dựng 55 component `tap50/Hu*v3.tsx` (đợt 1: 12, đợt 2: 43 sau khi gộp trùng).
- Soi 4 reel (đợt 1, lô 1-4, lô 5, lô 6 chưa mở xem, lô 7 chưa mở xem) + Diamond Sky với P1-P6 của MOODBOARD.md:
  - P1 cảnh đẹp: trượt ở tap50 (54/55 component dùng chung `aroll.mp4`, 16,9 s, phòng ngủ); Diamond Sky có cảnh đẹp.
  - P2 bám không gian: chưa có mã bám điểm / phối cảnh 4 góc nào trong `tap50`, `diamond`. L37 không được nhắc trong phiếu thiết kế nào.
  - P3 chữ sau người: có (36/55 component dùng NguoiTach).
  - P4 ít mà to: trượt nhiều chỗ (nhãn đánh số, thẻ kem, đường dẫn cùng lúc).
  - P5, P6: gần như chưa có, cần quay đúng từ đầu.
- Lỗi quy trình: phiếu Gem 69 chấm thang chung, không so với kelssie3/fourhorsemen, wow chỉ 10/100, nên điểm 80-95 không chứng minh premium.
- Đề xuất đang chờ anh gật: 1 clip mẫu 6-8 s trên footage Diamond Sky, chữ bám tường/sàn theo máy quay, đặt cạnh khung kelssie3 để so. Máy chưa có OpenCV (`cv2`) ở python3 mặc định.

## Cập nhật 22/12 sáng: anh «Dựng thử đi» → mẫu đã dựng xong mã, CHỜ ANH CHỌN MÀU D1
- Việc: `work/2026-12-22-premium-mau/` (src/, qc/, sfm/, khung/). Mã: `work/2026-12-18-bylucus-kit/remotion/src/premium/` (entry riêng `index.ts`, composition `mau-premium`, 182 khung, prop `look`: demAm | banNgay | demLanh), ảnh `public/premium/`. Không đụng Root.tsx.
- Cách làm: pycolmap dựng lại đường máy (tiêu cự cố định 600; để tự do thì sai), kiểm bằng điểm chạm sàn (`src/cham.py`, lệch 0,4–1,9 px ở cảnh a), `src/dulieu.py` xuất ma trận từng khung → CSS `matrix3d`. Chạy Python qua `src/r.sh`.
- Cảnh a: «Diamond Sky» đứng trên sàn, bị mép tường che, soi bóng. Cảnh b: «2 phòng / ngủ» trên tường hành lang, «Vạn Phúc City» trên tường phòng ngủ nhìn qua khung cửa.
- Chưa render MP4: cổng D1 (`tools/hooks/opus-co-khi-gate.sh`) đòi dòng «D1: anh Long chọn …» trong `work/look.md` của `work/2026-12-18-bylucus-kit`. Bảng màu `work/2026-12-22-premium-mau/qc/bang-d1.jpg`. Chỉ ghi dòng đó khi anh đã chọn.
- Sau khi anh chọn: ghi D1 → trả khoá `work/2026-12-22-premium-mau` → phiếu DSH render (1080×1920, 182 khung, aac, lưới 5 khung/giây, check_dong, đo LUFS) → soi chuyển động có trượt không → ghép cạnh khung kelssie3 (`moodboard/kelssie3`) → gửi anh.
- Chưa kiểm: chữ có rung/trượt khi chạy thật không (mới xem ảnh tĩnh), tiếng chưa đo.
- 22/12: anh chọn «A, đêm ấm» (ghi `work/2026-12-22-premium-mau/look.md`). Phiếu `premium-mau-render-2212` đang chạy → `out/mau-premium.v1.mp4`.
- Đo độ bám: công tắc đèn trên tường lệch ≤ 1,5 px qua 56 khung; tường phòng ngủ lệch 1–2,5 px mỗi 8 khung. Mép chữ gần máy rung 6–20 px/khung² → đã lọc mượt đường máy cửa sổ 11, dữ liệu `sfm/du-lieu.w11.json`. Bản v2: chép file này vào `remotion/src/premium/du-lieu.json` rồi render lại, giữ v1.
- 22/12: v1 (182 khung) và v2 (200 khung) đã render, QC 3/3 cả hai. v2 = bản gửi anh: `work/2026-12-22-premium-mau/out/mau-premium.v2.mp4` + `out/so-kelssie3.jpg`. v2 khác v1: chữ «2 phòng ngủ» chớp rồi tắt, «Vạn Phúc City» sáng sau, che bóng qua mép tường, máy giảm tốc ở cửa, đường máy lọc cửa sổ 11.
- Đo v2: 0 đoạn đứng im, bước nhảy hình duy nhất ở khung 84 (cắt cảnh), -15,2 LUFS, TP -5,2. Chưa ai nghe tiếng. CHỜ anh Long chấm: đã premium chưa.

## 22/12: anh «Đạt rồi» → «không riêng nhà đất em ơi. Mà toàn bộ hiệu ứng»
- Anh nói thêm: «Premium của kelssie3 dễ đọc được đó là chữ + hiệu ứng của chữ + font chữ cao cấp». → luật số 0 của `assets/reusable/hieu-ung/premium/CHUAN-PREMIUM.md`; bảng việc 55 hiệu ứng ở `BANG-VIEC-55.md` cùng thư mục.
- Mã: `work/2026-12-18-bylucus-kit/remotion/src/premium50/` (chép từ tap50, tap50 không đụng). Bộ chữ `chu.tsx`. Đã thay chữ ở 6 hiệu ứng: giant-captions, cover-story, vertigo, orbit, notification-stack, shockwave.
- `work/2026-12-18-bylucus-kit/MUC-DICH.md` khai `loai: hieu-ung` (thư viện hiệu ứng, không phải video đăng) nên không xét D1.
- Lượt render `premium50-thu6-2212` (chữ serif cũ) do chỉ huy dừng giữa chừng vì đổi bộ chữ; phần dở nằm ở `out50/`, bỏ. Phiếu đang chạy: `premium50-chu-2212` → `work/2026-12-22-premium-mau/out50v2/` (`so-thu6.v1.mp4` = cũ | mới).
- Còn lại: soi chuyển động, gửi anh; 49 hiệu ứng còn lại làm theo bảng việc; để Team đưa chuẩn vào skill (Pro không sửa skill).
- 07:08 `premium50-chu-2212` xong, QC 2/2, check_dong 6/6. Đã gửi anh `out50v2/so-thu6.v1.mp4`. CHỜ anh chấm bộ chữ.
- Tự soi còn yếu: orbit (khung thẻ rỗng hiện ~0,7 s đầu, 3 thẻ cùng một mặt), notification-stack (chữ nhỏ, 3 thẻ sau gần như không đọc được). Sửa cùng lô kế.

## 22/12 (sau khi anh xem 6 hiệu ứng): «Bộ chữ ok, nhưng cái tông nền màu nâu ấm kia không đưa vào nhé, chỉ đổi về chữ thôi»
- `premium50` nay = nền, thẻ, chuyển động của tap50 + bộ chữ mới. Bản nâu lưu ở `work/2026-12-22-premium-mau/src/premium50-nen-nau/`, không dùng.
- 55/55 đã đổi chữ, soát ảnh tĩnh (`soat/n2-*.jpg`, `n3-*.jpg`, `n4-*.jpg`, trái cũ phải mới). Công cụ: `src/tinh55.mjs` + `src/ghep55.py`.
- Render 4 lô: phiếu `premium55-lo1..4-2212` → `out55/lo<N>/`, chạy lần lượt, không song song. Bản lẻ cũ và mới đều chưa có tiếng; tiếng nằm ở reel, làm sau khi anh chốt hình.
- 6 hiệu ứng thử (giant-captions, cover-story, vertigo, orbit, notification-stack, shockwave) còn bỏ thêm nhãn nhỏ; cover-story bỏ khung viền và mã vạch.
- Lô 1 xong (QC 2/2, 0 đoạn đứng im), đã soi lưới `soat/cd-lo1-*.jpg` (tạo bằng `src/luoi55.py <thư mục> <nhãn>`). 3 cái phải sửa chữ: phone-mockup (nhãn đè câu chính), kinetic-opening-line (câu dẫn mảnh khó đọc), jiggle-delete (chữ chạm nút) → render lại ở phiếu `premium55-lo1b-2212`, ra `out55/lo1b/`. Bản dùng của 3 cái này lấy ở `lo1b`, không lấy `lo1`.
- Thứ tự chạy: lo2 → lo1b → lo3 → lo4 (xếp hàng nền). Còn lại: soi lưới lo2, lo3, lo4, lo1b; ghép video so lô 1 bản sạch rồi gửi anh.
- Lô 2 xong (QC 2/2, 14/14 không đứng im), đã soi `soat/cd-lo2-*.jpg`: 12 đạt. Sửa chữ 2 cái: digital-zoom (câu chính chìm vào tóc → dời lên, REC và ×1,75 xuống đáy khung ngắm), animated-checklist («xong.» bị bảng che → dời phải). Ảnh tĩnh sau sửa đạt (`soat/n6-1.jpg`). Phiếu `premium55-lo2b-2212` đã soạn, CHƯA chạy: gộp chạy sau khi soi lô 3, 4.
- Lô 1b, 3, 4 xong (QC xanh, 0 đoạn đứng im), đã soi `soat/cd-lo1b|lo3|lo4-*.jpg`. Dời chữ thêm 6 cái: text-mask-video, title-card, trang-nhat, glass-crack, ink-bleed-behind, headline-wall (ảnh sau sửa `soat/n7-1.jpg`).
- Phiếu `premium55-lo2b-2212` render lại 8 cái đã sửa rồi chạy `src/gop55.sh` → **bản cuối của cả 55 nằm ở `out55/chot/<tên>.p1.mp4`**, video so `out55/chot/so-14.v1.mp4` (14 cái nhiều chữ) và `so-55.v1.mp4` (đủ, 234 giây).
- Sau đó: soi 8 cái, gửi anh, trả khoá `remotion/src/premium50` + `remotion/public/premium50`.
- **XONG phần hình 55/55:** bản cuối `out55/chot/`, đã gửi anh `so-14.v1.mp4` + `so-55.v1.mp4` (22/12 sáng). Khoá đã trả. Phiếu cho Team: `.agents/inbox/claude/PRO-2212-chuan-chu-premium.md`.
- **Chờ anh:** xem và chốt hình. Sau đó mới ghép tiếng lại cho reel. Chưa commit gì.

## Thư viện kiểu chữ (22/12, sau khi anh xem bản 55)
- Lời anh: «kiểu hiệu ứng chữ có thể thay đổi linh hoạt ( giống cách hoạt động capcut muốn chọn cái nào chọn)».
- Mã: `src/premium50/kieu-chu.tsx` (27 kiểu, prop `kieu`; `them` đặt chữ lên hiệu ứng không có tiêu đề). Danh mục: `work/2026-12-22-kieu-chu/DANH-MUC.md`.
- Đã soi ảnh tĩnh 27/27 kiểu trên shockwave + 8 hiệu ứng khác. **Chưa** render video, chưa soi chuyển động hết, anh chưa chọn.
- Phiếu `kieu-chu-2212` bị chặn lúc 08:20 vì gậy ở `claude-team`; chat Pro để lệnh chờ gậy trống rồi chạy. Xong thì soi `out/bang-kieu-chu.v1.mp4`, `out/bang-tron.v1.mp4`, gửi anh.
- 08:25 anh chốt 27 kiểu: «Lấy hết, không bỏ cái nào». Thêm kiểu 28 đến 30 (anh chưa xem), đã chép vào `assets/reusable/hieu-ung/premium/`. Phiếu nay là 39 clip.
- 13:07 phiếu kieu-chu-2212 lần 1 failed do lỗi script của chỉ huy (`--scale` lẻ), đã sửa và thử 3 khung đạt; đang chờ gậy để chạy lại.
- Anh gửi clip ngón trỏ: dựng `finger-carry` v1 (teal-satin, gold-3d) ở `work/2026-12-22-kieu-chu/tay/`, đã gửi, chờ anh xem. Chưa có tiếng.
- 13:17 anh gửi clip lòng bàn tay: dựng `palm-carry` v1 (lavender-shine, gold-3d) ở `work/2026-12-22-kieu-chu/tay/`, đã gửi, chờ anh xem. Chưa có tiếng.
- Anh duyệt `palm-carry` v1 («Tóm lại là hiệu ứng vừa rồi oke») và khen cách kẻ lưới. Đã dựng v2 nâng chữ, 3 look (son, ngoc, muc) ở `tay/`, đã gửi, chờ anh chọn. Font mới trong `public/premium50/fonts`: Archivo, Fraunces, Big Shoulders, Bricolage (OFL). Sau khi bảng 30 kiểu render xong mới thêm 3 look vào bảng `KIEU` (thêm sớm thì bang.py hỏng).
- Anh chốt v2: «Lấy cả ba» (son, ngoc, muc). Đã chép vào kho.
- 13:37 phiếu kieu-chu-2212 đạt 2/2, soi 39 clip: sửa khung trống ở word-by-word và viên vàng bị che ở background-removal. Thêm kiểu 31 đến 33. Phiếu bù `kieu-chu-bu-2212` (8 clip + bảng v2): xong thì soi rồi gửi anh `out/bang-kieu-chu.v2.mp4`, `out/bang-tron.v2.mp4`.
- Phiếu bù đạt 2/2, đã soi. Đã gửi anh `out/bang-kieu-chu.v2.mp4` (33 kiểu, 28 giây) và `out/bang-tron.v2.mp4` (12 cặp ghép). Hình xong, chờ anh xem. Chưa ghép tiếng, chưa commit. Đã trả khoá premium50.
