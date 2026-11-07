# Kit kể chuyện thiếu nhi: 2 template (sách lật trang + điện ảnh)

- Ngày: 2026-11-06
- Trạng thái: **đã duyệt** — anh Long duyệt 2026-11-07 (gồm 4 chỗ lệch khi thi công, xem §9)
- Kit đích: `kits/kit-kids-story` (id `kids-story`), sửa tại chỗ, không đẻ kit mới
- Người duyệt: anh Long. Người thi công: DSH + Gemini 4 (task nhỏ), DSH verify

## 1. Mục tiêu

Bản hiện tại kể chuyện bằng 7 khung SVG tĩnh, mỗi khung đứng 8–10 giây, không có hành động. Xem ra như slideshow chứ không phải kể chuyện. Mục tiêu:

1. Thay toàn bộ hình minh hoạ bằng **ảnh hoạt hình thiếu nhi** sinh từ Flow (Nano Banana Pro) trên tài khoản Pro của anh, giữ nhân vật nhất quán giữa các cảnh.
2. Có **2 template** dùng chung một pipeline: `page-turn` (lật từng trang sách, có chữ trong trang, vẫn karaoke) và `cinematic` (dựng như phim hoạt hình, dùng cho đoạn gây ấn tượng, có clip Veo).
3. Giọng đọc êm hơn, có biểu cảm ở mức đạo diễn nhịp (nghỉ, tempo, nhấn), vì VieNeu không có tham số cảm xúc.
4. Video **dưới 5 phút**; truyện dài chia nhiều phần, mỗi phần dưới 5 phút, có badge phần và câu dẫn sang phần sau.

## 2. Không phải mục tiêu

- Không đổi engine render (vẫn HTML/DOM + GSAP + Puppeteer của Studio).
- Không làm kit mới, không thêm slot G0.
- Không thay VieNeu bằng engine trả tiền trong đợt này.
- Không tự động hoá toàn bộ khâu chọn ảnh; anh duyệt ảnh trước khi render.
- Không dùng ảnh AI để bịa cảnh có thật, không dùng likeness trẻ em thật.

## 3. Ràng buộc

| Hạng mục | Thực tế đo được |
|---|---|
| Ảnh | `gflow image t2i/i2i`, model `nano-pro` (GEM_PIX_2), 9:16, gốc 768×1376, upscale 2K. Ảnh không tốn credit |
| Clip | `gflow video i2v`, `veo-fast` 8s = 20 credit/clip. Pro 1.000 credit/tháng |
| Tài khoản | `longkin93@gmail.com`, đã đăng nhập Flow; `gflow` 0.92.1 cài trong `tmp/gflow-venv` (Python 3.12) |
| Giọng | VieNeu local, preset Ngọc Linh/Thanh Bình, không có tham số cảm xúc |
| Render | GSAP 3.14 có Flip, SplitText, DrawSVG, MotionPath; Puppeteer chụp `window.renderAt(t)` |
| Cổng | `power-gate`, `gsap-gate`, `kit-gate`, QC video (LUFS −14, black, freeze, motion energy) |

## 4. Phương án đã cân nhắc

| | Cách làm | Đánh đổi | Kết luận |
|---|---|---|---|
| A | Ảnh tĩnh + camera 2.5D cho mọi cảnh; clip Veo chỉ 1–2 cao trào | Cần ảnh đẹp và mask tách lớp; clip tốn 20 credit mỗi cái nhưng ít | **Anh chọn** |
| B | Ảnh tĩnh 100%, không clip | 0 credit, kiểm soát tốt, nhưng thiếu khoảnh khắc "phim" | Loại |
| C | Veo toàn bộ dạng 2 | 5 phút ≈ 400–800 credit, sai phải sinh lại, không sửa được chữ | Loại |

## 5. Thiết kế

### 5.1 Hai template

Template chọn theo project qua `data/template.json` (`{"default":"page-turn"}`). `scene.template` là **override có chủ đích**, chỉ dùng cho bản `cinematic`; khi render ép template thì cờ `--template <name>` (biến môi trường `KIT_TEMPLATE`) thắng mọi khai báo trong storyboard. Nhờ vậy cùng một storyboard render được cả hai bản để so sánh.

