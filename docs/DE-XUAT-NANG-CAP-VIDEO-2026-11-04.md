# ĐỀ XUẤT NÂNG CẤP TOÀN DIỆN CHẤT LƯỢNG VIDEO VIRAL: ANIMATION · ÂM THANH · NỘI DUNG · TỰ TIẾN HÓA (BẢN V5 ĐỈNH CAO)

- **Ngày lập:** 2026-11-04 (Bản V5: Khóa chặt mọi điểm mù của V4 bằng **Đo năng lượng chuyển động chống hack QC**, **Xuất 3 biến thể Hook A/B/C trong 5 giây**, **Hybrid 2.5D/3D + Footage thật**, **Tối ưu Frame 0** và **Vòng lặp tự tiến hóa EVOLVE**)
- **Phạm vi:** Hệ thống tạo video `https://studio.kimminso.com/` (`sokinl-ai/`), 16 kit hiện hành, kho kỹ năng chuyển động, âm thanh, 3D/VFX và cơ chế `.agents/EVOLVE.md` trong workspace `Content Creater`
- **Tài liệu & Code đối chiếu thực tế:**
  - Animation & VFX: `co-thon-nu-viet-nam-ban/scenes/farm-scenes.js`, `demo/qd-1104/expl/explainer-engine.js`, `tools/vfx/anim.py`, `sokinl-ai/docs/GSAP-CONTRACT.md`, `sokinl-ai/docs/ENGINE-ROUTING.md`
  - Âm thanh & Mix: `demo/qd-1104/bc-demo/scripts/lib/render-audio-mix.mjs`, `demo/qd-1104/bc-demo/scripts/lib/resolve-sfx-cues.mjs`, `demo/qd-1104/bc-demo/scripts/compose-synth-music.mjs`, `tools/voice-qc.py`, `music-lib/manifest.json`
  - Nội dung, QC & Tiến hóa: `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`, `tools/kit-gate/qc-kit.mjs`, `.agents/EVOLVE.md`, `docs/reports/CONTENT-BENCHMARK.md`, `sokinl-ai/docs/CONTENT-STANDARD-GOLD.md`, `ref/quizzy-socialtime/STYLE-CARD.md`

## 1. Phản biện Tự Thách Thức: Khi nào một AI khác có thể đánh bại Bản V4?

Không có thiết kế nào được phép tự nhận "đúng 100%" trong thế giới nội dung viral nếu chưa tự đóng vai đối thủ để tìm lỗ hổng của chính mình. Một AI đối thủ sắc bén sẽ đánh bại Bản V4 ở đúng **5 điểm mù thực tế** sau đây trong code hiện tại:

1. **Điểm mù 1 (Lỗ hổng lách cổng Animation trong `qc-kit.mjs`):**
   - Trong `tools/kit-gate/qc-kit.mjs` (dòng 49-50), phép đo đứng hình chỉ dùng `freezedetect=n=-60dB:d=2`. Như đã từng xảy ra ở `docs/F7-QUALITY-DEBT.md`, một worker LLM chỉ cần thêm hạt nhiễu `noise=alls=2` hoặc dịch camera tuyến tính `2%` là lừa được `qc-kit.mjs` báo `PASS` mà không cần viết bất kỳ animation 3 tầng hay `DrawSVG` thật nào!
2. **Điểm mù 2 (Ngạo mạn khi tin rằng 1 câu Hook duy nhất sẽ Viral 100%):**
   - Thuật toán TikTok/Reels có tính xác suất. `simple-draft.mjs` (dòng 411) đã sinh ra đủ **3 câu `hook_candidates`** theo 3 góc tâm lý khác nhau (`pain_or_mistake`, `result_or_stat`, `curiosity_question`), nhưng V4 chỉ chọn 1 câu và vứt bỏ 2 câu còn lại. Một hệ thống đỉnh cao phải xuất **3 biến thể video (A/B/C Hook Variants)** bằng kỹ thuật ghép `concat demuxer` (chỉ render lại 3 giây đầu của `s01` và nối vào cùng thân video `s02..sN`, chỉ mất thêm ~5 giây render).
3. **Điểm mù 3 (Cắt Poster mù ở giây `6.8s` và bỏ trống Frame `0.0s`):**
   - Trong `sokinl-ai/app/server.mjs` (dòng 401), ảnh bìa `out/poster.jpg` đang bị lấy cứng ở giây `const posterAt = 6.8;`. Rất nhiều video ở giây 6.8 đang là pha chuyển cảnh mờ hoặc chữ chưa hiện hết, làm hỏng tỷ lệ bấm xem (CTR) từ trang cá nhân.
4. **Điểm mù 4 (Giới hạn của mặt phẳng 2D/2.5D so với Hybrid 3D + Người thật):**
   - Nếu 100% thời lượng chỉ là thẻ HTML/SVG trượt trên nền phẳng, người xem lướt TikTok trong 0.5s vẫn nhận ra "mùi template". Workspace đã có sẵn `threejs-webgl`, `tools/blender-turntable.sh`, `tools/vfx/anim.py` và `tools/auto-cut-footage.py`, nhưng V4 chưa kết hợp **Smash-Cut giữa Clip quay thật (2s đầu) + Vật thể 3D/Shader + Đồ họa Motion tốc độ cao**.
5. **Điểm mù 5 (Hệ thống tĩnh, không tự học sau khi xuất bản):**
   - Cơ chế tự tiến hóa `.agents/EVOLVE.md` (Harness²) đã dựng sẵn trong repo nhưng chưa nối vào pipeline chất lượng video. Nếu không có vòng lặp `PROPOSE -> PROBE -> SELECT -> INHERIT` dựa trên điểm chấm Vision A/B và dữ liệu kênh, chất lượng sẽ dậm chân tại chỗ.

