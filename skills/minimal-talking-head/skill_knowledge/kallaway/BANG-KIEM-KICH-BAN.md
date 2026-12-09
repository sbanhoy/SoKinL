# Bảng kiểm kịch bản Kin, rút từ công thức Kallaway (Opus, 05/12/2026)

Dùng **trước khi quay**, trên kịch bản + shotlist (mục 18-19 kiểm ở bản đọc thử / dựng thô). Mỗi mục là có/không, đo được.
Cột "Cơ sở" lấy từ `CONG-THUC-KALLAWAY.md` (n/20 reel). Mốc giây đo theo thời gian đọc thật hoặc bản đọc thử.

## A. Bảng kiểm (19 mục)

| # | Mục (Có/Không) | Cách đo | Cơ sở |
|---|---|---|---|
| 1 | Câu đầu có từ chủ đề, và từ đó nói xong trước 3,5 s | mốc từ cuối của cụm chủ đề | 19/20 có từ chủ đề; câu đầu xong lúc 3,68 s (trung vị) |
| 2 | Hook (câu đầu trọn ý) xong trước 5,0 s | mốc dấu chấm đầu tiên | 17/20 |
| 3 | Hook có một từ chỉ mức độ hoặc mức cược (nhất, chỉ, bẫy, mất, sai…) | đọc câu đầu | 17/20 có từ cực đại |
| 4 | Trong 8 s đầu có câu khoá: đặt tên, lời hứa kết quả, hoặc uy tín | mốc câu | 16/20 |
| 5 | Shotlist: cảnh đầu là đồ hoạ minh hoạ vật của hook (người nói ở thẻ), giữ tới hết câu hook | đọc shotlist | đồ hoạ trong 3 s đầu 20/20; một cảnh suốt hook 15/20 |
| 6 | Nội dung chính bắt đầu trước 12 s | mốc câu thân đầu tiên | 17/20 |
| 7 | Khái niệm chính có một tên gọn, nói trước 6 s | mốc câu đặt tên | 11/20 (HAY GẶP, nên có) |
| 8 | Thân có ≥ 2 mốc đánh số ("Một là…", "Thứ hai…") | đếm mốc | 11/20 |
| 9 | Giữa hook và CTA có ≥ 1 thiết bị giữ chân (mức cược, ví dụ, sự thật bất ngờ, nhấn thứ hạng, đối lập đám đông) | đếm câu | 14/20 |
| 10 | Mức cược nói bằng số (mất bao nhiêu tiền / bao lâu) | tìm câu | mức cược 13/20 |
| 11 | Có ≥ 1 ví dụ cụ thể có số | tìm "ví dụ / giả sử" + số | 8/20 có cụm ví dụ rõ |
| 12 | Có ≥ 2 câu đảo chiều ("nhưng", "chứ không", "thật ra") | đếm | "but" trung vị 1,36 lần/phút |
| 13 | "bạn" xuất hiện nhiều hơn "mình/tôi" | đếm từ | you > I ở 18/20 |
| 14 | Câu trung vị ≤ 15 âm tiết, không câu nào > 20 âm tiết | đếm âm tiết | Kallaway 15 từ/câu (khác ngôn ngữ, chỉ tham khảo) |
| 15 | Có 1 câu gom bài học ngay trước CTA | tìm câu | 17/20 |
| 16 | CTA bắt đầu ở 70-93 % thời lượng và dài ≤ 20 s | mốc | 17/20; 71-93 %, dài 3,9-19,9 s |
| 17 | CTA **nói thành lời** một hành động + lý do gắn đúng chủ đề bài | đọc lời | 16/20 "Comment <từ chủ đề>" |
| 18 | Shotlist: mỗi câu có số hoặc vật cụ thể có hình riêng, cắt ở đầu câu; mặt đầy khung ≤ 50 % thời lượng | đọc shotlist, cộng giây | cắt ở đầu cụm lời 82 % (ngẫu nhiên 33 %); A0 ≤ 50 % ở 19/20 |
| 19 | Bản đọc thử: ≤ 8 khoảng lặng/phút | `python3 S/scripts/do_lang.py <bản-đọc-thử.mp4>` (exit 0 = ĐẠT, 1 = TRƯỢT; in mốc từng khoảng lặng; cùng cách đo với `lang.py` của 20 reel) | 18/20 reel ≤ 7,87/phút |

## B. Áp vào Kin v3 ("Trả tối thiểu thẻ tín dụng", 75,57 s)

Nguồn: `thu2/work/transcript_ms.json` (mốc đã căn), `planning_document.md`, `scene_manifest.v3.json`, `scripts/lang.py`.

