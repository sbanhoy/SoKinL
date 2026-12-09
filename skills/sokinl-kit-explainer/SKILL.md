---
name: sokinl-kit-explainer
description: "Playbook làm video explainer AI 60–90 s (music-only, không voice/caption) bằng kit explainer (engine explainer-ai-for-business-music): quy trình tay → AI agent làm thay, robot phác chì, 6–7 scene widget, validate script schema 1.1, gate A/B/C, render receipt, đóng gói. Dùng khi cần 'explainer AI cho doanh nghiệp', 'video quy trình tự động hoá', 'AI thay việc tay', 'giải thích cho chủ doanh nghiệp'."
metadata:
  version: 1.1.0
  kitId: explainer
  engine: explainer-ai-for-business-music
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 60–90 s · music-only"
  tags: explainer, doanh-nghiep, automation, 9x16, music-only
---

# Explainer AI — quy trình tay → AI agent làm thay (music-only)

> 1 video = 1 quy trình = 1 kit. Router + luật chung: `~/.claude/skills/sokinl-video/SKILL.md`.
> `SK="$HOME/.claude/skills/explainer-ai-for-business-music"` · `SKV="$HOME/.claude/skills/sokinl-video"`.

## Đường Hypit (engine 2 — tuỳ chọn, không thay engine gốc)

Dùng khi cần bản **sửa lại nhanh / chạy nhiều biến thể** hoặc cần caption karaoke word-level khớp audio có sẵn;
cần transition mượt thì giữ engine gốc. Đọc trước: `~/.claude/skills/sokinl-video/references/hypit-engine.md`.

- Component map cho kit này: tree-branches · flow-steps · compare-table · hook · outro-cta.
- Lưu ý riêng: music-only: tắt caption, không dùng karaoke.
- Quy trình: `node hypit-lab/lib/bin/generate.mjs` (SRT/words + `plan.json`) → `hypit check` → `hypit build --follow`
  → `hypit get` → `node hypit-lab/lib/bin/qc.mjs`. **qc.mjs không thay gate A/B/C** — vẫn stamp review như mục gate.
- 1 video vẫn = 1 kit = 1 look; Hypit là engine, không phải kit thứ 10.

## 1. Khi nào dùng / không dùng

- **Dùng:** bán giải pháp AI/tự động hoá cho chủ doanh nghiệp **không rành kỹ thuật**: 1 việc làm tay cụ thể → agent làm thay → tiết kiệm thời gian/tiền.
- **Không dùng:** tin công nghệ (→ `tech-brief`), so sánh lựa chọn (→ `option-compare`), cần voice/caption (kit này **không voice, không caption**; dùng `tech-brief` nếu cần giọng đọc).

## 2. Engine & môi trường

```bash
SK="$HOME/.claude/skills/explainer-ai-for-business-music"
export PATH="$HOME/.agentvid/py/bin:$PATH"          # review-ui cần Pillow
node -v && ffmpeg -version | head -1
npx --yes hyperframes@0.8.75 --version
python3 "$SK/scripts/validate-script.py" --help | head
```

Template của kit **không có `scripts/`** — mọi script chạy từ `$SK/scripts/<script> --project <proj>`.
Template **đã có watermark SoKinL AI** `assets/watermark.png` (192×192). Nếu thiếu:
`cp "/Users/luongthanhvanlong/Documents/VScode/Content Creater/sokinl-brand/assets/watermark.png" assets/watermark.png`.

## 3. Look & giới hạn

- 1 look: `pencil-notebook` (robot phác chì, widget giấy bút, palette giấy–mực). Safe zone preset: `tiktok`/`universal`.
- `script.json` schema **1.1**, top-level: `language`, `title ≤22`, `subtitle ≤30`, `intro {prompt ≤32, line1 ≤18, line2a ≤16, line2b ≤20}`, `labels {before,after} ≤24`, `scenes[] 6–7`, `outro {line1 ≤18, line2 ≤20, line3 ≤28, credit ≤55}`, optional `safeZone`.
- Mỗi scene: `title ≤24`, `pose (map|magnifier|confused|cheer)`, optional `prop` (chỉ stat/checklist), `widget`, `before ≤40`, `after ≤36`, optional `layout (notes|card|speaker)`.
- Dùng **≥5 widget khác nhau** trong 10 loại: `day-timeline · before-after · flow-3step · chat · stat · analogy · checklist · load-meter · fan-out · delegate-split`.
- Fixed story: intro notifications dồn → một ngày bị ăn giờ → before/after → agent 3 bước → chat mẫu → tiết kiệm (ví dụ) → ví von → bắt đầu từ đâu → outro.
- **Hard rules:** không từ kỹ thuật trên hình (API, prompt, token, model, LLM, workflow, webhook); không brand thật; số là ví dụ + credit "Số liệu là ví dụ minh hoạ, không phải cam kết"; không hứa kết quả.

### 3.1 Hình vẽ tay + icon rời (khớp look `pencil-notebook`)

Sơ đồ/công thức chưa có widget sẵn → vẽ tay bằng **Excalidraw** (https://excalidraw.com, miễn phí, không cần
đăng nhập, MIT) rồi export **PNG 2x nền trong suốt** hoặc SVG vào `assets/sketch/`.

- Nét `#1e1e1e`, dày ~2px, **1 kiểu nét cho cả series**; lưu file nguồn `.excalidraw` ở `assets/sketch/source/`
  để sửa lại mà không vẽ lại.