**Bản V5 dưới đây khóa kín cả 5 điểm mù trên, hợp nhất cùng toàn bộ nền tảng Animation - Âm thanh - Nội dung của V4.**

## 2. Năm Trụ cột Nâng cấp Animation (Thị giác & Chuyển động)

Tuân thủ tuyệt đối `sokinl-ai/docs/GSAP-CONTRACT.md` (timeline `paused: true`, seek tất định `window.renderAt(t)`, `fromTo` có `immediateRender: false`):

| # | Trụ cột Animation | Hiện trạng cũ | Giải pháp kỹ thuật V5 cho DSH |
|---|---|---|---|
| 1 | **Phân cấp 3 tầng Năng lượng Chuyển động (3-Tier Motion Energy)** | Mọi chữ và thẻ đều trồi lên `24px`, `scale: 0.985` giống hệt nhau (`farm-scenes.js` dòng 23). | Chia rõ 3 cấp chuyển động:<br>- **Cấp Hero / Con số Sốc (`.em`, `.pt-num`, `.hook-line`):** Đập xuống có lực đàn hồi (`scale: 1.45 -> 0.96 -> 1.0`, `back.out(1.8)`) hoặc phóng từ `0.6 -> 1.08 -> 1.0` kèm nháy sáng viền.<br>- **Cấp Thẻ cấu trúc (`.card`, `.plank`):** Nghiêng 3D nhẹ (`rotationX: 14 -> 0`, `y: 64 -> 0`, `expo.out`) kết hợp `clip-path`.<br>- **Cấp Chữ dẫn:** Dùng `GSAP SplitText` trồi từng từ qua mask (`yPercent: 115 -> 0`, `stagger: 0.035`). |
| 2 | **Luật 1.2 Giây (Xóa "Chết khung" bằng Chuyển động Thứ cấp)** | Sau 0.5s đầu cảnh, khung hình đứng im hoàn toàn trong 3.5-5 giây chờ đọc hết câu. | Trong một cảnh không để khoảng tĩnh nào > 1.2s:<br>- **Mốc Word-Anchor 1 (~1.2s):** Nét bút `DrawSVG` tự khoanh tròn đỏ, gạch chân marker hổ phách hoặc vẽ mũi tên vào đúng thông số đang đọc.<br>- **Mốc Word-Anchor 2 (~2.4s):** Kính lúp (`Magnifier Zoom` `1.35x`) phóng vào chi tiết ảnh tại tọa độ `focal`, hoặc chạy số `Counter Roll` + nhún `bump(1.06)`. |
| 3 | **Chiều sâu 2.5D/3D Hybrid & Tách nền Chủ thể (Pop-Out Parallax)** | Ảnh và hộp chữ dán bẹt trên 1 mặt phẳng 2D. | Nối kỹ thuật tách lớp trong `tools/vfx/anim.py`, `matte.py` và `threejs-webgl`:<br>- **Lớp 0 (Nền):** Trôi chậm ngược hướng camera.<br>- **Lớp 1 (Chữ lớn Midground):** Đặt một phần tiêu đề/con số lớn nằm **sau lưng chủ thể**.<br>- **Lớp 2 (Chủ thể Cutout / 3D Turntable):** Tách nền alpha phóng vượt viền khung thẻ (Pop-out), đổ bóng động, chạy viền sáng `ring sweep`, hoặc chèn clip xoay 3D từ `tools/blender-turntable.sh` ở cảnh Hero. |
| 4 | **Chuyển cảnh Ăn khớp Hình học (Match-Cut, Whip-Pan & Zoom-Through)** | Chỉ lặp qua lại 2 kiểu `sweep` và `lift` (`farm-scenes.js` dòng 194). | Bổ sung 4 kiểu chuyển cảnh giữ mắt:<br>- **Shared-Element (`GSAP Flip`):** Con số chính ở Cảnh N thu nhỏ và bay lên góc trên làm nhãn của Cảnh N+1.<br>- **Zoom-Through:** Phóng camera xuyên qua con số (`scale: 1 -> 6` trong `0.28s`) mở ra cảnh mới.<br>- **Whip-Pan** có kéo giãn `scaleX: 1.06` + **Split-Screen Wipe** cho cảnh so sánh. |
| 5 | **Đồng bộ Nhịp Nhạc & Đỉnh Giọng nói (Beat-Locked & Envelope-Driven)** | Có sẵn `vo-envelope.json` và `music-arrangement.json` nhưng chỉ dùng ở nút CTA cuối. | Nối thẳng vào timeline GSAP: tại cảnh cao trào (`climax: true`), mỗi phách trống mạnh kích hoạt `camera micro-punch` (`scale: 1.022 -> 1.0`); từ nào trùng đỉnh biên độ trong `vo-envelope.json` tự động phóng nhẹ kèm hiệu ứng nhấn màu. |

## 3. Năm Trụ cột Nâng cấp Âm thanh (Sound Design, Voice Chain & Dynamic Mix)

