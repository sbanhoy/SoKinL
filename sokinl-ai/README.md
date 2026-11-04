# SoKinL AI


## Giao diện mới (mặc định)

Vào link studio là **một màn hình bắt đầu**: kéo ảnh/clip (hoặc dán link Google Drive) → viết vài câu mô tả → **Bắt đầu**.
Sau đó là 4 bước có nhãn tiếng Việt: **Nguyên liệu → Nội dung → Dựng phim → Xuất bản**.

- Không còn danh sách project mẫu ở trang đầu; 2 video demo cũ ẩn trong “Bản nâng cao” sau nút **Ví dụ**.
- Bước Nội dung cho sửa lời thoại, tiêu đề, giọng đọc và phần “thông tin sản phẩm/nguồn” — lưu là kiểm tra hợp lệ ngay.
- Bước Dựng phim chạy trọn pipeline (giọng, canh chữ, nhạc, khung hình, kiểm tra A/B); người dùng bấm xác nhận đã xem rồi mới xuất video.
- Bước Xuất bản có video, phụ đề, poster, báo cáo kỹ thuật để tải.
- Toàn bộ giao diện dùng bảng màu giấy–mực, chữ serif, không gradient/neon/emoji; thuật ngữ kỹ thuật (kit, gate, segment) chỉ còn trong “Bản nâng cao”.

Chi tiết kỹ thuật: `web/index.html`, `web/simple.css`, `web/simple.js`; API mới `/api/quickstart` (tạo project + nhập tệp + Drive + draft), `/api/projects/:id/draft`, `/api/projects/:id/facts`, `/api/projects/:id/drive`.

## Đang live (dùng ở đâu cũng được)

Xem **`LIVE-URLS.txt`** (link + passcode) và **`GO-LIVE.md`**. Bật/tắt:

```bash
bash sokinl-ai/go-live.sh        # bật studio + public URL
bash sokinl-ai/go-live.sh stop   # tắt
```

- Local: http://127.0.0.1:4317 · Flow: http://127.0.0.1:4318
- Public qua Cloudflare tunnel, có passcode (`/login`), mỗi thiết bị chỉ cần nhập 1 lần.
- Tốn 0 token cho Build/Render/Edit; token chỉ khi nhờ AI viết nội dung mới hoặc bật AI reviewer (xem GO-LIVE.md).


Một app local để dựng **8 loại video SoKinL AI** trong cùng một chỗ:

- **Farm market** — video bán nông sản 25–45 s từ ảnh + clip điện thoại của người bán.
- **Tech brief** — video giải thích 1 tin/chủ đề công nghệ 60–240 s trên bảng vẽ dần.
- **Comic hype** — video hype 20–60 s kiểu truyện tranh halftone cho launch sản phẩm/kho tài nguyên.
- **Option compare** — video 40–56 s so sánh 3–4 lựa chọn dễ nhầm rồi chốt chọn cái nào.
- **Explainer AI** — video 60–90 s giải thích một việc làm tay → AI agent làm thay (music-only, không voice).
- **Product promo** — video quảng cáo 15–25 s cho 1–6 sản phẩm của một shop (music-only, 5 look linh hoạt).
- **Profile intro** — showreel 30–45 s khổ ngang 16:9 giới thiệu cá nhân từ website chính chủ (music-only).
- **English lesson** — video dạy tiếng Anh 60–90 s sửa 2–3 lỗi sai thường gặp, IPA tra Cambridge/Oxford (music-only).

Mỗi kit có **pipeline riêng** (registry `app/kits.mjs`; kit có condition/steps/notes riêng). Motion kit dùng chung khung 12 bước, các kit music-only có pipeline không cần voice/caption:
quản lý project → chạy build (voice → align → music → timeline → stills → gate A/B) → reviewer stamp → render có guard
→ đóng gói `out/` (master, social, poster, SRT, QC) → lưu bài học.

![Dashboard](docs/dashboard.png)

## Chạy

```bash
cd sokinl-ai
npm start                     # http://127.0.0.1:4317
# hoặc đổi cổng:
PORT=4400 npm start
```

Yêu cầu môi trường (app có tab **Môi trường** tự kiểm tra + gợi ý cài):

