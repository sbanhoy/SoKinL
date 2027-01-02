# Nhận xét thẩm mỹ của anh Long (06–08/12/2026) — luật của skill minimal

Anh Long 09/12/2026: «A quyết định là bỏ gu, còn 10 nhận xét thẩm mỹ mới đó là của skill minimal.»
Skill gu `ds-gu-anh-long` đã gỡ. Từ nay nhận xét thẩm mỹ cho video talking-head ghi vào skill này, mỗi luật kèm **phép thử** đo hoặc soát lại được.
Chú thích: `S` = `skills/minimal-talking-head`, `J` = thư mục job (`work/<ngày>-<việc>/`).

## Bảng đối chiếu 10 nhận xét

| # | Nhận xét (ngày) | Trạng thái | Nằm ở đâu |
|---|---|---|---|
| 1 | B-roll viết riêng, không kiểu an toàn (06/12) | **thêm mới** (một phần đã có ở `17 hieu ung B-roll.md` luật 4, dòng 71) | L1 bên dưới |
| 2 | Dùng rộng 17 hiệu ứng: mọi cảnh ≥ 1, mốc 12/17, «ít nhất 1» là sàn (08/12) | đã có | `17 hieu ung B-roll.md` dòng 60–61 |
| 3 | Look duyệt theo từng video, dừng D1 (08/12) | đã có | `SKILL.md` dòng 90 (D1 luôn cần anh) + dòng 125 (cổng `S/checks/check-d1.sh J`) |
| 4 | Kịch bản văn nói đủ chủ vị + từ nối (06/12) | **thêm mới** | L2 bên dưới |
| 5 | Nhạc nền chọn sẵn dở; ACE-Step tự làm (06/12) | **thêm mới** | L3 bên dưới |
| 6 | FS dựng giàn trước, không chờ lời; phụ đề cụm 2–5 từ; lớp tối không đè cằm (07/12) | đã có | `Rule Book - bo sung long-ghep.md` luật 11 (dòng 24), 14b (dòng 30), bộ kiểm `check-mth-fst.py` (dòng 68–70); `SKILL.md` P1 bước 4 (dòng 100) |
| 7 | Chuẩn so = video Arthur Brooks (01/12) | **thêm mới** | L4 bên dưới |
| 8 | B-roll vào cảnh quay, học hallmark (07/12) | đã có | `17 hieu ung B-roll.md` dòng 48–71 (6 dấu AI, luật sàn, 3 hướng, tự chấm 6 trục) |
| 9 | Mã màu lấy theo nhãn in (07/12) | **thêm mới** | L5 bên dưới |
| 10 | Nghe lại bản cắt: đảo tiếng, chép lại lời, −14 LUFS (06/12) | đã có | `SKILL.md` P1 bước 6 (dòng 103–104), P4 (dòng 129, 152) |

