---
name: sokinl-kit-tech-brief
description: "Playbook làm video tech brief 60–240 s bằng kit tech-brief (engine agentvid-motion-tech-brief-9x16): 1 tin/chủ đề công nghệ trên bảng vẽ dần, facts + nguồn bắt buộc, ảnh chụp trang công khai, voice VieNeu 1 take, nhạc synth CC0, gate A/B/C, render + đóng gói. Dùng khi cần 'video tin công nghệ', 'giải thích tool X', 'vì sao A nhanh hơn B', 'tech brief 9:16'."
metadata:
  version: 1.0.0
  kitId: tech
  engine: agentvid-motion-tech-brief-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 60–240 s"
  tags: tech, ai, news, explainer, 9x16, vieNeu
---

# Tech brief — 1 tin/chủ đề trên bảng vẽ dần

> 1 video = 1 chủ đề = 1 kit. Router + luật chung: `~/.claude/skills/sokinl-video/SKILL.md`.
> `SK="$HOME/.claude/skills/agentvid-motion-tech-brief-9x16"` · `SKV="$HOME/.claude/skills/sokinl-video"`.

## Đường Hypit (engine 2 — tuỳ chọn, không thay engine gốc)

Dùng khi cần bản **sửa lại nhanh / chạy nhiều biến thể** hoặc cần caption karaoke word-level khớp audio có sẵn;
cần transition mượt thì giữ engine gốc. Đọc trước: `~/.claude/skills/sokinl-video/references/hypit-engine.md`.

- Component map cho kit này: hook · bar-compare · qam-grid · proof-card · three-cards · big-number · tree-branches · compare-table · flow-steps · verdict-stat · outro-cta · karaoke (đủ 12 — đã dựng thật, xem bằng chứng §5).
- Lưu ý riêng: số liệu phải khớp giữa tiêu đề và hình (bản 86s từng lệch 9,6 vs 10 Gbps).
- Quy trình: `node hypit-lab/lib/bin/generate.mjs` (SRT/words + `plan.json`) → `hypit check` → `hypit build --follow`
  → `hypit get` → `node hypit-lab/lib/bin/qc.mjs`. **qc.mjs không thay gate A/B/C** — vẫn stamp review như mục gate.
- 1 video vẫn = 1 kit = 1 look; Hypit là engine, không phải kit thứ 10.

## Bước chuẩn bị — lưới phách (beatcut)

Bắt buộc cho mọi video có nhạc nền + ≥5 mốc cảnh/SFX khi dựng bảng vẽ và chuyển luận điểm:

```bash
python3 tools/beat-sync/beatcut.py assets/audio/music/bgm-raw.mp3 --fps 30 --min-cut 1.2 > data/beatgrid.json
```

- **Luật snap:** Điểm cắt cảnh, xuất hiện sơ đồ và SFX vẽ phải lệch ≤ 40 ms so với phách (hoặc bội nhịp). Nhạc synth half-time ép `--bpm` gấp đôi.
- **Đo kiểm:** Chạy `python3 tools/beat-sync/beatcut.py ... --emit-ffmpeg` và tính `on_beat_ratio` (như mẫu `hypit-lab/beatlock/output/beatlock.json`).
- **Ngưỡng đạt:** Bắt buộc đạt **`on_beat_ratio ≥ 0,8`** trước khi chuyển sang bước render.

## 1. Khi nào dùng / không dùng

- **Dùng:** 1 tin AI/dev, 1 tool, 1 khái niệm, benchmark, pricing change, "vì sao A nhanh hơn B"; có ít nhất 1 nguồn cho mỗi số.
- **Không dùng:** so sánh 3–4 lựa chọn để "chọn 1" (→ `option-compare`), hype ra mắt (→ `comic-hype`), bán sản phẩm vật lý (→ `farm`), không có nguồn (→ không làm).

## 2. Engine & môi trường

```bash
SK="$HOME/.claude/skills/agentvid-motion-tech-brief-9x16"
node "$SK/scripts/new-project.mjs" --list-voices
node -v && ffmpeg -version | head -1
npx --yes hyperframes@0.8.75 --version
$HOME/.agentvid/py/bin/python3 -c "import numpy, scipy, PIL; print('ok')"
# align dài/khó: export AGENTVID_WHISPER_MODEL=medium (kit tech tự set trong studio)
```

## 3. Look & giới hạn

| Style | Dùng cho |
|---|---|
| `night-teal` (mặc định) | tin AI/tool dev, nền tối quầng teal |
| `grid-whiteboard` | data/code/so sánh thông số trên bảng trắng kẻ ô |

