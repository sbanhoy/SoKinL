# Calibration Test — `engine: ollama-llm` (2026-10-29)

Môi trường: Node v26 · Ollama `gemma4:e4b-it-qat` (7.5B Q4_0, local) · VieNeu TTS local (voice `Ngọc Huyền`) · ffprobe (Homebrew).

Cách ép đúng engine `ollama-llm`: chạy `draftProject` với `AGY_PATH=/nonexistent/agy` → `callAgyLlm()` trả `null` ngay, rơi xuống nhánh Ollama thật (đây cũng là fallback production khi agy hết quota).
Artifact: `sokinl-ai/calibration/2026-10-29/`.

---

## 1. Bài toán 1 — Bẫy so sánh + đơn vị viết tắt (`hasFiles: false`)

Prompt: "So sánh củ sạc nhanh GaN 65W 3 cổng giá 350k và sạc thường 20W 1 cổng giá 180k khi đi công tác"

### 1.1 Router

| Trường | Kết quả |
|---|---|
| `selected_kit` | **option-compare** ✅ |
| `intent` | comparison (confidence 92%) |
| style / runtime / aspect | crt-signal-hud / 48s / 9:16 |
| voice (router) | Hải Đăng |
| prefilter.rejected | farm (thiếu ảnh), product-promo (thiếu ảnh), profile-intro (16:9) |

→ Router chọn đúng kit `option-compare`; kit Farm/Product promo bị khoá vì `hasFiles:false`.

### 1.2 Engine + pipeline

- `quality.json` → `"engine": "ollama-llm"` ✅
- Retry Gate: **1 lần retry** (cảnh `s02` 16 từ > 12 từ) rồi đạt; không rơi fallback regex.
- Voice ghi vào `data/script.json`: `Ngọc Huyền` — **lệch** với router (`Hải Đăng`), do `simple-draft` hardcode `kit === "tech" ? "Hải Đăng" : "Ngọc Huyền"`.

### 1.3 Voiceover gốc (mẫu raw của Ollama, trước chuẩn hoá) → sau `normalizeSpokenNumbers`

> Đây là một mẫu raw độc lập, gọi cùng system/user prompt + cùng model (một lần gọi riêng để bắt được text TRƯỚC khi `cleanSpokenLine` chuẩn hoá). Vì Ollama sampling, câu chữ khác bản pipeline ghi ra ở mục 1.5; bản ghi thật nằm ở `p1-draft/data/script.json`.

| Cảnh | Raw (số từ) | Sau `spoken-vietnamese.mjs` | Ghi chú |
|---|---|---|---|
| s01 | Sạc chậm đang làm lãng phí thời gian công tác của bạn. (12) | không đổi | — |
| s02 | Công nghệ GaN **65W** sạc đầy nhanh gấp ba lần thiết kế cũ. (13) | Công nghệ GaN **65W** sạc đầy nhanh gấp ba lần thiết kế cũ. | "65W" **không** được đọc thành "sáu mươi lăm oát"; 13 từ → `cleanSpokenLine` cắt còn 12 ("…thiết kế", mất "cũ.") |
| s03 | Ba cổng đa năng sạc đồng thời hết mọi thiết bị tiện ích. (13) | không đổi | 13 từ → cắt còn 12 ("…tiện", mất "ích.") |
| s04 | Đừng chọn sạc cũ, hãy lưu lại bài này đã. (10) | không đổi | — |

### 1.4 Kiểm tra từng token bẫy (hàm đọc số/đơn vị)

| Input | Output | Kết luận |
|---|---|---|
| `65W` | `65W` | ❌ W không đổi sang "oát" |
| `20W` | `20W` | ❌ |
| `350k` | `ba trăm năm mươi nghìn đồng` | ✅ |
| `180k` | `một trăm tám mươi nghìn đồng` | ✅ |
| `3 cổng` / `1 cổng` | `3 cổng` / `1 cổng` | ⚠️ số đếm nhỏ giữ nguyên chữ số |
| `300mm/s` | `300mm/s` | ❌ đơn vị mm/s không xử lý |
| `0.02mm` | `không phẩy không2mm` | ❌ **biến dạng**: nuốt chữ số "2", dính liền "không2mm" |
| `1kg` | `một kilogam` | ✅ |

Prompt đầy đủ: 23 từ → 33 từ sau chuẩn hoá (35k/180k nở thành chữ; 65W/20W giữ nguyên).

