---
name: dance-lyric-fx-9x16
description: >-
  Biến một clip nhảy (TikTok, YouTube Shorts, Reels, file của người dùng; 1 dancer, 10–60 s, có nhạc) thành video dọc 9:16 full khung chèn chữ + hình minh hoạ bật đúng từng chữ của lời bài - chữ đập BẮC/ĐỈNH/LOCO, chữ thư pháp, chữ nằm SAU LƯNG người (tách nền), nền thay sau lưng (đình làng, bầu trời mây, nền đen, ảnh AI), hình bay vào (lá trầu, con đò, tim), nón bám theo đầu, viền cầu vồng quanh người, đổi màu điên, rung khung, zoom giật, tia sáng xoay, khép tròn quanh mặt rồi logo; khung nhún theo phách; SFX đặt theo cue; -14 LUFS; outro ReelCrew. Chạy có hoặc không có Reelcrew (chế độ lite: faster-whisper, RobustVideoMatting, ffmpeg). Không cam mặt, không khung so sánh video gốc. Không dùng cho video không có clip nhảy thật, không có lời bài, hoặc clip nhóm nhiều người.
when_to_use: >-
  Dùng khi người dùng nói "làm video dancer chèn chữ", "chèn chữ + hình minh hoạ theo lời bài nhảy", "edit clip nhảy kiểu Bắc Bling", "dance edit chữ sau lưng", "hiệu ứng khớp lời cho video nhảy", "làm giống video CiiN Bắc Bling".
---

# Dancer chèn chữ + hình minh hoạ · 9:16

`clip nhảy → tách người → cue theo lời bài (chữ, hình, nền, hiệu ứng) → xem trước HTML → duyệt → render → SFX → -14 LUFS + outro`

`$SK` = thư mục `reelcrew skill dance-lyric-fx-9x16` in ra (cài bằng cách chép tay thì `$SK` là thư mục chứa file SKILL.md này). Script chính: `python3 $SK/scripts/dfx.py <lệnh>`.
Ví dụ: `$SK/examples/no-batidao/cues.js` (phonk Brazil 15,6 s, chữ tiếng Bồ + nghĩa Việt, bom nổ đúng drop, credit dancer) và ví dụ đã duyệt `$SK/examples/bac-bling/cues.js` (CiiN "Bắc Bling" 27,3 s, 5 cảnh, ~45 cue). Đọc file này trước khi viết cue cho video mới, nó là mẫu chuẩn về nhịp và mật độ.

## Hai chế độ (tự chọn)
- **Có Reelcrew** (lệnh `reelcrew` chạy được): chép lời, tách người, mix/deliver/check bằng Reelcrew.
- **Lite, không cần Reelcrew** (hoặc ép bằng `DFX_LITE=1`): faster-whisper chép lời, RobustVideoMatting ONNX tách người (~4 phút cho 15 s), OpenCV bám đầu, numpy đo phách, ffmpeg mix và chuẩn -14 LUFS, 18 SFX CC0 đóng sẵn trong `shared/sfx`.
  - Lần đầu chạy một lần `python3 $SK/scripts/dfx.py setup` (cần ffmpeg, Node.js, và `uv` hoặc Python 3.10–3.12; tải ~600 MB: Python libs, model tách người 15 MB, model chép lời small, puppeteer-core; Chrome có sẵn trên máy thì dùng luôn, không thì tự tải). Môi trường nằm ở `~/.cache/dance-lyric-fx` (đổi bằng `DFX_HOME`).
  - **Bắt buộc có lời bài thật** trong `data/loi-bai.txt` trước `analyze` (tra trên mạng hoặc hỏi người dùng). Không có lời, whisper bịa chữ trên nhạc tiếng Việt (vd "Hãy subscribe cho kênh…"). Có lời thì chữ đúng, giờ chữ đã bù +0,25 s nhưng vẫn có thể lệch 0,1–0,4 s (nhạc trống dày lệch nhiều hơn).
  - Vì vậy ở chế độ lite, khi gửi trang xem trước, nhờ người dùng dùng **Chấm giờ** (đang phát nhạc, bấm phím T đúng lúc chữ vang lên, bấm Copy) cho các chữ đập quan trọng, rồi sửa `t` trong cue theo giờ đó.
  - Không có ảnh AI (`reelcrew image`): dùng hình SVG có sẵn trong `props.js`, tự vẽ SVG mới, hoặc ảnh PNG người dùng đưa.