- Chỉ dùng cho `prop`/flow riêng — **không** thay widget chuẩn của kit (vẫn phải ≥5 widget khác nhau).
- Cần icon rời cho nhãn: `ROOT="/Users/luongthanhvanlong/Documents/VScode/Content Creater"` →
  `bash "$ROOT/tools/agentvid-icons.sh" get tabler:<tên> --out assets/icons --color '#1e1e1e' --png`
  (tool tự ghi `LICENSE-MANIFEST.txt`, giữ lại + credit trong `out/README.md`).
- Kit này **music-only, không có phụ đề** → **không** áp `srt-qc.py`; cần bản có phụ đề/giọng đọc thì dùng `tech-brief`.

## 4. Pipeline

```bash
cd "<workspace>"
cp -r "$SK/template" "<slug>" && cd "<slug>"       # template copy — KHÔNG sửa template gốc
# 1. viết script.json (root project) theo schema + fixed story; data/facts.md cho số/nguồn
# 2. validate (sửa tới khi pass; aim 70–85 s)
python3 "$SK/scripts/validate-script.py" --project "$PWD" --target 70-85
# 3. GATE A report + reviewer stamp
python3 "$SK/scripts/review-script.py" --project "$PWD"
python3 "$SK/scripts/review-gate.py" stamp --project "$PWD" --gate A \
  --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
# 4. timing + nhạc (sync in ra lệnh snapshot + danh sách thời điểm)
python3 "$SK/scripts/sync-narration.py" --project "$PWD" [--bgm <file>]
cd "$PWD" && npx --yes hyperframes lint && npx --yes hyperframes check   # "Check passed"
# 5. snapshot + GATE B
npx --yes hyperframes snapshot --at <times từ sync>      # hoặc để review-ui --capture tự chạy
python3 "$SK/scripts/review-ui.py" --project "$PWD" --capture
python3 "$SK/scripts/review-gate.py" stamp --project "$PWD" --gate B \
  --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
# 6. RENDER bằng review-gate (có receipt) — KHÔNG dùng npx hyperframes render trơn
python3 "$SK/scripts/review-gate.py" render --project "$PWD" --output "$PWD/renders/master-9x16.mp4"
python3 "$SK/scripts/review-gate.py" stamp --project "$PWD" --gate C \
  --artifact "$PWD/renders/master-9x16.mp4" --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python3 "$SK/scripts/review-gate.py" status --project "$PWD"
```

## 5. Loudness (music-only) — quyết TRƯỚC khi sync

- Kit loudnorm bed I≈−17 → video ra **≈−16.6 LUFS**, TP −1.4 dBTP. Chấp nhận thì ghi **waiver rõ** trong `out/README.md` + `qc-report.txt`.
- Muốn −14 LUFS: tăng gain + limiter trước sync (thay đổi input → phải review lại B; nếu đã render thì C cũng làm lại).

## 6. Đóng gói `out/`

- `out/master-9x16.mp4` = **copy nguyên byte** `renders/master-9x16.mp4` (artifact stamp C). Không re-encode/trim.
- `out/poster.jpg` = frame hook/scene mạnh (1080×1920).
- `out/qc-report.txt` = ffprobe + ebur128 + blackdetect + gates + waiver (`bash "$SKV/scripts/lead-qc.sh" "$PWD"` rồi bổ sung loudness waiver).
- `out/README.md` = spec, số đo, license bed, lệnh tái tạo, reviewer.
- **Không** có `captions.srt` (không caption), **không** có voice.

## 7. Lỗi hay gặp riêng kit

- Project **không có `scripts/`** → đừng chạy `python scripts/...`; luôn `python3 "$SK/scripts/<script>" --project "<abs>"`.
- Thiếu `assets/watermark.png` → lint `missing_local_asset`; thêm lại file SoKinL (mục 2).
- `check` info / lint warning `nested_structure_needs_subcomposition` là expected; `text_below_floor` trên nhãn phụ không phải lỗi nếu frame đọc được.
- Snapshot auto `--end` thêm 1 frame ngoài danh sách → gate B báo "unexpected snapshot": pre-capture `npx hyperframes snapshot --at ... -o snapshots --no-end` rồi chạy `review-ui.py` không `--capture`, ghi notes.
- Nếu HyperFrames latest ghi snapshot vào `.hyperframes/artifacts/` → pre-capture `-o snapshots` trước gate B.
- Lỗi chung: `$SKV/references/troubleshooting.md`.

## 8. Checklist trước khi giao

- [ ] `validate-script --target 70-85` pass; ≥5 widget khác nhau; safeZone đúng.
- [ ] Không jargon/brand thật; số là ví dụ + credit; không hứa kết quả.
- [ ] Gate A/B/C pass; receipt `artifactSha` khớp MP4; master copy nguyên byte.
- [ ] Loudness: hoặc −16.6 waiver ghi rõ, hoặc đã xử lý tăng gain trước sync; TP ≤ −1 dBTP.
- [ ] Container chỉ 1 video + 1 audio (không voice/caption); watermark SoKinL; brand SoKinL AI.
- [ ] `out/` đủ: master, poster, qc-report, README; `script.json` + `data/facts.md` trong project.
- [ ] Sketch/icon (nếu dùng): PNG nền trong suốt + file nguồn `.excalidraw` trong `assets/sketch/source/`; có `LICENSE-MANIFEST.txt` và credit.

## 9. Ví dụ cấu trúc

Project mẫu: `explainer-ai-music-license-9x16/` — xem `script.json` root, `data/facts.md`, `review/`, `out/`. Bản render cũ mang brand AgentVid + watermark cũ; chỉ dùng tham chiếu shape, không dùng làm chuẩn brand.
