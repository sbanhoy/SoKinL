# Bài học lượt 3 (Claude Opus tự làm, 30/11–1/12) — để đúc vào SKILL/plugin

Mục tiêu anh giao: Claude tự làm bằng skill, tốt dần lên, rồi đúc kết vào skill (sau là plugin) để model yếu cũng làm tốt; không đốt token vô ích.

## Tiết kiệm token (cách làm đã dùng)
- Việc máy chạy bằng script `.sh` trên Mac, chỉ in 5–15 dòng kết quả (TỔNG, FAIL, số đo). Log đầy đủ nằm ở `$J/logs/`, chỉ mở khi lỗi.
- Ảnh: ghép lưới nhỏ trên Mac (hstack, rộng 240–270 px/khung), kéo một file JPG về PC.
- **Bẫy đã gặp:** lệnh liệt kê thư mục quét cả `THEM\mau\luoi\` (65 ảnh) → tốn ~8k token output. Luôn lọc đúng file trước khi probe.

## P0 — nguồn
- Điện thoại quay **HDR 10-bit (HEVC Main10, HLG/Dolby, bt2020)**. ffmpeg Homebrew trên Mac KHÔNG có `zscale`, nên không tone-map được. Dùng **`avconvert -p Preset1920x1080`** (macOS tự tone-map HDR→SDR), rồi ffmpeg → H.264 CRF 14 bt709 CFR 30. Tiếng lấy thẳng từ file gốc (`-c:a copy`). Mất 48 s cho 93 s. Soi 4 khung: màu da tự nhiên.
- **Nguồn DỌC 1080×1920**: `p1e` tự ra `S = H/src_h = 1,0` (giữ nguyên khung, không cắt). Không phải sửa.
- Thư mục việc: `prep_luot3.sh` (claim, avconvert, audio48k, chép scripts/checks, clone Remotion APFS).

## B-roll (1/12)
- **Pexels tải được:** trình duyệt có sẵn mở trang tìm kiếm (`?orientation=portrait`) → JS trong trang `fetch('https://www.pexels.com/download/video/<id>/',{method:'HEAD'})` → `r.url` là link CDN `videos.pexels.com/video-files/...mp4` → Mac `curl -L -A "<UA Chrome>" -e https://www.pexels.com/` (200, không bị 403 như ảnh). Giấy phép Pexels: dùng miễn phí, không cần ghi nguồn.
- Pexels THIẾU cảnh đặc thù ("cắt thẻ tín dụng": 0 clip) → chọn ý khác hoặc ảnh AI.
- **Anh xem 3 mẫu Pexels (1/12): "Cảm giác linh tính nếu dùng pexels nó sẽ phá vỡ tông màu, chất riêng".** Đúng: 3 clip là 3 thế giới khác (ví da trên bậu cửa, lịch giấy chữ Đức, tay Tây với laptop dưới nắng) so với A-roll (phòng anh, đèn ấm, áo navy, tấm xanh lá). → Luật đề xuất: **B-roll ưu tiên TỰ QUAY cùng phòng, cùng đèn, cùng máy** (5–6 cảnh × 5–8 s ≈ 10 phút). Đồ hoạ số lấy màu từ chính footage. Stock chỉ dùng khi grade khớp và bối cảnh trung tính. Ảnh AI để dự phòng.
- **gflow 1/12 hỏng đăng nhập:** `gflow credits list` → `preread_flow_cookies_failed`, "app error", số dư 0 → cổng ngân sách chặn đúng (số dư < reserve). Không gọi gflow vòng qua cổng. Cần anh đăng nhập lại Flow. Đổi `allow_spend_date` phải sao lưu `budget.json` trước, chặn xong thì trả về như cũ.
- **ffmpeg Homebrew trên Mac thiếu `drawtext` (không có freetype) và `zscale`** → nhãn vẽ bằng PIL rồi `overlay`; HDR dùng `avconvert`.

