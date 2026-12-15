# Hướng dẫn DSH phân tích video mẫu — nhánh "minimal nâng cao"

**Bản 3.5.2, 15/12/2026:** phép thử đếm cho câu 2 cổng phong cách (anh Long duyệt; bài thử udFt DSH chấm câu 2 đạt sai). **Bản 3.5.1:** thêm luật ảnh chụp trang tài liệu → `chu-thuan` (anh Long duyệt, từ bài thử yt_l8ekgnw4_E0). **Bản 3.5:** ví dụ thẻ chương cho `minh-hoa-ben`; footage trong thẻ = `vat-chu` + `the-phim`; chuỗi nhanh gán nhãn từng mảnh theo chất liệu; đối chiếu sổ cũ theo thời gian. Lịch sử bản: `KET-QUA-3.2..3.5.md`; bản cũ `.v3.4.md` … `.v2.md`.

Người viết: Claude Opus (điều phối). Người dùng: DSH (DeepSeek Flash). Người duyệt cuối: anh Long.

**Model (anh Long chốt 06/12):** việc chính (script, đo, điền bảng) chạy bằng `deepseek/deepseek-v4.1-flash`. Đọc ảnh: dùng `read_image` của model chính trước; cảnh còn phân vân giữa 2 loại thì hỏi thêm **MiniMax M3** theo §2 bước 6b. M3 chỉ là ý kiến thứ hai, không thay số đo.
## 0. Việc của em và việc KHÔNG phải của em
- Em **quan sát và đo**: cảnh bắt đầu/kết thúc lúc nào, thuộc loại nào, trên màn có chữ gì, font kiểu gì, nằm đâu, màu gì, chuyển động ra sao, khớp với lời nói chỗ nào.
- Em **không** viết "vì sao cảnh này đẹp", không khen chê, không đề xuất luật. Phần đó Claude Opus làm sau khi đọc bảng của em.
- **Không đoán.** Chữ không đọc rõ thì ghi `?` vào chỗ đó và ghi lý do ở `ghi_chu_khong_chac`. Một ô đoán sai có hại hơn mười ô để trống. Đã biết: model đọc ảnh nhỏ dễ đọc nhầm chữ (30/11 đọc "Claude" thành "ChatGPT") → **mọi chữ phải đọc trên ảnh cắt phóng to ≥ 2 lần**, rồi đối chiếu với lời whisper.
- Luật chung: không vào mạng, không tải gì; không ghi `skills/**` (AGENTS.md §16); chỉ ghi trong thư mục đề giao; lỗi thì dừng, ghi lý do.

## 0.5 Cổng phong cách (làm TRƯỚC, mỗi video)
Sổ chỉ nhận video đúng phong cách **minimal một người nói**. Soi 1 lưới 12 khung đều cả video (khung i ở giây `(i+0,5)·độ_dài/12`; video > 60 s thì làm 2 lưới, 24 khung), trả lời 4 câu:
1. Có **đúng một giọng nói chính** (độc thoại: người cầm mic/nói vào máy, **hoặc chỉ có giọng kể không lộ mặt** trên nền b-roll + đồ hoạ — vẫn tính đạt)? Hai người trở lên đối đáp, bàn phỏng vấn, mic podcast treo cần, khách mời nói xen → **không**.
2. Cảnh đồ hoạ (nếu có) dùng **nền phẳng hoặc vân giấy** (trắng, đen, xanh dương), **một màu nhấn**, hình minh hoạ vân thô? Nền gradient phát sáng, neon, 3D bóng bẩy, nhiều màu rực → **không**. **Được phép** (vẫn đạt): quầng gradient xanh mềm làm nền; một ô chữ một màu sau từ khoá.
   **Phép thử câu 2 (đếm, không cảm):** chỉ xét lớp **đồ hoạ dựng thêm** (chữ, hình, nền, biểu đồ), không xét footage quay thật. Đếm số cảnh có ít nhất 1 dấu hiệu: (a) **quầng sáng** trắng/màu toả quanh hình hay chữ trên nền tối (đèn rọi, cột biểu đồ phát sáng mép nhoè); (b) **kim loại phản chiếu** (chrome: vệt trắng gắt cạnh dải xám đậm trên cùng một vật); (c) **khối 3D** có bóng đổ/phối cảnh nghiêng (sao, chữ nổi, hộp xoay); (d) **neon**: viền/màn hình tím-hồng-xanh phát sáng trên nền tối. **≥ 2 cảnh** có dấu hiệu → `cau2=false`. **1 cảnh** → `phan_van` + hỏi M3 với tờ khung cảnh đó. Chớp chuyển cảnh light-leak < 0,3 s và quầng gradient xanh mềm làm nền (được phép ở trên) **không tính**. Ghi cảnh + dấu hiệu vào `ly_do`.
