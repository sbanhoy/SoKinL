# Auto-route — “anh yêu cầu cái nào thì tự móc cái đó ra”

Hai kit dùng **cùng pipeline** (facts → script → storyboard → voice → align → music → timeline → gate A/B → render → deliver),
nhưng khác nhau ở **3 trục quyết định năng lực biểu đạt** — không phải chi tiết nhỏ:

| Trục | Farm market | Tech brief | Flow (AI footage) |
|---|---|---|---|
| **Scene vocabulary** | hook, label, photo, illus, howto, tips, offer — kể *một sản phẩm* | title, tree, stack, compare, bars, segments, flow, stat, shot, quote, code, meme, outro — kể *một ý* | shot list + refs: mỗi clip 1 hành động, giữ identity |
| **Style** | kraft (chợ quê) · gift (quà biếu) · fresh (tươi sạch) | night-teal (tin/tool) · grid-whiteboard (data/code) | styleSuffix theo tone + Agent brief look lock |
| **Music** | bed có license → `fit-beat-grid` + `arrange-music` (drop theo cảnh) | synth bed tự soạn CC0 (`compose-synth-music`) | nhạc/VO thêm ở post, clip chỉ ambience |

Vì vậy **không gộp kit**; chỉ gộp runner/gates. Router dưới đây chọn đúng kit/style/nhạc và nói rõ vì sao.

## Bảng tín hiệu

| Tín hiệu trong yêu cầu | Kết quả |
|---|---|
| nông sản/đặc sản/trái cây/mật ong/chanh/gừng/gạo/cà phê/hũ/lọ/nhà vườn/vườn/giá bán/ship/OCCOP… + có ảnh/clip | **Farm** (confidence cao) |
| quà, biếu, Tết, cao cấp, hộp quà | Farm **gift** |
| văn phòng, chung cư, tiện, healthy, meal prep, gym, sạch sẽ | Farm **fresh** |
| còn lại | Farm **kraft** |
| AI, LLM, model, API, code, benchmark, GPU, chip, WiFi, 5G, SSD, cloud, “vì sao”, “giải thích”, “so sánh”, app/phần mềm | **Tech** (night-teal) |
| code, số liệu, data, benchmark, kiến trúc, so sánh thông số, biểu đồ | Tech **grid-whiteboard** |
| Google Flow, Veo, Nano Banana, “phim AI”, “quay bằng AI”, “giữ nguyên khuôn mặt”, ref nhân vật | **Flow** (mở SoKinL AI · Flow) |
| “phim ngắn” đơn thuần, không có tín hiệu AI | có thể là Tech (explainer) hoặc Farm tuỳ chủ thể — router hỏi 1 câu nếu <55% |

Runtime mặc định: Farm 35s (kẹp 25–60), Tech 80s (kẹp 45–240), Flow 30s. Nếu câu có “20s/75 giây/2 phút” thì lấy số đó (kẹp theo kit).
Voice: Farm `Ngọc Huyền`, Tech `Hải Đăng`, Flow `post-production` (không TTS trong clip).
Ngôn ngữ: có “tiếng Anh/English” → `en`, còn lại `vi`.

## Ví dụ thật (đã test)

| Yêu cầu | Route | Style | Runtime | Confidence |
|---|---|---|---|---|
| “Làm video bán mật ong rừng cho nhà vườn, 6 ảnh + clip 10s” | Farm | kraft | 25s | 96% |
| “Video tech brief 75s vì sao Wi-Fi 7 nhanh hơn Wi-Fi 6” | Tech | night-teal | 75s | 81% |
| “Làm phim ngắn bằng Google Flow về cậu bé và con trâu” | Flow | veo | 30s | 96% |
| “Quảng cáo 20s cho hộp quà Tết đặc sản” | Farm | **gift** | 25s | 96% |
| “So sánh SSD và HDD bằng biểu đồ số liệu” | Tech | **grid-whiteboard** | 80s | 96% |
| “Video giới thiệu app cho khách hàng” | Tech | night-teal | 80s | 73% |

## Dùng ở đâu

### 1. Trong app — nút **✦ Auto-route**
SoKinL AI (http://127.0.0.1:4317) → ✦ Auto-route → dán yêu cầu, tick “đã có ảnh/clip / link nguồn / refs” → **Phân tích** →
xem quyết định + thiếu gì → **Tạo project** (Farm/Tech tạo trong app; Flow tự gọi SoKinL AI · Flow ở 4318).
Deep link tiện test: `http://127.0.0.1:4317/?route=<url-encoded yêu cầu>`.

### 2. CLI (cho agent / shell)
```bash
node sokinl-ai/app/router.mjs "Làm video bán mật ong rừng cho nhà vườn" --files
node sokinl-ai/app/router.mjs "Giải thích HTTP/3 trong 60 giây" --links --json
```

### 3. API
```bash
curl -s -X POST 127.0.0.1:4317/api/route \
  -H 'Content-Type: application/json' \
  -d '{"request":"...","hasFiles":true,"hasLinks":false,"refs":false}'

# Hoặc ép kit cụ thể (kit đã chọn thắng auto-router):
curl -s -X POST 127.0.0.1:4317/api/route \
  -H 'Content-Type: application/json' \
  -d '{"kit":"profile-intro","request":"giới thiệu diễn giả"}'

curl -s -X POST 127.0.0.1:4317/api/route/create \
  -H 'Content-Type: application/json' -d '{"request":"..."}'
```

## Quy tắc dispatch

1. **Có đủ tín hiệu → không hỏi.** Router trả confidence + reasons; >55% là tự chạy.
2. **<55% → hỏi đúng 1 câu** kèm đề xuất mặc định (“em nghiêng về Tech 48%, nếu không đúng anh nói Farm”).
3. **Override thắng router:** khi người dùng chọn kit tay (`body.kit` hoặc `routeForKit(kitId)`), kit đã chọn luôn thắng auto-router — trả `mode`, `label`, `style`, `styleWhy`, `aspect`, `runtime` nhất quán với kit đã chọn kể cả khi prompt mang tín hiệu khác.
4. **Không nhồi nhiều kit vào 1 video.** Có cả sản phẩm + giải thích → chọn theo *mục tiêu chính*; phần còn lại làm video thứ hai.
5. **Thiếu nguồn cho số liệu** → Tech vẫn chạy nhưng facts.md là gate bắt buộc; Farm không được bịa ảnh người bán.
6. **Flow chỉ khi cần footage AI**; nếu user chỉ cần explainer thì Tech rẻ/nhanh/đúng hơn (không đốt credit Veo).

## File

- `app/router.mjs` — bộ phân loại deterministic + `routeForKit` + CLI + `toFlowBrief()` cho SoKinL AI · Flow.
- `app/server.mjs` — `POST /api/route`, `POST /api/route/create`, `POST /api/quickstart` (kit tay thắng auto-router).
- `web/app.js` — modal Auto-route (hỗ trợ chọn kit), render quyết định, tạo project.