## Quy trình
1. **Lấy clip + dựng project** (thư mục mới, ví dụ `dance-<tên>/` trong thư mục làm việc):
   `dfx.py init <proj> --src <url|file> [--from s --to s] [--fit cover|blur]`
   - Video được chuẩn hoá về 1080×1920, 30 fps, keyframe mỗi 15 khung (để Chrome tua từng khung nhanh). Nguồn ngang thì `--fit blur`. Clip có viền đen trên/dưới (đăng lại, letterbox) thì thêm `--crop auto` — luôn xem vài khung của `media/base.mp4` trước khi tách người (`dfx.py shots <proj> 1,5,10` hoặc ffmpeg), tách nhầm bản có viền là phí công.
   - Tạo `index.html` (trang xem trước + render), `engine/`, `fonts/`, `data/cues.js` rỗng.
2. **Tách người chạy nền ngay**: `dfx.py matte <proj>` với `run_in_background` (Reelcrew ~40 s xử lý cho mỗi giây video; lite ~15 s/giây). Trong lúc chờ làm bước 3–4. Chưa tách xong thì trang vẫn chạy: chữ lớp back hiện đè lên video, cue `bg` (đổi nền) tạm bị bỏ qua.
3. **Lời + phách**: `dfx.py analyze <proj> [--lang vi]` → `data/lyrics.txt` (mỗi từ kèm giây, bpm, chỗ bass tăng mạnh/drop) và `data/auto.js` (phách nhạc cho khung nhún). Chế độ lite: lưu lời bài thật vào `data/loi-bai.txt` trước.
   Lời hát chép tự động hay sai ("bling bling" → "bờ linh linh", "son sắt" → "son sứt"). Tra lời thật trên mạng, giữ giờ của từ, sửa chữ.