**`page-turn` (dạng 1).** Một trang sách 900×1560 đặt trong khung 1080×1920, nền giấy kem, gáy sách bên trái, số trang và tên truyện in nhỏ ở chân trang.

- Đơn vị trang là **cửa sổ thời gian**, không phải cảnh. Một cảnh 9–14s (35–45 từ) tự chia thành 1–2 trang, mỗi trang 5–9s và ≤ 28 từ, cắt ở ranh giới cụm từ trong `TIMING.captions`, không cắt giữa từ.
- Chữ trên trang là **nguyên văn lời đọc của chính cửa sổ đó**, không tóm tắt, để bé nghe và đọc khớp nhau. Dải karaoke `#captions` giữ nguyên vị trí, trang sách chỉ thêm phần chữ tĩnh phía trên.
- Ảnh trang là ảnh dọc 9:16, tràn 62% chiều cao trang, không cắt vào khung ngang. Chữ trang **ở đỉnh trang** (34px), ảnh 850px ngay dưới, chân trang ở dưới cùng — không đặt chữ dưới ảnh vì sẽ đè dải karaoke (xem §9). Không sinh thêm bộ ảnh 4:3.
- Chuyển cảnh: gấp trang 3D `rotateY(-178deg)` với `transform-origin: left center`, 0.85s, `power2.inOut`, bóng đổ chạy theo mép giấy. Trang mới trượt vào từ dưới 12px.
- Giữ nguyên badge, wordmark, safe zone hiện tại.

**`cinematic` (dạng 2).** Ảnh tràn khung, không khung sách.

- Camera: Ken Burns 3–5% scale + parallax 2 lớp (tiền cảnh/ hậu cảnh tách bằng mask PNG), trôi theo hướng kể (xuống khi buồn, lên khi vui).
- Cảnh `impressive: true` chèn clip Veo i2v. Độ dài clip chọn theo cảnh: `duration = 4 | 6 | 8` sao cho clip ≤ 80% thời lượng cảnh và cắt vào ở 25% cảnh, để cao trào nằm giữa cảnh chứ không tràn ra ngoài. Audio clip mute, VO và nhạc giữ nguyên.
- Chữ on-screen giữ tối thiểu: badge + karaoke, bỏ pill caption trùng.
- Chỉ 1–2 cảnh mỗi truyện được bật clip; mặc định tắt để không tốn credit.

### 5.2 Dữ liệu

Mở rộng `data/storyboard.json`. `script.json` vẫn là nguồn thoại, `align/` vẫn là nguồn timing; chỉ khi chia phần thì `script.json` được thêm câu dẫn (xem 5.6).

```json
{
  "template": "page-turn",
  "parts": [
    {"id": "p1", "title": "Phần 1", "scenes": ["s01", "s02", "s03"], "durationSec": 210}
  ],
  "scenes": [
    {
      "id": "s05-beat3",
      "type": "beat-3",
      "template": "cinematic",
      "impressive": true,
      "pages": [
        {"fromWord": 0, "toWord": 12, "text": "Sò bẻ đôi cây kẹo,", "art": "assets/illustrations/s05-a.png"},
        {"fromWord": 13, "toWord": 26, "text": "đưa nửa to hơn cho em.", "art": "assets/illustrations/s05-b.png"}
      ],
      "art": {"prompt": "...", "ref": "character-sheet.png", "file": "assets/illustrations/s05.png"},
      "motion": {"camera": "up", "parallax": "s05-layers", "clip": "assets/clips/s05.mp4"}
    }
  ]
}
```

`pages[]` chỉ dùng cho `page-turn`: mỗi phần tử là một cửa sổ từ `captions[].words` của cảnh, `text` là nguyên văn các từ đó. Cảnh không khai báo `pages` thì bộ chia tự sinh từ timing, cắt ở ranh giới cụm và giới hạn 28 từ/trang.

`data/art.json` ghi vết sinh ảnh: prompt, model, seed, media_name, hash file, thời điểm. `data/clips.json` ghi credit đã tiêu cho từng clip.

### 5.3 Pipeline ảnh

`scripts/generate-art.mjs`:

