# Rule Book: bổ sung nhánh `minimal lồng ghép` (cảnh FS-T), soạn 02/12/2026, anh duyệt 03/12/2026

Nguồn: bài thử 1 (lượt 2 "Trả tối thiểu thẻ tín dụng" dựng lại với 8 cảnh FS-T, bản `v2-nenmo-m1`, anh duyệt bản dựng 02/12) và số dẫn xuất từ 20 reel @kallawaymarketing, dùng nội bộ, không kèm media. Anh chốt hướng 02/12 (nguyên văn "Ok. A đồng ý"): cắt thẳng theo B5/CD4, tỉ lệ dùng đích riêng của nhánh, không nới K4, luật vào skill ở mức MẶC ĐỊNH; thẻ người nói được lấn 240 px đáy, chữ thì không. Nội dung luật trong file này anh duyệt 03/12/2026.

**Thứ tự thắng:** chỉ áp khi job khai nhánh này (mục A). Lời anh > file này > luật `MẶC ĐỊNH` / `TUỲ CHỌN` của nhánh gốc (`Rule Book.md`, hai file bổ sung lượt 1, lượt 2). File này KHÔNG thắng luật `CỨNG` và KHÔNG đổi ngưỡng bộ kiểm nào (SKILL.md §1.9). Job không khai nhánh: bỏ qua cả file.

Mới có 1 bài thử, nên file này không có luật `CỨNG`. Số nào chỉ đúng cho footage bài thử thì ghi `TUỲ CHỌN`, đo lại cho video mới.

Ký hiệu như SKILL.md: `S` = thư mục skill, `J` = thư mục việc của video, `$WS` = gốc repo xưởng. FS-T = cảnh toàn màn hình có **thẻ người nói** ở đáy.

## A. Bật nhánh (theo từng video)
1. **Mặc định là nhánh gốc `minimal`.** Chỉ bật nhánh lồng ghép khi anh nói ("lồng ghép", "FS-T", "thẻ người nói") hoặc anh chọn ở D1. Ở D1, anh chưa nói nhánh thì hỏi 1 câu, phương án mặc định là nhánh gốc. Không tự bật.
2. **Điều kiện:** có raw clip NGANG (đầu vào chuẩn của skill) để cắt footage thẻ (luật 7). Nguồn quay dọc: chưa có bài thử, hỏi anh trước khi bật.
3. **Khai nhánh:** ghi đúng dòng `Nhánh: minimal-long-ghep` ở phần viết tự do đầu `J/work/planning_document.md` (trước bảng cảnh) và trong `J/status.md`. Bộ kiểm nhánh đọc dòng này ở lệnh 2 (cổng LG-R0: thiếu dòng thì FAIL, K4 không được miễn); người chấm cũng soi dòng này.
4. **D2:** anh duyệt cảnh nào là FS-T (ô Bố cục, luật 5) cùng các ô cảnh khác.

