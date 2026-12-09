---
name: sokinl-kit-big-canvas
description: "Playbook cho kit Big Canvas Mind Map (90–180 s) dùng engine agentvid-motion-big-canvas-mindmap-9x16. Một video = một chủ đề, một bản đồ tư duy lớn, voice Viet (VieNeu) và nhạc lo‑fi."
metadata:
  version: "1.0.0"
  kitId: big-canvas
  engine: agentvid-motion-big-canvas-mindmap-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 90–180 s"
---

# Big Canvas Mind Map – Playbook

## Đường Hypit (engine 2 — tuỳ chọn, không thay engine gốc)

Dùng khi cần bản **sửa lại nhanh / chạy nhiều biến thể** hoặc cần caption karaoke word-level khớp audio có sẵn;
cần transition mượt thì giữ engine gốc. Đọc trước: `~/.claude/skills/sokinl-video/references/hypit-engine.md`.

- Component map cho kit này: tree-branches · flow-steps · compare-table · big-number · hook · karaoke.
- Lưu ý riêng: 90–180s: rasterize ~28 fps nên 3 phút ≈ 3 phút render — giữ render lock.
- Quy trình: `node hypit-lab/lib/bin/generate.mjs` (SRT/words + `plan.json`) → `hypit check` → `hypit build --follow`
  → `hypit get` → `node hypit-lab/lib/bin/qc.mjs`. **qc.mjs không thay gate A/B/C** — vẫn stamp review như mục gate.
- 1 video vẫn = 1 kit = 1 look; Hypit là engine, không phải kit thứ 10.

## Bước chuẩn bị — lưới phách (beatcut)

Bắt buộc cho mọi video có nhạc nền + ≥5 mốc cảnh/SFX khi mở nhánh và chuyển cụm tư duy:

```bash
python3 tools/beat-sync/beatcut.py assets/audio/music/bgm-raw.mp3 --fps 30 --min-cut 1.2 > data/beatgrid.json
```

- **Luật snap:** Mốc zoom camera, nảy nhánh sơ đồ và SFX lệch ≤ 40 ms so với phách (hoặc bội nhịp). Nhạc lo-fi half-time ép `--bpm` gấp đôi.
- **Đo kiểm:** Dùng `python3 tools/beat-sync/beatcut.py ... --emit-ffmpeg` và kiểm tra `on_beat_ratio` (mẫu `hypit-lab/beatlock/output/beatlock.json`).
- **Ngưỡng đạt:** Bắt buộc đạt **`on_beat_ratio ≥ 0,8`** trước khi tiến hành render.

## 1. Khi nào dùng
- Chủ đề có **nhiều phần** (hệ sinh thái, chuỗi sản phẩm, kiến trúc công nghệ) cần thể hiện quan hệ dạng cây/đồ.
- Độ dài 90–180 giây, ngôn ngữ **VI** (hoặc EN) với voice **VieNeu**.
- Yêu cầu **các facts** có nguồn, hình ảnh công khai.

## 2. Engine & style
- Engine: `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16`
- Style mặc định: `night-teal` (có thể thay bằng `grid-whiteboard`).

## 3. Quy trình (theo kit)
1. **Project init**
   ```bash
   cd <project-dir>
   node $SK/scripts/new-project.mjs . --language=vi --style=night-teal --brand=brand.default.json --profile=big-canvas
   ```
2. **facts.md** – mỗi claim có nguồn + ngày.
3. **script.json → storyboard.json → cues.json** – một scene = một nhánh.
4. **Voice** – `node scripts/generate-voiceover.mjs` (single take).
5. **Music** – synth lo‑fi CC0, `node scripts/compose-synth-music.mjs`.
6. **Timeline** – `node scripts/build-timeline.mjs --dry` (no warnings, all anchors spoken).
7. **Snapshot & QC** – `node scripts/snapshot-scenes.mjs`, `python scripts/measure-mix-balance.py`.
8. **Gate A/B/C** – run review scripts, stamp.
9. **Render** – `node scripts/render-and-verify.mjs --social --require-review`.
10. **Package** – copy `out/` files, generate `README.md`.

## 4. Checklist trước khi giao
- [ ] `facts.md` đầy đủ nguồn.
- [ ] Voice align ≥85%.
- [ ] Mix 4–6 dB dưới voice.
- [ ] No `[canvas]` warnings.
- [ ] Brand SoKinL AI trong `brand.default.json`.
- [ ] `out/` có MP4, poster, captions, qc‑report.

## 5. Tham khảo
- Engine docs: `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16/SKILL.md`
- Common rules: `~/.claude/skills/sokinl-video/SKILL.md`