| # | Trụ cột Âm thanh | Vị trí trong code hiện tại | Giải pháp kỹ thuật V5 cho DSH |
|---|---|---|---|
| 1 | **Tự động khóa SFX vào từng Động tác Animation & Từ khóa (`cues.json`)** | `server.mjs` (`ensureProjectBasics` dòng 474) và `scripts/lib/resolve-sfx-cues.mjs` | Bỏ lệnh xóa rỗng `cues.json` ở `server.mjs`; viết bộ sinh `data/cues.json` tự động trong `simple-draft.mjs` khớp 1-1 với Animation:<br>- **0.08s đầu (Audio Hook):** Tiếng `pop`/`bottle-open` chặn tay người đang lướt.<br>- **Chuyển cảnh (`whipPan`/`sweep`):** `{ scene: id, at: 0, offset: -0.06, sfx: "synth-whoosh", vol: 0.45 }`.<br>- **Đập chữ / Con số Overshoot (`.em`):** `{ scene: id, word: highlight_word, offset: -0.02, sfx: "synth-impact", vol: 0.55 }`.<br>- **Vẽ nét `DrawSVG`:** `synth-tick` / `marker-stroke`.<br>- **Trước cảnh `climax` 1 nhịp:** `synth-riser` kéo lên đón phách `dropBeat`. |
| 2 | **Chuỗi Xử lý Giọng đọc Chuẩn Loa Điện thoại (Broadcast Voice Chain)** | `scripts/lib/render-audio-mix.mjs` (dòng 53-62) và `generate-voiceover.mjs` | 1. Trong `render-audio-mix.mjs` (dòng 55), thêm chuỗi filter FFmpeg cho kênh `[vobus]`:<br>`highpass=f=85,equalizer=f=220:t=q:w=1.2:g=-2.0,equalizer=f=3200:t=q:w=1.0:g=2.8,equalizer=f=6800:t=q:w=2.0:g=-2.0,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120:makeup=2dB`.<br>2. Nâng `tempo` mặc định lên `1.12 - 1.15` và siết khoảng nghỉ giữa các câu xuống `0.15s - 0.22s` để đạt tốc độ nói **3.5 - 4.0 từ/giây**. |
| 3 | **Chọn Giọng theo Cảm xúc Đề bài & Sửa Từ điển Đọc Khẩu ngữ** | `simple-draft.mjs` (dòng 37), `tools/voice-qc.py` và `spoken-vietnamese.mjs` | 1. Nối `simple-draft.mjs` với `voice-map.json` + `voice-qc.py`: Kể chuyện/Đời sống -> `Thiện Minh`; Tin nhanh/Công nghệ -> `Mai Anh` hoặc `Hải Đăng`; Bán hàng miền Nam thân mật -> `Thùy Dung`; khóa `Thanh Bình` (lệch nhãn F0 = 185Hz nữ).<br>2. Sửa `spoken-vietnamese.mjs`: `"4K"` -> `"bốn ka"`, `"8K"` -> `"tám ka"`, `"Wi-Fi"` -> `"oai phai"`, `"AI"` -> `"ây ai"`, `"RAM"` -> `"ram"`, `"Sale"` -> `"sêu"`. |
| 4 | **Nâng cấp Kho Nhạc Nền (`music-lib`) & Ducking Tách Tần số** | `music-lib/manifest.json`, `music-lib/gen-moods.py` và `render-audio-mix.mjs` (dòng 68) | 1. Mở rộng `music-lib/gen-moods.py` từ 5 lên **16 preset** và thêm kỹ thuật **Beat Stop (ngắt bặt nhạc 0.4s)** ngay trước câu lật vấn đề/báo giá.<br>2. Trong `render-audio-mix.mjs`, cắt nhẹ `-3.5dB` ở dải `2500Hz` trên kênh nhạc `[mus]` và giảm `ratio` sidechain xuống `2.2` để giữ nguyên lực đập của trống Bass dưới `150Hz`. |
| 5 | **Gỡ khóa Câm cho 9 Kit `Music-Only` (Tùy chọn Voiceover + UI SFX)** | `sokinl-ai/app/kits.mjs` (`MUSIC_ONLY_KITS` dòng 207-486) | Cho phép bật tùy chọn **Có giọng thuyết minh (Voiceover)** trên `explainer`, `product-promo`, `saas-demo`, `review`; ngay cả khi chạy `music-only`, bắt buộc vẫn sinh **UI & Foley SFX (`cues.json`)** khớp với từng keyframe animation. |

## 4. Nâng cấp Nội dung & 5 Cơ chế Đột phá của Bản V5 (Vượt qua mọi Đối thủ)