## B. Cảnh FS-T
5. **Khai trong bản kế hoạch, không tạo mã mới** (SKILL.md "Không được làm"; K2 chỉ nhận 14 mã). Mã = `FS1`-`FS4` theo nội dung đồ hoạ (số, biểu đồ → `FS2`; vật thật → `FS3`…); thẻ kết có thẻ người nói giữ `TRANS` + `CTA`. Ô Bố cục thêm từ khoá **`thẻ người nói`** (kèm `nền sáng`/`nền tối` như cũ). Ô Mẫu chỉ chứa id cùng loại với mã cảnh (K10 so loại của id với mã). Biến thể "A-roll thu nhỏ thành thẻ" P01-A13 thuộc loại FS3 (`11-FS3`, Rule Book.md mục 3.11): chỉ ghi ở ô Mẫu khi mã là `FS3`; với `FS1`, `FS2`, `FS4` thì nhắc P01-A13 ở ô Lý do hoặc Bố cục, còn ô Mẫu ghi mẫu của loại đồ hoạ. `MẶC ĐỊNH`.
6. **Khi nào dùng FS-T (L1):** cảnh đồ hoạ dài hơn 3,0 s thì dùng FS-T; FS không thẻ chỉ cho cảnh ≤ 3,0 s (nhát nhấn). Mọi luật FS của nhánh gốc vẫn áp cho phần đồ hoạ: vật nói đúng nghĩa + chiều sâu (SKILL.md P2 bước 3), vật trôi tới hết cảnh (FS3 `CỨNG`; ở FS-T, Q26 đạt nhờ footage trong thẻ luôn chuyển động nên không chứng minh vật còn trôi, soi theo luật 20). Bằng chứng: Rule Book.md bảng thời lượng (FS 1,7-3,0 s) và p75 đồ hoạ không người của nguồn 3,05 s. `MẶC ĐỊNH`.
7. **Footage thẻ, hai cỡ khung (L2):** cắt từ raw ngang theo đúng các mảnh giữ của bản 9:16 (cùng `keep_*.json`, cùng mép), lệch tiếng so với bản 9:16 ≤ 1 khung. Khung trong thẻ rộng hơn A-roll (A-roll giữ khung sát như nhánh gốc). Footage phải phủ tới khung cuối của cảnh FS-T cuối nằm trong lúc có lời, không treo khung: số khung footage thẻ (lệnh 7) ≥ `from + dur` của cảnh đó trong `J/work/p3/plan.json` (bài thử: 3011 ≥ 2633). `MẶC ĐỊNH`. Thẻ kết CTA kéo dài 2-3 s sau hết lời (SKILL.md P2 bước 3), nằm ngoài các mảnh giữ, nên khi thẻ kết mang thẻ người nói (luật 5) thì vế "không treo khung" không làm được ở đó; cách làm chưa chốt. Bài thử treo khung cuối 2,5 s ở thẻ kết và anh đã duyệt bản đó: `TUỲ CHỌN`. Thẻ kết không mang thẻ người nói, hoặc lấy thêm raw không lời liền sau mảnh giữ cuối: chưa có bài thử. Phóng, tâm mặt, đỉnh đầu đo lại theo từng footage (bài thử: phóng 1,40; đỉnh đầu cách mép trên thẻ 7 %): `TUỲ CHỌN`.
8. **Tách nền trong thẻ:** tách người bằng mask (bài thử: selfie segmenter của mediapipe), làm mượt mask theo thời gian, làm mềm mép, làm mờ hậu cảnh. Soi lưới: nền thẻ không còn đồ vật đọc ra được, mặt vẫn nét. `MẶC ĐỊNH`. Tham số khởi điểm SIGMA 60, FEATHER 6, EMA 0,6 (đo trên 1 footage; SIGMA 28 cho kết quả gần như nhau): `TUỲ CHỌN`.
9. **Thẻ đứng yên (L5 sợi 2):** hình học thẻ là MỘT hằng số dùng chung cho mọi cảnh FS-T; thẻ có sẵn ngay khung đầu, không bay vào; footage chạy bên trong. Thẻ là khung, không phải "vật", nên không trái FS3 `CỨNG`: đồ hoạ phía trên vẫn trôi. `MẶC ĐỊNH`. Hình học bài thử: (90, 1395), 900×500, bo 24 px, viền 2 px: `TUỲ CHỌN`.
10. **Vùng 240 px đáy (anh 02/12):** thẻ ĐƯỢC lấn (bài thử: đáy thẻ 1895 px). CHỮ thì không: V01 `CỨNG` giữ nguyên, Q04 đo đúng điều này vì chỉ đo lớp chữ. `MẶC ĐỊNH`.
11. **Chữ theo lời trên FS-T:** 1 từ đang nói, đặt ngay trên thẻ, đổi theo từ; mỗi từ nhoè → nét theo preset v2; tắt khi lặng dài. Không dưới 1460 px (V02), không < 26 px (F08 `CỨNG`). Cỡ 42 px, đậm 600 của bài thử chưa đo với nguồn và trái "nét 300 trên mọi nền" (bổ sung lượt 2): `TUỲ CHỌN`, đổi cỡ hay nét thì chạy lại `check-mth-chu.py`.