3. Chữ phủ là **sans hoặc serif (nghiêng/đậm) gọn**, ít chữ, không hộp phụ đề karaoke nhiều màu? **Chữ viết tay / doodle bảng trắng** → không. **Sân khấu + slide thuyết trình** (nhiều dòng đều cỡ, gạch đầu dòng) → không. Nền kem có chữ viết tay không tính là "trắng giấy".
4. Có ít nhất **2 cảnh không phải người nói** (b-roll, tranh, đường kẻ, minh hoạ, chữ…)?
Ghi `phong_cach.json` = `{ "dat": true/false, "cau1".."cau4": true/false, "ly_do": "...", "khung": [mốc giây đã soi] }`.
**`dat=false` → dừng video đó**, không lập bảng cảnh, ghi lý do. Phân vân câu 1 hoặc 2 → hỏi M3 (§2 bước 6b) với lưới 12 khung; vẫn phân vân → `dat=false` + `"phan_van": true` (thà bỏ sót còn hơn làm bẩn sổ).

## 1. Mười ba loại cảnh + `khac` (mã dùng trong cột `loai`)
| Mã | Tên | Nhận ra bằng mắt |
|---|---|---|
| `a-roll-chu` | Chữ trên người nói | Cảnh quay thật của **chính người nói** (thường cầm mic), chữ phủ lên, thường ở nửa dưới/giữa ngực. Từ khoá thường to hơn chữ phụ, kiểu **sans đậm hoặc serif nghiêng** → ghi `font` riêng từng cụm |
| `a-roll-nghe` | Người nghe | Cắt sang **người nghe/người phỏng vấn ngồi cùng buổi quay**, không nói: lời trong cảnh vẫn là giọng người nói chính. Thường ngắn (< 1,5 s), cùng kiểu phụ đề với `a-roll-chu`. Phép thử ở dưới bảng |
| `broll-chu` | B-roll + chữ | Cảnh quay thật **không phải người nói** (người/vật khác, stock); hay có vân giấy, tối mép, nhoè mép; chữ phủ lên |
| `tranh-chu` | Tranh vẽ + chữ | **Tranh vẽ/sơn dầu cổ** (thấy nét cọ), **giữ màu gốc** (không nhuộm xanh), chữ trắng đè thẳng lên tranh, không hộp chữ |
| `duong-chu` | Đường kẻ + chữ | Nền phẳng trắng giấy, xanh hoặc đen; **một đường hở (có đầu mút) vẽ dần**, thường xanh, máy hay trượt theo đường; chữ ở đầu mút hoặc chen ngang. Nét **dày** (≥ 2 % rộng khung) hoặc **mảnh** đều được → ghi `net-day`/`net-manh` ở cột `van` |
| `duong-minh-hoa` | Đường kẻ + minh hoạ | Như trên nhưng đường dẫn tới hình minh hoạ/vật; có thể có chấm trắng đánh dấu, đường zigzag, máy quay lia 2 bên |
| `cau-trich` | Câu trích | Nền trắng hoặc xanh, vân giấy thô, **có 2 dấu ngoặc kép thấy rõ**, chữ ở giữa. Không thấy ngoặc kép → KHÔNG phải `cau-trich` |
| `chu-thuan` | Chữ thuần | **Chỉ có chữ** trên nền phẳng/vân giấy, **không ngoặc kép**, không người, không hình, không đường kẻ. Chữ có thể hiện từng từ |
| `minh-hoa-giua` | Minh hoạ ở giữa | **Một hình vẽ/minh hoạ đặt thẳng lên nền** (không thẻ, không mép ảnh), vân thô/sơn/nhiễu, ở giữa hoặc nửa dưới, chữ quanh |
| `minh-hoa-ben` | Minh hoạ một bên | Minh hoạ/nửa hình tròn chiếm **một bên** khung (tâm hình lệch hẳn sang trái/phải, ≥ 1/3 khung bên kia để chữ), chữ ở bên kia. Tâm hình gần giữa → `minh-hoa-giua`. Ví dụ **thẻ chương**: nửa hình tròn mờ dính mép + cung viền có chấm, bên kia nhãn `No.N` + tiêu đề. Cung **ôm** hình là viền, không dẫn tới đâu → không phải `duong-minh-hoa`. Chọn nhờ bố cục, không cần thứ tự ưu tiên |
| `vat-chu` | Vật + chữ | Dấu hiệu chính: hình nằm trong **thẻ/khung chữ nhật có nền riêng, mép rõ** (thẻ trắng, ảnh có viền) đặt trên nền trơn → `vat-chu`, kể cả khi nội dung là hình vẽ/render và thẻ to dần tới ~80 % rộng. Gợi ý (không phải ngưỡng): thường ảnh chụp/vật nhỏ 20-50 % rộng, chữ quanh. Ảnh tràn khung, không mép → `broll-chu`. Footage **động** trong thẻ (bo góc), lề nền trơn/đen cả 4 phía → `vat-chu`, ghi `the-phim` ở `ghi_chu_khong_chac` (cảnh tối: tăng sáng để thấy mép). Ảnh trên **trục năm/đường thời gian** → `duong-minh-hoa` |
| `bieu-do` | Biểu đồ | Nền phẳng (trắng giấy, xanh **hoặc** tối), **trục/lưới/nhãn trục**, đường, quả bóng hoặc **ô ma trận** (vd 2×2 có nhãn trục) thể hiện số liệu/thang đo; máy hay đi theo |
| `cta-web` | Kêu gọi / web | **Ảnh chụp giao diện web/app** (trang đăng ký, nút bấm, thanh trình duyệt), thường ở cuối video. Không gán `minh-hoa-giua` |
| `khac` | Khác | Không khớp loại nào → mô tả ở `ghi_chu_khong_chac` |

