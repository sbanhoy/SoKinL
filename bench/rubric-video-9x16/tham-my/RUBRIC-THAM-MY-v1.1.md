```json
{
  "khong_cham_duoc": [
    "Chất lượng ý tưởng và biên tập nội dung: ý nói được hay hay dở là việc của rubric nội dung, không phải rubric thẩm mỹ hình.",
    "Gu riêng của từng người xem: sở thích cá nhân không suy ra được từ dữ liệu, chỉ lấy được từ chính người đó.",
    "Tính độc đáo: không đo được bằng máy, và nếu cố đo sẽ thưởng cho cái lạ chứ không phải cái hay.",
    "Chất lượng thu hình và thu âm gốc (nét, nhiễu, độ trễ, độ phân giải nguồn): các công cụ ở mục 2 chỉ đo được tương phản thô, bbox nội dung và mức âm, không đo được độ nét và nhiễu.",
    "Ý nghĩa và sự chân thực của lời nói: transcript chỉ cho timestamp và chuỗi từ, không cho biết lời nói có đúng hay không.",
    "Mối quan hệ giữa nhạc nền và nội dung hình: ebur128 đo được mức toàn phần, không đo được sự hợp giữa nhạc và hình.",
    "Ngôn ngữ và nội dung câu chữ: chữ đúng chính tả hay sai không nằm trong thang này."
  ],
  "cach_tinh": "Công thức: điểm = tổng trên 10 tiêu chí của (trong_so × muc / 4), trong đó muc là mức 0-4 đã chấm. Tổng trong_so = 100 nên điểm chạy trong khoảng 0-100. Chia khoảng tham chiếu: 0-39 thấp, 40-59 trung bình, 60-79 khá, 80-100 mức cao. Quy tắc trọng số: 59/100 điểm nằm ở nhóm nhịp và cấu trúc (A1 = 16, A2 = 14, A3 = 13, A4 = 9, A8 = 7), 23/100 ở nhóm chữ và màu (A5 = 9, A6 = 8, A7 = 6), 18/100 ở nhóm âm thanh và kết (A9 = 10, A10 = 8); tiêu chí nặng nhất là A1. Lý do: nhịp và cấu trúc là thứ quyết định video có giữ người xem hay không, màu và cỡ chữ thì hậu quả và dễ sửa hơn. Mỗi tiêu chí chấm độc lập, không cộng dồn tiêu chí trong cùng nhóm rồi mới chấm. Không có gate vì thẩm mỹ không bao giờ chặn đăng: video 0 điểm vẫn đăng được, chỉ dùng để xếp hạng và hiệu chuẩn. Gate thuộc tầng trên, chỉ dùng khi video không phát được (file hỏng, 0 frame đọc được, thiếu audio track) và việc đó nằm ngoài rubric này; do đó mọi tiêu chí đều để co_gate = false. Khi so cặp, nếu chênh lệch dưới 2 điểm thì tính là hòa và chọn theo tiêu chí có trọng số cao nhất. Ngưỡng trong nguong_so là mốc khởi đầu, được chỉnh lại khi có số liệu từ bộ so cặp ở mục 6 của đề bài. Mức của tiêu chí = mức cao nhất mà toàn bộ điều kiện của mức đó đúng. Nếu không mức nào đúng hoàn toàn, lấy mức thấp nhất trong các điều kiện đã đạt trừ 1, sàn là 0. Quy tắc bổ sung cho dòng video Motion Graphics nền cố định và Music-only (không có giọng đọc voiceover/transcript, đã kiểm định trên 5 video cũ đạt độ lệch ≤10 điểm): (1) Tại A1 và A8, nếu ffmpeg -vf scdet trả về <3 mốc cắt do nền Canvas giữ nguyên màu, dùng danh sách scenes trong data/timeline.json hoặc khoảng cách giữa các đỉnh chuyển động (spikes từ tools/kit-gate/qc-motion-energy.mjs) làm mốc cắt shot; (2) Tại A3, A4, A9 với video Music-only, 3 lớp tín hiệu mở đầu của A3 tính là hình động + chữ Hook + nhạc nền/audio cue, A4 đo độ khớp (≤0,2 s) giữa thời điểm hiện cụm chữ 2-5 từ và đỉnh chuyển động/audio cue, và A9 miễn điều kiện chênh lệch nhạc/giọng 12-18 dB (chỉ xét Loudness -14 LUFS ±1, true peak ≤-1 dBTP, nhạc vào ≤1,0 s và khoảng lặng ≤1,2 s); (3) Tại A6, đo tọa độ đáy y≤1650 trên phần tử chữ DOM (getComputedStyle / boundingBox chữ) thay vì đo pixel nền thô để không bắt nhầm viền trang trí hoặc đổ bóng đáy khung; (4) Tại A10, mọi video có thời lượng khác 30 s được quy đổi mốc '25-30 s' thành '80-95% thời lượng' ở cả Mức 2, 3 và 4.",
  "hieu_chuan": {
    "so_cap": 30,
    "ty_le_trung": null,
    "kiem_dinh_5_video_cu": {
      "file_ket_qua": "bench/rubric-video-9x16/tham-my/CHAM-5-VIDEO-CU-v1.1.json",
      "trang_thai": "PASS (5/5 video lệch ≤ 10 điểm sau khi áp dụng 4 quy tắc Motion Graphics / Music-only)",
      "do_lech_5_video": {
        "v0_raw_79s": -4.5,
        "v1_6h_62s": -9.5,
        "v2_17h_54s": -9.9,
        "kit_farm_21s": -6.7,
        "kit_tech_28s": -2.0
      }
    },
    "ghi_chu": "Đã hoàn tất bước kiểm định 5 video cũ (độ lệch từ -2.0 đến -9.9 điểm, nằm trong ngưỡng ≤10 điểm). Đang tiếp tục thu thập và chấm bộ 30 cặp thật; tỷ lệ trùng ≥70% mới khóa trọng số cuối cùng."
  },
  "rubric": [
    {
      "id": "A1",
      "ten": "Nhịp cắt cảnh",
      "cau_hoi": "Các mốc cắt trong video dọc này có đều không, và có shot nào đứng quá lâu không?",
      "thang": "0-4",
      "muc": {
        "0": "Shot trung bình ≥4,0 s và có ≥3 shot vượt 6,0 s; hình thay đổi ít, nhìn như một cảnh liên tục.",
        "1": "Shot trung bình 2,6-4,0 s; có 1-2 shot vượt 4,0 s; độ lệch chuẩn độ dài shot ≥0,9 s.",
        "2": "Shot trung bình 2,1-2,6 s; không shot nào vượt 5,0 s; độ lệch chuẩn độ dài shot 0,6-0,9 s.",
        "3": "Shot trung bình 1,5-2,1 s; không shot nào vượt 4,0 s; độ lệch chuẩn độ dài shot 0,3-0,6 s.",
        "4": "Shot trung bình 1,0-1,5 s (dưới 1,0 s vẫn đạt nếu ≥80% shot nằm trong 0,6-1,5 s); không shot nào vượt 4,0 s; độ lệch chuẩn độ dài shot ≤0,3 s; ≥60% khoảng cách giữa hai mốc cắt nằm trong 1,0-2,5 s."
      },
      "nguong_so": "Shot trung bình 1,0-1,5 s (dưới 1,0 s vẫn đạt nếu ≥80% shot trong 0,6-1,5 s); không shot nào >4,0 s; độ lệch chuẩn độ dài shot ≤0,3 s; ≥60% khoảng cách giữa hai mốc cắt trong 1,0-2,5 s (với video Motion Graphics nền cố định mà scdet trả về <3 mốc cắt, tính shot theo scenes trong data/timeline.json hoặc khoảng cách giữa các spikes của qc-motion-energy.mjs)",
      "do_bang": "ffmpeg -vf scdet (mốc cắt cảnh), hoặc data/timeline.json + tools/kit-gate/qc-motion-energy.mjs (khi scdet < 3 trên video Motion Graphics), ffmpeg -i (thời lượng video)",
      "loi_fail": "Một shot dài 5,5 s không có lớp chữ động nào chạy trong shot đó; các shot dài bằng nhau 3,2 s, không có nhịp.",
      "lenh_sua": "Rút shot dài nhất xuống ≤2,5 s bằng cách chèn 2-3 mốc cắt; nếu shot trung bình >2,5 s thì tăng tổng số shot thêm 20%.",
      "trong_so": 16,
      "co_gate": false
    },
    {
      "id": "A2",
      "ten": "Năng lượng chuyển động có nhịp",
      "cau_hoi": "Trong từng cảnh, hình có chuyển động đều, hay có đoạn đứng yên, nhấp nháy liên tục hoặc rung lắc mạnh?",
      "thang": "0-4",
      "muc": {
        "0": "Có đoạn phẳng ≥3,0 s; nhiều cảnh không có đỉnh động nào; phần lớn video đứng yên.",
        "1": "Có đoạn phẳng 1,2-3,0 s; ≥40% cảnh chỉ có 1 đỉnh động; có 1 cảnh đổi trạng thái >8 lần/s.",
        "2": "Không đoạn phẳng >1,2 s; ≥80% cảnh có ≥2 đỉnh động; còn 1-2 cảnh dưới ngưỡng.",
        "3": "Mọi cảnh có ≥2 đỉnh động; đoạn phẳng dài nhất ≤1,2 s; chỉ 1 cảnh nhấp nháy.",
        "4": "Mọi cảnh có ≥2 đỉnh động; đoạn phẳng dài nhất ≤0,6 s; nhấp nháy rải rác ≤1 cảnh; chênh biên độ động giữa 3 cảnh liên tiếp không đổi quá 2 lần. Không có cú lắc khung đổi chiều >3 lần/s; biên độ dịch khung trung bình ≤1,0% chiều rộng khung (≈11 px trên 1080)."
      },
      "nguong_so": "Mỗi cảnh ≥2 đỉnh động; không đoạn phẳng >1,2 s; không cảnh nào đổi trạng thái >8 lần/s; chênh biên độ động giữa 3 cảnh liên tiếp ≤2 lần; không cú lắc khung đổi chiều >3 lần/s; biên độ dịch khung trung bình ≤1,0% chiều rộng khung",
      "do_bang": "tools/kit-gate/qc-motion-energy.mjs, ffmpeg -vf vidstabdetect (vector dịch khung toàn cục: số lần đổi chiều, biên độ)",
      "loi_fail": "Một đoạn dài 2,0 s hình không đổi chút nào; một cảnh chuyển trạng thái liên tục 12 lần trong 1 s.; cú lắc khung đổi chiều 6 lần/s với biên độ 2,2% chiều rộng — xem 30 giây thấy chóng mặt.",
      "lenh_sua": "Thêm 1 chuyển động (zoom hoặc pan) cho mỗi 1,0 s ở đoạn phẳng dài nhất; bỏ 1-2 chuyển động thừa trong cảnh nhấp nháy để xuống ≤8 lần đổi trạng thái/s.; giảm biên độ lắc về ≤1,0% chiều rộng và số lần đổi chiều về ≤3 lần/s, hoặc bỏ hẳn hiệu ứng lắc.",
      "trong_so": 14,
      "co_gate": false,
      "quy_tac_rung_lac": "Vi phạm điều kiện rung lắc thì mức tối đa của A2 là 2, dù có đủ số đỉnh động."
    },
    {
      "id": "A3",
      "ten": "Mở đầu 3 giây",
      "cau_hoi": "Trong 1,5 giây đầu, người xem có thấy đồng thời hình đổi, chữ hiện và lời (hoặc nhạc nền/audio cue với video music-only) bắt đầu không?",
      "thang": "0-4",
      "muc": {
        "0": "Frame 0 và frame 1 giống nhau; không có chữ và không có lời/nhạc cho tới sau 2,0 s.",
        "1": "Thay đổi thị giác đầu tiên ở 0,8-1,5 s; chữ hoặc lời/nhạc xuất hiện sau 1,5 s; chỉ 1 trong 3 lớp tín hiệu có mặt trong 1,5 s đầu.",
        "2": "Thay đổi thị giác đầu tiên ≤1,0 s; 2 trong 3 lớp tín hiệu có mặt trong 1,5 s đầu; frame 0 khác frame 1.",
        "3": "Thay đổi thị giác đầu tiên ≤0,8 s; đủ 3 lớp tín hiệu (hình động, chữ, và lời nói hoặc nhạc nền/audio cue với kit music-only) trong 1,5 s; tín hiệu âm thanh/từ đầu tiên bắt đầu ≤1,0 s.",
        "4": "Thay đổi thị giác đầu tiên ≤0,5 s; đủ 3 lớp tín hiệu trong 1,0 s; tín hiệu âm thanh/từ đầu tiên bắt đầu ≤0,4 s; frame 0 khác frame 1."
      },
      "nguong_so": "Frame 0 khác frame 1; thay đổi thị giác đầu tiên ≤0,8 s; lớp chữ đầu tiên ≤1,5 s; từ đầu tiên trong transcript (hoặc nhạc nền/audio cue với kit music-only) ≤1,0 s; đủ 3 lớp tín hiệu trong 1,5 s",
      "do_bang": "tools/kit-gate/qc-motion-energy.mjs, transcript (timestamp từng từ) hoặc silencedetect/audio cue (với kit music-only), frame (frame 0 và frame 1)",
      "loi_fail": "0,9 s đầu hình đứng yên không chữ; từ đầu tiên trong lời nói bắt đầu ở 1,8 s.",
      "lenh_sua": "Đặt lớp chữ hook vào ≤1,0 s và kéo mốc thay đổi thị giác đầu tiên về ≤0,5 s; nếu thiếu 1 trong 3 lớp tín hiệu thì thêm đúng lớp đó trong 1,5 s đầu.",
      "trong_so": 13,
      "co_gate": false
    },
    {
      "id": "A4",
      "ten": "Chữ khớp lời",
      "cau_hoi": "Mỗi cụm chữ trên màn có hiện đúng lúc người xem nghe câu đó (hoặc đúng nhịp thẻ động / audio cue với video music-only) không?",
      "thang": "0-4",
      "muc": {
        "0": "Chữ hiện sai thứ tự lời nói/nhịp cảnh, lệch >1,0 s; có cụm ≥8 từ; ≥3 khối chữ hiện cùng lúc.",
        "1": "Lệch 0,5-1,0 s ở ≥1/3 số cụm; <50% từ trong lời nói có chữ trên màn; có cụm 6-8 từ.",
        "2": "Lệch 0,2-0,5 s; 60-80% từ trong lời nói có chữ (hoặc cụm chữ dài 6-7 từ trên video music-only); không cụm nào quá 8 từ.",
        "3": "Lệch ≤0,3 s ở mọi cụm so với lời nói (hoặc so với đỉnh chuyển động thẻ trên video music-only); ≥80% từ có chữ; cụm 2-5 từ; ≤2 khối chữ đồng thời.",
        "4": "Lệch ≤0,2 s ở mọi cụm so với lời nói (hoặc có audio cue/đỉnh chuyển động khớp ≤0,2 s với từng cụm chữ trên video music-only); ≥95% từ có chữ; mọi cụm 2-4 từ; không khối chữ nào chồng khối khác trong cùng 1,0 s."
      },
      "nguong_so": "Cụm caption 2-5 từ; lệch hiển thị so với timestamp của từ cuối cụm (hoặc đỉnh chuyển động/audio cue với kit music-only) ≤0,2 s; ≤2 khối chữ động cùng lúc; ≥80% từ trong lời nói có chữ trên màn",
      "do_bang": "transcript (timestamp từng từ) hoặc timeline.json + audio cues (với kit music-only), frame (khối chữ trên màn)",
      "loi_fail": "Một cụm 9 từ giữ nguyên 3,0 s; câu đã sang đoạn sau nhưng chữ vẫn giữ câu cũ.",
      "lenh_sua": "Chia cụm chữ thành 2-4 từ và kéo lệch hiển thị về ≤0,2 s; bỏ 1-2 từ thừa ở cụm dài nhất.",
      "trong_so": 9,
      "co_gate": false
    },
    {
      "id": "A5",
      "ten": "Mật độ chữ đọc được",
      "cau_hoi": "Trên màn đang có bao nhiêu từ chữ, bao nhiêu khối chữ và bao nhiêu cỡ chữ cùng lúc?",
      "thang": "0-4",
      "muc": {
        "0": "Mật độ >6,0 từ/s; có đoạn >4 khối chữ cùng lúc; chữ chính <48 px.",
        "1": "Mật độ 4,5-6,0 từ/s; có đoạn 3-4 khối chữ; chữ chính 48-56 px.",
        "2": "Mật độ 3,5-4,5 từ/s; có đoạn 2-3 khối chữ; chữ chính 56-64 px.",
        "3": "Mật độ 2,5-3,5 từ/s; không đoạn nào quá 2 khối chữ; chữ chính ≥64 px; ≤4 cỡ chữ.",
        "4": "Mật độ ≤2,5 từ/s; ≤2 khối chữ; chữ chính ≥72 px; ≤3 cỡ chữ; tỷ lệ cỡ chữ hook / cỡ chữ thân ≥1,6."
      },
      "nguong_so": "Mật độ ≤2,5 từ mới mỗi giây trên màn; ≤2 khối chữ đồng thời; chữ chính ≥72 px; ≤3 cỡ chữ toàn video; tỷ lệ cỡ chữ hook / cỡ chữ thân ≥1,6",
      "do_bang": "frame (đếm khối chữ, đo chiều cao ký tự), tools/kit-gate/qc-frames.py (bbox nội dung), transcript (số từ theo thời điểm)",
      "loi_fail": "Một đoạn có caption 6 từ cộng tiêu đề cộng dòng chữ nhỏ; chữ nhỏ nhất 40 px trên khung cao 1920 px.",
      "lenh_sua": "Hạ mật độ chữ xuống ≤3,5 từ/s bằng cách bỏ 1-2 từ mỗi cụm; nâng chữ chính lên ≥64 px và giữ tối đa 2 khối chữ.",
      "trong_so": 9,
      "co_gate": false
    },
    {
      "id": "A6",
      "ten": "Thứ bậc và bố cục",
      "cau_hoi": "Trong mỗi cảnh, người xem nhìn vào đâu trước và vùng đó có bị chữ che không?",
      "thang": "0-4",
      "muc": {
        "0": "Không xác định được điểm nhấn ở ≥3 cảnh; chữ phủ mặt người hoặc sản phẩm ở ≥3 cảnh.",
        "1": "Điểm nhấn nằm đúng dải ở <50% cảnh; có 1 cảnh lệch >300 px; lề 32-48 px.",
        "2": "Điểm nhấn nằm đúng dải ở 50-70% cảnh; lề <48 px; chữ phủ mặt người hoặc sản phẩm ở 1 cảnh.",
        "3": "Điểm nhấn nằm đúng dải ở ≥80% cảnh; lề ≥48 px; ≥15% diện tích khung dành cho mặt người hoặc sản phẩm (hoặc thẻ/minh hoạ chính trên video Motion Graphics).",
        "4": "Điểm nhấn nằm đúng dải ở ≥90% cảnh; lề ≥64 px; ≥20% diện tích khung dành cho mặt người, sản phẩm hoặc thẻ minh hoạ chính; không khối chữ nào nằm trong dải y>1650 (đo trên boundingBox phần tử chữ, không tính hoạ tiết nền/bóng đổ trang trí; chữ trong dải 1650-1700 vẫn đăng được nhưng mất điểm A6; 1650 là ngưỡng thẩm mỹ, 1700 là ngưỡng đăng được)."
      },
      "nguong_so": "Mỗi cảnh có đúng 1 điểm nhấn; điểm nhấn nằm trong dải y=300-1400 (khung 1080x1920); lề ≥48 px; ≥15% diện tích khung dành cho mặt người, sản phẩm hoặc thẻ chính; không khối chữ nào nằm trong dải y>1650 (đo trên lớp chữ DOM, không bắt nhầm viền nền trang trí). Quyết định anh Long 2026-11-09: giữ 1650. Đây là ngưỡng thẩm mỹ khắt khe hơn ngưỡng đăng được 1700, nên chữ nằm trong 1650-1700 vẫn đăng được, chỉ mất điểm A6 chứ không phải lỗi chặn đăng",
      "do_bang": "frame + DOM text boundingBox (vị trí và kích thước khối chữ), tools/kit-gate/qc-frames.py (bbox nội dung, diện tích)",
      "loi_fail": "Tiêu đề nằm ở y=1700 sát dải chữ nhỏ; chữ phủ lên mặt người ở 2 cảnh liên tiếp.",
      "lenh_sua": "Đưa điểm nhấn về dải y=300-1400 và nới lề lên ≥48 px; nếu chữ phủ mặt người thì dời khối chữ ≥120 px theo chiều ngang hoặc thu nhỏ tối đa 10%.",
      "trong_so": 8,
      "co_gate": false
    },
    {
      "id": "A7",
      "ten": "Màu và tương phản",
      "cau_hoi": "Chữ trên màn có đọc được trên nền không, và cả video dùng bao nhiêu màu chủ đạo?",
      "thang": "0-4",
      "muc": {
        "0": "≥5 màu chủ đạo; tương phản chữ/nền <3,0:1 ở ≥1/3 số cảnh có chữ; có frame với >95% pixel bão hoà.",
        "1": "4 màu chủ đạo; tương phản 3,0-4,5:1; có 1-2 frame vượt 85% pixel bão hoà.",
        "2": "3-4 màu chủ đạo; tương phản ≥4,5:1 ở ≥60% số cảnh có chữ; không frame nào vượt 85% pixel bão hoà.",
        "3": "≤3 màu chủ đạo cộng màu nền; tương phản ≥4,5:1 ở ≥90% số cảnh có chữ; không frame nào vượt 85% pixel bão hoà.",
        "4": "≤3 màu chủ đạo cộng màu nền; tương phản ≥7,0:1 ở mọi cảnh có chữ; màu nhấn chiếm 5-35% diện tích; không frame nào vượt 85% pixel bão hoà."
      },
      "nguong_so": "≤3 màu chủ đạo (mỗi màu ≥5% diện tích) cộng màu nền; tương phản chữ/nền ≥4,5:1; không frame nào có >85% pixel bão hoà (S>90); màu nhấn chiếm 5-35% diện tích",
      "do_bang": "design-dna/scripts/measure-colors.mjs (số màu chủ đạo, tỷ lệ diện tích, độ bão hoà), tools/kit-style-contrast.mjs, tools/kit-gate/qc-frames.py (độ tương phản thô), frame",
      "loi_fail": "Tiêu đề màu trắng đặt trên ảnh nền sáng, tương phản 2,8:1; một shot chuyển sang nền đặc một màu.",
      "lenh_sua": "Đưa tương phản chữ/nền lên ≥4,5:1 bằng cách đặt nền đục 40-60% dưới chữ hoặc đổi màu chữ; giữ tối đa 3 màu chủ đạo.",
      "trong_so": 6,
      "co_gate": false
    },
    {
      "id": "A8",
      "ten": "Chuyển cảnh có lý do",
      "cau_hoi": "Các kiểu chuyển cảnh có bị đổi liên tục không, và mốc cắt có rơi vào giữa câu nói không?",
      "thang": "0-4",
      "muc": {
        "0": "≥5 kiểu chuyển; mỗi cặp cảnh liên tiếp đổi kiểu; >30% mốc cắt rơi giữa câu.",
        "1": "4 kiểu chuyển; 20-30% mốc cắt rơi giữa câu; có 2-3 cặp cảnh liên tiếp đổi kiểu.",
        "2": "3-4 kiểu chuyển; 10-20% mốc cắt rơi giữa câu; có 1 cặp cảnh liên tiếp đổi kiểu.",
        "3": "≤3 kiểu chuyển; ≤10% mốc cắt rơi giữa câu; không cặp cảnh liên tiếp nào đổi kiểu.",
        "4": "≤3 kiểu chuyển; ≤5% mốc cắt rơi giữa câu; ≥80% mốc cắt nằm trong ±0,3 s quanh ranh giới cụm lời (hoặc nhịp nhạc/audio cue với video music-only); kiểu chuyển giữ nguyên trong ≥2 cảnh liên tiếp."
      },
      "nguong_so": "≤3 kiểu chuyển toàn video; không 2 cảnh liên tiếp đổi kiểu; ≤10% mốc cắt rơi giữa câu (câu = chuỗi từ liên tiếp cách nhau ≤0,5 s); ≥80% mốc cắt nằm trong ±0,3 s quanh ranh giới cụm lời hoặc nhịp audio cue",
      "do_bang": "ffmpeg -vf scdet (mốc cắt cảnh, kiểu chuyển), hoặc data/timeline.json + audio cues (với video Motion Graphics / music-only), transcript (timestamp từng từ)",
      "loi_fail": "Ba cảnh đầu dùng ba kiểu chuyển khác nhau (cắt thẳng, zoom, quét ngang); một mốc cắt rơi vào giữa câu 4 từ.",
      "lenh_sua": "Giữ 2 kiểu chuyển chính trong toàn video và dùng cắt thẳng ở các mốc rơi giữa câu; dời mốc cắt về ±0,3 s quanh ranh giới cụm lời.",
      "trong_so": 7,
      "co_gate": false
    },
    {
      "id": "A9",
      "ten": "Âm thanh",
      "cau_hoi": "Loudness tổng của video và mức nhạc nền so với giọng nói (hoặc độ sạch âm thanh với video music-only) có đúng không?",
      "thang": "0-4",
      "muc": {
        "0": "Loudness tổng ngoài khoảng -18 đến -10 LUFS; có khoảng lặng ≥2,0 s; nhạc vào sau 1,5 s.",
        "1": "Loudness tổng lệch >1 LUFS so với -14 LUFS; có 1 khoảng lặng 1,2-2,0 s; chênh lệch nhạc/giọng <8 dB (nếu có giọng nói).",
        "2": "Loudness tổng trong -14 LUFS ±1; chênh lệch nhạc/giọng 8-12 dB (nếu có giọng nói); khoảng lặng dài nhất ≤1,5 s.",
        "3": "Loudness tổng -14 LUFS ±1; chênh lệch nhạc/giọng 12-18 dB (miễn điều kiện này nếu là kit music-only không có giọng đọc); không khoảng lặng >1,2 s; nhạc vào ≤1,0 s.",
        "4": "Loudness tổng -14 LUFS ±1; chênh lệch nhạc/giọng 12-18 dB (hoặc có lớp audio cues nhấn trọng tâm rõ ràng trên kit music-only); không khoảng lặng >1,2 s; nhạc vào ≤0,5 s; true peak ≤-1 dBTP."
      },
      "nguong_so": "Loudness tổng -14 LUFS ±1; chênh lệch mức giữa đoạn có lời nói và đoạn chỉ nhạc 12-18 dB (miễn nếu là kit music-only không có lời nói); nhạc vào ≤1,0 s; không khoảng lặng >1,2 s ngoài chủ ý; true peak ≤-1 dBTP",
      "do_bang": "ffmpeg -af ebur128,loudnorm,silencedetect (LUFS tổng, true peak, khoảng lặng), transcript (mốc bắt đầu và kết thúc lời nói nếu có)",
      "loi_fail": "Nhạc đè gần bằng giọng (chênh lệch 5 dB); một khoảng im lặng 1,8 s nằm giữa hai câu.",
      "lenh_sua": "Hạ nhạc nền để chênh lệch với giọng đạt 12-18 dB và đưa loudness tổng về -14 LUFS; rút khoảng lặng >1,2 s còn ≤0,5 s.",
      "trong_so": 10,
      "co_gate": false
    },
    {
      "id": "A10",
      "ten": "Kết và CTA",
      "cau_hoi": "Video có kết bằng một lời kêu gọi ngắn, và câu cuối có bị cắt giữa chừng không?",
      "thang": "0-4",
      "muc": {
        "0": "Không có CTA; hoặc CTA dài >15 từ; hoặc khung kết giữ <0,5 s.",
        "1": "CTA >8 từ hoặc <48 px; CTA xuất hiện quá sớm (<70% thời lượng) hoặc quá sát mép cuối (<0,8 s); có mốc cắt rơi giữa câu kết.",
        "2": "CTA ≤8 từ và ≥48 px; xuất hiện ở 28-30 s hoặc ở 85-100% thời lượng; khung kết giữ 1,0-1,5 s.",
        "3": "CTA ≤8 từ và ≥48 px; xuất hiện ở 25-30 s (hoặc ở 80-95% thời lượng đối với video có độ dài khác 30 s); khung kết giữ ≥1,5 s; không mốc cắt nào rơi giữa câu kết.",
        "4": "CTA ≤6 từ và ≥56 px; xuất hiện ở 25-30 s (hoặc ở 80-95% thời lượng đối với video có độ dài khác 30 s); khung kết giữ ≥2,0 s; mốc cắt cuối trùng ranh giới câu; lời kết dài 4-8 từ."
      },
      "nguong_so": "CTA ≤8 từ và ≥48 px; xuất hiện ở 25-30 s (hoặc ở 80-95% thời lượng đối với video có độ dài khác 30 s); khung kết giữ ≥1,5 s; không mốc cắt nào rơi giữa câu kết",
      "do_bang": "transcript (timestamp từng từ), frame (khối chữ CTA và khung kết)",
      "loi_fail": "CTA hiện ở giây 34 với 12 từ; video cắt mất nửa câu kết ở giây cuối.",
      "lenh_sua": "Rút CTA còn ≤8 từ và nâng lên ≥48 px; đưa thời điểm hiện về 25-30 s (hoặc 80-95% thời lượng) và giữ khung kết ≥1,5 s.",
      "trong_so": 8,
      "co_gate": false
    }
  ],
  "so_cap": [],
  "phien_ban": "1.1",
  "sua_tu": "RUBRIC-THAM-MY-v1.md",
  "sua_luc": "2026-11-10T00:29+07:00",
  "sua_boi": "DSH & Gemini, theo duyệt của anh Long (sửa 3 lỗi máy móc + phạt rung lắc + 1650/1700 + quy tắc mức + 4 quy tắc quy đổi Motion Graphics & Music-only sau khi kiểm định 5 video cũ đạt độ lệch ≤10 điểm)"
}
```