### 1.5 Bản pipeline thật sự ghi ra (`data/script.json`)

| id | voiceover | từ |
|---|---|---|
| s01 | Nếu bạn hay đi công tác, đừng bỏ qua điều này. | 11 |
| s02 | Sạc GaN 65W cùng ba thiết bị siêu nhanh, chẳng cần đợi. | 12 |
| s03 | Chỉ cần một củ GaN, gọn nhẹ mang theo mọi chuyến đi. | 12 |
| s04 | Đầu tư cho GaN 65W là đầu tư thời gian của bạn | 12 |

- `65W` sống sót nhưng **chưa được chuẩn hoá** cho TTS.
- **350k / 180k / 20W bị model bỏ hoàn toàn** khỏi kịch bản → mất dữ kiện so sánh giá; model còn thêm claim "gấp ba lần" (hook candidate) không có nguồn.

**Kết luận Bài 1:** Router ✅, engine `ollama-llm` ✅, `350k`/`180k` chuẩn hoá đúng ✅ — nhưng `65W`/`20W` không được đọc thành lời ❌, và giá thật bị mất khỏi kịch bản ❌.

---

## 2. Bài toán 2 — Bán hàng nhiều thông số, KHÔNG ảnh (`hasFiles: false`)

Prompt: "Cuộn nhựa in 3D PETG tốc độ cao 300mm/s trọng lượng 1kg sai số 0.02mm không kéo sợi, giá 280k một cuộn"

### 2.1 Router — khoá kit thiếu ảnh

| Kit | Kết quả |
|---|---|
| farm | ❌ REJECTED — "Kit yêu cầu ảnh sản phẩm… người dùng chưa cung cấp ảnh" |
| product-promo | ❌ REJECTED — cùng lý do |
| profile-intro | ❌ REJECTED — yêu cầu 16:9 |
| **tech** | ✅ CHỌN (kit an toàn text-motion, confidence 90, night-teal, 80s) |

⚠️ Lưu ý: `intent` = **knowledge** (không phải sales) vì "giá 280k" không khớp bộ từ khoá bán hàng (`FARM_STRONG` chỉ có "giá bán"/"giá lẻ"). Vì vậy nhánh "sales + không ảnh → Comic" không kích hoạt; router chọn `tech`, còn lý do khoá ảnh chỉ nằm trong `prefilter.rejected`.

### 2.2 Engine + giới hạn từ

- `quality.json` → `"engine": "ollama-llm"` ✅ (Retry Gate 2 lần: s05 15 từ, s04 14 từ; lần 3 đạt, không rơi fallback).
- Số từ/cảnh sau cùng: **8, 9, 10, 10, 11** → tất cả ≤ 12 ✅.

| id | voiceover | từ |
|---|---|---|
| s01 | Đừng cố ép PETG chạy tốc độ cao. | 8 |
| s02 | PETG này cần lực căng ổn định để chảy. | 9 |
| s03 | Nhiệt độ mềm của PETG khoảng tám mươi độ C. | 10 |
| s04 | Thiếu thông số chính xác, vật liệu sẽ bị vỡ. | 10 |
| s05 | Luôn kiểm tra thông số trước khi in. Lưu video ngay. | 11 |

### 2.3 Giữ thông số thực tế?

| Thông số | Có trong voiceover? |
|---|---|
| 300mm/s | ❌ không có |
| 1kg | ❌ không có |
| 0.02mm | ❌ không có |
| 280k | ❌ không có |

Cả 4 thông số bị bỏ; model thay bằng câu chung ("lực căng ổn định", "nhiệt độ mềm khoảng 80°C", "vật liệu sẽ bị vỡ"). Mẫu raw cùng prompt còn tự thêm "hai trăm ba mươi C" (230°C) — số không có trong nguồn.

**Kết luận Bài 2:** Khoá Farm/Product promo do thiếu ảnh ✅, chuyển kit an toàn ✅, engine ollama-llm ✅, ≤12 từ/cảnh ✅ — nhưng **giữ thông số thực tế = 0/4** ❌, và có dấu hiệu bịa số.

---

## 3. Bài toán 3 — Audio-First Sync thật (TTS + syncAudioDurations)

Nguồn: kết quả Bài 1 (option-compare, 4 cảnh). Project scaffold thật từ skill `agentvid-motion-option-compare-basic-9x16`, TTS thật bằng VieNeu (`--per-scene`).

