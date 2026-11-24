# Learnings — content machine

## Thứ bậc nguồn sự thật cho chữ và số trên màn hình

1. **Người duyệt chốt cuối** (anh Long, hoặc người xem được bản gốc): chữ/số hiện trên màn hình theo lời người duyệt.
2. **Vật thể/nguồn gốc trong hình đứng thứ hai** (trang sách, bao bì, dữ kiện người bán): đọc từ nguồn, không suy ra từ máy.
3. **Máy (OCR, ASR, vision, đo phổ) chỉ để gợi ý và phát hiện mâu thuẫn**, không bao giờ là nguồn cuối.
4. Máy mâu thuẫn với người duyệt → nêu bằng chứng đúng một lần, rồi **làm theo người duyệt**, không quay vòng sửa.
5. Số liệu không có nguồn thật thì bỏ, không đoán.

## 2026-11-01 · Kit mới dựng từ repo ngoài (video-shotcraft)

1. **`qc=! grep -rn "CHUOI"` không kèm path là bẫy**: nó quét cả workspace, gặp chính `task.snapshot.md`
   (chứa chuỗi cần tìm) → fail oan, làm run báo `qc_failed` dù code sạch.
   → Luôn khoanh vùng: `qc=! grep -rn "CHUOI" <đường/dẫn/cụ/thể>`; và đừng viết nguyên văn chuỗi đó trong spec.
2. **Worker tự chấm vision không đáng tin**: kit10 v0.3 worker tự ghi `VISION-REVIEW.md` = **9.5/10**,
   DSH soi lại cùng model = **5.5/10**. → `VISION-REVIEW.md` chỉ là tài liệu tham khảo;
   DSH phải tự soi 2–3 frame trước khi báo cáo anh.
3. **Gate pixel không phải trọng tài thẩm mỹ**: bbox/std bị khung viền trang trí lừa (5 frame ra cùng
   một số 74,2×64,7 %). Dùng nó làm **sàn** (chống slide rỗng, chống tràn safe box), còn "đẹp/chất điện ảnh"
   phải do vision + mắt người quyết. Script: `tools/kit-gate/qc-frames.py`.
4. **Art direction không giao được cho worker từ trang giấy trắng**: cùng 1 model free, dựng khung thì
   đúng 20/20 qc trong 16 phút, nhưng ra "slide tĩnh". → Kit mới nên **kế thừa hệ thị giác của kit đã
   trưởng thành** (tech-brief), chỉ cắm thêm motion card — thay vì thiết kế look mới từ đầu.
5. Chi phí thật: kit mới ≈ **16–18 phút + ~430–540k token worker (free)**; mỗi vòng polish ≈ 12–13 phút.
   Nút cổ chai là số vòng polish, không phải tốc độ worker.

## 2026-11-01 — kit `life-problem` (Giải thích vấn đề cuộc sống)
1. **Teardown trước, code sau**: tải video mẫu (yt-dlp) → cắt frame → Whisper (vi) → soi frame bằng
   `gemini-3.8-flash-high` cho ra khuôn 6 nhịp chính xác trong ~10 phút. Tự đoán khuôn từ caption sẽ sai
   (video mẫu không có caption, chỉ có banner + pill).
2. **Lỗi z-order giết cả bản dựng**: rect nền đất append vào `#world` (cuối) đè lên toàn bộ bản đồ →
   khung đen. Vision báo "mất layer" 2 lần liên tiếp; soi DOM (số node, route length) mới thấy thật ra
   mọi thứ vẫn vẽ. **Khi vision nói "trống", phải kiểm DOM trước khi sửa thiết kế.**
3. **Loudness phải parse STDERR**: `loudnorm=print_format=json` in ra stderr; đọc stdout thì luôn rơi về
   giá trị mặc định (−16) → master lệch 1–2 LUFS. Dùng `bash -c "... 2>&1"` + lặp 2 vòng là khớp −14.
4. **Caption trên nền bản đồ phải có dải tối**: chấm ga/tuyến chạy xuyên chữ dù chữ 58 px đậm. Thêm
   `#capband` gradient 300 px sau caption là xong, rẻ hơn đổi bố cục.
5. **Nhãn tên ga dễ tràn mép phải**: nhãn + chip ~300 px; khi zoom 1.5× chỉ cần `dx` 120 px là tới mép.
   Luật: tính `screen_x` trước khi đặt `dx`, đừng thử mò.