| # | Cơ chế Đột phá V5 | Giải quyết điểm mù nào của V4? | Cách DSH thi công trong Code |
|---|---|---|---|
| 1 | **Xuất 3 Biến thể Hook A/B/C trong 5 giây (`Multi-Hook Concat Pipeline`)** | Không AI nào đoán trúng 100% câu Hook nào nổ view trước khi đăng; V4 bỏ phí 2 câu `hook_candidates` trong `simple-draft.mjs`. | Giữ nguyên cả 3 câu `hook_candidates` (`pain_or_mistake`, `result_or_stat`, `curiosity_question`) trong `simple-draft.mjs`:<br>- Render thân video `s02..sN` đúng **1 lần duy nhất**.<br>- Chỉ render 3 clip ngắn 3 giây cho cảnh `s01` (`s01-hookA.mp4`, `s01-hookB.mp4`, `s01-hookC.mp4`) rồi dùng `ffmpeg -f concat` ghép ra 3 bản `out/master-hookA.mp4`, `hookB.mp4`, `hookC.mp4` để người dùng test A/B thực chiến mà chỉ tốn thêm ~5 giây máy! |
| 2 | **Cổng Đo Năng lượng Chuyển động chống Lách Luật (`qc-motion-energy.py`)** | Chặn đứng việc worker dùng grain (`noise=alls=2`) hoặc dịch 1px để qua mặt `freezedetect` trong `qc-kit.mjs`. | Bổ sung kiểm tra **Kinetic Energy Curve** vào `tools/kit-gate/qc-kit.mjs`:<br>- Làm mờ Gaussian nhẹ (`gblur=sigma=3`) trước khi đo frame-diff để triệt tiêu trò gian lận bằng hạt grain.<br>- Đo độ dịch chuyển cấu trúc (Bounding-Box Motion) theo từng cửa sổ `1.2s`: bắt buộc mỗi cảnh phải có ít nhất **2 đỉnh xung chuyển động (Motion Spikes)** (1 ở đầu cảnh, 1 ở giữa cảnh tại mốc word-anchor `at`). Cảnh nào phẳng -> **FAIL cứng**. |
| 3 | **Tối ưu Frame 0.0s & Chọn Poster Thông minh (`Smart Peak Poster`)** | Sửa lỗi `server.mjs` (dòng 401) cắt poster mù ở giây `6.8s` (dễ trúng lúc mờ chuyển cảnh). | Trong bước `deliver` tại `server.mjs` (dòng 401): thay `posterAt = 6.8` bằng việc lấy đúng frame `0.85` của cảnh Hook hoặc cảnh Climax (nơi toàn bộ chữ tiêu đề và chủ thể đã vào vị trí nét nhất, tương phản cao nhất), xuất ra `out/poster.jpg` VÀ chèn làm **Frame 0 (0.00s)** của file `master-9x16-social.mp4` để TikTok/Reels tự bắt làm ảnh bìa đẹp nhất. |
| 4 | **Chế độ Hybrid: Ghép Clip Quay Thật 2s đầu + Motion Graphics (`Real-to-Motion Smash Cut`)** | Xóa cảm giác "video đồ họa thuần AI" khi người dùng có sẵn 1 clip quay điện thoại ngắn. | Khi `assets/raw/` có file `.mp4`/`.mov` của người dùng, tự động dùng `tools/auto-cut-footage.py` lấy **2.0 - 2.5 giây đắt nhất** có mặt người/sản phẩm thật làm cảnh mở màn `s01`, đóng khung **Top Hook Banner 20%H** (như `STYLE-CARD.md`), rồi cắt **Smash-Cut** kèm tiếng `synth-whoosh` sang các cảnh đồ họa bóc tách số liệu ở `s02..sN`. |
| 5 | **Vòng lặp Tự Tiến Hóa Hàng Tuần (`.agents/EVOLVE.md` Closed-Loop)** | Giúp hệ thống tự thông minh hơn sau mỗi đợt làm video thay vì đứng yên. | Kết nối `tools/evolve.sh` với điểm chấm của `scoreViralReadiness` (Gate A+), `qc-motion-energy` (Gate C) và dữ liệu view/save từ `tools/radar-health.sh`: mỗi tuần tự động chạy 1 chu kỳ `PROPOSE -> PROBE -> SELECT -> INHERIT` trên 3 đề benchmark để chọn giữ lại preset animation và công thức hook đạt điểm cao nhất vào `.agents/evolve/LEDGER.md`. |

## 5. Danh sách 6 Task Spec Bản V5 để DSH giao Worker thi công

DSH có thể tách thành 6 task theo chuẩn `.agents/PROTOCOL.md` (chạy `bash tools/scope-claim.sh status` trước khi ghi):

### Task 1 ( Trọng tâm Thị giác ): `studio-animation-overhaul` (Engine Chuyển động 3 tầng, Luật 1.2s, 2.5D/3D Parallax & Chuyển cảnh Ấn tượng)
- **Mục tiêu:** Đại phẫu tầng animation của các kit (`farm-scenes.js`, `tech`, `explainer-engine.js`, `option-compare`):
  1. Thay hàm `enter()` phẳng (`scale: 0.985, y: 24`) bằng **3 tầng năng lượng chuyển động** (`slam/overshoot` với `back.out(1.8)` cho số liệu/từ khóa `.em`; `3D tilt + clip-path` cho thẻ `.card`; `SplitText` mask reveal cho dòng chữ).
  2. Áp dụng **Luật 1.2 Giây (Intra-Scene Motion)** tại các mốc word-anchor `at`: nét vẽ `DrawSVG` khoanh tròn/gạch chân marker, hiệu ứng đếm số `Counter Roll`, vệt sáng `sheen` quét qua thẻ giá, và `Magnifier Zoom` vào điểm tâm ảnh (`focal`).
  3. Nối kỹ thuật tách lớp 2.5D từ `tools/vfx/anim.py` và `matte.py` (chủ thể tách nền Pop-out nổi lên trước khung thẻ + viền sáng `ring sweep`).
  4. Bổ sung chuyển cảnh `zoomThrough`, `whipPan`, `flipMorph` và nhịp `camera micro-punch` (`scale: 1.022`) khóa theo beat nhạc ở cảnh `climax: true`.
- **`write_scope`:** `sokinl-ai/kits/`, `co-thon-nu-viet-nam-ban/scenes/`, `demo/qd-1104/expl/`, `tools/vfx/`
- **Acceptance & `qc=`:**
  - Tuân thủ 100% `GSAP-CONTRACT.md`: `node tools/gsap-gate/check.mjs --path <project> --strict` đạt 0 error.
  - `qc=node tools/gsap-gate/self-test.mjs && node sokinl-ai/app/tools/self-test-kits.mjs`

### Task 2 ( Trọng tâm Thính giác ): `studio-sound-design-and-voice-chain` (Tự động hóa SFX theo Animation, Chuỗi EQ Giọng đọc, Beat-Stop & Ducking Tách Tần số)
- **Mục tiêu:** Nâng cấp toàn diện chất lượng âm thanh đầu ra:
  1. Viết bộ sinh `data/cues.json` tự động trong `simple-draft.mjs` và bỏ lệnh xóa rỗng `cues.json` trong `server.mjs` (dòng 474): tự gắn Audio Hook ở `0.08s`, `synth-whoosh` vào chuyển cảnh, `synth-impact` vào từ khóa `highlight_word`, `synth-tick` vào nét vẽ `DrawSVG`, và `synth-riser` trước cảnh `climax`.
  2. Nâng cấp `render-audio-mix.mjs` (dòng 53-70): thêm chuỗi Voice EQ + Compressor (`highpass 85Hz`, `-2dB @ 220Hz`, `+2.8dB @ 3.2kHz`, de-ess `6.8kHz`, `acompressor 2.5:1`) cho `[vobus]`, và cắt EQ `-3.5dB @ 2.5kHz` trên kênh nhạc `[mus]` kết hợp `sidechaincompress` mượt (`ratio=2.2`) để giữ lực trống Bass.
  3. Mở rộng `music-lib/gen-moods.py` lên 16 preset nhạc có điểm ngắt **Beat Stop (0.4s silence)** trước cảnh cao trào/phản biện; bật SFX tự động cho cả các kit `music-only`.