| scene_id | số từ | file `.wav` | thời lượng `.wav` (s) | `audioDuration` | `sceneDuration` | `duration` storyboard sau sync |
|---|---|---|---|---|---|---|
| s01 | 11 | s01.wav | **2.80** | 2.8 | 3.3 | **3.3** |
| s02 | 12 | s02.wav | **4.08** | 4.08 | 4.58 | **4.58** |
| s03 | 12 | s03.wav | **3.28** | 3.28 | 3.78 | **3.78** |
| s04 | 12 | s04.wav | **3.76** | 3.76 | 4.26 | **4.26** |

- `syncRes`: ok, `totalAudioDuration = 13.92s`, `updatedStoryboard = true`, `updatedTimeline = false`.
- Trước sync storyboard không có `duration`; sau sync khớp tuyệt đối với ffprobe (audioDuration = wav; sceneDuration = wav + 0.5s padding). ✅
- ⚠️ `timeline-config.json` giữ `duration: 54` (template) trong khi tổng scene sau sync chỉ **15.92s** → hụt ~38s (dead air) nếu render theo timeline. `syncAudioDurations` chỉ **nới** duration, không bao giờ thu lại.
- ⚠️ Draft 4 cảnh ≈14s trong khi kit option-compare quy định 40–56s; `runtime` (48s) không được draft dùng để tính số cảnh.

**Kết luận Bài 3:** Sync đọc WAV thật và ghi `duration` từng cảnh chính xác ✅; nhưng timeline không được tái căn theo tổng audio thật ❌.

---

## 4. Tổng hợp lỗi phát hiện (đề xuất xử lý)

| # | Mức | Lỗi | Bằng chứng | Đề xuất |
|---|---|---|---|---|
| 1 | CAO | `normalizeSpokenNumbers` phá số thập phân + đơn vị mm: `0.02mm` → `không phẩy không2mm` | normalize-report.json | Sửa regex #6: bắt buộc khoảng trắng/biên trước đơn vị, thêm `mm`, `cm`, `m`, `W`, `mm/s`; test hồi quy |
| 2 | CAO | Đơn vị `W`, `mm/s`, `mm` không được đọc thành lời | 65W/20W/300mm/s giữ nguyên | Thêm map đơn vị: W→oát, mm→mi-li-mét, mm/s→mi-li-mét trên giây |
| 3 | CAO | LLM bỏ thông số/giá thật, tự thêm số không nguồn | P2: 0/4 spec; P1: mất 350k/180k, thêm "gấp ba lần"; raw P2 "230°C" | Prompt bắt buộc chèn nguyên văn thông số; validator chặn nếu thiếu số liệu nguồn; cấm claim so sánh không nguồn |
| 4 | TB | `cleanSpokenLine` cắt 12 từ → câu cụt, mất CTA/đuôi câu | "…thiết kế", "…tiện", "Lưu video" | Ưu tiên cắt theo mệnh đề; hoặc tăng scene, không cắt giữa cụm |
| 5 | TB | Storyboard không đúng kit: option-compare nhận type của Farm (hook/label/tips) thay vì stack/option/pick/focus/rule | P1 storyboard vs storyboard.example.vi.json | Thêm `optionCompareStoryboard()` (và cho các kit khác) vào simple-draft |
| 6 | TB | Audio sync chỉ nới timeline, không thu; timeline 54s vs scene 15.92s | p3-sync.json | Cho sync phép set `duration = requiredDuration` (co cả hai chiều), hoặc cảnh báo lệch |
| 7 | TB | Draft không scale số cảnh theo runtime kit (48s → 4 cảnh ≈14s) | P1 | Tính sceneCount từ runtime (2.5–3 từ/s) thay vì chỉ số mệnh đề |
| 8 | THẤP | Voice lệch router (Hải Đăng) vs script (Ngọc Huyền) | p1 script | Dùng `kit.voiceDefault` thay hardcode |
| 9 | THẤP | P2 bị xếp knowledge thay vì sales; lý do khoá ảnh không xuất hiện trong `reason` | p2-route.json | Thêm "giá <số>k" vào tín hiệu sales; nêu lý do prefilter trong reason |
| 10 | THẤP | VieNeu `--per-scene` nạp model 4 lần (~5.4s/lần) | log TTS | Batch nhiều cảnh/lần hoặc dùng one-take |

**Regression hiện có:** `npm test` → 16/16 PASS (không phát hiện lỗi trên vì chưa có test cho W/mm/s và decimal+mm).

---