## P2 — bản kế hoạch (1/12)
- `make_p2_table.py` gắn cứng lượt 2 (đường dẫn `index.json` PC, tên `rows_luot2`/`head_luot2`, cằm bản phóng chưa theo `P1E_Z_EYE`) → tổng quát hoá: `MTH_JOB`, `MTH_ROWS`, `MTH_HEAD`, `MTH_IDX`, `P1E_Z_EYE`. `build_plan_json.py`: `MTH_LUOT` cho thư mục footage; L12 nhận thêm `NAVY_INK`.
- check-mth-p2 lần 1: 8/13 → lần 3: **13/13**. Luật tác giả buộc phải tính khi chia cảnh: 32–48 cảnh / 75 s (cắt đổi cỡ 100/110 % mỗi 1,5–3 s), A-roll cùng cỡ ≤ 4,5 s, **rời mặt ≤ 6 s** (FS + B-roll liền nhau cộng dồn), B-roll ≥ 20 %, khối ≤ 7 tiếng, mô-típ ≥ 3 lần.
- Khi B-roll phải do người nói tự quay: viết rõ danh sách cảnh, mỗi cảnh gắn với chữ có hành động ("quẹt", "trả", "mỗi tháng", "ngưng quẹt"). Chưa có cảnh thì P3 giữ A-roll tạm, manifest vẫn khai mã BR1.

## P3 — chữ (1/12)
- **Font Be Vietnam Pro trên máy chỉ có nét 400/600/700/800, KHÔNG có 300.** Preset chữ v2 "dẫn nét 300" (bản DSH, rồi lượt 3) thật ra vẫn hiện nét 400. Đây có thể là một lý do C1 (nét/chữ x) của `check-mth-chu` trượt. Muốn chữ thanh thật thì cần `BeVietnamPro-Light.ttf` (Google Fonts, SIL OFL; tải phải được anh cho phép) và khai thêm vào `BE_VIET_FILES`.
- Gạch chân vàng dưới cụm nhấn: tính bằng hình học của `stackLayout` (khối căn giữa) — cách của bản DSH.
- **Bẫy thứ tự:** đổi `look.md` (thêm `NAVY_INK`) mà KHÔNG dựng lại `plan.json` → màu `undefined`. Cảnh dùng `alpha(...)` báo lỗi React "reading 'replace'"; cảnh dùng `GuText color` lặng lẽ rơi về chữ trắng (vô hình trên kem). Đổi `look.md` thì luôn chạy lại `build_plan_json` rồi chép `plan.json` vào `src/<lượt>/`.
- **P3 v1 25/32 (1/12) — các lỗi sửa trong 1 vòng:**
  - KH2: mọi chữ tĩnh trên đồ hoạ (nhãn, số định dạng, chú thích) phải có NGUYÊN VĂN trong ngoặc kép ở cột Bố cục của dòng đó.
  - Q05: tâm chữ A-roll Y 44–66 %. Nguồn dọc ngang tầm mắt (cằm 52–60 %) đặt được tâm 64,5 % mà vẫn ≥ cằm + 40 px. Lượt 2 (nguồn ngang, máy thấp) thì không được.
  - Q06: thẻ tên Y 63–75 %.
  - Q03/Q04: chú thích dài phải vừa lề 90 px và đáy ≤ 1680. GuText không tự xuống dòng → rút gọn câu.
  - Q29: mỗi mã asset Axx (kể cả cảnh chưa quay, cảnh dựng bằng mã) có 1 dòng trong SOURCES.md: tên · nguồn · giấy phép · người · ngày.
  - Mắt: lớp tối đáy mạnh 1,08 từ Y 48 % làm gần nửa khung đen kịt → hạ còn 0,98 từ Y 50 %.
- `npx remotion still` mỗi khung tự đóng gói lại (~30 s/khung) → soi 9 khung mất ~5 phút, vẫn rẻ hơn render cả bài (~7 phút) khi còn lỗi.

## P1 — khung (nguồn dọc)
- Bản 1,0×: đầu lệch theo chỗ anh ngồi (tâm X 0,59), không ghim giữa được vì không còn chỗ thừa ngang → T6 H1 trượt. Lệch có lý do; chữ vẫn căn giữa.
- **Lỗi skill (sửa 30/11):** bản phóng 110/120 % ghim đầu X 540 bằng `BORDER_REPLICATE` → mép bị KÉO GIÃN: bản 110 % ở 93 % khung (52 px trung vị, max 154 px), bản 120 % ở 57 %. Bộ kiểm báo H1 "đạt 100 %" vì chỉ đo vị trí đầu. Nguồn ngang (lượt 1–2) dư chỗ ngang nên không lộ. Sửa `p1e`: kẹp dịch chuyển để khung luôn nằm trong nguồn; thêm `P1E_Z_EYE` (Y mắt ở bản phóng, vd 540 = 28 % như tác giả). Kiểm: cột mép giống hệt nhau = vết kéo giãn.