1. Đọc `storyboard.json`, lấy `art.prompt` từng cảnh; cảnh chưa có prompt thì sinh prompt từ `pageText` + character sheet.
2. Sinh **character sheet** trước (1 ảnh nhân vật chính, nền trắng, 3 tư thế), lưu `assets/illustrations/character.png`.
3. Sinh từng cảnh bằng `gflow image i2i --ref character.png` để giữ mặt/áo/màu tóc; model `nano-pro`, `--aspect 9:16`.
4. Upscale 2K, đổi tên `sNN.png`, ghi `data/art.json`.
5. Chế độ `--dry-run` in prompt ra để anh duyệt trước khi tốn thời gian sinh.

Prompt chuẩn (giữ nhất quán): phong cách `flat 2D children's storybook, thick clean outlines, soft pastel, warm cream paper`, nhân vật mô tả cố định một lần trong `character.json`, cấm chữ trên ảnh.

### 5.4 Pipeline clip

`scripts/generate-clips.mjs`, chỉ chạy cảnh có `motion.clip` và `--yes`:

- `gflow video i2v --initial-frame assets/illustrations/sNN.png "<motion prompt>" --model veo-fast --duration <4|6|8> --aspect 9:16`, `duration` chọn theo công thức ở 5.1 (≤ 80% thời lượng cảnh).
- Lưu `assets/clips/sNN.mp4`, ghi `data/clips.json` (credit, model, thời điểm).
- Chặn cứng: quá 2 clip/truyện hoặc quá 60 credit/lần chạy thì dừng, bắt xác nhận.

### 5.5 Giọng đọc

`scripts/voice-director.mjs` chạy sau `generate-voiceover.mjs`, trước align:

- Đọc `data/voice-plan.json`: mỗi scene có `rate` (0.92–1.0), `pauseBefore`, `pauseAfter`, `emphasis` (mảng từ cần nhấn), `breath: true|false`.
- Xử lý bằng ffmpeg: `atempo` cho rate, `rubberband=pitch=1.03` cho nhấn nhẹ, chèn silence cho nghỉ, thêm breath lấy từ SFX có license.
- Ghi ra `assets/audio/vo-directed/`, không sửa file gốc. Mặc định plan rỗng = không đổi gì.
- Quy tắc đạo diễn: nghỉ 0.25s trước câu hỏi, 0.4s sau câu chốt mỗi cảnh, rate 0.94 cho cảnh buồn, 1.0 cho cảnh reo.

### 5.6 Chia phần và độ dài

- Truyện ≤ 5 phút: một phần, không badge.
- Truyện dài: `parts[]`, mỗi phần ≤ 5 phút. Câu dẫn **đọc thành tiếng**: hook phần N+1 mở bằng 1 câu tóm tắt phần trước (≤ 12 từ), outro phần N có câu "Cùng xem tiếp phần sau nhé". Hai câu này được ghi vào `script.json` (như một scene `intro`/`outro` riêng của phần) **trước khi chạy TTS**, nên phải chạy lại voiceover, align và mix cho từng phần.
- Tên file: `<project>-p1.mp4`, `<project>-p2.mp4`; bản đầy đủ nối bằng ffmpeg concat sau khi QC từng phần.

### 5.7 Cấu trúc file

```
kits/kit-kids-story/
├── index.html                    # thêm template/page-turn.css, cinematic.css
├── styles/
│   ├── page-turn.css             # mới
│   └── cinematic.css             # mới
├── scenes/
│   ├── page-flip.js              # mới: khung trang, lật trang, đổ bóng
│   ├── cinematic-scenes.js       # mới: parallax, camera, mount clip
│   └── kids-scenes.js            # giữ làm fallback khi thiếu art
├── scripts/
│   ├── generate-art.mjs          # mới
│   ├── generate-clips.mjs        # mới
│   └── voice-director.mjs        # mới
└── data/{storyboard,art,clips,voice-plan,template}.json
```

### 5.8 Ghi chú tiến độ và chia việc

- Nhật ký chung: `sokinl-ai/docs/kids-story-2-template-progress.md`, mỗi bước một dòng: ngày, việc, file, lệnh verify, kết quả, blocker. DSH ghi sau mỗi bước; Gemini 4 đọc trước khi làm task.
- Chia task cho Gemini 4 (mỗi task ≤ 3 file, có `qc=` đo được):
  1. `generate-art.mjs` + `art.json`.
  2. `page-flip.js` + `page-turn.css` (chỉ template 1).
  3. `cinematic-scenes.js` + `cinematic.css` (chỉ template 2).
  4. `voice-director.mjs` + `voice-plan` mẫu.
  5. `parts` + badge + concat.