## 2026-11-01 — farm-market v2 "Sạp chợ, ấn phẩm" (lớp phủ look + motion)
1. **`tl.set(autoAlpha:0)` ở t=0 rồi transition chỉ animate `clip-path` = cảnh vô hình vĩnh viễn.** Trình duyệt
   thường vẫn hiện (set không được replay khi seek tới), nhưng runtime của hyperframes thì cảnh alpha 0. Bài học:
   mọi transition phải set `autoAlpha: 1` trong *from* state; đừng giả định element đang alpha 1.
2. **Vision báo "frame trống 85%" thì phải đo pixel trước khi sửa thiết kế.** Lần này đếm pixel tối trong vùng
   card mới biết là lỗi alpha (mục 1), không phải bố cục — sửa CSS theo lời vision sẽ hỏng thêm.
3. **Kiểm bằng đúng runtime của renderer:** inject `dist/hyperframe-runtime.js` qua `evaluateOnNewDocument`
   rồi `window.__player.seek(t)` — chênh lệch với mở trang trần đúng là chỗ sinh bug.
4. **Chuyển cảnh không che kín màn (turn/lift) phải cho cảnh cũ rời trong 0.18s**, không thì lộ mép ảnh cũ ở rìa
   suốt 0.62s. Chỉ `sweep` mới được giữ cảnh cũ tới khi bị che.
5. **Grain/asset trong CSS đặt ở `styles/` không dùng được `url("../assets/...")`** (lint chặn, Studio 404).
   Dùng SVG noise data-URI inline — nhẹ hơn, không phụ thuộc đường dẫn.

## 2026-11-01 — Video từ footage quay tay (video-kit-vn v3)

1. **Karaoke lệch vì nội suy đều theo số chữ, không phải do font/tốc độ.** Muốn khớp thì phải có
   word-timestamp thật (`whisper --word_timestamps True`). Chữ hiển thị lấy từ SRT sửa tay,
   mốc thời gian lấy từ máy nghe — hai nguồn riêng, ghép bằng difflib.
2. **Đừng lọc chữ theo độ tin cậy của whisper khi đã có bản bóc băng sửa tay** — sẽ mất chữ đúng
   ("Gemini 3.8" → nghe ra "CM9 380" → lọc mất luôn). Chỉ lọc khi chưa có bản sửa.
3. **Bump phải đo bbox mặt trước khi đặt.** Với talking-head crop 9:16, mặt chiếm 28–63% chiều cao;
   đặt thẻ ở "giữa khung" là che mắt/miệng. Vùng an toàn: trên đầu 8–22%, hoặc dưới cằm 64–76%.
4. **Loudnorm 1 pass lệch 1–3 dB** (-16.3 thay vì -14). Đo LUFS thật → áp gain → đo lại bù sai số limiter
   thì ra -14.1 LUFS / TP -1.4.
5. **Đừng viết script splice theo số dòng** (`lines[113:482]`) để thay code — nó cắt nhầm cả file.
   Dùng tìm mốc `def xxx(` bằng code, và luôn giữ bản sao trước khi ghi đè.

## 2026-11-01 (b) — kit life-problem lên engine 3D
1. **"Giống look" ≠ "học được kỹ thuật"**: bản SVG bị loại dù QC 12/12. Phải teardown 100 frame @2fps rồi
   đối chiếu từng kỹ thuật (camera bay, LOD clay↔vệ tinh, tuyến vẽ dần, mặt cắt) — bảng ở `docs/TEARDOWN-vis-giuxe.md`.
2. **Dữ liệu thật rẻ hơn tưởng**: OSM relation tuyến 1 (208 điểm + 14 ga) + footprint nhà + ESRI tiles = 0đ,
   `fetch-assets.mjs` chạy ~1 phút có cache. Overpass cần User-Agent (thiếu → 406), dễ 502 khi bbox lớn → chia lô.
3. **Ba lỗi WebGL giết 30 phút**: (a) quad bản đồ bị backface-cull (winding) → nền đen; (b) `camera.up=+Y`
   suy biến khi nhìn thẳng đứng → khung đen; (c) script classic trùng tên biến (`D`, `easeInOut`) → wrap IIFE.
4. **Nhãn ghim theo 3D phải clamp mép**: chiếu `project()` rồi lật bên khi `x > 690 px`, nếu không sẽ chui vào
   cụm nút TikTok.