| # | Kết quả | Bằng chứng v3 | Gợi ý sửa (khi trượt) |
|---|---|---|---|
| 1 | **ĐẠT** | "thẻ tín dụng" xong lúc 2,92 s | |
| 2 | **TRƯỢT** | câu đầu xong lúc 5,73 s; lặng 0,51 s sau "dính…" và 0,41 s sau "là cái này" | Đọc một hơi, bỏ ngắt: "Làm ngân hàng mấy năm, cái bẫy thẻ tín dụng mình thấy khách dính nhiều nhất là cái này." (bỏ "rất là", không treo ở "dính…") |
| 3 | **ĐẠT** | "cái bẫy" @ 00:01.6 | |
| 4 | **ĐẠT** | uy tín "Làm ngân hàng mấy năm" @ 00:00.2 | |
| 5 | **TRƯỢT** | s01 HOOK là A-roll + chữ (0-2,87 s), cắt sang s02 giữa câu hook; đồ hoạ đầu tiên (FS3) ở 5,93 s | Mở bằng FS-T: ảnh sao kê (che số thẻ), khoanh dòng "Thanh toán tối thiểu", chữ "cái bẫy"; giữ một cảnh tới hết câu hook (~4 s). Đây là đổi giao diện anh đã duyệt nên làm bản A/B, không thay thẳng. |
| 6 | **ĐẠT** | "Vì bạn đang trả tối thiểu" @ 00:10.5 | |
| 7 | **TRƯỢT** (nên có) | tên "trả tối thiểu" chỉ rõ ở 10,5 s; "cái bẫy thẻ tín dụng" còn chung chung | Thêm cuối hook: "…là cái mình gọi là bẫy trả tối thiểu." (~1,5 s) |
| 8 | **ĐẠT** | "Một là…" @ 00:56.9, "Hai," @ 01:02.9 | |
| 9 | **ĐẠT** | đảo ngược hiểu lầm "chứ không phải là phần còn thiếu" @ 00:28.0; mức cược @ 00:47.9 | |
| 10 | **ĐẠT** | "hơn 8 năm mới trả hết" @ 00:47.9; "Tiền lãi hơn 20 triệu" @ 00:49.9 | |
| 11 | **ĐẠT** | "Ví dụ sao kê của bạn là 30 triệu" @ 00:12.9 | |
| 12 | **ĐẠT** | "Nhưng mà mất…" @ 00:21.2; "chứ không phải…" @ 00:28.0 | |
| 13 | **ĐẠT** | "bạn" 4 lần, "mình" 2 lần (bạn đầu tiên @ 00:10.7) | |
| 14 | **ĐẠT** | trung vị 11 âm tiết/câu; dài nhất 20 (câu hook) | |
| 15 | **TRƯỢT** | sau "hết nợ" @ 01:06.8 vào thẳng "Mình là Kin" | Chèn trước CTA: "Nhớ một câu: trả tối thiểu là trả cho ngân hàng, chưa phải trả nợ." (~3 s) |
| 16 | **ĐẠT** | CTA @ 01:08.8 = 91 % thời lượng, dài 6,8 s | |
| 17 | **TRƯỢT** | lời chỉ "Mình là Kin, phần sau: thấu chi…"; "Theo dõi Kin" chỉ có trên thẻ chữ, không nói | "Lưu lại, kỳ sao kê tới mở ra coi. Mình là Kin, theo dõi để xem phần sau: thấu chi, cái bẫy còn êm hơn." (lưu bài = thứ Kallaway nói kéo follow, `DfN6UEfuvQZ @ 00:47.3`) |
| 18 | **TRƯỢT** | A-roll 78,5 %, đồ hoạ (FS-T) 18,2 %; hai câu chốt số "bạn trả 1 triệu rưỡi" @ 00:37.2 và "nợ chỉ giảm chừng 500 ngàn" @ 00:40.6 là A-roll + chữ | Thêm FS-T cho câu chốt: thanh nợ 30 triệu, trả 1,5 triệu mà thanh chỉ nhích 500 ngàn. Không cần lên 68 % như Kallaway; phần gu do anh duyệt. |
| 19 | **TRƯỢT** | `lang.py`: 13,5 lặng/phút (Kallaway trung vị 4,75); mốc đã căn: 17 khoảng ≥ 0,5 s | Đọc mỗi câu một hơi, dựng cắt lặng > 0,25 s. Chỗ dày nhất: "Cứ vậy / mỗi tháng, / không quẹt thêm / đồng nào, 30 / triệu này" @ 00:43.4-00:47.9 (4 chỗ ngắt) và "Một / là" @ 00:56.9-00:58.1 |

**Điểm v3: 12/19 đạt.** Nội dung (mục 3, 4, 6, 8-14) đã sát công thức. Trượt nằm ở **3 s đầu** (2, 5, 7), **phần kết** (15, 17) và **nhịp đọc/hình** (18, 19).
Ghi chú: mục 18 đụng giao diện anh đã duyệt; số đo chỉ là dữ liệu, quyết định là của anh.