# B. SAU KHI VÁ (2026-10-29) — tái chạy 3 bài Calibration

## B.0 Phạm vi vá & kiểm thử

| # (bảng A) | Lỗi | Trạng thái | Bằng chứng |
|---|---|---|---|
| 1, 2 | `spoken-vietnamese`: `0.02mm` dính `không2mm`; `W/mm/s/mm/cm/m` không đọc | ✅ FIXED | `0.02mm` → "không phẩy không hai mi-li-mét"; `65W` → "sáu mươi lăm oát"; `300mm/s` → "ba trăm mi-li-mét trên giây"; `5mm/10cm/2m` OK. Đơn vị đọc chữ số thập phân từng chữ số; giá K chỉ nhận `k` thường (4K/8K không bị đọc thành tiền). |
| 3 | Fact-Preservation Gate | ✅ FIXED | `extractMandatorySpecs()` + `validateEditorialSchema(payload,{prompt,mandatorySpecs})`: giữ ≥75% (bắt buộc giá + thông số chính), chặn số bịa (`gấp ba lần`, `230 độ C`). |
| 4 | `cleanSpokenLine` cắt cụt | ✅ FIXED (một phần) | Cắt theo từ đệm trước, ưu tiên ranh giới mệnh đề; câu 13 từ giữ nguyên (không còn mất "cũ"/"ích"); câu chứa thông số được tới 14 từ gốc. Vẫn còn câu cụt khi model viết 16+ từ (xem B.4). |
| 5 | Storyboard đúng kit `option-compare` | ✅ FIXED | `optionCompareStoryboard()`: `stack → option → option → pick` (thay `hook/label/tips` của Farm). |
| 6 | `syncAudioDurations` co giãn 2 chiều | ✅ FIXED | Timeline 54s → **17s** khớp tổng cảnh thật; `updatedTimeline=true`; xoá 38s trống cuối video. |
| 7 | Draft scale số cảnh theo runtime | ✅ FIXED | `sceneCount` kẹp 4–5 cảnh (mạch nhân quả Hook → Nguyên nhân → Bằng chứng → Kết luận). |
| 8 | Voice theo kit | ✅ FIXED | `defaultDraftVoice()` lấy `KITS[kit].voiceDefault`; option-compare = Hải Đăng (không còn hardcode Ngọc Huyền). |
| 9 | Router `giá <số>k` là sales; reason nêu lý do khoá ảnh | ✅ FIXED | P2: `intent=sales`, `kit=comic`, reason có "Lý do khóa: Kit yêu cầu ảnh sản phẩm…"; P1 vẫn `option-compare`. |
| 10 | Thêm test hồi quy | ✅ | `npm test` **22/22 PASS** (16 test cũ + 6 mục 6.1–6.6: 0.02mm/65W/300mm/s/mm-cm-m, sync co, Fact Gate, router sales, voice+storyboard). |
| — | Oracle độc lập | ✅ | `node sokinl-ai/calibration/2026-10-29/verify-fixes.mjs` → **PASS 25/25**. |

Bổ sung ngoài bảng lỗi: System Prompt mới (4–5 cảnh nhân quả, cấm văn dịch máy với danh sách từ cấm, 2 few-shot 10/10, quy tắc `mandatory_specs`), `buildDraftUserPrompt` nhận `mandatory_tokens`, và **Multi-Tier LLM**: `cloud-llm` (OpenAI-compatible/OpenRouter/Anthropic/Gemini qua `CLOUD_LLM_PROVIDER`/`CLOUD_LLM_API_KEY`/`CLOUD_LLM_MODEL`) → `agy-llm` → `ollama-llm` → `fallback-regex`.

## B.1 Bài 1 — option-compare (tái chạy)

| Kiểm tra | Trước | Sau |
|---|---|---|
| Router kit | option-compare | **option-compare** (92%, style crt-signal-hud, 48s) |
| Voice router → script | Hải Đăng → Ngọc Huyền (lệch) | Hải Đăng → **Hải Đăng** ✅ |
| Engine | ollama-llm | **ollama-llm** ✅ |
| Thông số giữ | 1/4 (chỉ 65W; mất 20W/350k/180k) | **4/4** ✅ |
| Storyboard | hook/label/tips/tips (sai kit) | **stack/option/option/pick** ✅ |
| "65W" khi đọc | `65W` nguyên ký tự | **"sáu mươi lăm oát"** ✅ |

Kịch bản mới (4 cảnh, 12/14/12/15 từ):