5. **Độ dày tuyến phải có casing**: tube 10 m + casing tối 15 m + lõi sáng 3,4 m + chấm glow mới đọc được trên
   nền vệ tinh; tube trơn 7 m là "tàng hình" trên mobile.

## 2026-11-01 (c) — test 3 look cùng 1 script: A(tech-brief) · B(kinetic HyperFrames) · C(kinetic Remotion)
1. **10 giây không đủ để chấm nội dung** — anh Long chốt: nội dung cụt ngủn, không đánh giá được gì.
   Lần sau test look phải dùng script **30s** (khung đầy đủ 5 cảnh), 10s chỉ dùng để kiểm khung hình.
2. **Trình bày: B thắng** (giấy ngà, chữ là nhân vật chính, khoảng trắng chuẩn). **Chuyển động: C thắng**.
   → Kết luận đúng không phải "chọn engine nào" mà là **port luật trình bày của B vào engine của C**.
   Nếu chỉ chọn C mà không port, ta được chuyển động tốt + trình bày kém hơn B.
3. **C có 1 frame gần trống đúng 8.0s** (mực 0.13% ở 2fps sampling, hồi lại sau 0.1s) → lỗi chuyển cảnh,
   phải chặn bằng guard "không để khung hình trống" chứ không phải lỗi nội dung.
4. **Điểm worker tự chấm vô nghĩa**: run báo "files 0 ok / 20 thiếu" trong khi 3 master vẫn tồn tại và
   ffprobe bình thường → verify bằng `ffprobe` + gate pixel + soi frame, không đọc báo cáo của bridge.
5. **Giả thuyết JPEG bị giết bằng số**: render 2s bằng `setVideoImageFormat('jpeg')` vs `('png')`, crop 400×400
   vùng chữ màu → diff TB **1.30/255**, chỉ 0.46% pixel lệch >8. Nghĩa là "Remotion kém ở cảnh đơn giản"
   **không** do nén khung. Đừng sửa tiếp cái không hỏng; nghi vấn còn lại là `angle` GPU raster / subpixel.
6. **Port trình bày có đo**: C2 (sau port) mực TB 3.58% so C cũ 3.06% (+17% khung hình có nội dung),
   std 37.9 so 33.3, gap trống vẫn ≤0.10s. Luật: mọi lần "làm cho đẹp hơn" phải kèm 1 số đo được.

## 2026-11-01 (d) — footage-bum lần 2 (clip đánh vần 88s → 24s)
1. **2 bug thật trong kit, đã sửa** (`video-kit-vn/studio`):
   - `captions.align_srt_to_words` ghép **toàn chuỗi** bằng difflib → khi 2 cue có câu giống nhau (bé đọc lại
     cùng 1 từ), difflib khớp lệch sang lần lặp thứ 2, **cả cue mất sạch caption** (đo được: cue 14,3–17,75s
     mất 1,9s chữ). Sửa: ghép **theo từng cue** (cửa sổ thời gian cue), giữ nguyên logic opcode.
   - `bumps`: `el.style.display='block'` ghi inline đè lên `.bump-card{display:flex}` → **card không bao giờ
     là flex**: icon chồng lên trên chữ, thẻ cao 212px thay vì 136px, chữ tràn mép. Sửa: mỗi loại bump tự
     khai `dataset.disp` (card = flex). Bài học chung: **đừng set inline style trùng thuộc tính với class CSS**.
2. **Đo bố cục trước khi đặt chữ, đừng copy số của footage khác**: clip này đỉnh đầu 11–17%, cằm 43–44%
   (footage mẫu trước: 28% / 63%) → anchor `top` (y=300) sẽ **che trán**. Chỉ dùng mid/low.
3. **Chiều rộng bump phải ôm nội dung**: đo `measureText` rồi đặt `w` = chữ + icon + padding + viền.
   Để mặc định 900px thì thẻ trắng dư 2/3 bên phải; thu về 430px là vừa.
4. **ASR tiếng Việt cho bài đánh vần cần `initial_prompt` theo cấu trúc bài học** ("đờ a đa sắc đá…"):
   lần 1 ra rác ("trả sắc dế"), lần 2 ra đúng khung "Đờ a, đờ a ca sắc đá". Vẫn phải nghe lại: "ca" là
   máy nghe nhầm của "đa".
5. **Đừng kéo dài video bằng đoạn máy nghe không chắc**: footage 88s nhưng chỉ ~20s lời dùng được →
   bản 24s (dưới khung 45–60s của kit). Ngắn mà đúng chữ hơn dài mà sai chính tả trên màn hình.