**Luật số 1 khi gán `bieu-do`/`duong-chu`:** hỏi "có **số liệu** không?" (trục, nhãn trục, lưới, đường đi theo giá trị). Hình nét mảnh **khép kín** (vòng tròn, não, hình người vẽ nét) không có trục/lưới là `minh-hoa-giua`, dù nét xanh và vẽ dần. Đường **hở** không trục (dày hay mảnh, gấp khúc hay cong) → `duong-chu`.
**Sơ đồ sao/mạng nét mảnh** toả từ một tâm (tia + chấm đầu tia), không trục: chưa có luật → luôn ghi `phan_van: ["duong-minh-hoa","minh-hoa-giua"]`, `can_opus_soi: true`.
**Phép thử `a-roll-nghe`** (cả 3 phải đúng, không thì không gán): (1) người trong khung **khác** người nói chính (so mặt, tóc); áo, kính, không cầm mic không dùng để loại. (2) **cùng buổi quay**: soi tờ khung, phông **cùng kiểu** `a-roll-chu` kề (cùng đèn/bokeh, tường, phòng), cận một người. **Không** dùng số đo màu để loại: cảnh cận bị tóc/mặt che phông. Trời, cỏ, nhiều người, phim → không qua. (3) **giọng không đổi**: chữ/lời trong cảnh **nối liền câu** của `a-roll-chu` trước/sau (vd `You're / the kind of` → `guy,`); môi hé là thường; đang nói = lời là câu mới, giọng khác. Sai (1) → `a-roll-chu` (`goc-khac`). Sai (2) mà (1), (3) đúng → `phan_van: ["a-roll-nghe","broll-chu"]` + `can_opus_soi: true`; `broll-chu` thẳng chỉ khi phông khác hẳn. Sai (3) → khách mời nói xen, xem §0.5 / `nguoi-khac-noi`.
Một cảnh đổi loại giữa chừng (vd người nói rồi chuyển biểu đồ không cắt) → tách thành 2 cảnh ở lúc đổi.