## P1 — chọn lời
- `p2b_asr_prompt.py` nay đọc từ vựng riêng từ `work/p1/asr_prompt.txt`. **Bẫy:** prompt làm whisper BỊA chữ có trong prompt ("30 triệu" ở 15,24 s, 3 chữ cùng một mốc). Prompt chỉ để dò nghĩa, KHÔNG dùng để đặt mép.
- **Nghe từng cụm** (`l3_nghe_cum.py`): tách cụm theo năng lượng (gộp khe < 0,25 s), chép riêng từng cụm, không prompt. Cụm ≥ 0,8 s tin được (đúng chữ, đúng chỗ vấp). Cụm < 0,5 s thì whisper bịa câu kết YouTube ("Hẹn gặp lại các bạn…", "Bye!", "Goodbye.") → đối chiếu với bản chép cả file.
- Anh đọc kịch bản một lượt, 92 s. Chỗ vấp cần cắt: tự sửa lời ("không trễ phạt… không bị trễ hạn"), "Ừ" + "nên mà" đầu câu, mảnh lạ ngắn. Có 2 chữ không chắc ("đang" / "ấy" / "nên"; "28–30" / "20–30") → hỏi anh, không tự đoán.
- Dạng keep: `{"id","src":[a,b],"end":"comma|sent|sec","text":"<chữ có dấu câu>","cat_giua":"dau|cuoi|ca_hai"?,"ghi_chu"}`. `end` = loại khoảng nghỉ SAU mảnh. Tách mảnh ở mọi khe nguồn > 1 s để p1d đặt lại khe.

## P1 — nhịp
- nghe-nhip trước khi có mp4: `--audio work/.tmp/dialogue_out.wav`. **Bẫy:** đường dẫn có dấu cách → bash phải truyền bằng mảng `"${AU[@]}"`.
- v1 (p1d mặc định): nhịp 4/7. Khoảng nghỉ NGHE = khe đặt + hơi thở/đuôi tiếng (+100–200 ms), có chỗ ngắn hơn. Chỉnh tay khe GIỮA mảnh bằng khoá `"TRÁI>PHẢI": giây` trong `gap_adjust.json` (bù sai lệch đo được) + p1i rút ngập ngừng → v2: **6/7**.
- Hai chỗ ngừng CÓ CHỦ Ý (đếm "Hai,", hé lộ "Phần sau: … thấu chi"): điều phối khai vào luật nhịp với dải riêng, ghi lý do. Không ép về 0,3 s. Không cắt hơi thở.
- **Lỗi skill do chính em đưa vào (sửa 30/11):** sàn 0,25 của `p1i_n6.py` đã NỚI khe 0,17 → 0,25, dài hơn khoảng lặng thật của nguồn → p1d chồng đoạn → p1e dừng "khung nguon khong tien dan". Sửa: `min(old, max(0.25, …))`, sàn chỉ chặn không rút thêm. Còn mở: p1d nên tự kẹp khe đích ≤ khoảng lặng có sẵn (đang không kẹp).
- p1i đo trên transcript của LẦN CẮT TRƯỚC, nên mỗi vòng `chinh` chỉ sửa được lỗi của vòng trước. Cần 2–3 vòng: v1 4/7 → v2 6/7 → (khai 2 nhịp chủ ý) → v3 5/7 (gap_adjust bị xoá nên thiếu khoá p1i) → v4 **7/7**. Không xoá gap_adjust giữa các vòng. Giữ file chỉnh tay `gap_tay.json` = đúng bộ khoá cho kết quả cuối.
- **Bẫy JSON:** ghi chú có dấu `"` không thoát → file hỏng, bước ghép bỏ qua mà không dừng. Kiểm `json.load` ngay sau khi ghi.
- **Bẫy đo trên file cũ:** đã có `preprocessed_9x16.mp4` từ lần dựng trước thì nghe-nhip (mặc định đọc mp4) và p1f (dùng mp4 nếu độ dài lệch ≤ 0,5 s) đo trên bản CŨ → nhịp tụt 7/7 → 3/7 dù cắt đúng. Vòng chỉnh luôn đo `--audio dialogue_out.wav` và cất mp4 cũ sang `.cu.mp4`.
- **T5 (đọc lại bản cắt) là cái TAI tốt nhất để gỡ chữ:** nay in "chỗ lệch ghi→nghe". Lượt 3 nhờ nó bắt được 2 lỗi cắt mà mọi bộ kiểm khác đều xanh: "dính" (cụm 0,24 s, chép riêng ra "Nhìn", em tưởng tạp âm nên bỏ) và "thì" (mốc cắt giữa đảo theo whisper rơi trước chữ). Cách xác minh: chép riêng đoạn raw chứa/không chứa cụm nghi ngờ (`l3_nghe_doan.py`), so hai kết quả.
- Chỗ lệch do giọng miền Nam (sao kê → sau kia, bẫy → bảy, Kin → Kinh, ban đầu → bản động) là whisper nghe sai, không phải lỗi. T5 87 % ở đây vẫn ổn khi các chỗ lệch còn lại đều thuộc loại này.
- **Số anh NÓI ≠ số kịch bản:** anh đọc "20 đến 30 phần trăm" (4 lần nghe đều vậy), kịch bản ghi 28–30. Chữ trên hình theo lời anh. Con số ví dụ "hơn 8 năm / hơn 20 triệu" chỉ đúng ở lãi 28–30 %, nên phải có chú thích "*ví dụ: lãi 28–30 %/năm…". Tính lại mọi số ví dụ theo lời thật trước khi lên hình.
- Dấu câu trong `text` quyết định luật N1: "Mình là Kin. Phần sau" (anh nói liền) → dấu chấm sai → N1 báo "thiếu ngắt" oan. Dấu câu phải theo cách anh NÓI, không theo ngữ pháp.