## C. Cắt và nhịp
12. **Cắt thẳng A-roll → FS-T (L3, anh 02/12):** không nhoè lớp hình, không mờ chồng, không quét; chữ không nhoè theo. `MẶC ĐỊNH`. **Chiều FS-T → A-roll chưa chốt:** người nói vẫn ở trong thẻ nên có thể hiểu là chưa "về mặt người nói sau cảnh minh hoạ" (khi đó cắt thẳng), nhưng T02 và CD4 cho nhoè vào khi từ cảnh minh hoạ về cận mặt. Chờ anh chốt; tới khi chốt thì theo T02 và CD4 như nhánh gốc. FS không thẻ → A-roll: theo T02 và CD4 của nhánh gốc. Bài thử 1 có nhoè 200 ms ở mọi nhát cắt: đó là ngoại lệ đã duyệt về gu, KHÔNG làm mẫu cắt.
13. **Chỗ cắt:** mọi nhát cắt đổi loại cảnh (A-roll / FS-T / FS / B-roll) nằm trong một khe lời ≥ 120 ms (định nghĩa "khe thật" ở SKILL.md P1 bước 2), cho lệch ±1 khung, hoặc sau từ cuối. `MẶC ĐỊNH`. Khe ≥ 300 ms (khoảng nghỉ phẩy): `TUỲ CHỌN`.
14. **Tự dựng sau nhát cắt (L4):** khung đầu FS-T đã có nền kem và thẻ, nét; phần tử đồ hoạ chính (tiêu đề, vật, số) vào trong 0,3-0,6 s đầu cảnh bằng kiểu "xuất hiện" của gu-kit (không nảy, khớp luật "FS số vào 400-600 ms"). `MẶC ĐỊNH`. Phần tử sau theo chữ khoảng 1 s một lần: `TUỲ CHỌN` (bằng chứng yếu).
15. **Ba sợi chỉ (L5):** (a) lúc có lời thì luôn có chữ, kể cả qua nhát cắt A ↔ FS-T (N04 `CỨNG` của nhánh gốc áp qua nhát cắt); (b) chuỗi FS-T giữ thẻ đứng yên (luật 9); (c) chuỗi cảnh con giữ nguyên tiêu đề. `MẶC ĐỊNH`; (b), (c) chưa có ca thử. Máy chưa đo (a) trên FS-T: lệnh 6 và Q20 đều bỏ qua cảnh FS-T, nên chữ theo lời trên FS-T và qua nhát A → FS-T soi theo luật 20.
16. **Nhịp bóng bàn (L6):** mỗi FS-T ≤ 6,0 s; tối đa 2 FS-T liền rồi về A-roll; các cảnh không phải A-roll liền nhau cộng lại ≤ 6,0 s (K5/Q16 đếm FS-T là "rời mặt" và không nới, nên 2 FS-T liền phải ngắn). `MẶC ĐỊNH`. Đích FS-T 3,5-6,0 s và A-roll giữa hai cảnh đồ hoạ 2,3-5,0 s: `TUỲ CHỌN`. N03 `CỨNG` (A-roll đứng yên ≤ 4,5 s) vẫn áp. BR6 của luồng 1 (người nói liền ≤ 14,5 s, gói `dsh-train-chuyen-dong-broll/02-luat-cho-dsh.md`) vẫn áp cho chuỗi A-roll thuần, số không đổi: đọc dòng `CHUOI_A` của lệnh 2, số nào > 14,5 s là trượt BR6 dù FS-T có tính là chèn hình hay không (CHUOI_A cắt chuỗi ở cả FS-T nên là số nhỏ nhất). Bài thử có chuỗi 19,27 s (cảnh 27-36): lệch đã duyệt về gu.

## D. Tỉ lệ thời lượng và bộ kiểm (thay K4/Q14 cho nhánh này)
17. **Đích riêng:** LG-R0 job khai dòng `Nhánh: minimal-long-ghep` (luật 3) và có ≥ 1 cảnh FS-T; LG-R1 người nói có mặt (A-roll đầy khung + FS-T) ≥ 90 % thời lượng, `MẶC ĐỊNH`; LG-R2 A-roll đầy khung ≥ 45 % (chính là N02 `CỨNG`, FS-T không tính); A-roll đầy khung nhiều hơn FS-T, `TUỲ CHỌN`. Không dùng 50-62 / 20-36 / 12-22 % của nhánh gốc cho nhánh này; không dùng 60-65 / 25-30 / 5-10 % (chưa có bằng chứng, bài thử trượt cả 3 vế).
18. **P2 tự kiểm:** chạy `check-mth-p2.py` như SKILL.md P2 bước 4. **K4 FAIL là đã biết** (bài thử: A 67,4 · B 0 · FS 30,1 %); ghi "K4: nhánh lồng ghép, thay bằng LG-R0..LG-K5" vào `status.md`. Chỉ được miễn K4 khi cả hai điều sau đúng: lệnh 1 in `LỆNH 1 ĐẠT` (bộ kiểm chạy tới dòng `TỔNG` và K4 là dòng FAIL duy nhất; bộ kiểm không chạy được thì lệnh 1 in `LỆNH 1 TRƯỢT`) và lệnh 2 ra 7/7 PASS (LG-R0 đòi có dòng khai nhánh VÀ ≥ 1 cảnh FS-T, nên khai nhánh suông, hay chỉ thêm từ khoá mà không khai nhánh, đều không qua). DỪNG D2.
19. **P3 QA:** chạy `check-mth-p3.py` như SKILL.md P3 bước 5. **Q14 FAIL là đã biết**, ghi vào RESULT như lệch có lý do. Q04, Q16, Q26 vẫn phải đạt (Q26 ở FS-T không chứng minh vật còn trôi, luật 6). Luật 12 chưa có cổng máy theo từng nhát: Q17 đếm `blur` là cắt cứng; `transitionIn` trong manifest là số khai, không phải số đo (bài thử khai `cut` cho 16/17 cảnh liền sau nhát đổi loại dù cả 17 nhát đều nhoè); CD4 (lệnh 5) là tỉ lệ gộp trên mọi điểm cắt, và bộ đo của nó ghi `cung` cho 7/17 nhát đổi loại có nhoè của bài thử. Vì vậy CD4 ≥ 60 % vẫn phải đạt (số không đổi) nhưng chỉ là cổng phụ; bằng chứng cho luật 12 là soi từng nhát ở luật 20. Thêm lệnh 3, 4; lệnh 6 chỉ để xem.
20. **Soi lưới (điều phối, bắt buộc, lệnh 8):** mỗi FS-T 5 mốc: đầu cảnh, +0,3 s, +0,6 s, giữa một từ đang nói, cuối cảnh; thêm khung đầu của cảnh liền sau mỗi FS-T. Đạt khi: thẻ có mặt từ khung đầu; khung đầu sau mỗi nhát A-roll → FS-T không nhoè cả lớp; nền thẻ mờ, mặt không bị cắt; ở mốc giữa từ có chữ theo lời, đúng dấu, nằm trên 1460 px; đồ hoạ chính đã vào trước +0,6 s; vùng đồ hoạ phía trên thẻ ở +0,6 s và ở cuối cảnh khác nhau (vật vẫn trôi, FS3). Khung đầu của A-roll sau FS-T: ghi có nhoè hay không, xét theo luật 12 khi anh chốt chiều này.

