# Task: Hypit probe — render 8s video 0đ bằng code, đo thực tế

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-30T13:20+07:00
write_scope=scratch/hypit-probe/**
qc=test -f scratch/hypit-probe/output/final.mp4
qc=test -f scratch/hypit-probe/output/final-v2.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 scratch/hypit-probe/output/final.mp4 | grep -q '540,960'
qc=test -f scratch/hypit-probe/REPORT.md
-->

## Mục tiêu

Dựng **1 project Hypit sạch** trong `scratch/hypit-probe/`, render được **1 video 8s 540×960 bằng code** (không gọi model AI nào, 0đ), rồi sửa 1 câu thoại + 1 mốc thời gian và render **bản 2** để chứng minh workflow tái chạy được. Cuối cùng ghi `REPORT.md` ≤ 40 dòng với số đo thật.

Đây là **probe kỹ thuật**, không phải sản phẩm. Không cần đẹp. Cần **số thật + chỗ tắc thật**.

## Input (đã có sẵn trên máy, KHÔNG clone lại, KHÔNG sửa)

- Repo gốc shallow clone: `scratch/hypit-src/` (v0.3.1) — **chỉ đọc**.
- Mẫu cần dùng: `scratch/hypit-src/examples/semantic-composition/`
  - `chat.svml` (8s, 540×960, 4 tin nhắn chat, thuần code — không Script/WhisperX/ảnh)
  - `chat.svs`, `chat.svrun`, `hypit.runtime.json`
  - `packages/chat-scene/` (component TS, build bằng `tsc`)
- Máy có: node v26, npm 11, ffmpeg/ffprobe, uv. **Chưa có** browser Playwright/Chromium → provider `@hypit/provider-html-local` phải tự tải managed browser.

## Việc phải làm

1. **Project mới** tại `scratch/hypit-probe/` (KHÔNG dùng pnpm workspace của repo gốc):
   - `npm init -y`, rồi cài: `@hypit/hypit@0.3.1`, `@hypit/fontsource`, `@fontsource-variable/inter`, và các dep runtime cho component: `@hypit/composition@0.1.0 @hypit/media@0.1.0 @hypit/timeline@0.1.0 @hypit/spatial@0.1.0 @hypit/temporal@0.1.0 @hypit/html-program@0.1.0` + `typescript@5.9.3 @types/node`.
   - Copy `chat.svml`, `chat.svs`, `chat.svrun`, `hypit.runtime.json` từ mẫu vào project.
   - Copy `packages/chat-scene/` vào `packages/chat-scene/`, **đổi mọi `workspace:*`/`workspace:^x` thành version npm thật** (`@hypit/hypit`: `0.3.1`; các `@hypit/*`: `0.1.0`) rồi `npm i` lại + build `tsc -p tsconfig.json` cho component.
   - Ghi lại **số đo cài đặt**: dung lượng `node_modules`, thời gian `npm i`.

2. **Chuẩn bị browser + media** theo đúng docs:
   - `npx hypit programs prepare --runtime hypit.runtime.json --endpoint html.local`
   - ghi lại dung lượng browser tải về + thời gian tải.
   - Nếu bước này tắc (mạng/CDN/kiến trúc), ghi **nguyên văn lỗi** rồi thử `config.browserDownloadBaseUrl` hoặc `chromePath` trỏ browser có sẵn; nếu vẫn tắc → dừng, báo blocked kèm log 20 dòng cuối. Không cài Chrome hệ thống, không `brew install`.

3. **Render bản 1**:
   - `npx hypit check chat.svml --project .`
   - `npx hypit build chat.svrun --project . --runtime hypit.runtime.json --follow` → đo **wall time**.
   - `npx hypit get <build-id> --output final.video --to output/final.mp4`
   - Nếu CLI khác docs (v0.3.1), chạy `npx hypit --help` / `--help` từng subcommand để tự sửa lệnh.

4. **Render bản 2** (đo incremental):
   - Sửa trong `chat.svml`: đổi text 1 message + dời 1 `time:Instant` (vd `reveal` 5.2s → 4.6s).
   - Build lại → `output/final-v2.mp4`. Đo wall time lần 2 và so với lần 1.

5. **Đo + ghi `scratch/hypit-probe/REPORT.md`** (≤ 40 dòng, tiếng Việt, số thật):
   - Bảng: dung lượng node_modules · dung lượng browser · thời gian npm i · thời gian prepare · build lần 1 · build lần 2 · tổng thời gian từ 0 → mp4.
   - `ffprobe` của final.mp4 (w×h, fps, duration, size).
   - Danh sách lệnh đã chạy đúng (copy-paste được).
   - Lỗi gặp + cách vượt (ngắn).
   - 3 dòng nhận xét: (a) pipeline có tự chạy ổn không; (b) chỗ đắt/đau nhất; (c) Hypit hơn/kém Remotion ở đâu **theo những gì đã đo**, không suy đoán.

## Acceptance (đo được)

- [ ] `scratch/hypit-probe/output/final.mp4` tồn tại, 540×960, ~8s.
- [ ] `scratch/hypit-probe/output/final-v2.mp4` tồn tại và **khác** final.mp4 (text/timing đã đổi).
- [ ] `scratch/hypit-probe/REPORT.md` tồn tại, ≤ 40 dòng, có đủ số đo.
- [ ] Tất cả `qc=` pass.
- [ ] Không ghi gì ngoài `scratch/hypit-probe/**` (trừ report wrapper tự lo trong `.agents/runs/`).
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc

- **0đ tuyệt đối**: không đăng nhập HypiHub, không API key, không gọi generation. Chỉ local HTML render + ffmpeg.
- **Không** `npx skills add -g`, không ghi `~/.claude/**`, không sửa `scratch/hypit-src/**`, không `brew install`, không sudo.
- Không sửa `AGENTS.md`, không đụng `sokinl-ai/**`, `agentvid-kits-2026-10/**`.
- Node hệ thống v26 thoả `engines >=22.15`. Nếu v26 gây lỗi runtime lạ: thử node bundled `/Users/luongthanhvanlong/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node` trước khi kết luận blocked.
- Render nhỏ (540×960, 8s, 2 worker) — không cần claim render, nhưng **không** chạy song song nhiều build.
- Timeout: 50 phút. Tắc > 25 phút ở 1 bước → ghi lỗi, báo blocked, không đốt thêm.

## Gợi ý kỹ thuật

- `hypit.runtime.json` mẫu đã set `html.local` 2 worker + `media.local`; giữ nguyên.
- Có thể `npx @hypit/hypit <cmd>` hoặc thêm `"hypit": "hypit"` vào PATH local (`./node_modules/.bin/hypit`).
- `hypit runtime up` tự prepare Program; nếu `programs prepare` cần endpoint name khác thì `hypit programs status --verbose` để xem.
- Nếu component build lỗi type vì thiếu package, cài đúng version đã liệt kê ở bước 1.

## Báo cáo cần có

- Tóm tắt; bảng số đo; file đã ghi; QC (lệnh + kết quả); chỗ tắc; 3 dòng nhận xét; việc tiếp theo.