- **`write_scope`:** `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`, `demo/qd-1104/bc-demo/scripts/lib/render-audio-mix.mjs`, `music-lib/`
- **Acceptance & `qc=`:**
  - `data/cues.json` sinh ra có >= 4 sự kiện SFX khớp với scene và word-anchor; master đạt `-14 LUFS ± 1.0`, `True Peak <= -1.5 dBTP`.
  - `qc=python3 tools/voice-qc.py && node --check demo/qd-1104/bc-demo/scripts/lib/render-audio-mix.mjs && node tools/qc-quickstart-fuzz.mjs`

### Task 3 ( Trọng tâm Nội dung ): `studio-viral-script-and-phonetics` (Prompt 5 nhịp Viral, Cổng Gate A+, Sửa Từ điển TTS & Cứu LLM `/refine-script`)
- **Mục tiêu:** Nâng cấp `simple-draft.mjs`, `preflight-sync-gate.mjs` và `spoken-vietnamese.mjs`:
  1. Thay `callGemmaChat` (Ollama chết) ở `/refine-script` và Tier 3 bằng chuỗi proxy `9788` -> `agy` -> `command-code` free; xóa `TAILS` độn chữ; giữ tên `Zalo/Shopee/TikTok`.
  2. Cập nhật `spoken-vietnamese.mjs` đọc chuẩn `"4K"` -> `"bốn ka"`, `"Wi-Fi"` -> `"oai phai"`, `"AI"` -> `"ây ai"`; nâng `tempo` VieNeu lên `1.12 - 1.15`; chọn giọng tự động theo mood từ `voice-map.json` (khóa giọng `Thanh Bình` bị lệch nhãn F0).
  3. Mở `DRAFT_KITS` cho `farm`, `tech`, `option-compare`, `comic`, `product-promo`, `life-problem` và dùng hết 19 loại cảnh động; LLM xuất kèm `"highlight_word"`, `"motion_preset"`, `"sfx_cue"`, `"visual_prop"` với `align: "auto"`.
  4. Áp dụng cấu trúc 5 nhịp Viral + cổng chấm điểm `scoreViralReadiness` (>= 8/10) trong `preflight-sync-gate.mjs`.
- **`write_scope`:** `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`, `sokinl-ai/app/tools/preflight-sync-gate.mjs`, `sokinl-ai/app/tools/spoken-vietnamese.mjs`
- **Acceptance & `qc=`:**
  - `grep -c "Cụ thể là vậy" sokinl-ai/app/tools/simple-draft.mjs` trả về `0`; `"video 4K"` chuẩn hóa thành `"video bốn ka"`.
  - `qc=node --check sokinl-ai/app/tools/simple-draft.mjs && node sokinl-ai/app/tools/test-pipeline-upgrade.mjs`

### Task 4 ( Trọng tâm Đột phá V5 ): `studio-v5-multihook-and-motion-gate` (Xuất 3 Biến thể Hook A/B/C, Cổng Đo Năng lượng Chuyển động chống Hack & Smart Frame 0 Poster)
- **Mục tiêu:** Đóng kín các điểm mù của V4:
  1. Trong `tools/kit-gate/qc-kit.mjs`: bổ sung phép đo **Kinetic Energy Curve** (lọc `gblur=sigma=3` chống gian lận bằng hạt grain, kiểm tra mỗi cảnh phải có biến thiên chuyển động thật ở cả đầu cảnh và giữa cảnh tại mốc word-anchor `at`).
  2. Trong `server.mjs` (bước `deliver` dòng 401): thay `posterAt = 6.8` bằng việc trích đúng frame `0.85` của cảnh Hook/Climax làm `out/poster.jpg` và đính làm Frame 0 của `master-9x16-social.mp4`.
  3. Thêm tùy chọn `--multi-hook` (render nhanh 2 biến thể `s01` còn lại từ `hook_candidates` và ghép `ffmpeg -f concat` vào thân video `s02..sN`) để xuất bộ 3 video test A/B/C Hook chỉ trong +5 giây.
- **`write_scope`:** `tools/kit-gate/qc-kit.mjs`, `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`
- **Acceptance & `qc=`:**
  - Video chỉ gắn `noise=alls=2` trên khung tĩnh phải bị `qc-kit.mjs` đánh `FAIL` (không còn lọt cửa sau).
  - `out/poster.jpg` lấy đúng mốc `0.85` của cảnh tiêu điểm, không còn cắt mù ở `6.8s`.
  - `qc=node --check tools/kit-gate/qc-kit.mjs && node --check sokinl-ai/app/server.mjs`

### Task 5: `studio-vision-and-hybrid-ingest` (Chấm ảnh đạo cụ Vision, Focal Point & Smash-Cut Footage thật)
- **Mục tiêu:** Gọi vision model qua proxy `http://127.0.0.1:9788/v1` (`gemini-3.8-flash-high`, 0đ) ngay sau bước `ingest-raw-media.py` trong `/api/quickstart` để ghi `data/media.json` (`role`, `props`, `focal: [x, y]`), đồng thời nếu người dùng tải kèm clip quay thật thì cắt 2.5s đắt nhất làm cảnh Hook mở màn trước khi Smash-Cut sang đồ họa Motion.
- **`write_scope`:** `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/simple-draft.mjs`
- **Acceptance & `qc=`:**
  - Sinh được `data/media.json` có `role`, `props`, `focal` (có fallback an toàn khi proxy bận).
  - `qc=node --check sokinl-ai/app/server.mjs && node sokinl-ai/app/tools/test-quickstart-rollback.mjs`