**Dấu hiệu dễ nhầm (bản 2 — từ lỗi bài hiệu chuẩn):**
- Thấy **trục** (đường dọc gặp đường ngang), **nhãn trục** (vd `CAREER`, `TIME`), hoặc **lưới ngang mờ + chấm/quả bóng xanh chạy trên đường** → `bieu-do`, kể cả khi chỉ có một đường phẳng và vài chữ. `duong-chu` chỉ khi KHÔNG có trục, nhãn trục hay lưới.
- **Nét vẽ** hoặc **khối bitmap 2 tông** mép hạt (người, chân dung, tranh xử lý thành một màu), đặt giữa khung → `minh-hoa-giua`. **Ảnh chụp nhuộm một màu** (vd toàn xanh) nhưng còn **bóng đổ, phản chiếu, phối cảnh máy ảnh**, chuyển sắc mịn → `broll-chu` (tràn khung) hoặc `vat-chu` (trong thẻ/khung nền riêng), không phải minh hoạ. Ảnh có **phản chiếu dưới chân, mưa, trời** là ảnh chụp kể cả khi người chỉ còn **bóng đen** và phủ vân giấy; bóng đen bitmap mép hạt **không sàn, không phản chiếu** vẫn là `minh-hoa-giua`. Thứ tự chồng lấn cuối mục **không** dùng để chọn giữa ảnh và hình vẽ. Vòng tròn hay nét cong **bao quanh** chủ thể là trang trí, không phải "đường dẫn" → không tính `duong-minh-hoa`.
- Tranh còn **màu gốc** (nét cọ, màu tranh cổ) → `tranh-chu`, dù chữ là sans hay có ô tô màu, **kể cả khi tranh vẽ một người đang làm việc** (đọc báo, ngồi ghế), hai tranh chia đôi một khung (= 1 cảnh), hay tranh bị **mảng giấy trắng lau/che** một phần lúc chuyển. Phân biệt với `broll-chu`: phóng 2× xem có vết cọ/vân sơn, không có nhoè chuyển động thật của máy quay. Khung đầu nhoè do chuyển cảnh không tính. Cảnh `tranh-chu` ghi `mau_nhan` đo máy như thường; tranh thật hầu như không có màu nhấn → nếu đo ra màu nhấn rực, xem lại có phải tranh. *Gợi ý (mẫu mỏng, chỉ để đối chiếu số đo, KHÔNG dùng gán nhãn):* chữ hay là serif nghiêng kèm 1 dòng phụ nhỏ, tâm dọc ~41-47 %, cạnh hoặc dưới mặt chủ thể, không đè mặt; cảnh ~0,8-1,7 s; tranh gần như đứng yên.
- **Cùng người nói** nhưng bối cảnh/góc máy khác (phòng khác, cảnh rộng) → `a-roll-chu`, ghi `goc-khac` ở `ghi_chu_khong_chac`. Chỉ tính `broll-chu` khi chắc chắn là người/vật khác.
- Người **khác** đang **nói vào mic/miệng khớp lời** (khách mời) → không phải `broll-chu`; video kiểu này thường trượt cổng §0.5. Nếu lọt qua, ghi `a-roll-chu` + `nguoi-khac-noi` ở `ghi_chu_khong_chac`.
- **Không chẻ vụn cảnh:** một chuyển động liền (máy lia, phóng dần, vẽ dần, chữ hiện từng từ) trên **cùng hình nền** là MỘT cảnh dù máy dò nhiều điểm cắt. Chỉ tách khi **hình chính đổi** (đổi tranh, đổi ảnh, đổi loại). Cảnh < 0,6 s **đứng một mình** mà hình giống cảnh kề = điểm cắt giả → gộp vào cảnh trước hoặc sau. Ghi các điểm đã gộp.
- **Chuỗi dựng nhanh ≠ điểm cắt giả:** **≥ 3 cảnh < 0,6 s liền nhau**, mỗi cảnh hình chính **khác hẳn** cảnh kề (ảnh/tranh/vật khác, so khung giữa của từng cảnh) → giữ từng cảnh, ghi `chuoi_nhanh: true` cho mỗi cảnh trong chuỗi. Riêng chuỗi tráo ảnh rất nhanh (~0,2 s/ảnh) rồi **dừng hẳn** trên một ảnh cùng một cụm chữ → 1 cảnh, ghi `trao-anh` ở `chuyen_dong`. Mảnh trong chuỗi gán nhãn **từng mảnh theo chất liệu**, không theo mảnh nổi bật; tượng/cổ vật **chụp ảnh** không phải `tranh-chu` (tranh-chu = tranh vẽ/sơn/khắc, thường đứng yên 0,8-1,7 s).
- **Ảnh chụp trang tài liệu** (bài báo khoa học, trang sách, văn bản: tiêu đề, tác giả, đoạn tóm tắt, có thể tô vàng) đặt trên nền trơn cùng màu, **không thấy mép thẻ** → `chu-thuan` (không phải `khac`, không phải `cau-trich` nếu không có ngoặc kép). Trang có **mép rõ/bóng đổ/nền riêng** khác nền khung → `vat-chu`. Không có hình, người hay đường kẻ thì tài liệu vẫn là chữ.
- Cảnh cuối không được dính khung của cảnh sau: khung cuối tờ khung phải cùng hình với khung đầu.
- Vẫn chồng lấn thì chọn theo thứ tự: `bieu-do` > `cta-web` > `cau-trich` > `chu-thuan` > `tranh-chu` > `minh-hoa-giua` > `minh-hoa-ben` > `vat-chu` > `duong-minh-hoa` > `duong-chu` > `broll-chu` > `a-roll-nghe` > `a-roll-chu`, và ghi loại thứ hai vào `ghi_chu_khong_chac`.