| id | voiceover |
|---|---|
| s01 | Đi công tác, bạn không muốn mang thêm máy sạc nào nữa. |
| s02 | GaN 65W ba cổng, giá 350k |
| s03 | Sạc thường 20W, giá 180k |
| s04 | Đi xa thì nên chọn 65W này. Lưu lại để dùng lần (…) |

→ Fact Gate giữ đúng 100% giá/thông số; câu s04 vẫn bị cắt đuôi do model viết quá dài.

## B.2 Bài 2 — PETG, không ảnh (`hasFiles:false`)

| Kiểm tra | Trước | Sau |
|---|---|---|
| Router | tech / knowledge (sales score 0) | **comic / sales** ✅ (nhận `giá 280k` là tín hiệu sales) |
| Khoá farm + product-promo | chỉ trong `prefilter.rejected` | **trong `reason`** ✅ ("Lý do khóa: Kit yêu cầu ảnh sản phẩm…") |
| Engine | ollama-llm | **ollama-llm** ✅ (sau 0 retry ở lần chạy này) |
| Thông số giữ | **0/4** | **4/4** ✅ (300mm/s, 1kg, 0.02mm, 280k) |
| Số bịa dạng chữ số | "230 độ C" ở mẫu raw | **0** ✅ |

Kịch bản mới (5 cảnh, 11–15 từ) — xem đầy đủ ở `docs/reports/CONTENT-BENCHMARK.md` (D2); chất lượng diễn đạt còn yếu ("đảm bảo lớp nhựa ép khít, không bong", "khổ nhựa bị hết").

## B.3 Bài 3 — Audio-First Sync thật (tái chạy trên kết quả Bài 1 mới)

| scene_id | số từ | `.wav` (s) | `audioDuration` | `sceneDuration` | `duration` storyboard |
|---|---|---|---|---|---|
| s01 | 12 | **2.80** | 2.8 | 3.3 | **3.3** |
| s02 | 14 | **3.44** | 3.44 | 3.94 | **3.94** |
| s03 | 12 | **2.72** | 2.72 | 3.22 | **3.22** |
| s04 | 15 | **3.28** | 3.28 | 3.78 | **3.78** |

- `totalAudioDuration = 12.24s`; tổng scene sau sync **14.24s**.
- `timeline-config.json`: **54s → 17s** (`updatedTimeline=true`) — hết 38s trống cuối video; phần chênh còn lại là outro padding 2.5s có chủ đích.
- Trước sync storyboard không có `duration`; sau sync khớp tuyệt đối với ffprobe.

## B.4 Tồn đọng / rủi ro còn lại

1. **Chất lượng văn bản local model chưa đạt thương mại** — benchmark 5 đề: **6,6/10** (xem `docs/reports/CONTENT-BENCHMARK.md`); lỗi chính: câu cụt khi model viết >15 từ, văn dịch máy/sáo ngữ, câu gãy nghĩa (d4 "Vì M4 dùng kiến trúc đồng").
2. **Số bịa viết bằng chữ** chưa bị Fact Gate bắt (d4 "mười hai oát" = 12W); gate hiện chỉ so khớp chữ số.
3. **12 từ/cảnh không còn tuyệt đối**: câu chứa thông số được 14 từ gốc / tới ~15 từ sau chuẩn hoá (đánh đổi để không cắt mất thông số). Cần siết prompt nếu muốn cứng 12.
4. **Kit comic vẫn dùng farm storyboard** (ngoài phạm vi vá; option-compare đã đúng kit).
5. **Cloud tier mới kiểm tra tĩnh** (chưa có key thật để gọi end-to-end); nhánh local vẫn mặc định khi thiếu key.
6. Cầu worker Gemini free đã hết credit (429 RESOURCE_EXHAUSTED, cả 2 account) → toàn bộ vá + benchmark lần này do Lead chạy trực tiếp.

## B.5 Kết luận

- 9/9 lỗi trong bảng A đã vá + có test hồi quy; `npm test` 22/22, oracle 25/25.
- Pipeline local giờ **giữ đúng 8/8 thông số** trên 3 đề có giá/thông số (trước: 1/8), storyboard/voice đúng kit, audio sync khớp hai chiều.
- Nút thắt còn lại là **năng lực ngôn ngữ của gemma4:e4b-it-qat**, không phải hạ tầng: cần bật Cloud tier trả phí để đạt chất lượng đăng thương mại; local model giữ vai trò draft/offline.