Kin 2 v6/v7 «nền sáng, xanh non bộ 43» là **look riêng của video đó**, không phải luật chung (xem #3).

## L1. B-roll viết riêng cho từng cảnh, không kiểu an toàn
Anh 06/12 (Kin tập 2): «tại sao lại chọn phong cách an toàn, phong cách quá AI vậy?» · «Viết riêng đi, đừng dùng skill ds-tao-anh, b roll dùng kiểu an toàn này khiến nó quá AI, rất xấu.» Kin2 v3 chấm B-roll 2/10.
- Mỗi cảnh B-roll vẽ bằng mã có component riêng trong `src/<lượt>/` của job, vẽ đúng vật mà câu nói nhắc tới, có chiều sâu và chuyển động thật.
- Không dùng `/ds-tao-anh` để tạo hình B-roll. Không bê nguyên thẻ kem phẳng, thanh, viên của `src/kitlg/` làm B-roll (kitlg chỉ để dựng FS-T).
- Trước khi vẽ: xem template Remotion đẹp có sẵn và các reel mẫu, rồi làm luật 4 của `17 hieu ung B-roll.md` (3 hướng).
- **Phép thử:** (a) cột `nguon` trong shotlist của mọi cảnh B-roll không có `ds-tao-anh`; (b) mỗi mã cảnh B-roll có file hoặc component riêng trong `src/<lượt>/`; nếu chỉ import một thẻ từ `kitlg/` mà không đổi gì thì **trượt**; (c) lưới ảnh tĩnh B-roll do người khác người dựng duyệt, không có dấu nào trong 6 dấu AI (`17 hieu ung B-roll.md` dòng 50–55).

## L2. Lời kịch bản là văn nói đủ chủ vị
Anh 06/12 chê bản DSH tập 2 «Thấu chi» (đã qua 3 tầng DSH và cổng số): «văn nói mà không chủ vị, toàn nói kiểu tiêu điểm». Gốc lỗi: đề ghi «câu ngắn», cổng chỉ đo độ dài câu.
- Mỗi câu là câu người thật nói ra: có chủ ngữ và động từ, có từ nối khi chuyển ý («thì, mà, nên, vì, chứ»). Cấm câu kiểu tít báo hoặc mảnh danh từ (vd «Một là tiền lãi, thường tính theo ngày, từ đồng đầu tiên.»).
- Đề và tiêu chí đòi «đủ chủ vị», không đòi «câu ngắn». Lời cần gu, nên Opus viết và sửa; DSH không viết lời.
- **Phép thử:** người nghiệm thu đọc thành tiếng từng câu, ghi vào phiếu danh sách câu thiếu chủ ngữ hoặc động từ. Danh sách phải rỗng (= 0 câu) thì mới gửi anh. Phiếu không có dòng «đã đọc thành tiếng N/N câu» thì coi như chưa nghiệm thu.

## L3. Nhạc nền: không mặc định lấy bài có sẵn
Anh 06/12 nghe Kin2 v3-nhac (Beauty Flow, Kevin MacLeod): «nhạc nền hơi dở». Anh đã cho cài ACE-Step (`tools/ace-step-install.sh`, `tools/hf-fetch-ace-step.sh`) để tự làm nhạc.
- Ở D2 (bản kế hoạch), hỏi anh một câu: làm nhạc riêng bằng ACE-Step cho tập này, hay dùng nhạc có sẵn (`$MTH_MUSIC_DIR`). Mặc định đề xuất: ACE-Step nếu còn ngân sách.
- **Phép thử:** `J/status.md` có dòng `nhac: ace-step`, `nhac: san (anh chọn <ngày>)` hoặc `nhac: flow-music (anh tạo <ngày>)` (L13). Không có dòng đó thì không trộn nhạc ở P4.

## L4. Chuẩn so chất lượng = video Arthur Brooks
Anh 01/12: «Brook» là ông Arthur Brooks (đầu trọc), người trong các video mẫu `S/Reference folder/ref_*.mp4` (phân tích P01–P11 ở `Rule Book.md`). Anh nói «cách xa chất lượng của Brook» là so với các video này; khoảng cách lớn nhất là chuyển động và B-roll.
- So bằng số đo chạy lại được trên cùng loại cảnh (nhịp cắt, thời lượng cảnh, số hiệu ứng, cỡ chữ, LUFS), không so bằng cảm tính.
- **Phép thử:** báo cáo nào nói «gần/xa chuẩn» phải nêu ít nhất 1 file `ref_*.mp4` cụ thể, số đo của nó, số đo của bản mình và lệnh đo dùng chung cho cả hai.

## L5. Mã màu = nhãn tác giả in trên hình
Anh 07/12 (preset @hoanganh_thrive): «lấy đúng mã màu tác giả công bố trên hình». DSH đo pixel và OCR làm lệch 21/132 mã.
- Mã màu là nhãn in, đọc bằng mắt trên ảnh trung vị nhiều khung, phóng to 5–10 lần. Cấm lấy giá trị pixel làm mã (nén video và chỉnh màu làm lệch).
- Nhãn rõ ràng in nhầm (chép từ thẻ khác, thẻ cùng khung vẫn khớp) thì dùng màu thật, ghi trường `nhan_in` (mã tác giả in) kèm ảnh kiểm chứng, và báo anh.
- Vai màu của tác giả: A = nền, B = chữ, C = nhấn; gắn theo thứ tự tác giả nói, không theo vị trí thẻ.
- **Phép thử:** chạy `work/2026-12-06-hoanganh-thrive/tools/kiem-nhan-in.py` (hoặc bản tương đương) và đối chiếu bảng đọc mắt. Số mã lệch nhãn phải bằng 0, trừ các dòng có `nhan_in` kèm ảnh kiểm chứng.

## L6. Tiếng/SFX theo nghĩa từng cảnh, không dùng bộ mặc định (anh Long 15/12/2026)
Anh duyệt âm thanh dựng thử Brooks v6-sfx nhưng nhận xét: «vẫn lựa chọn theo lối mòn an toàn». Gốc: bộ 8 SFX chung của `p4_sfx.py` + luật «mỗi điểm cắt 1 cú» là thứ model tự với tới (cùng loại lỗi L1 và L5; nguyên tắc chống mặc định lấy từ repo hallmark `github.com/nutlope/hallmark`: gọi tên cái mặc định, rồi chọn khác có lý do).
- **Reel tác giả đã có nhạc** thì chỉ thêm SFX, không thêm nhạc nền (anh 15/12: «có nhạc nền rồi»). Kiểm bằng nền tiếng ở khoảng nghỉ trước khi sinh nhạc.
- **Mỗi cue** trong `sfx_cues.json` có 3 trường: `cho` (mốc), `y_nghia` (cảnh/câu nói nào gọi tiếng này), `khac_mac_dinh` (một câu: cue mặc định của `p4_sfx` sẽ là gì, và vì sao cue này khác). Ưu tiên tiếng của vật trong cảnh hơn tiếng chung (whoosh, tick); cú ở điểm cắt phải gắn với nghĩa lời, cắt không mang nghĩa thì không cần cú.
- **Khoảng lặng có chủ ý:** ít nhất 1 chỗ cắt SFX ở câu đỉnh (câu người xem phải nghe lời, không nghe hiệu ứng), ghi vào `khac_mac_dinh`.
- Người duyệt tiếng khác người thiết kế cue (như L1).
- **Phép thử (đo được):** (1) ≥ 50 % số cue có `khac_mac_dinh` không rỗng và khác chữ «mặc định»; (2) ≥ 1 khoảng lặng có chủ ý ≥ 0,3 s ở câu đỉnh, có trong cue; (3) không có 2 cue liền kề dùng cùng 1 mẫu tiếng; (4) bộ kiểm tiếng sẵn có (đỉnh thật ≤ −1,5 dBTP, −14 LUFS, cú nổi so với nền) vẫn đạt.
- **Mức tin:** mới có 1 video (Brooks v6, `work/2026-12-12-brooks-thu/`, đề xuất của Pro PHIEU-PRO-07). Chưa chạy lần hai; ngưỡng 50 % là đề xuất của Pro, chưa hiệu chuẩn.

## L7. Theme hợp thể loại video, không mặc định kiểu báo chí (anh Long 17/12/2026)
Anh soi vid1214 v2 (`work/2026-12-14-vid-kiem-tien/`): «font + preset giống kiểu báo chí, mà đây là video kiểu giải thích cá nhân». Gem (BAO-CAO-GEM-45b, không biết ý anh) cũng kết luận serif hẹp tương phản cao + nền đen tuyền/xanh cobalt rực = editorial/keynote, lạnh, xa cách với giọng tâm sự «anh/em». Cùng loại lỗi L1/L6: lấy look quen tay.
- **Gọi tên thể loại trước khi chọn look (D1):** ghi `the_loai` (giải thích cá nhân · tin tức/phân tích · hướng dẫn · bán hàng...) và `cam_giac_preset` (preset ứng viên gợi thể loại gì) vào `J/work/look.md`. Hai dòng phải khớp nhau.
- **Giải thích cá nhân:** không dùng serif hẹp tương phản cao làm chữ nhấn chính; không để đen tuyền hay xanh bão hoà gắt làm nền chủ đạo; không nhảy nền liên tục giữa các mảng tương phản (xanh → trắng → đen). Ưu tiên ấm, gần (nền kem/giấy hoặc tối dịu, sans tròn như Be Vietnam Pro).
- **Nguồn màu:** ứng viên lấy từ bộ 43 preset @hoanganh_thrive (`work/2026-12-06-hoanganh-thrive/PRESETS-v4b.md`, `presets-v4b.json`, mã theo L5), ghi số bộ đã chọn; tự phối ngoài bộ thì ghi lý do.
- **Màu nhấn không trùng logo** thương hiệu xuất hiện trong video (vd Claude `#D97757`), kẻo logo chìm.
- **Phép thử:** (1) `look.md` có `the_loai` + `cam_giac_preset`, không mâu thuẫn; (2) với giải thích cá nhân: font chữ nhấn không phải serif condensed/Didone, nền chủ đạo không có độ sáng < 8 % trên > 50 % số cảnh đồ hoạ; (3) màu nhấn lệch mọi màu logo trong video tổng |ΔR|+|ΔG|+|ΔB| ≥ 90; (4) có số bộ preset HoangAnh hoặc lý do tự phối; (5) một người xem độc lập (Gem, phiếu không ghi ý anh) gọi tên thể loại theme khớp `the_loai`.
- **Mức tin:** 1 video chê (vid1214 v2) + 1 đánh giá độc lập trùng ý + **1 video anh khen làm theo luật** (vid1214 v3-kem, 17/12: «Tốt đó. Đủ để đăng lên mạng xã hội»; bộ #20 kem `#FDEFD6` / burgundy `#731328` / vàng `#FEC408`, Lora + Be Vietnam Pro, lưu ở `assets/reusable/theme/kem-burgundy-vang-lora/`). Đây là 1 ứng viên đã đạt cho thể loại giải thích cá nhân, **không phải look mặc định** (L3-#3 vẫn áp: look duyệt theo từng video, chống lối mòn an toàn). Ngưỡng 8 % và 90 là đề xuất chỉ huy, chưa hiệu chuẩn.

## L8. Đạt dựng ≠ nên đăng: ghi mục đích video ngay từ P2 (anh Long 17/12/2026)

- **Lời anh (17/12, vid1214 v3-kem):** «Tốt đó. Đủ để đăng lên mạng xã hội mặc dù video này ko nên đăng vì nội dung chỉ là cái anh nói với em. Điểm cần cải thiện: a sẽ train cho em thêm các hiệu ứng và preset.»
- **Hai trục tách riêng:** (1) chất lượng dựng: chấm theo P5, Gem, lưới; (2) giá trị nội dung với người xem: lời nói có dành cho khán giả không, hay là lời dặn nội bộ (anh nói với đội AI, phiếu giao việc). Bản dựng đạt trục 1 vẫn có thể không đăng vì trục 2.
- **Cách làm (anh sửa 17/12: «thumbnail vẫn phải làm, vẫn phải là 1 video hoàn chỉnh dù có đăng video hay không, làm mới có kinh nghiệm»):** `planning_document.md` có dòng `Mục đích: đăng` hoặc `Mục đích: training (lý do)`. **Video training vẫn làm trọn gói như bản đăng**: dựng, nghiệm thu, thumbnail, caption. Chỉ khác một điểm: không đưa vào lịch đăng. Ai thấy nội dung là lời dặn nội bộ thì ghi `training` và báo anh 1 dòng; anh đổi thì theo anh. Luật này **không chặn, không bớt** bước nào, chỉ gắn nhãn.
- **Phép thử:** `grep -E "^Mục đích: (đăng|training)" J/planning_document.md` ra đúng 1 dòng; dù `đăng` hay `training`, `J/` đều có file thumbnail đã nghiệm thu và caption; nếu `training` thì `J/status.md` không có lịch đăng.
- **Mức tin:** 1 video (vid1214). Kin2 v7 trước đó cũng là «chỉ training» (anh 08/12), cùng ý.

## Năm luật từ video Janu ver3e (anh Long chốt 01/01/2027: «Đưa vào skill»)
Nguồn: `work/2026-12-31-minimal-nghiem-thu/` (ver1 và ver2 anh chê B-roll, ver3e anh chốt). **Mức tin: 1 video.** Năm luật này thắng luật cũ khi mâu thuẫn. Chúng không đổi ngưỡng bộ kiểm nào: mục P3 trượt vì làm theo L9 hoặc L10 (hay gặp Q14 tỉ lệ A-roll, Q16 rời mặt, Q19 lệch chữ và lời) thì ghi là «lệch có lý do» rồi đưa anh xem ở D5.

## L9. Mỗi chữ hiện ít nhất 1 giây
Anh 31/12: «chuyển cảnh nhanh quá đôi khi có những chữ vừa xuất hiện đã chuyển, em đặt min time hiển thị mỗi chữ 1 giây nhé».
- Tính từ lúc chữ hiện tới lúc nó tắt, cho **từng chữ**, kể cả chữ cuối câu. Đặt ngay ở bản kế hoạch, không vá sau khi dựng.
- Không đủ 1 giây thì theo thứ tự: gộp cảnh, rồi bỏ chữ của câu phụ, rồi cho chữ cuối hiện sớm hơn lời một chút. Ver3e gộp 28 còn 18 cảnh, lệch lời nhiều nhất 0,55 s.
- **Phép thử:** `python checks/check-chu-1s.py J/remotion/src/plan.json` ra PASS, chạy trước khi dựng.

## L10. B-roll ưu tiên vẽ một nhân vật đi xuyên suốt câu chuyện
Anh 31/12 chê ver2 dùng clip người: «chuyển qua không hiểu luôn rồi… cô gái gập laptop nhưng gương mặt cô ấy không có gì phấn khởi cả nên b roll ko đạt. Anh nghĩ em vẽ broll minh hoạ theo cách em vẽ bông hoa nở hay hơn».
- Lời nói về cảm xúc, động viên, thay đổi bản thân: chọn **một** nhân vật hoặc vật ẩn dụ, vẽ bằng mã, giữ nguyên nó qua mọi cảnh và cho nó thay đổi theo lời (ver3e: bông hoa là mình, thẻ nhân viên là công việc). Không đổi ẩn dụ giữa chừng.
- Chỉ dùng clip người thật khi **cả việc làm lẫn nét mặt** đều đúng cảm xúc của câu nói. Một trong hai sai thì vẽ.
- Bông hoa là của riêng video này. Video khác tự tìm nhân vật hợp nội dung, không bê lại bông hoa (L1).
- **Phép thử:** bản kế hoạch có dòng `Nhân vật: <là gì> = <nghĩa>` và mỗi cảnh B-roll ghi nhân vật đổi ra sao; cảnh dùng clip người có ghi nét mặt đang thấy.

## L11. Thử kể lại khi tắt tiếng, bỏ chữ
Anh không giỏi tiếng Anh nên xem bằng hình; ver1 anh hiểu ra một câu chuyện khác hẳn lời nói.
- Trước khi dựng cả video: xuất khung tĩnh của các cảnh B-roll theo thứ tự, **bỏ hết chữ**, đưa cho người không biết lời (tác tử mới, phiếu chỉ ghi «kể lại chuyện này»). Lưới phải đủ mở, giữa, kết.
- Kể lệch ý chính thì sửa hình rồi thử lại với người khác; không giải thích thêm trong phiếu.
- **Phép thử:** `J/status.md` có câu kể lại nguyên văn, câu ý chính của lời, và kết luận ĐẠT hoặc TRƯỢT. Chưa ĐẠT thì chưa dựng cả video.

## L12. Tiếng động là tiếng của vật trong hình, chỉ kêu trong lúc B-roll hiện
Anh 01/01 đưa bảng SFX cho 9 cảnh, rồi dặn: «Fix theo khung giây xuất hiện broll nữa là đẹp». Luật này cụ thể hoá L6.
- Lập bảng theo cảnh: vật nào, việc gì, tiếng gì, khung nào. Một cảnh được ghép nhiều lớp (nền như mưa, gió, chim; tiếng vật như giấy, cửa, gập máy; cảm xúc như chuông, piano) vào **một tệp**, khai một cue.
- Vào đúng khung đầu của B-roll, tắt êm khoảng 0,3 s và hết đúng khung cuối. Không kéo sang mặt người nói, không vào sớm.
- Mỗi tiếng vật rơi đúng khung vật chạm. Cảnh nền có lời thì nền tự hạ 2–4 dB.
- Ưu tiên tiếng thu thật CC0 (Freesound, lọc CC0, mở trang xác nhận). Tiếng có cao độ thì kéo về nốt hợp tông nhạc nền.
- **Phép thử:** đỉnh stem `sfx.wav` ngoài các khoảng B-roll < 0,001; P4 A8 đạt; không cửa sổ nào tiếng động to hơn giọng rõ rệt. Mã mẫu: `J/dsh/tieng_v3e.py` (hàm `xuat` cắt theo cảnh), `J/dsh/ve_tieng.py` (đo và vẽ).

## L13. Nhạc nền to hơn mức cũ 20 %, cao trào và chỗ lắng theo cảnh
Anh 01/01: «Nhạc nền nhỏ tăng thêm 20% là ok».
- Mức mới: nhạc dưới giọng **16,4 dB** (18 trừ 1,6), vẫn đều, không né từng từ. `chay.sh tieng` dùng mức này; đổi riêng một video bằng `MTH_NHAC_REL=<dB>`. Bộ kiểm giữ `--nhac 18` ± 3.
- Nhạc theo chuyện: cao trào vào cảnh đỉnh, chỗ lắng vào cảnh buồn, hợp âm kết vào thẻ kết. Cắt trên lưới nhịp, nối ở chỗ hợp âm giống nhau; điểm giống dưới khoảng 0,8 thì tìm chỗ khác (ver3e: 0,53 phải bỏ, 0,89 dùng được).
- Nguồn bổ sung cho L3: anh tự tạo trên Google Flow Music. Em viết prompt (phong cách, cấu trúc, thứ cần tránh, mốc giây), anh gửi link, em tải WAV về `~/kho-mac/music-lib/flow-music/` và ghi `manifest.json`. Nhạc này không phải CC0: kiểm điều khoản trước khi đăng. Dòng `nhac:` ở L3 ghi `nhac: flow-music (anh tạo <ngày>)`.
- **Phép thử:** P4 A4 đạt với chênh trung vị 16–17 dB; `J/status.md` ghi giây cao trào và giây chỗ lắng ứng với cảnh nào. Mã mẫu: `J/dsh/nhac_v3e.py`.

## Đang chờ anh dạy: hiệu ứng + preset (17/12/2026)

Anh nói sẽ train thêm **hiệu ứng** và **preset**. Khi anh dạy: nguyên văn lời anh + video/ảnh mẫu → hiệu ứng ghi vào `17 hieu ung B-roll.md` (hoặc thêm mục mới cùng khung: tên, khi nào dùng, phép thử), preset màu/chữ ghi vào L7 và `assets/reusable/theme/`; mỗi mục có phép thử đo được. Chưa có lời anh thì không tự bịa hiệu ứng/preset «theo ý anh».