- Node 20+, FFmpeg + ffprobe, ImageMagick 7 (`magick`)
- `npx --yes hyperframes@0.8.75` (lần đầu tự tải Chromium)
- Python pipeline: `~/.agentvid/py` có numpy/scipy/pillow
- Voice local: `~/.agentvid/vieneu-env` (`python <skill>/scripts/setup-vieneu.py --align`)
- Hai skill trong `~/.claude/skills/`:
  `agentvid-motion-farm-market-9x16`, `agentvid-motion-tech-brief-9x16`
- API key **không bắt buộc**: VieNeu + synth music CC0 chạy 100% local; có `SONIOX_API_KEY` thì align chuẩn hơn.

## Tính năng

| Nhóm | Việc làm được |
|---|---|
| **Auto-route** | dán một yêu cầu tự nhiên → app tự chọn kit trong 8 kit (hoặc Flow), style, runtime, voice, nguồn nhạc, nói rõ vì sao + thiếu gì; bấm tạo project (Flow tự mở SoKinL AI · Flow). Khi người dùng chọn kit tay (`body.kit`), kit đã chọn luôn thắng auto-router (`routeForKit`). CLI: `node app/router.mjs "..." [--kit <id>]`. Chi tiết: [ROUTING.md](ROUTING.md) |
| **Edit** | sửa `data/script.json` dạng form hoặc JSON, `data/storyboard.json` dạng JSON; validate realtime trước khi lưu: id trùng/thiếu cảnh, anchor không có trong lời đọc, thiếu asset, thiếu field theo scene type, giới hạn ký tự. Lưu có backup ở `review/backup/`, cảnh báo gates stale để review lại trước render. |
| **AI reviewer** | “🤖 AI reviewer (A+B)” / “(C)”: chạy gate script trước → tạo review packet (report + facts + script/storyboard + ảnh) → giao cho **tiến trình/model khác** đọc và trả JSON verdict → chỉ stamp pass khi verdict pass. Không có backend thì tạo packet, không stamp (không tự duyệt). |
| Projects | tự quét workspace, nhận diện kit/style/voice/duration, trạng thái gate A/B/C, video/poster, file `out/` + `renders/` |
| Build | chạy từng bước hoặc **Build tới gate B**: voice (một take) → align → music (synth hoặc arrange bed) → timeline + captions + mix → snapshot → gate A report → gate B frames |
| **Motion / GSAP** | engine dựng HTML theo [docs/GSAP-CONTRACT.md](docs/GSAP-CONTRACT.md): timeline `paused` + `__timelines.main`, mốc thời gian lấy từ TIMING, chỉ animate transform/opacity, plugin phải `registerPlugin`. Soi tĩnh trước khi render: `node tools/gsap-gate/check.mjs --path <project>` (16 rule + `self-test.mjs`) |
| Review gates | xem trạng thái pass/fail/stale, mở report, chạy lại report, **stamp** bằng reviewer khác builder (human/subagent/model), xem status CLI |
| Render | `render-and-verify --social --require-review` (chỉ render khi A+B đã stamp trên đúng file hiện tại), log trực tiếp |
| Đóng gói | copy master/social, poster (cover hoặc frame), `captions.srt` từ timeline, `qc-report.txt` (probe, LUFS, true peak, black frames, gates) |
| Video mới | wizard chọn kit + style + giọng + ngôn ngữ, gọi `new-project.mjs` của kit tương ứng |
| Nguồn & media | Farm: kéo–thả ảnh/clip vào `assets/raw/` rồi Ingest. Tech: chụp ảnh trang công khai bằng `capture-shot.mjs` (có credit hint) |
| Log | stream SSE, cancel job, chạy song song 1 job/project |

Deep link: `#pipeline`, `#gates`, `#scenes`, `#inputs`, `#files`, `#notes`, `#new`, `#preflight`.

![Review gates](docs/gates.png)

## Kiến trúc

```
sokinl-ai/
├── app/
│   ├── server.mjs      # HTTP + REST + SSE + custom steps (gate B, deliver)
│   ├── kits.mjs        # registry 8 kit: steps, styles, voices, defaults
│   ├── projects.mjs    # quét project, metadata, gates, tạo project, file whitelist
│   ├── jobs.mjs        # job runner: chạy lệnh trong project, log SSE, cancel
│   └── preflight.mjs   # kiểm tra môi trường (node/ffmpeg/magick/hyperframes/python/vieneu/skills)
├── web/                # dashboard vanilla JS, không cần build step
├── docs/               # screenshot
└── package.json
```

Bảo mật: chỉ bind `127.0.0.1`, mọi thao tác file bị giới hạn trong workspace; video serve có range request để tua.

### AI reviewer — backend cấu hình thế nào

