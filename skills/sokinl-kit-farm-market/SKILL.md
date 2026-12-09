---
name: sokinl-kit-farm-market
description: "Playbook làm video bán nông sản/đặc sản 25–45 s bằng kit farm-market (engine agentvid-motion-farm-market-9x16): ingest ảnh/clip điện thoại của người bán, brief + facts, script/storyboard, voice VieNeu 1 take, nhạc có license, gate A/B/C, render + đóng gói out/. Dùng khi cần 'video bán nông sản', 'video đặc sản nhà vườn', 'làm video từ ảnh và clip quay điện thoại', 'video quà biếu', 'video OCOP'."
metadata:
  version: 1.0.0
  kitId: farm
  engine: agentvid-motion-farm-market-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 25–45 s"
  tags: farm, nong-san, dac-san, seller, 9x16, vieNeu
---

# Farm market — bán 1 sản phẩm từ chất liệu thật của người bán

> 1 video = 1 sản phẩm = 1 kit. Router + luật chung: `~/.claude/skills/sokinl-video/SKILL.md`.
> `SK="$HOME/.claude/skills/agentvid-motion-farm-market-9x16"` · `SKV="$HOME/.claude/skills/sokinl-video"`.

## Đường Hypit (engine 2 — tuỳ chọn, không thay engine gốc)

Dùng khi cần bản **sửa lại nhanh / chạy nhiều biến thể** hoặc cần caption karaoke word-level khớp audio có sẵn;
cần transition mượt thì giữ engine gốc. Đọc trước: `~/.claude/skills/sokinl-video/references/hypit-engine.md`.

- Component map cho kit này: proof-card (ảnh sản phẩm thật) · big-number (giá) · three-cards · hook · karaoke.
- Lưu ý riêng: ảnh sản phẩm/giá là dữ liệu thật từ listing — không bịa số.
- Quy trình: `node hypit-lab/lib/bin/generate.mjs` (SRT/words + `plan.json`) → `hypit check` → `hypit build --follow`
  → `hypit get` → `node hypit-lab/lib/bin/qc.mjs`. **qc.mjs không thay gate A/B/C** — vẫn stamp review như mục gate.
- 1 video vẫn = 1 kit = 1 look; Hypit là engine, không phải kit thứ 10.

## 1. Khi nào dùng / không dùng

- **Dùng:** nông sản, đặc sản, đồ làm tay, OCOP; có 3–8 ảnh thật (và tối đa 1 clip 5–15 s) của người bán; video kết ở giá/CTA đặt hàng.
- **Không dùng:** sản phẩm số/AI (→ `tech-brief`/`explainer`), so sánh lựa chọn (→ `option-compare`), không có ảnh thật (→ `illus`-heavy vẫn cần ảnh thật; hoặc custom).

## 2. Engine & môi trường

```bash
SK="$HOME/.claude/skills/agentvid-motion-farm-market-9x16"
node "$SK/scripts/new-project.mjs" --list-voices            # danh sách giọng VieNeu
node -v && ffmpeg -version | head -1 && magick -version | head -1
npx --yes hyperframes@0.8.75 --version                       # pin 0.8.75
$HOME/.agentvid/py/bin/python3 -c "import numpy, scipy, PIL; print('ok')"
```

## 3. Look & giới hạn

| Style | Dùng cho |
|---|---|
| `kraft` (mặc định) | nhà vườn/chợ quê, hàng làm tay, giá bình dân — **v2 "sạp chợ, ấn phẩm" (2026-11-01: bỏ kiểu viền dày + chữ viết tay cho tiêu đề, dùng hairline + Be Vietnam Pro 800 + motion 0.4s)** |
| `gift` | quà biếu/Tết/đặc sản cao cấp (serif + gold) |
| `fresh` | dân văn phòng/chung cư, sạch–tiện (sticker mint) |

- Scene types của kit: `hook · label · photo · illus · howto · tips · feature · offer` (xem `$SK/references/storyboard-reference.md` + example data).
- 1 sản phẩm, 1 câu chuyện; câu ≤12 từ; giá đọc bằng chữ ("hai trăm năm mươi nghìn").
- Voice theo profile `farm-market` trong `voice-map.json` (đổi bằng `--profile`/`--voice`/`--region`); xem bảng: `new-project.mjs --list-profiles`.

## 4. Pipeline