## E. Màu, font, phép đo trong thẻ
21. **Lọc màu:** chỉ lọc A-roll và footage thẻ; đồ hoạ (nền kem, FS) giữ màu token của look. `MẶC ĐỊNH` (bài thử đo bằng PSNR cảnh FS so với bản chưa lọc, 37,6 dB). Lọc không làm tăng số điểm ảnh ≥ 254 trong vùng hình A-roll so với bản chưa lọc (bài thử ghi: bản v1 chưa lọc 5-7 điểm, bản giao 0, ở 4 khung 3/30/66/95 s): `TUỲ CHỌN`, chưa có bằng chứng chạy lại được (số chép từ báo cáo, không kèm lệnh đếm). Chuỗi lọc cụ thể do anh chọn trên ảnh M0 / M1 / M2 (chuỗi M1 của bài thử chỉnh cho da và phòng đó): `TUỲ CHỌN`.
22. **Đo độ nét trong thẻ thì bỏ viền:** cửa sổ đo lùi vào ≥ viền + bán kính bo + 4 px (bài thử 30 px; viền và góc bo chiếm 65-78 % năng lượng Laplacian). Hình học thẻ lấy từ code, không ghi cứng. `MẶC ĐỊNH`. Ngưỡng nền ≤ 0,45 / mặt ≥ 0,75 mới hiệu chuẩn trên 8 ảnh của 1 footage: `TUỲ CHỌN`.
23. **Ảnh so sánh, tờ duyệt có chữ Việt:** chỉ rõ file `.ttf` (Be Vietnam Pro), kiểm bảng ký tự (cmap) trước khi vẽ, không dùng font mặc định dự phòng (bài thử: tiêu đề cột vỡ dấu). `MẶC ĐỊNH`.