## 2. Quy trình cho MỖI video (viết script, giữ script)
1. **Chuẩn bị:** `source ~/mth-env/env.sh` (Python có faster-whisper, PIL, numpy). ffmpeg không có `drawtext` → ghi chữ lên ảnh bằng PIL.
2. **Lời:** tách tiếng 16 kHz mono, chép bằng faster-whisper `large-v3` (CPU int8, `word_timestamps=True`, `vad_filter=False` để không mất câu dưới nhạc) → `loi_tu.json` (từng từ: start, end, word).
3. **Điểm cắt:** `ffmpeg ... select='gt(scene,0.25)',showinfo` → `cat_canh.tsv`. Sau đó **soi khung trước/sau mỗi điểm** (ghép đôi ảnh) để bỏ điểm giả (chuyển động nhanh trong cùng cảnh) và thêm điểm bị sót (chuyển mờ dần). Ghi điểm đã bỏ/thêm. Chuyển nhoè/mờ dần: điểm cắt = khung khác nhau nhiều nhất giữa chuyển, và ghi `"chuyen_mo": true` cho cảnh sau.
4. **Tờ khung từng cảnh:** 6 khung đều từ đầu tới cuối cảnh (gồm khung đầu và khung cuối; **khung cuối lấy ở `ket_thuc − 0,1 s`** để tránh khung chớp chuyển cảnh), ghép 1 hàng, dưới mỗi khung ghi mốc giây (2 số lẻ) → `to-khung/canh_NN.jpg`. Thêm 1 ảnh **cắt phóng 2×** vùng có chữ ở khung chữ hiện đủ nhất → `chu-phong/canh_NN.jpg`.
5. **Đo bằng máy (không ước bằng mắt):** màu nền = trung vị điểm ảnh vùng không chữ (hex); màu nhấn = màu bão hoà nhất chiếm ≥ 0,5 % khung (hex); vị trí chữ = khung bao vùng chữ, ghi theo % chiều rộng/cao. Cỡ hình/ảnh/thẻ đo ở **khung giữa cảnh** (đã ổn định), không đo khung đầu đang phóng.
6. **Điền bảng** theo §3 cho từng cảnh.
6b. **Hỏi M3 khi phân vân:** cảnh nào em không chắc giữa 2 loại (ghi `phan_van: ["loại A","loại B"]`) thì gọi
   `node work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/scripts/tu_duyet_m3.mjs --anh to-khung/canh_NN.jpg --luat <file luật: dán §1 của hướng dẫn này> --ra m3/canh_NN.json --hoi "Cảnh này là loại A hay B? Trả lời 1 mã và dấu hiệu nhìn thấy." --caller mnc-dsh --hop-le "<các nhãn giây in trên tờ khung, vd 16.63s,17.11s,...>"` (thiếu `--hop-le` thì M3 hay bịa nhãn giây và mất verdict)
   Ghi ý kiến vào `m3_y_kien`. M3 và em **trùng** → giữ. **Khác** → giữ nhãn em chọn theo luật §1, đặt `can_opus_soi: true`. Tối đa 1 lần gọi/cảnh; M3 lỗi (mã thoát ≠ 0) thì ghi `m3_y_kien: "loi"` và làm tiếp.