- DSH giữ: spec, duyệt prompt ảnh, chạy Flow, gate, QC, quyết định cuối.

## 6. Cổng kiểm và nghiệm thu

- `node tools/power-gate.mjs --check <project>` pass.
- `node tools/gsap-gate/check.mjs --path <project> --strict` pass.
- QC video: LUFS −14 ±1, không frame đen, motion energy ≥ 0.02 (chống slideshow), 1080×1920, 30fps.
- Kiểm ảnh: không có chữ trong ảnh, nhân vật khớp character sheet (soi bằng model chính, 3 cảnh ngẫu nhiên).
- Nghiệm thu: cùng một truyện render 2 bản, `page-turn` và `cinematic`, đặt cạnh nhau để anh chọn; truyện 8 phút chia 2 phần, mỗi phần dưới 5 phút.

## 7. Phần để builder tự quyết

- Cách tách mask tiền cảnh (SAM, rembg, hay mask tay bằng PNG) chọn theo ảnh thực tế.
- Có dùng `Flip` của GSAP hay tự dựng ma trận 3D cho lật trang.
- Tỉ lệ khung sách so với ảnh, cỡ chữ trang, tuỳ bản render đầu.
- Có thêm lớp giấy nhiễu (grain) cho trang sách hay không.

## 8. Quyết định đã chốt khi rà soát thiết kế

Sáu điểm dưới đây do người viết spec chốt sau khi đọc lại kit và project mẫu, ghi ra để anh kiểm:

1. **Trang sách là cửa sổ thời gian**, không phải cảnh. Cảnh dài chia 1–2 trang, chữ trang là nguyên văn lời đọc của cửa sổ đó, cắt ở ranh giới cụm từ. Cần thêm lớp `pages[]` dưới mức cảnh.
2. **Ảnh trang là ảnh dọc 9:16**, tràn 62% chiều cao trang, không cắt vào khung ngang, không sinh thêm bộ 4:3.
3. **`scene.template` chỉ là override cho bản cinematic**; cờ `--template` / `KIT_TEMPLATE` thắng mọi khai báo, để render cùng một storyboard ra hai bản so sánh.
4. **Độ dài clip Veo chọn theo cảnh** (4/6/8s, ≤ 80% cảnh), không cố định 8s.
5. **Câu dẫn giữa các phần đọc thành tiếng**, nên `script.json` có thêm scene intro/outro của phần và phải chạy lại TTS, align, mix.
6. Project cũ là `kit-copy`, nên khi kit đổi phải copy file mới vào project bằng tay, không tạo lại project.

Còn mở, cần anh trả lời: **truyện 8 phút dùng cho nghiệm thu lấy từ đâu** (anh có bản sẵn hay em viết), vì nó quyết định khối lượng kịch bản, số ảnh và thời gian.

## 9. Ghi nhận duyệt

Anh Long duyệt spec này ngày 2026-11-07, bao gồm 4 chỗ lệch phát sinh khi thi công (ghi ở `sokinl-ai/docs/kids-story-2-template-progress.md`, mục "Quyết định đã chốt khi thi công"):

| # | Lệch so với spec | Chốt |
|---|---|---|
| 1 | Chữ trang nằm **trên** ảnh, không dưới (spec §5.1 ghi chữ dưới ảnh) | Giữ như thi công: dải karaoke cố định `y=1298..1374`, đặt chữ dưới sẽ đè hoặc bị ép còn 2 dòng |
| 2 | Số trang theo ngân sách từ ≤ 26 từ/trang (spec ghi ≤ 28) | Giữ 26, chặt hơn spec |
| 3 | Không fetch `data/*.json` lúc render; inject qua `build-timeline.mjs` | Giữ, bỏ 404 giả, không phụ thuộc HTTP |
| 4 | Thiếu ảnh thì fallback `kids-scenes.js` (SVG hình học) | Giữ, không bao giờ ra trang trắng |

Cập nhật §5.1: bỏ câu "chữ nằm dưới ảnh", thay bằng "chữ ở đỉnh trang, ảnh 850px ngay dưới" đúng như bản đã dựng.

Việc còn chờ anh: trả lời câu hỏi §8 về nguồn truyện 8 phút dùng cho nghiệm thu.