## P4 — tiếng (1/12)
- Chạy máy chỉ 18 s (p4a giọng → p4_sfx → p4c cue → p4d master). Bảng cue nay là file riêng mỗi video (`MTH_CUES` → `cues_<lượt>.py`, exec với `add/say/blk/sc`), không phải sửa `p4c_cues.py`.
- check-p4 lần 1 6/8: **A5** cue `cao-trao` chỉ được ở dòng FS2 hoặc dòng ghi "cao trào"/"cán đích" trong Chuyển động; `vat-bat` chỉ ở FS1–FS4 (thẻ kết TRANS không có). **A7** nhạc + mỗi file SFX có dòng SOURCES. Sửa xong: **8/8**.
- Nhạc thư viện `nhac10.json` (Kevin MacLeod, CC BY 4.0) → khi đăng PHẢI ghi nguồn ở mô tả. Nhắc anh lúc đăng.
- sync Y3 vẫn 4/6 (lỗi đo đã biết: so cả khung có chữ). Y1/Y2/Y4 đạt.

## Kết quả lượt 3 (Claude Opus tự làm, 30/11 23:22 quay → 1/12 bản v2)
| Bộ kiểm | Lượt 3 | Lượt 2 | DSH |
|---|---|---|---|
| nhịp (nghe-nhip) | **7/7** | 5/7 | 2/7 |
| mốc chữ | 3/4 (E2 83 %) | 4/4 | 4/4 |
| P2 | **13/13** | 12/13 | 12/14 |
| P3 | **31/32** | 29/32 | 30/32 |
| P4 | 8/8 | 8/8 | 8/8 |
Đã đưa vào gói skill (Mac `S/`, bản cũ `~/claude-bridge/bak/va-skill-0112/`): p1i (không nới khe), p1e (kẹp mép bản phóng + P1E_Z_EYE), p2b (asr_prompt.txt), check-mth-p1 (T5 in chỗ lệch), make_p2_table + build_plan_json (tổng quát hoá), p4c_cues (MTH_CUES), script mới `p1a_nghe_cum.py`, `p1a_nghe_doan.py`, `p3_data.py`. CHƯA đúc vào SKILL.md (chờ anh xem v2).

