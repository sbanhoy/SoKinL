# SoKinL AI · Flow v3

App local đặt **trên Google Flow**: gộp những gì học được từ hai kit SoKinL AI + các bản Flow tool cũ
(v1 "Dựng cảnh sản phẩm", v1 "Dựng phim từ ảnh", v2, "Ý tưởng thành phim") thành **một pipeline chuẩn**:

> Brief + refs → segment map → storyboard prompts → Veo shot prompts → **Agent brief cài vào Flow** →
> storyboard ảnh → hero clip → batch clip → QC → ghép master → đóng gói.

Chạy:

```bash
cd sokinl-ai-flow && npm start          # http://127.0.0.1:4318
# đổi cổng: PORT=4400 npm start
```

## Thực tế về Google Flow (quan trọng)

- Google Flow **không có public API / app platform** để “deploy app lên Flow”. Các “Flow Tool” cũ
  (`flow.google.com/project/<id>/tool/<tool-id>`) là app được tạo **trong UI Flow** (Agent/Tools), không
  phải file code deploy được.
- App này làm 3 việc thay thế được:
  1. **Code hoá cách làm** thành plan/prompt/guardrail deterministic (chạy local, không cần mạng, không treo).
  2. **Đẩy cách làm vào chính project Flow** qua Agent-Mode brief — `gflow instructions apply` (credits-free,
     không cần UI): look lock, product/character lock, one-shot rule, no-text rule, audio policy, continuity, credit guard.
  3. **Điều khiển generate** bằng `gflow` CLI (project, storyboard images, i2v/r2v clips, scene compose, download)
     và tự QC/ghép master bằng ffmpeg.
- Việc **tạo/sửa Flow-native Tool** vẫn phải thao tác trong UI Flow (đăng nhập Google). App xuất sẵn spec để dán:
  `tool-v3/tool-brief.md`, `schema.json`, `agent-instructions.toml` + `flow-native-tool-v3/paste-prompt.md`.

## Đăng nhập Google Flow (một lần duy nhất)

Session Flow trên máy có thể hết hạn (`auth status` → 401/410). Đăng nhập là việc **account-level**, không cần tạo project hay generate gì.

**Cách bấm nút (khuyến nghị):**