4. **Ý tưởng cue duyệt bằng text trước**: chia bài thành 4–6 cảnh, mỗi cảnh liệt kê từ khoá → hiệu ứng → hình. Gửi người dùng bảng ngắn, chờ OK rồi mới viết `data/cues.js`.
   - Mật độ chuẩn: 1 cue chữ cho mỗi 0,5–1,2 s, mỗi cảnh có 1 "khoảnh khắc lớn" (đổi nền, nón bám đầu, nền đen chữ khổng lồ, LOCO).
   - Bám đúng chữ trong lời: từ cụ thể (trầu, nón, đò, mây, tim) → hình minh hoạ; từ cảm xúc (đỉnh, loco, let's go) → chữ đập + hiệu ứng máy quay; tên địa danh/văn hoá (Bắc Ninh, quan họ, đình) → nền thay sau lưng.
5. **Nếu có hình bám đầu** (nón, mũ, vương miện…): `dfx.py heads <proj> --from a --to b` (khoảng có headprop) → `data/heads.js`.
6. **Viết `data/cues.js`** theo bảng FX bên dưới. Mở `index.html` bằng Chrome (`open -a "Google Chrome" <proj>/index.html`) để người dùng bấm từng cảnh nghe nhạc xem. Kiểm nhanh bằng ảnh: `dfx.py shots <proj> 3.3,5.8,…` → `renders/shots/sheet.jpg` (đọc ảnh này xem chữ có bị người che, tràn vùng an toàn không).
7. **Duyệt xong mới render**: `dfx.py render <proj> --workers 4` (khoảng 45 s render cho mỗi giây video với 4 worker trên Mac Intel, 27 s mất ~21 phút: chạy nền) → `renders/picture.mp4`. Sửa một đoạn: `dfx.py render <proj> --from 12 --to 14` (chỉ chụp lại khung đoạn đó rồi ghép lại).
8. **Âm thanh**: `dfx.py mix <proj> [--db -16]` → nhạc gốc giữ nguyên âm lượng + SFX của mọi cue có `sfx:` → `audio/final-mix.wav`.
9. **Xuất**: `dfx.py final <proj> <tên-file> [--outro agentvid|reelcrew|none|<file.mp4>]` → `renders/<tên>.mp4` (-14 LUFS, outro, `anh-bia.jpg`, `sheet.jpg`, kiểm tra độ dài + loudness). `open` video và báo đúng chỗ đáng xem lại.

Hỏi người dùng (một lần, gộp chung với bảng ý tưởng): outro nào (mặc định ReelCrew × AgentVid), kết bằng logo/iris hay để dancer nhảy hết bài, có cần credit dancer không (ví dụ chữ nhỏ "Nhảy: CiiN" ở góc).

## Examples

**1. Clip nhảy có lời bài**

- **User:** "chèn chữ theo lời bài cho clip nhảy này"
- **Action:** Chạy chế độ đầy đủ: tách người, lấy cue theo lời, dựng preview HTML, duyệt,
  rồi render.
- **Guidance:** Preview trước là bắt buộc; cue sai một chữ thì phải render lại cả clip.
- **out:** "Tách xong, có 42 cue. Xem preview rồi duyệt giúp em."

**2. Clip nhóm nhiều người**

- **User:** "clip này 4 người nhảy, chèn chữ sau lưng từng người"
- **Action:** Nói rõ không làm được: tách nền cho 1 dancer thôi.
- **Guidance:** Tách nền nhiều người sẽ lỗi ở chỗ người chồng lên nhau; chữ nằm sau lưng
  sẽ hiện sai chỗ.
- **out:** "Bốn người thì tách nền hỏng. Chỉ làm được clip 1 người."

## Khung, lớp, vùng an toàn## Khung, lớp, vùng an toàn
- Khung 1080×1920. Thứ tự lớp từ dưới lên: video gốc → **back** (chữ/nền sau lưng) → người tách nền (`cut.webm`) → **front** → **top** (iris, logo).
- Vùng an toàn: x 59–940, y 230–1459. Mọi chữ phải nằm trong vùng này. Nút bấm "Vùng an toàn" trên trang xem trước hiện khung đỏ.
- **Bài học từ bản Bắc Bling full khung**: đầu dancer thường nằm ở y 250–650 nên chữ sau lưng đặt ở trên cùng sẽ bị đầu che gần hết. Quy tắc:
  - Chữ sau lưng (`layer back`) chỉ dùng khi chữ rộng hơn thân người nhiều (BẮC NINH 265 px) hoặc đặt lệch sang khoảng trống hai bên (`x: 59` / `x: 690`), hoặc khi nền đã thay (nền đen + HỌ khổng lồ).
  - Chữ đập cảm xúc (ĐỈNH, BLING, SON SẮT, LET'S GO, LOCO) để `layer: 'front'` ở y 860–1050 (ngang ngực/bụng).
  - Chữ thư pháp (`script`) mặc định ở lớp front, đặt ở y 1120–1300 như phụ đề.
  - Luôn kiểm bằng `dfx.py shots` trước khi đưa người dùng.

## Bảng FX (`data/cues.js`)
Mỗi cue: `{t, end, fx, …}`. Mọi cue nhận thêm `layer: 'back'|'front'|'top'`, `z` (thứ tự vẽ), `sfx: 'tên'` (âm đặt ở giây t), `sfxDb`.

| fx | Dùng cho | Tuỳ chọn chính |
|---|---|---|
| `slam` | chữ Anton đập vào (BẮC, ĐỈNH, LOCO) | `text` (cho phép `<br>`, `<span>`), `size`, `x` (bỏ trống = giữa), `y`, `color`, `stroke`, `glow`, `glowSize`, `depth` (bóng khối), `shadow`, `from` (độ phóng lúc vào, 1.5), `pop`, `rot`, `wobble`, `shake` (rung khung px), `spacing`, `lh` |
| `outline` | chữ rỗng viền | như slam |
| `script` | chữ thư pháp nghiêng (miếng trầu, trao duyên) | `size`, `y`, `color`, `shadow`, `sway` |
| `vertical` | chữ dọc trượt xuống (DÂN CHƠI) | `x`, `y`, `size`, `color`, `glow` |
| `tag` | nhãn viên thuốc (⛵ bến đỗ con đò) | `x`, `y`, `bg` |
| `logo` | chữ kết | `text`, `y` |
| `bg` | thay nền sau lưng người | `kind: 'black'|'color'|'sky'|'image'`, `art` (cảnh vẽ sẵn), `src` (ảnh), `color`, `warmAt` (trời chuyển hoàng hôn), `clouds`, `zoom:false`, `shadow:false` |
| `prop` | hình bay vào / trôi qua | `art` hoặc `src`, `x`, `y`, `w`, `h`, `enter: left|right|top|bottom|pop|spin`, `dist`, `drift: [dx,dy]`, `bob`, `beat` (nảy lên px theo phách), `flicker` (ngòi cháy chớp), `sway`, `rot`, `scale` |
| `headprop` | hình bám đầu (cần heads.js) | `art`, `strap` (quai dưới cằm, true hoặc màu), `tassel:false`, `w`, `dx`, `dy`, `headH` (đỉnh đầu→cằm, mặc định 355) |
| `doors` | 2 cánh cửa gỗ mở (mở đầu) | — |
| `look` | màu video | `preset: cold|mono|warm|loco|rainbow|glow|shadow|blur`, `target: base|cut|both`, `color`, `filter` (CSS tự viết) |
| `shake` / `punch` / `zoom` | máy quay: rung tắt dần / zoom giật / phồng rồi về (+mờ nền) | `amp` · `amount` · `amount`, `dur`, `blur:false` |
| `flash` | lóe trắng | `strength`, `color` |
| `rays` | tia sáng xoay sau lưng | `color` |
| `sparks` | lấp lánh | `n`, `mode: burst|twinkle`, `area: [x,y,w,h]` |
| `smoke` / `hearts` | khói bay lên / tim bay lên | `y` · `n`, `art` |
| `iris` | vòng tròn khép quanh mặt | `x`, `y` (%), `r`, `dur`, `color` |

`CFG`: `title`, `duration`, `freezeAt` (dừng hình video ở giây này cho cảnh kết), `pump` (độ nhún theo phách, 0 = tắt), `scenes: [{a,b,title,desc}]` (danh sách cảnh trên trang xem trước), `bgColor`.

## Hình minh hoạ
- Có sẵn trong `engine/props.js`: `non-quai-thao`, `non-la`, `la-trau`, `con-do`, `song-nuoc`, `trai-tim`, `ngoi-sao`, `bom`, `may`, `not-nhac`, và cảnh nền `dinh-lang`.
- Hình mới cho một video: ưu tiên vẽ SVG ngắn thêm vào `PROPS` của project (giữ phong cách phẳng, viền đậm như các hình có sẵn). Hình phức tạp (phố cổ, cánh đồng, con vật) thì dùng ảnh PNG nền trong (có Reelcrew: `reelcrew image create …` rồi tách nền; không có: ảnh người dùng đưa hoặc công cụ tạo ảnh họ có), lưu vào `art/`, dùng `{fx:'prop', src:'art/x.png'}` hoặc `{fx:'bg', kind:'image', src:'art/x.jpg'}`.
- Hình dùng được cho nhiều video thì chép vào `$SK/template/engine/props.js` và lưu lại skill.

## Âm thanh
- Nhạc gốc của clip giữ nguyên làm nền (không tắt, không thay).
- SFX đóng sẵn (CC0, `shared/sfx`, dùng được cả hai chế độ): whoosh, whoosh-soft, swish, impact, punch, stamp, boom, low-boom, drop, glitch, shimmer, chime, ding, pop, droplet, riser, creak-thud, tim-dap. Ghi `sfx: 'tên'`. Âm khác: file trong `<proj>/audio/sfx/<tên>.wav` (có Reelcrew thì tên trong `reelcrew sfx catalog` cũng được, tự tải bản free).
- Mặc định -16 dB (đỉnh). Nhạc gốc to (phonk, EDM, nghe đã rất "đầy") thì `dfx.py mix <proj> --db -8`, không thì SFX chìm mất. Khoảng 1 SFX mỗi 1–2 s, đặt trên cue quan trọng, không rải đều mọi cue.

## Lỗi đã gặp
- Headless Chrome treo khi tải Google Fonts → font đã đóng gói sẵn trong `fonts/` (Anton, Playfair Display, Be Vietnam Pro), trang mở bằng `file://` + `--allow-file-access-from-files`. Không dùng `python -m http.server` để render (không hỗ trợ Range, video không tua được). Xem trước qua http thì trang tự nạp blob.
- Giá trị trong `heads.js` là `[t, x, y, top]`; engine dùng cột `top`, nón đã căn sẵn theo bản Bắc Bling đã duyệt. Nón nổi hoặc lún thì chỉnh `dy`.
- `cut.webm` phải là VP9 có alpha (`ALPHA_MODE=1`). `init` lại (base mới) sẽ xoá cut.webm cũ: phải `matte` lại.
- Bám đầu ở chế độ lite dò mặt bằng OpenCV (mặt nghiêng/quay lưng thì hụt, tự nội suy) và lấy đỉnh đầu từ cut.webm: chạy `heads` SAU `matte`. `heads.js` có thêm `HEAD_H` (cỡ đầu ước lượng) cho nón.
- Ghi file mới rồi mới thay file cũ, không ghi đè thành phẩm khi đang ghép dở (`final` đã làm vậy).