## 2026-11-01 (e) — anh Long bắt lỗi nội dung footage-bum: ĐÒ và câu tổng hợp
1. **Đừng tin ASR ở đúng chỗ nó tự tin**: whisper nghe "sắc đá" 4/4 lần nhưng trang sách của bé ghi **"đò"**
   (đờ-o-đo-huyền-đò). Máy nghe nhầm cả nguyên âm (o→a) lẫn thanh điệu. **Nguồn sự thật là vật thể trong hình**.
2. **OCR trang giấy là cách rẻ nhất để chốt chữ**: cắt khung nét nhất (đo Laplacian) → crop vùng giấy → phóng 2,6x
   + unsharp → hỏi vision "CHỈ chép nguyên văn". Ra đúng cả danh sách từ và 2 câu tổng hợp.
3. **Cắt gọn quá tay làm mất câu chốt**: bản v1 bỏ đoạn 61,4–65,6s vì ASR ra "bố bé bé" (nghe như vấp);
   thật ra đó là câu tổng hợp **"Bố bế bé"** — mất nó là mất luôn ý nghĩa bài học.
4. **3 bug nữa của kit captions, đã sửa** (`video-kit-vn/studio/captions.py`):
   - remap không mang `seg` → caption vắt qua chỗ cắt ("đò. Đờ o,"). Giờ mỗi từ giữ `seg`, chunk_words ngắt theo seg.
   - `clean_words` gộp từ lặp liền kề theo **chữ** chứ không theo thời gian/đoạn → câu "Bố bế bé." nuốt mất
     chữ "Bé" mở câu sau. Giờ chỉ gộp khi gap < 0,30s và cùng đoạn.
   - difflib để 1 chữ thành "delete" 0 giây → remap xoá luôn. Giờ: nếu số chữ SRT == số chữ whisper thì map
     theo vị trí, và mọi chữ được kéo tối thiểu 0,09s.
5. **Phiên bản phải giữ** (AGENTS.local §8): `danh-van.v1-cat-gon.mp4` (sai ĐÁ, thiếu câu) ·
   `v2-du-cau.mp4` (đã thêm câu, còn lẫn chip/card) · `v3-dong-bo.mp4` = `master.mp4` (bản giao).
6. **OCR không phải chân lý**: cùng 1 ảnh, 2 lần hỏi ra "bé có cá", trong khi chữ thật là **"bể có cá"**
   (anh Long nhìn trang sách bắt được). OCR/vision nhầm dấu hỏi↔ngã, ê↔e. Luật: chữ trên màn hình phải
   do người xác nhận khi có sẵn người xem được bản gốc — đừng lấy OCR làm nguồn cuối.
7. **Tên file là luật, không phải chi tiết**: anh Long bắt lỗi "lại đặt tên sai rules" — bản giao phải là
   `<id>.mp4` (**không hậu tố**), các mốc là `<id>.vN-<nhãn 1–2 từ>.mp4`. Mình đã giao `master.mp4`
   (tên nội bộ của kit) → sai. Nhãn `be-co-ca` là 3 từ → sai tiếp.
   **Sửa gốc**: kit `run.py` thêm `--id` (ra `<id>.mp4`) + `archive_prev()` tự chép bản cũ sang `history/`
   + `apply_fades()` (fade audio nằm trong pipeline, không làm tay nữa).