1. Mở app (`npm start` → http://127.0.0.1:4318; bản live: https://flow.kimminso.com).
2. Bấm **Đăng nhập Google Flow** ở góc phải header (hoặc nút trong banner đỏ của project).
3. App mở một cửa sổ **Terminal** và chạy `gflow auth login --browser chrome`; Chrome mở trang Google.
4. Chọn đúng tài khoản có Flow/Veo credits và làm theo các bước Google yêu cầu.
5. App tự kiểm tra `gflow auth status` mỗi 2,5 giây (tối đa 5 phút). Xong: pill chuyển xanh, banner "Flow session OK", các nút Generate mở lại — không cần bấm ↻.

**Làm tay (nếu Terminal không mở):** mở Terminal, chạy

```bash
gflow auth login --browser chrome
```

đăng nhập xong rồi bấm **Kiểm tra lại** (hoặc ↻) trên app. Nút **Copy lệnh** trong banner copy đúng lệnh này.

**Lỗi thường gặp:**

- `ProfileLockedError` / "Could not verify the Flow session": một tiến trình gflow/Chrome cũ đang giữ profile. Đóng cửa sổ Chrome do gflow mở (`--user-data-dir=.../gflow-cli/profile_default`), đợi vài giây rồi bấm **Đăng nhập Google Flow** lần nữa. Không mở song song Chrome đó bằng tay.
- Hết 5 phút mà app chưa thấy login: cửa sổ Terminal có thể đã bị đóng trước khi đăng nhập xong — bấm lại nút hoặc chạy lệnh tay.
- `gflow: command not found`: cài gflow-cli rồi mở lại app (`which gflow`).

## Tính năng

| Tab | Việc làm |
|---|---|
| **Brief & refs** | brief 1 trang + upload refs (product/character/location), chọn format/runtime/aspect/model/budget/tone. Lưu là plan + prompt pack tự regenerate. |
| **Segment map & prompt** | 5–8 clip theo runtime (15/20/30/45/60s), mỗi clip có beat, mục đích, refs, image prompt (Nano Banana) và video prompt (Veo) **sửa được**. Có credit estimate vs budget. Format-aware: phim ngắn khác quảng cáo sản phẩm, mood film khác fashion. |
| **Generate (Flow)** | nút Đăng nhập / Tạo Flow project / Cài Agent brief / Storyboard ảnh / Hero clip / Batch clip / QC / Ghép master. Mọi lệnh stream log; credit guard chặn trước khi đốt. |
| **Flow Tool v3** | spec đầy đủ của Flow-native Tool v3: inputs, outputs, guardrails, UI 6 khối, checklist nâng cấp v1/v2 → v3. |
| **Files** | prompt-pack.md/json, storyboard.txt, gflow-commands.sh, agent-brief.toml, tool-v3/*, clips/, out/master + poster + qc-report. |

Đầu ra mỗi project nằm ở `flow-projects/<slug>/`:

```
brief.json · plan.json
flow-pack/   prompt-pack.md|json · storyboard.txt · gflow-commands.sh · agent-brief.toml
tool-v3/     tool-brief.md · schema.json · agent-instructions.toml
assets/refs/ storyboard/ clips/ out/
```

## Credit guard (bài học từ v1/v2)

- `budgetCredits = 0` ⇒ chỉ xuất prompt pack, **không gọi generate**.
- Ước tính credit hiện trước: `số clip × credit/model` (Lite 10, Fast 20, Omni 12, Quality 100).
- Hero clip trước; chưa duyệt thì không batch; lỗi ⇒ dừng, không retry mù.
- Clip đã trả tiền mà tải lỗi: `gflow data download <mediaId> --out clips/` (miễn phí).
- Storyboard ảnh (Nano Banana) không phải credit video.

## API chính

| Method | Route | Việc |
|---|---|---|
| GET | `/api/preflight` | gflow version, Flow session, credits, Chrome, lệnh sửa |
| GET/POST | `/api/projects` | list / tạo project từ brief |
| GET | `/api/projects/:id` | brief + plan + tool spec + files |
| PUT | `/api/projects/:id/brief` | sửa brief / promptOverrides → regen plan + pack |
| POST | `/api/projects/:id/plan` | regen plan |
| POST | `/api/projects/:id/refs/:role/:file` · DELETE `/refs?path=` | upload/xoá ảnh ref |
| POST | `/api/auth/login` | mở Terminal + Chrome để đăng nhập Google Flow (account-level); trạng thái trong `login` của `/api/flow/status` |
| POST | `/api/projects/:id/run` | `auth-login`, `create-flow-project`, `apply-brief`, `storyboard`, `clips` (hero/all), `qc`, `assemble`, `dry-pack` |
| GET | `/api/jobs/:id` · `/stream` | log job (SSE) |
| GET | `/api/projects/:id/file?path=` · `/video` | file whitelist / video range |

## Đã kiểm chứng

- Planner deterministic: brief 30s film → 5 clip (8s) · 100 credit · prompt đúng format; pack + agent brief +
  commands sinh trong `flow-projects/boy-buffalo-1993/`; `dry-pack` job chạy qua app thành công.
- Sinh prompt 5-component + audio + negative + ref line; storyboard Nano Banana; credit estimate đúng (5×20=100).
- gflow CLI: version 0.86.0, session **hết hạn** → app hiển thị đúng, không gọi generate, không đốt credit.
- UI: screenshot `docs/*.png`.

Chưa kiểm chứng được (vì session hết hạn): generate ảnh/clip thật, `instructions apply`, `scene create`,
`data download`. Sau khi đăng nhập, các nút này chạy được qua `gflow` — app không mock kết quả.

## Ghi chú kỹ thuật

- Prompt viết bằng tiếng Anh (Veo/Imagen hiểu tốt nhất), UI tiếng Việt. Subject/location/detail lấy từ brief,
  nên brief càng cụ thể prompt càng tốt.
- `plan.json` giữ prompt gốc; sửa trong UI được lưu vào `brief.json.promptOverrides` và áp lại khi regen.
- `format=auto` suy ra: có ref product → quảng cáo sản phẩm; còn lại → phim ngắn.
- Không có bước nào gọi AI ngoài: segment map/prompt sinh tức thì, không treo (fix lỗi v1 “engine kẹt 5 phút”).

Xem thêm: [`UPGRADE-FLOW-APP.md`](UPGRADE-FLOW-APP.md) — cách tạo/nâng cấp **Flow-native Tool v3** trong UI Flow.