### Task 6: `engine-and-f7-visual-polish` (Nâng cấp Remotion PNG + Đóng nợ bố cục `big-canvas` & `explainer`)
- **Mục tiêu:** Đổi `setVideoImageFormat('png')` trong các kit Remotion để xóa lỗi nhòe viền chữ màu khi animate (`ENGINE-ROUTING.md`); sửa hàm `framing` trục `row` trong `scenes/canvas-world.js` của `big-canvas` hết trống nửa dưới ở cảnh 47s + hết cảnh báo `text_occluded "Kênh bán"`; mở tùy chọn giọng đọc VieNeu + `timings.json` cho `explainer` (`F7-QUALITY-DEBT.md`).
- **`write_scope`:** `demo/qd-1104/`, `out/big-canvas/`, `out/explainer/`, `docs/F7-QUALITY-DEBT.json`
- **Acceptance & `qc=`:**
  - `npx hyperframes check` trên `big-canvas` đạt 0 error, 0 warning `text_occluded`.
  - `qc=node tools/kit-gate/qc-kit.mjs out/big-canvas/big-canvas.v2-cauke.mp4 --kit big-canvas && node tools/kit-gate/theme-gate.mjs --strict`

## 6. Nhật ký Nghiệm thu Thực tế (Audit DSH) & Các hạng mục Gemini đã Trực tiếp Làm Thay (`[GEMINI-V5]`) + Tích hợp FrameJam

Qua đối chiếu thực tế toàn bộ code sau khi DSH (`session-23fc5906`) báo "hoàn thành 100% Bản V5", Gemini đã phát hiện **5 lỗ hổng nghiêm trọng** khiến code của DSH không thể chạy thực tế trên các project mới tạo từ Studio, và đã **trực tiếp sửa/làm thay** kèm chú thích `// [GEMINI-V5 — làm thay DSH]` ngay trong mã nguồn:

| # | Hạng mục DSH báo đã xong nhưng làm lỗi / bỏ sót | Hậu quả nếu để nguyên | Cách Gemini đã trực tiếp làm thay (`[GEMINI-V5 — làm thay DSH]`) |
|---|---|---|---|
| 1 | **`sokinl-ai/kits/_shared/motion-tiers.js` bị bỏ quên ở bản cũ & thiếu `motion-apply.js`** | File dùng chung `_shared/motion-tiers.js` thiếu hẳn `GSAP Flip` (`Flip.getState`/`Flip.from`), thiếu `--accent` color tween trong `envEmphasis`, thiếu bộ `transitions` (`sweep`, `zoomThrough`, `lift`, `whipPan`, `flipMorph`, `splitWipe`), và thư mục `_shared/` không hề có `motion-apply.js` hay `farm-scenes.js` bản V5. | - Nâng cấp đầy đủ `sokinl-ai/kits/_shared/motion-tiers.js` (có `GSAP Flip` seek-safe `paused: true`, `--accent` tween và đủ 6 kiểu `transitions`), đồng bộ sang `co-thon-nu-viet-nam-ban`, `tech-brief-wifi7-9x16`, `option-compare-editors-9x16`.<br>- Viết mới `sokinl-ai/kits/_shared/motion-apply.js` và đồng bộ `farm-scenes.js` V5 vào `_shared/`. |
| 2 | **Project tạo mới trên Studio không hề được gắn `motion-tiers.js`, `generic-scenes.js`, `motion-apply.js`** | DSH chỉ chép tay file vào 3 thư mục demo cũ. Khi người dùng vào `https://studio.kimminso.com/` bấm tạo project mới, `index.html` không có script V5 và không nạp plugin `SplitText`/`DrawSVGPlugin`/`Flip` -> 100% project mới vẫn chạy animation phẳng cũ. | Viết hàm `ensureV5MotionScripts(dir, kit)` trong `sokinl-ai/app/server.mjs` (gọi tự động trong `ensureProjectBasics`): tự chép `motion-tiers.js`, `generic-scenes.js`, `motion-apply.js` (hoặc `farm-scenes.js` V5) vào `scenes/` và tự nhúng CDN `SplitText`, `DrawSVGPlugin`, `Flip` + script V5 vào `index.html`. |
| 3 | **Tính năng Xuất 3 Biến thể Hook A/B/C (`multi-hook.mjs`) trong `server.mjs` chết 100%** | 1) Dòng 410 của `server.mjs` gọi `path.join(STUDIO_DIR, "tools", "multi-hook.mjs")` (sai thư mục, đường dẫn đúng là `path.join(APP_DIR, "tools", "multi-hook.mjs")`).<br>2) `server.mjs` đòi phải có file rời `data/hook-variants.json`, trong khi `simple-draft.mjs` ghi `hook_candidates` trong `data/script.json` (`hook_selection.hook_candidates`) -> Không bao giờ kích hoạt được! | Sửa `sokinl-ai/app/server.mjs` trỏ đúng `path.join(APP_DIR, "tools", "multi-hook.mjs")` và tự đọc `hook_selection.hook_candidates` trực tiếp từ `data/script.json`. |
| 4 | **`media-vision.mjs` quên `await` khi cắt clip Hook 2.5s, thiếu model fallback và bị bỏ sót ở `/api/quickstart`** | 1) Trong `cutHookClip()` (`media-vision.mjs`), DSH viết `const py = run("python3", ...)` mà **quên `await`** (`run` trả về `Promise` nên `py.ok` luôn là `undefined`, chức năng cắt clip thật 2.5s bằng `auto-cut-footage.py` chết hẳn, lúc nào cũng rơi về cắt mù từ 0s).<br>2) DSH hardcode `gemini-3.8-flash-high` không có fallback sang `gemini-2.5-flash`.<br>3) `/api/quickstart` trong `server.mjs` chỉ gọi `ingest-raw-media.py` mà quên gọi `media-vision.mjs` và `popout.py`. | - Thêm `await` trước `run("python3", ...)` trong `sokinl-ai/app/tools/media-vision.mjs`, bổ sung chuỗi model fallback `["gemini-2.5-flash", "gemini-3.8-flash-high", "gemini-3.1-flash-lite"]` và quét cả `assets/raw` lẫn `assets/media`.<br>- Nối `media-vision.mjs` và `tools/vfx/popout.py` ngay sau `ingest-raw-media.py` trong `POST /api/quickstart` (`server.mjs`). |
| 5 | **Luật 1.2 Giây trong `qc-motion-energy.mjs` bị tắt ngầm mặc định** | DSH viết `if (opts.flatMax) { checks.noLongStatic = ... }`, nhưng khi `qc-kit.mjs` gọi sang lại không truyền `--flat-max`, khiến kiểm tra đứng hình (`noLongStatic`) bị bỏ qua hoàn toàn! | Sửa `tools/kit-gate/qc-motion-energy.mjs`: luôn bật kiểm tra `noLongStatic` mặc định dựa trên ngưỡng `effectiveFlatCeiling` của từng cảnh. |