## 3. Đầu ra mỗi video
`canh.json` (danh sách cảnh, đúng các trường sau) + `canh.md` (cùng nội dung dạng bảng, dễ đọc):
| Trường | Ghi gì |
|---|---|
| `canh` | Số thứ tự 1, 2, 3… |
| `bat_dau`, `ket_thuc` | Giây, 2 số lẻ, theo khung thật |
| `loai` | Một mã ở §1 |
| `chu_tren_man` | Nguyên văn từng dòng chữ thấy trên màn, theo thứ tự xuất hiện; `?` cho chữ không chắc |
| `loi_trong_canh` | Các từ whisper nằm trong [bat_dau, ket_thuc] |
| `font` | Mỗi cụm chữ: `sans-manh` / `sans-thuong` / `sans-dam` / `serif-nghieng` / `serif-dam` / `khac` |
| `moc_do` | Giây của khung dùng để đo màu và vị trí chữ |
| `chuyen_mo` | `true` nếu cảnh này vào bằng chuyển nhoè/mờ dần |
| `vi_tri_chu` | Khung bao % (x0,y0,x1,y1) của từng cụm |
| `mau_nen`, `mau_nhan` | Hex đo bằng máy |
| `van` | `giay` / `son` / `vai` / `khong`; thêm `toi-mep`, `nhoe-mep` nếu thấy; cảnh đường kẻ thêm `net-day` (≥ 2 % rộng khung) hoặc `net-manh` |
| `chuyen_dong` | Một hoặc nhiều: `truot-vao`, `ve-dan`, `nhoe-ro`, `phong-dan`, `lia-may`, `may-theo-duong`, `chu-hien-tung-tu`, `trao-anh`, `dung-yen`; kèm mô tả ≤ 20 từ |
| `co_chu_ti_le` | Chiều cao chữ hoa của cụm từ khoá lớn nhất ÷ của cụm chữ phụ, đo máy trên `chu-phong` (1 số lẻ); `null` nếu chỉ một cỡ |
| `chuoi_nhanh` | `true` nếu cảnh thuộc chuỗi dựng nhanh (§1), không thì `false` |
| `tu_kich_hoat` | Từ trong lời trùng lúc hình/chữ chính xuất hiện, kèm mốc (vd `"up" 3.42`) |
| `ghi_chu_khong_chac` | Chỗ nào không chắc và vì sao |
| `phan_van` | `[]` hoặc 2 mã đang phân vân |
| `m3_y_kien` | `null`, mã M3 chọn, hoặc `"loi"` |
| `can_opus_soi` | `true` khi em và M3 khác nhau |
Cuối `canh.md`: thống kê số cảnh mỗi loại, độ dài cảnh trung bình, tỉ lệ thời lượng `a-roll-chu` và `a-roll-nghe` (ghi riêng).

## 4. Tự kiểm trước khi nộp
- Đối chiếu với sổ cũ: khớp cảnh theo **thời gian** (`bat_dau`/`ket_thuc`), không theo số cảnh.
- Đã có `phong_cach.json` với `dat=true` (không thì không có bảng cảnh).
- Không cảnh nào < 0,6 s trừ khi `chuoi_nhanh: true` hoặc ghi lý do; kiểm lại mọi cảnh `cau-trich` có ngoặc kép thấy rõ trên ảnh phóng.
- Mọi cảnh liền nhau, không hở, không chồng thời gian; cảnh cuối kết thúc ≤ độ dài video.
- Mỗi cảnh có đúng 1 tờ khung; số tờ = số cảnh.
- Chữ trên màn của cảnh `a-roll-chu` thường trùng lời nói → so từng cảnh; lệch thì xem lại ảnh phóng, vẫn lệch thì ghi `?`.