```bash
cd "<project>"   # dir MỚI, kit từ chối nếu đã tồn tại
# 0. scaffold
node "$SK/scripts/new-project.mjs" "$PWD" --language=vi --style=kraft [--profile=farm-market] [--voice=<tên-khác>] [--brand=brand.json]

# 1. media thật của người bán
mkdir -p assets/raw && cp ... assets/raw/          # 3–8 ảnh + tối đa 1 clip
python scripts/ingest-raw-media.py assets/raw
# mở assets/media/contact-sheet.jpg kiểm: đúng sản phẩm, không watermark lạ

# 2. data: facts → script → storyboard → cues
#    data/facts.md (claim | nguồn | ngày đọc) → data/script.json → data/storyboard.json → data/cues.json

# 3. voice + align (1 take toàn script)
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs                   # mỗi scene ≥85%

# 4. nhạc có license + timeline
#    đặt track có license: assets/audio/music/bgm-raw.mp3 + MUSIC-LICENSE.md
python scripts/fit-beat-grid.py assets/audio/music/bgm-raw.mp3 --min-bpm 80 --max-bpm 120
#    viết data/music-arrangement.json theo grid in ra
node scripts/arrange-music.mjs
python scripts/verify-arrangement.py .             # "ok" từng segment
#    viết data/timeline-config.json (duration/anchors/drops/musicDb)
node scripts/build-timeline.mjs --dry              # 0 warning + "all anchors spoken"
node scripts/build-timeline.mjs --stems
python scripts/measure-mix-balance.py .            # nhạc 4–6 dB dưới voice

# 5. snapshot + tự soi
node scripts/snapshot-scenes.mjs
# mở renders/contact-sheet.jpg bằng read_image: chữ trong safe box, dấu Việt, giá đúng

# 6. gate A → B (reviewer độc lập, không tự duyệt)
python scripts/review-motion-script.py --project .
python scripts/review-ui.py --project . --capture
# reviewer stamp (xem $SKV/references/review-gates.md):
python scripts/review-gate.py stamp --project . --gate A --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python scripts/review-gate.py stamp --project . --gate B --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent

# 7. render có guard → gate C
node scripts/render-and-verify.mjs --social --require-review
python scripts/review-gate.py stamp --project . --gate C --artifact "$PWD/renders/<slug>.mp4" --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python scripts/review-gate.py status --project .
```

## 5. Đóng gói `out/`

- `out/master-9x16.mp4` = **copy nguyên byte** `renders/<slug>.mp4`; `out/master-9x16-social.mp4` = bản `-social`.
- `out/poster.jpg` = frame đẹp (mặc định ~6.8 s hoặc frame offer).
- `out/captions.srt` ← `cp "$SKV/scripts/gen-srt.py" scripts-local/ && python scripts-local/gen-srt.py .`
- `out/qc-report.txt` ← `bash "$SKV/scripts/lead-qc.sh" "$PWD"` (probe/loudness/black/frames) + ghi gates.
- `out/README.md`: spec, nguồn ảnh/clip, license nhạc, reviewer, lệnh tái tạo.

## 6. Lỗi hay gặp riêng kit

- Template hardcode `assets/media/clip.mp4` — nếu không có clip thật, ingest sẽ tạo/không tạo; kiểm contact sheet, không để clip rỗng.
- Ảnh người bán có chữ sẵn → không đè label lên vùng chữ; đổi style/vị trí.
- Nhạc: **không** dùng AI/CC mơ hồ cho video bán hàng; track phải có license rõ.
- Lỗi chung (gate B stale, ASR, render chậm…): `$SKV/references/troubleshooting.md`.

## 7. Checklist trước khi giao

- [ ] `facts.md` trace đủ mọi giá/chất liệu/nguồn gốc; không bịa.
- [ ] Ảnh/clip là của người bán, không watermark lạ; contact sheet đã xem.
- [ ] Align mỗi scene ≥85%; mix busy 4–6 dB dưới voice.
- [ ] Gate A/B/C pass trên đúng file hiện tại; master copy nguyên byte.
- [ ] Brand = SoKinL AI (hoặc brand khách truyền `--brand`); không còn logo/wordmark AgentVid.
- [ ] Đủ `out/`: master, social, poster, captions.srt, qc-report, README (+ brief.md, shotlist.md).

## 8. Ví dụ cấu trúc (không copy brand)

Project mẫu trong workspace: `day-la-minh-nhot-1-dop/` và `xin-gioi-thieu-voi-moi-nguoi-6/` — xem `data/{facts.md,script.json,storyboard.json,cues.json,music-arrangement.json,timeline-config.json}` để biết shape dữ liệu.