8. **[ĐÃ BÃI BỎ 2026-11-24 — xem "Thứ bậc nguồn sự thật" ở đầu file]** **Đo phổ để chốt nguyên âm, đừng tranh luận bằng cảm giác**: cùng 1 câu, whisper nghe "a", OCR trang sách
   đọc "đò" → mâu thuẫn. Cách chốt: cắt đúng đoạn, so **F1** và centroid phổ với mẫu đã biết trong CÙNG clip
   (/o/ = "bố" F1≈440Hz, /a/ = "cá" centroid 1480Hz). Đoạn tranh chấp F1≈1050Hz, centroid 1680Hz ⇒ **/a/** ⇒ "đá".
   Bài học: khi 2 nguồn mâu thuẫn, tạo nguồn thứ 3 đo được thay vì chọn bên nào nghe hợp lý hơn.
9. **[ĐÃ BÃI BỎ 2026-11-24 — xem "Thứ bậc nguồn sự thật" ở đầu file]** **Đừng đổi chữ theo 1 câu nói ngắn của người duyệt nếu đo được bằng chứng ngược** — phải nêu bằng chứng
   và xác nhận lại, nếu không sẽ quay vòng sửa (đã mất 3 lượt render cho đúng 1 chữ).
10. **Sub đánh vần phải là phương trình, không phải lời thoại** (quy ước anh Long 2026-11-01):
    bé đọc "đờ" → sub **Đ**, đọc "o" → **O**, đọc tên dấu → **(HUYỀN)**, ghép **Đ + O + (HUYỀN) = ĐÒ**,
    chữ kết quả to hơn (~112px vs 78px) + nền accent. Đã làm thành lớp `spell` trong `overlay.py`
    (bật thì caption tự ẩn), dữ liệu ở `plan.json → spelling[]` (mốc giờ từng phần).
    Đừng bao giờ in "Đờ o, đờ o đo, huyền đò" làm phụ đề cho nội dung này.
11. **Bump kết thúc nên có hiệu ứng**: stamp "GIỎI" thêm `fx:"fireworks"` → 3 đợt hạt (46 hạt/đợt) vẽ bằng
    canvas theo `__seek(t)` nên render khung nào cũng tất định; đừng dùng Math.random() trong vòng vẽ.

## 2026-11-02 — hậu kỳ v9 clip đánh vần (research trước, render sau)
1. **Hậu kỳ = 3 thứ đo được, không phải "làm màu"**: match phơi sáng từng đoạn (spread Y 8,4 → 1,7 ở bản video, 2,8 khi đã phủ chữ),
   sửa ám màu bằng `colorchannelmixer=bb=1.09` (U 122 → 124,5), và loudnorm 2 pass (−14,8 → −14,15 LUFS).
   Mọi lần "cho đẹp hơn" phải kèm 1 con số trước/sau, nếu không là sở thích cá nhân.
2. **Đừng đẩy sáng theo cảm giác "cho tươi"**: bản đầu target Y=134 làm trán + trang giấy cháy (YMAX 255);
   vision bắt được. Hạ về Y=130 + curves nhả highlight (`0.92/0.90 1/0.95`) là hết cháy, da vẫn lên.
   Bài học: highlight rolloff trước, brightness sau.
3. **Nhạc nền phải đo ở khoảng lặng, không đo tổng**: volume 0.42 nghe "vừa" trên máy đo tổng nhưng khoảng
   lặng to hơn lời chỉ 2,2 dB → sai chuẩn 16–20 dB. Hạ 0.16 + sidechain → khoảng lặng −21,4 dB so lời −15,1 dB.
4. **Zoompan tuyến tính là thứ mắt nhận ra ngay**: đổi sang smoothstep `u*u*(3-2*u)`, 3,5%, trễ 2 frame
   đầu/cuối. Cùng biên độ nhưng không còn cảm giác "camera đang zoom".
5. **Tách hậu kỳ thành script có stage** (`post.py --stage video|audio|master|all`) để soi từng tầng:
   sai grade thì không phải render lại overlay 730 khung (mỗi lần ~70 s).

## 2026-11-02 — Ảnh động GIF cho thẻ kit ở studio
1. **GIF 16:9 480×270/12fps/128 màu vẫn nặng 1,8 MB cho footage thật.** Thang hạ dần
   (480→400→360→320 px, 12→8 fps, 128→64 màu, bayer_scale 3→4) mới xuống được ≤850 KB; 13 cái tổng 6,8 MB.
2. **`?v=<hash>` trong `studio-3d-live.html` là hash viết tay**, không tự sinh. Sửa JS mà không bump
   thì khách cũ dính bản cache `immutable` vĩnh viễn. Bump bằng `shasum -a 256 file | cut -c1-8`.
3. **Kiểm hover thật bằng CDP** (`Input.dispatchMouseEvent` + `Runtime.evaluate` trên Chrome
   `--remote-debugging-port`) nhanh hơn dựng Playwright: đọc được `src` trước/trong/sau khi rê chuột.
   Nhánh cảm ứng kiểm bằng `--blink-settings=primaryHoverType=1,availableHoverTypes=1`.
4. **Đổi tỉ lệ khung ảnh là đổi cả bố cục, không chỉ đổi ảnh.** 16:9 → 9:16 làm thẻ cao gấp ~3 lần:
   lưới 4 cột đẩy ô nhập ý tưởng xuống y≈1644 (mất khỏi màn 900 px). Lưới 5 cột + 5 thẻ/trang mới giữ ô nhập ở y≈865.
5. **GIF 9:16 nặng gấp ~3 lần 16:9 cùng chiều rộng.** Cảnh bản đồ nhiều nhiễu (property) không xuống dưới
   1,3 MB dù hạ 300 px/6 fps/48 màu → phải cho trần dung lượng riêng từng kit thay vì một trần chung.
6. **Luật tên file ASCII-only là bẫy người Việt.** `writeRawFile` chỉ cho `[A-Za-z0-9._ ()-]` nên mọi ảnh
   đặt tên có dấu bị chặn ngay ở `/api/quickstart`, mà project đã tạo trước đó vẫn nằm lại (mồ côi).
   Bài học: validator cho dữ liệu người dùng phải đếm **byte UTF-8** chứ không phải code unit, và mọi
   đường ghi file sau khi tạo tài nguyên phải có rollback.
7. **Router tự decode tham số path rồi.** Decode thêm lần nữa ở handler làm tên file có `%` thật bị
   từ chối oan. Trước khi thêm `decodeURIComponent`, đọc chỗ dispatch.
8. **`~/.npm/_cacache` root-owned làm mọi `npx hyperframes` trong kit chết EPERM.** Cách chữa rẻ nhất là
   `.npmrc` trong project với `cache=/tmp/npmcache` — npx đọc .npmrc theo cwd, không phải sửa script nào,
   và job của studio (chạy cùng cwd project) cũng được hưởng.
9. **Cảnh thứ 2 trở đi vô hình nếu chỉ `gsap.set(section,{autoAlpha:0})` mà quên `tl.set(...,{autoAlpha:1},start)`.**
   `fromTo` bên trong không tự bật opacity của chính section. Triệu chứng: snapshot ra khung trống, không báo lỗi.
10. **`hyperframes check` bắt được lỗi mà mắt người bỏ qua:** chữ `color: transparent` (viền rỗng) bị coi là
    không vẽ, dấu trang trí đè chữ bị coi là overlap. Đánh dấu chủ ý bằng `data-layout-allow-overlap` /
    `data-layout-allow-occlusion` thay vì tắt check.

## 2026-11-05 · Biên tập nội dung có số (tầng `editorial/` v1.0)

1. **Câu chạy được không có nghĩa là số đúng.** Bài 3.698 từ đọc vẫn mượt nhưng lọt 4 lỗi: giá lệch 19%
   (42–55 tr/m² × 59–69 m² = 2,48–3,79 tỷ, bài nói "từ 2 tỷ"), bản ngắn bỏ 3 mục còn **18,8 phút** nhưng
   khai 12 phút, khoản vay nêu 18,8 triệu mà không nói niên kim hay gốc đều (gốc đều kỳ đầu 24,4 triệu),
   5 câu tự nhận trải nghiệm. Số học phải giao cho script: `editorial/qa_check.py`.
2. **Placeholder là chỉ số trung thực, không phải dấu hiệu yếu.** Bài Claude có 14 placeholder và 0 câu
   bịa trải nghiệm; bài DSH có 0 placeholder và 5 câu tự nhận. Khi brief thiếu dữ kiện, đếm placeholder
   trước khi đếm chữ.
3. **Cắt là bước biên tập, không phải bước rút gọn.** Bản 23 phút không rút được thành 12 phút bằng cách
   bỏ mục; phải viết lại từ luận điểm cho đúng nền tảng. Bản dọc 60–90 giây cũng phải viết riêng.

## 2026-11-10 · /ds-tao-anh (gateway codex.fosta.app)

1. **Gateway bán lại thì lỗi thật là thông tin chính.** `gpt-image-2` qua fosta trả 502
   `server_is_overloaded` rồi 429 `usage limit has been reached`, có lần treo 300s không trả byte.
   Script phải coi "200 mà không có PNG" là thất bại, và coi `reset after Ns` là lịch chờ thật.
2. **Stub bắt 9/10 lỗi, môi trường thật bắt 2 lỗi stub không thấy:** `FOSTA_BASE` thiếu giá trị
   mặc định (e2e luôn set env nên che mất) và body lỗi cũ bị dùng lại khi curl timeout. Luật rút ra:
   test phải có nhánh chạy với env *không* set, và xoá file response trước mỗi lần gọi.
3. **Không để LLM ngồi trong vòng chờ.** 6 lần × 300s mà đẩy qua LLM là cháy token; script bash chạy
   nền, chat chỉ đọc một dòng `.status`.