## Anh xem v2 (1/12) — nguyên văn: "Lạm dụng quá nhiều text gạch chân rồi. Chất lượng v2 thì ổn nhưng skill chưa chạm được minimal talking head đưa ra"
- Gạch chân dưới MỌI cụm nhấn = lạm dụng. Tác giả không gạch chân, nhấn bằng màu → v3: bỏ ở A-roll, giữ 2 chỗ ở cảnh số.
- Đối chiếu 12 cặp tác giả: khoảng cách lớn nhất là FOOTAGE. Tác giả nền tối sạch, mờ hậu cảnh, ánh sáng điện ảnh, người tách nền, có chữ sau người. Mình: phòng sáng rối, lớp tối thành dải đen. Bộ kiểm 31/32 không đo được điều này → skill phải có bước "so cảm giác 6 cặp" trước khi gửi anh, và bước xử lý nền (quay tối, hoặc tách người bằng MediaPipe selfie segmenter rồi tối + mờ nền).

## v3–v5 (1/12, sau khi anh duyệt "cách 1" + font)
- **Tách nền** `l3_nen.py` (MediaPipe selfie_segmenter, Apache 2.0, 249 KB, `~/mth-env/models/`): mặt nạ EMA 0,65 + làm chắc viền (0,30–0,75) + mềm 4 px; nền mờ (σ 6 ở 1/4 cỡ), còn 32 % sáng, giảm bão hoà 45 %, ấm nhẹ. 3 bản 2192 khung mất 373 s. Kèm lớp người VP9 alpha (`alpha_mode=1`) cho chữ sau người. Nhìn: nền phòng rối → tối điện ảnh, người nổi.
- **Font nét 300** thật: `BeVietnamPro-Light.ttf` (SIL OFL) → `public/fonts/be-vietnam-pro-300.ttf`, `BE_VIET_FILES` thêm 300 ở CUỐI (không đổi chỉ số 0 = body 400).
- **Chữ sau người (IMG2) ×2:** "bẫy" (hook), "500" (cú sốc). Q04: đỉnh chữ ≥ 180 px → tâm Y 430, cỡ 420.
- **Thẻ tên kiểu tác giả:** tên trong nhãn chữ nhật trắng, chức danh nhỏ dưới; mép trái 92 px (Q03 ≥ 90, Q06 86 ± 10).
- **Bẫy Q24:** nền đã tối nhưng chữ trắng nằm trên cổ/ngực (da, áo) → vẫn cần lớp tối đáy ~0,98 từ Y 50 % để đạt 7:1. Nhẹ hơn (v3) thì 5,2–6,6:1.
- **So 6 cặp tác giả (`so6cap.py`, ô tác giả cắt từ luot1/qc/p5/12cap.jpg):** chữ nhấn tác giả chỉ ~55–65 px (mình 88–120 px) → v5 hạ còn ≤ 84 px, hook 100 px. Lệch còn lại: (1) khung — tác giả đứng xa, thấy vai/ngực (mình tự sướng, đầu to) → chỉ quay lại mới sửa; (2) cảnh minh hoạ — tác giả dùng vật có khối/bóng, số đặt trên B-roll tối; mình thẻ giao diện/thanh phẳng trên kem.
- Bộ kiểm P3: v3 28/32 → v4 30/32 (Q05 3 khối ở dòng B-roll tạm; Q24 chữ nhấn hook).

## Anh xem bản tách nền tối (1/12): "rìa xung quanh chủ thể bị lem… không tách nền tốt thì dùng portrait, blur background cũng oke"
- Gốc lem: (1) làm mờ cả khung rồi trộn → màu người loang ra nền thành quầng; (2) mặt nạ làm mượt 35 % khung trước → viền trễ theo tay nhanh; (3) nền tối 32 % làm mọi lỗi viền tương phản mạnh, lộ rõ.
- Sửa (`NEN_KIEU=chan_dung`): mờ CHUẨN HOÁ blur(nền·(1−m))/blur(1−m) với m nới ×1,6 khi lấy nền; mặt nạ co 2 px (erode 5×5) rồi mềm σ 3; EMA 0,85/0,15; nền còn 75 % sáng, giảm màu 20 %, mờ σ 3,5 ở 1/4 cỡ. Soi 6 khung tay cử động nhanh: không vệt.
- Bài học cho skill: soi viền phải soi ĐOẠN CHUYỂN ĐỘNG NHANH (tay) ở cỡ thật, không chỉ khung tĩnh thu nhỏ. Kiểu chân dung an toàn hơn kiểu tối điện ảnh khi chỉ có mặt nạ selfie 256×256.