## F. Lệnh (chạy bằng bash; bộ kiểm nhánh chỉ dùng thư viện chuẩn của Python nên chạy được cả Mac lẫn PC)
`S`, `J` ở SKILL.md và `$WS` là ký hiệu, không phải biến shell có sẵn: đặt ba biến này trước (dòng 0); thiếu thì dòng 0 báo lỗi và không lệnh nào được coi là đạt.
```bash
# 0. đặt biến (đường dẫn có dấu cách thì giữ ngoặc kép)
WS="<gốc repo xưởng>"; S="<thư mục skill>"; J="<thư mục việc>"; : "${WS:?chưa đặt WS}" "${S:?chưa đặt S}" "${J:?chưa đặt J}"; test -f "$S/checks/check-mth-long-ghep.py" || echo "THIẾU bộ kiểm nhánh: DỪNG"
# 1. P2: chỉ K4 được trượt; phải in "LỆNH 1 ĐẠT" (thêm --nen-sang-theo-anh nếu look nền kem sáng như lượt 1-2)
out=$(python3 -X utf8 "$S/checks/check-mth-p2.py" --job "$J" --sau-d2 2>&1); printf '%s\n' "$out" | grep -q '^TỔNG' && ! printf '%s\n' "$out" | grep '^FAIL' | grep -qv '^FAIL K4 ' && echo "LỆNH 1 ĐẠT" || echo "LỆNH 1 TRƯỢT"
# 2. P2: tỉ lệ + nhịp của nhánh (LG-R0 đọc cả dòng Nhánh:, LG-R1, LG-R2, LG-L1, LG-L6a, LG-L6b, LG-K5), phải 7/7; dòng CHUOI_A dùng cho BR6 (luật 16)
python3 -I "$S/checks/check-mth-long-ghep.py" ti-le --planning "$J/work/planning_document.md" --cong
# 3. P2/P3: nhát cắt đổi loại cảnh nằm trong khe lời ≥ 120 ms (LG-L3)
python3 -I "$S/checks/check-mth-long-ghep.py" cat --planning "$J/work/planning_document.md" --transcript "$J/work/transcript_ms.json" --cong
# 4. P3: không lớp chữ nào trong 240 px đáy (LG-N1, cùng điều với Q04)
python3 -I "$S/checks/check-mth-long-ghep.py" chu-day --manifest "$J/work/remotion/scene_manifest.json"
# 5. P3: cắt cứng ≥ 60 % (CD4, bộ đo luồng 1, cần khoá render trống); cổng phụ, không chứng minh luật 12 (luật 19)
bash "$WS/work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/kiem_video.sh" <master.mp4> - "$J/qc/kiem_video" <nhãn> --luat CD4
# 6. P3, chỉ xem: khung có tiếng mà chưa có chữ (xấp xỉ từ plan; KHÔNG đo cảnh FS-T, dòng INFO liệt kê cảnh bỏ qua)
python3 -I "$S/checks/check-mth-long-ghep.py" chu-lien --plan "$J/work/p3/plan.json" --transcript "$J/work/transcript_ms.json" --planning "$J/work/planning_document.md"
# 7. P3: số khung footage thẻ (luật 7), so với from + dur của cảnh FS-T cuối trong lúc có lời ở plan.json
ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 <footage thẻ.mp4>
# 8. P3: lưới khung cho luật 20 (chỉ lấy khung, không đo; mốc giây lấy từ plan.json)
source ~/mth-env/env.sh; "$MTH_PY" -I "$WS/work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/luoi_khung.py" --video <master.mp4> --luc <mốc 1>,<mốc 2>,... --ra "$J/qc/luoi_fst.jpg"
```
Bộ đo luồng 1 (lệnh 5) không nhận ra FS-T: CD3 và BR1-BR5 trên video lồng ghép chưa có nghĩa. BR6 vẫn áp cho chuỗi A-roll thuần nhưng đo bằng dòng `CHUOI_A` của lệnh 2 (luật 16), không đọc số BR6 của lệnh 5.

## G. Bằng chứng (số đo 02/12, chạy lại được)
| Chỉ số | 20 reel (dẫn xuất) | Bài thử 1 |
|---|---|---|
| Người nói có mặt | 92,7 %; 16/20 reel ≥ 90 % | 98,3 % |
| A-roll đầy khung / FS-T / đồ hoạ không người | 31,0 / 61,7 / 7,3 % | 67,4 / 30,8 / 1,7 % |
| Một đoạn FS-T | trung vị 5,25 s (IQR 3,54-8,42) | 2,17-5,90 s, 8 cảnh |
| Một đoạn đồ hoạ không người | trung vị 1,88 s (IQR 1,00-3,05) | 1,77 s, 1 cảnh |
| Chuỗi đồ hoạ có ≤ 2 đoạn | 133/150 | tối đa 1 FS-T liền |
| Nhát cắt A ↔ đồ hoạ là cắt thẳng | 16/16 mẫu soi | 0 (nhoè 200 ms, ngoại lệ gu) |
| Nhát cắt đổi loại trong khe ≥ 120 ms | không đo | 16/17 |
| Cắt cứng (CD4) | không đo | 34,8 %, trượt 60 %; bộ đo ghi `cung` cho 7/17 nhát đổi loại dù cả 17 nhát nhoè |

Chưa áp đợt này: A-roll trong khung điện thoại (L7, anh để sau 08/12). Chưa chốt: chiều cắt FS-T → A-roll (luật 12); thẻ kết CTA có thẻ người nói thì phủ footage thế nào (luật 7); BR1 của luồng 1 (hình quay thật ≥ 14 %) trái LG-R1 khi chép vào skill; BR6 có tính FS-T là "chèn hình" không.