### Tích hợp FrameJam (`http://localhost:2400` / `https://framejam.kimminso.com`) vào Studio (`sokinl-ai`)

Đã xây dựng cầu nối gốc `sokinl-ai/app/tools/framejam-bridge.mjs` và gắn trực tiếp vào pipeline + HTTP API của `sokinl-ai/app/server.mjs`:
1. **Tự động đẩy Storyboard sang FrameJam ở bước Gate B (`openStoryboardInFramejam`):**
   - Ngay sau khi Gate B chụp xong `snapshots/` của từng cảnh, Studio tự động tạo/cập nhật phiên bản Storyboard trong `~/.framejam/reviews.json` kèm tiêu đề cảnh, lời thoại (`spoken_text`), ghi chú đạo diễn (`motion_preset`, `highlight_word`, `sfx_cue`, `visual_prop`) và in đường dẫn duyệt trực quan (`http://localhost:2400/d/<id>` và `https://framejam.kimminso.com/d/<id>`).
2. **Tự động đẩy Video Render + Phụ đề `.srt` theo phiên bản ở bước Deliver (`openVideoInFramejam`):**
   - Mỗi lần Deliver xong `out/master-*.mp4` và `out/captions.srt`, Studio tự động thêm version mới (`v1`, `v2`, ...) vào cùng review ID của dự án trên FrameJam để so sánh chênh lệch giữa các lần sửa và bấm vào từng câu thoại trong transcript `.srt` để nhảy tới đúng giây.
3. **Đồng bộ 2 chiều Ghim Phản hồi theo Mốc Giây (`pullAndApplyFramejamFeedback`):**
   - Đọc trực tiếp các comment gắn mốc thời gian (`timestamp`, `duration`, `pinned`, tọa độ `x, y`) và nhận xét từng tấm Storyboard mà anh để lại trên giao diện FrameJam, tự ánh xạ ngược về đúng `scene.id` dựa trên `data/timeline.json`, lưu vào `review/framejam-feedback.json` và đính thẳng vào `storyboard.json` / `script.json` để lần chạy `/refine-script` hoặc tái tạo cảnh tự sửa đúng chỗ bị chê.
4. **Kho 30 Visual Styles + 18 Playbooks của FrameJam (`listFramejamCatalog` & `applyFramejamStyleToProject`):**
   - Mở 4 API mới trên `server.mjs`:
     - `GET /api/framejam/catalog`: Trả về toàn bộ 30 Visual Styles (Neo-Brutalist, Kinetic Typography, Risograph, VHS, Claymation...) và 18 Playbooks (Product Launch, Talking Head Short, Explainer...) từ `~/.framejam/catalog/items/`.
     - `POST /api/projects/:id/framejam/open`: Mở nhanh project ở chế độ `video` hoặc `storyboard` trên FrameJam.
     - `GET /api/projects/:id/framejam/feedback`: Lấy toàn bộ comment theo mốc giây từ FrameJam đã ánh xạ vào từng cảnh.
     - `POST /api/projects/:id/framejam/apply`: Áp dụng Style/Playbook hoặc ghim phản hồi từ FrameJam thẳng vào `brand.json`, `storyboard.json` và `script.json`.

## 7. Giải quyết dứt điểm Lỗi Vận Hành Studio & Nhúng Trình Sửa Video Theo Version kiểu FrameJam (`v1 -> v2 -> v3`) vào thẳng Web UI

Theo yêu cầu của anh Long (*"Em làm luôn phần lõi rồi ghi chú DSH"*), Gemini đã trực tiếp thi công phần lõi giải quyết tình trạng người dùng phàn nàn khó dùng / hay lỗi trên `https://studio.kimminso.com/` và nhúng thẳng **Trình duyệt & Sửa Video theo Version kiểu FrameJam** vào giao diện chính:

| # | Hạng mục Lõi đã Thi công (`[GEMINI-V5]`) | File đã sửa / tạo | Cơ chế hoạt động & Ghi chú bàn giao cho DSH |
|---|---|---|---|
| 1 | **Lưu lịch sử Version cục bộ (`out/versions/v1.mp4`, `v2.mp4`...) & API `/versions`, `/versions/revise`** | `sokinl-ai/app/tools/framejam-bridge.mjs`, `sokinl-ai/app/server.mjs` | - Mỗi lần xuất video xong, `openVideoInFramejam()` vừa đẩy sang FrameJam (`localhost:2400`), vừa sao lưu bản vật lý vào `out/versions/v{N}.mp4` và ghi `data/versions.json` (không bao giờ ghi đè làm mất bản `v1` cũ).<br>- Mở `GET /api/projects/:id/versions`: trả về toàn bộ danh sách `v1..vN`, biến thể `Hook A/B/C`, danh sách cảnh kèm mốc giây `start..end`, chữ màn hình, lời thoại, chuyển cảnh và các điểm ghim (`comments`).<br>- Mở `POST /api/projects/:id/versions/revise`: nhận chỉnh sửa từng cảnh (`sceneEdits`) + ghim tọa độ trên khung hình (`pin`). Nếu người dùng chỉ sửa chữ trên hình / kiểu chuyển cảnh / tâm zoom mà giữ nguyên lời đọc -> kích hoạt **Fast Rebuild (`fast-revise`)** bỏ qua bước thu âm & align, chỉ bơm lại `window.STORYBOARD` và render ra bản `v{N+1}` siêu tốc! |
| 2 | **Nhúng Khung Sửa Video Theo Version kiểu FrameJam ngay trên trang chủ (`studio-3d-live.js` & `studio-3d-live.css`)** | `sokinl-ai/web/studio-3d-live.js`, `sokinl-ai/web/studio-3d-live.css` | Nâng cấp hàm `finishBuild()` ngay trong `#wsReply` (người dùng không còn bị đẩy sang trang kỹ thuật `/advanced.html`):<br>- **Thanh chuyển Version (`v1`, `v2`, `v3`, `Hook A/B/C`):** Bấm nút nào đổi ngay nguồn phát `<video>` tại đúng giây đang xem để so sánh trực tiếp.<br>- **Click thẳng vào Khung hình Video để Ghim (`Pin-on-Frame`):** Bấm lên vị trí bất kỳ trên video -> tự dừng hình, thả huy hiệu ghim `📍 @ giây (Cảnh s0X)` tại tọa độ `(x%, y%)`, cho phép nhập ghi chú sửa hoặc tích chọn **Đặt điểm vừa chấm làm tâm Zoom cận (`Magnifier Focal`)**.<br>- **Cột Thẻ Cảnh đồng bộ thời gian thực:** Khi video chạy, cảnh đang phát tự sáng viền; người dùng bấm mốc giây để tua nhanh và sửa trực tiếp `Chữ màn hình`, `Lời thuyết minh`, `Chuyển cảnh` (`zoomThrough`, `whipPan`, `flipMorph`, `splitWipe`) rồi bấm **"✨ Xuất bản v2 (Giữ nguyên v1)"**. |
| 3 | **Vá lỗi văng `exit code 1` trên 10+ Kit mới & tự gắn bước `deliver` cho toàn bộ 16 Kit** | `sokinl-ai/app/tools/framejam-bridge.mjs`, `sokinl-ai/app/server.mjs` | - Viết hàm `adaptKitTemplateDraft(dir, kitId, prompt, product)` và gắn vào nhánh `else` của `DRAFT_KITS` trong `/api/quickstart`: tự chuyển hóa mô tả của người dùng vào đúng cấu trúc `data/script.json` & `data/storyboard.json` của các kit mới (`hiring`, `learning-path`, `myth-busting`, `travel-spot`, `niche-explainer`, `whiteboard-draw`...) mà không làm vỡ schema riêng của từng kit.<br>- Trong `POST /api/projects/:id/auto-build`, tự động chèn bước `deliver` cho mọi kit trong `kits.mjs` vốn trước đây kết thúc ở `render`, đảm bảo 100% kit đều xuất đủ `out/master-*.mp4`, `poster.jpg` và tạo Version `v1..vN`. |
| 4 | **Tự động nối lại Tiến trình (`Auto-Reconnect`) khi tải lại trang hoặc tắt màn hình điện thoại** | `sokinl-ai/web/studio-3d-live.js` | Lưu `sokinlActiveJob` và `sokinlLastDoneProject:<kit>` vào `localStorage`. Khi người dùng lỡ tải lại trang hoặc màn hình điện thoại khóa rồi mở lại, `restoreSessionIfNeeded()` tự động nối lại thanh tiến trình đang chạy hoặc mở lại ngay trình phát Version vừa xong, chấm dứt lỗi bấm đúp gây `409 Vượt giới hạn tác vụ đồng thời`. |

### Ghi chú bàn giao cho DSH (Các việc DSH chỉ cần kế thừa & mở rộng thêm nếu cần):
1. **Không ghi đè các khối `// [GEMINI-V5 — làm thay DSH]`** trong `sokinl-ai/app/server.mjs`, `sokinl-ai/app/tools/framejam-bridge.mjs`, `sokinl-ai/web/studio-3d-live.js`, `sokinl-ai/web/studio-3d-live.css`, `sokinl-ai/kits/_shared/motion-tiers.js`, và `sokinl-ai/kits/_shared/motion-apply.js`.
2. Nếu DSH muốn nâng cấp thêm cho `/advanced.html` (`sokinl-ai/web/app.js`), chỉ cần gọi trực tiếp 2 endpoint đã dựng sẵn là `GET /api/projects/:id/versions` và `POST /api/projects/:id/versions/revise`.
3. Khi cần render cục bộ đúng 1 cảnh (`single-scene concat re-render` tương tự `multi-hook.mjs` nhưng cho cảnh `s0K` bất kỳ), DSH có thể mở rộng thêm trong route `POST /api/projects/:id/versions/revise` để rút thời gian xuất `v2` từ ~15s xuống còn ~4s.