App không tự gọi model của chính nó. Reviewer được chọn theo thứ tự:

1. `REVIEW_CMD` — shell command template, `{file}` thay bằng đường dẫn packet:
   ```bash
   # DSH headless (cần DEEPSEEK_API_KEY trong env)
   REVIEW_CMD='dsh headless "$(cat {file})"' npm start
   # hoặc CLI khác có một lần chạy headless
   REVIEW_CMD='claude -p "$(cat {file})"' npm start
   ```
2. `dsh headless` khi có `DEEPSEEK_API_KEY` (tự nhận CLI trong app DSH).
3. `GEMINI_API_KEY` → gọi thẳng Gemini REST (`REVIEW_MODEL`, mặc định `gemini-2.5-flash`) với packet + ảnh contact sheet/frames.

Reviewer phải in ra JSON: `{"verdict":"pass"|"fail","notes":"...","defects":[...]}`. App parse; pass mới chạy
`review-gate.py stamp --reviewer ai-reviewer/<backend> --reviewer-kind subagent|model --author lead`.
Không backend → job vẫn tạo `review/ai-review-<gate>.md`, report, contact sheet, rồi báo “cần reviewer thật”.

Trạng thái trên máy này (22/10/2026): chưa có backend reviewer AI (gemini CLI bị chặn tier; `dsh headless` cần
`DEEPSEEK_API_KEY`; không có claude/codex). Đã test toàn bộ plumbing bằng stub reviewer:
`REVIEW_CMD="node app/tools/reviewer-stub.mjs {file}"` → gate A + B tự stamp pass với `reviewerKind=subagent`
(17,6 s cho gate B có capture frames), sau đó khôi phục stamp thật (reviewer-tech-ab2/c2).

### API chính

| Method | Route | Việc |
|---|---|---|
| GET | `/api/projects` · `/api/projects/:id` | danh sách / chi tiết project |
| POST | `/api/projects` | tạo project (`kit`, `slug`, `style`, `language`, `voice`) |
| GET | `/api/projects/:id/plan?action=pipeline` | xem trước các bước sẽ chạy |
| POST | `/api/projects/:id/run` | chạy `pipeline`, `render`, `deliver`, hoặc 1 step (`voice`, `gateA`, `gateB`, …) |
| GET | `/api/jobs/:id` · `/api/jobs/:id/stream` | trạng thái + log (SSE) |
| POST | `/api/jobs/:id/cancel` | dừng job |
| POST | `/api/projects/:id/stamp` | ghi verdict gate A/B/C (reviewer khác builder) |
| GET | `/api/projects/:id/edit` | script + storyboard + validation + reviewer backend |
| POST | `/api/projects/:id/edit/validate` | validate thử (không ghi file) |
| PUT | `/api/projects/:id/edit` | validate rồi mới ghi (422 nếu lỗi), backup tự động |
| POST | `/api/projects/:id/run` `{action:"ai-review",gates:["A","B"]}` | chạy report → packet → reviewer AI → stamp nếu pass |
| GET | `/api/projects/:id/file?path=…` · `/video` | file trong whitelist / video range |
| POST | `/api/projects/:id/raw/:filename` | upload ảnh/clip (farm) |
| POST | `/api/projects/:id/capture` | chụp screenshot nguồn công khai (tech) |
| GET | `/api/preflight` · `/api/kits` | môi trường / danh mục kit |

## Ghi chú thiết kế

- **App không tự viết facts/script/storyboard.** Nội dung do agent/người viết trong `data/*.json` vì mỗi con số phải có nguồn;
  app lo phần chạy, kiểm, render, đóng gói — đúng chỗ hay sai nhất.
- **Reviewer ≠ builder:** app chỉ ghi stamp; nút Stamp dành cho người/máy khác, có chọn `reviewer-kind`.
- **Gate B** trong app capture bằng `hyperframes@0.8.75 --no-end` và tính thời điểm bằng Python (cùng công thức round của gate)
  để tránh 2 lỗi version đã gặp: end-frame và banker's rounding.
- **Pipeline “Build tới gate B”** dừng trước render có chủ đích: render yêu cầu A+B đã stamp, mà stamp phải do reviewer khác làm.
- App thay thế các package app rời rạc trước đây trong workspace (ds-flow-app, ds-flow-film-builder, ds-image-to-film, …);
  file cũ vẫn còn trong workspace để đối chiếu, có thể archive nếu không dùng nữa.