- Scene types theo `$SK/theme.json` (tree/stack/compare/bars/segments/flow/stat/shot/quote/code/meme/outro…): bám `storyboard-reference.md` + example data.
- Voice theo profile `tech-brief` trong `voice-map.json` (đổi bằng `--profile`/`--voice`/`--region`); xem bảng: `new-project.mjs --list-profiles`.
- 1 cảnh = 1 ý; ít nhất 1 hình ảnh hoá (sơ đồ/timeline/so sánh); kết bằng "vậy thì làm gì".

## 4. Pipeline

```bash
cd "<project mới>"
node "$SK/scripts/new-project.mjs" "$PWD" --language=vi --style=night-teal [--profile=tech-brief] [--voice=<tên-khác>] [--brand=brand.json]

# 1. facts.md TRƯỚC: claim/số/ngày | nguồn URL | ngày đọc
# 2. ảnh chụp nguồn công khai (nếu cần scene shot)
node scripts/capture-shot.mjs "https://trang-cong-khai" --out assets/shots/<ten>.png --width 1200 --height 900 --wait 3000
# 3. data: script.json → storyboard.json → cues.json (đúng scene type + anchor là từ voice thật nói)
# 4. voice + align
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs                  # mỗi scene ≥85%
# 5. nhạc synth CC0 + timeline
node scripts/compose-synth-music.mjs --force      # bgm CC0 tự soạn
#    (hoặc track có license → assets/audio/music/bgm-raw.mp3)
#    viết data/music-arrangement.json + data/timeline-config.json (drop: data/music-plan.json dropScene)
node scripts/arrange-music.mjs && python scripts/verify-arrangement.py .
node scripts/build-timeline.mjs --dry             # 0 warning + all anchors spoken
node scripts/build-timeline.mjs --stems
python scripts/measure-mix-balance.py .           # 4–6 dB dưới voice
# 6. snapshot + tự soi
node scripts/snapshot-scenes.mjs                  # mở renders/contact-sheet.jpg
# 7. gate A/B + stamp
python scripts/review-motion-script.py --project .
python scripts/review-ui.py --project . --capture
python scripts/review-gate.py stamp --project . --gate A --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python scripts/review-gate.py stamp --project . --gate B --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
# 8. render → gate C
node scripts/render-and-verify.mjs --social --require-review
python scripts/review-gate.py stamp --project . --gate C --artifact "$PWD/renders/<slug>.mp4" --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python scripts/review-gate.py status --project .
```

- Poster/cover (tuỳ chọn): `node scripts/make-cover.mjs` (xem `--help`/SKILL của kit) → `renders/cover.png`; deliver dùng cover làm poster, không có thì lấy frame ~6.8 s.

## 5. Đóng gói `out/`

Như playbook farm: master copy nguyên byte, social, poster (cover hoặc frame), `captions.srt` (copy `$SKV/scripts/gen-srt.py` → `scripts-local/` rồi chạy), `qc-report.txt` (`bash "$SKV/scripts/lead-qc.sh" "$PWD"`), `README.md` (spec + nguồn + license + reviewer).

## 6. Lỗi hay gặp riêng kit

- `content_overlap` / `text_occluded` khi text dài trên bảng: rút chữ, đổi scene type, không dùng layer che chữ (chỉ cho phép layer có `data-layout-allow-overlap` khi entrance).
- Ảnh chụp: **chỉ trang công khai**, không login/bot-check; credit "Nguồn: site, ngày".
- Video dài (120–240 s): chia scene 1 ý/cảnh, tránh nhồi; align có thể cần `AGENTVID_WHISPER_MODEL=medium`.
- Lỗi chung: `$SKV/references/troubleshooting.md`.

## 7. Checklist trước khi giao

- [ ] `facts.md` có nguồn + ngày đọc cho **mọi** số/tên/claim; ảnh nguồn đã credit.
- [ ] Không absolutes ("nhanh nhất/số 1/100%") khi nguồn không xác nhận.
- [ ] Align ≥85%/scene; mix 4–6 dB; duration trong 60–240 s.
- [ ] Gate A/B/C pass; master copy nguyên byte; brand SoKinL AI (hoặc brand khách).
- [ ] `out/` đủ file + README; `brief.md`, `shotlist.md` trong project.

## 8. Ví dụ cấu trúc

Project mẫu: `gemini-4-agron-vs-claude-fable/`, `so-sanh-suc-manh-giua-gemini/`, `tech-brief-wifi7-9x16/` — xem data + out/ (brand cũ, chỉ dùng để tham chiếu shape).
