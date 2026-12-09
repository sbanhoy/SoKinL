---
name: sokinl-kit-option-compare
description: "Playbook làm video option compare 40–56 s bằng kit option-compare Basic (engine agentvid-motion-option-compare-basic-9x16): 3–4 lựa chọn dễ lẫn → định nghĩa + giới hạn → bảng pick → focus option cuối 'chỉ khi…' → rule of thumb; voice VieNeu 1 take; bed 116 BPM bundled; gate A/B/C; render + đóng gói. Dùng khi cần 'video so sánh 4 thứ dễ nhầm', 'chọn cái nào', 'X vs Y vs Z', 'nên dùng công cụ nào'."
metadata:
  version: 1.1.0
  kitId: option-compare
  engine: agentvid-motion-option-compare-basic-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 40–56 s"
  tags: option-compare, so-sanh, chon-cai-nao, 9x16, crt
---

# Option compare — 3–4 lựa chọn dễ lẫn, chốt "chọn cái nào"

> 1 video = 1 trục so sánh = 1 kit. Router + luật chung: `~/.claude/skills/sokinl-video/SKILL.md`.
> `SK="$HOME/.claude/skills/agentvid-motion-option-compare-basic-9x16"` · `SKV="$HOME/.claude/skills/sokinl-video"`.

## Đường Hypit (engine 2 — tuỳ chọn, không thay engine gốc)

Dùng khi cần bản **sửa lại nhanh / chạy nhiều biến thể** hoặc cần caption karaoke word-level khớp audio có sẵn;
cần transition mượt thì giữ engine gốc. Đọc trước: `~/.claude/skills/sokinl-video/references/hypit-engine.md`.

- Component map cho kit này: compare-table · three-cards · big-number · hook · karaoke · outro-cta.
- Lưu ý riêng: mỗi lựa chọn 1 component riêng (không lặp cùng component — track id tĩnh).
- Quy trình: `node hypit-lab/lib/bin/generate.mjs` (SRT/words + `plan.json`) → `hypit check` → `hypit build --follow`
  → `hypit get` → `node hypit-lab/lib/bin/qc.mjs`. **qc.mjs không thay gate A/B/C** — vẫn stamp review như mục gate.
- 1 video vẫn = 1 kit = 1 look; Hypit là engine, không phải kit thứ 10.

## 1. Khi nào dùng / không dùng

- **Dùng:** 3–4 lựa chọn **cùng một trục** người xem hay lẫn (tool, phương pháp, gói cước) và cần câu trả lời "chọn cái nào, khi nào".
- **Không dùng:** so sánh 2 bên nhiều tiêu chí (→ custom "Face-off" trong `$SKV/references/format-strategy.md`), giải thích 1 chủ đề (→ `tech-brief`), hype (→ `comic-hype`).

## 2. Engine & môi trường

```bash
SK="$HOME/.claude/skills/agentvid-motion-option-compare-basic-9x16"
node "$SK/scripts/new-project.mjs" --list-voices
node -v && ffmpeg -version | head -1
$HOME/.agentvid/py/bin/python3 -c "import numpy, scipy, PIL; print('ok')"
```

## 3. Look & giới hạn

- 1 look: `crt-signal-hud` (màn hình CRT, mỗi option một màu tín hiệu giữ xuyên suốt — **màu do engine gán theo index, không set trong data**).
- Scene types: `stack · option · pick · focus · rule · teaser (bỏ được) · outro`.
- Giới hạn chữ (advisory trong `theme.json`): `name ≤12 · chip ≤19 (≤3 chip) · answer ≤28 · bullet ≤30 · kicker ≤26 · ruleLine ≤34 · alert ≤18`.
- **Ngân sách:** video ≤56 s (bed 63.49 s; drums hết ~58 s) — VI **≤190 âm tiết**, aim 46–52 s.
- Option cuối luôn là "**chỉ khi…**" (focus kicker + ≤3 bullet); pick: mỗi option 1 "chọn khi…", hàng cuối "?"; rule 2–3 dòng rule-of-thumb tự viết.
- Voice theo profile `option-compare` trong `voice-map.json` (đổi bằng `--profile`/`--voice`/`--region`); xem bảng: `new-project.mjs --list-profiles`.

### 3.1 Icon cho từng lựa chọn — bắt buộc (Iconify)

Học viên lướt video trên điện thoại và thường tắt âm thanh: mỗi option phải có **1 icon** để phân biệt bằng mắt.
Tool của workspace: `ROOT="/Users/luongthanhvanlong/Documents/VScode/Content Creater"`.

```bash
# pack sẵn cho "Which One" ứng dụng học tập (9 app, trắng, nền trong suốt 512px, license CC0)
mkdir -p assets/icons && cp "$ROOT/agentvid-kits-2026-10/icon-packs/which-one/"simple-icons-*.png assets/icons/
# app khác: tìm rồi tải theo màu brand
bash "$ROOT/tools/agentvid-icons.sh" search "<tên app>" --limit 8
bash "$ROOT/tools/agentvid-icons.sh" get simple-icons:<slug> \
  --out assets/icons --color '#ffffff' --height 512 --png
```

- Icon **trắng** trên nền CRT tối; chỉ 1 màu accent (`#ffc21a`) cho option được khuyên — không tô mỗi icon một màu.
- Tool tự ghi `assets/icons/LICENSE-MANIFEST.txt` → **giữ lại**, credit set + license trong `out/README.md`.
- Logo vẫn là nhãn hiệu của chủ sở hữu: chỉ dùng để so sánh/nhận diện, không chỉnh sửa logo, không ngụ ý tài trợ.

## 4. Pipeline

```bash
cd "<project mới>"
node "$SK/scripts/new-project.mjs" "$PWD" --language=vi [--profile=option-compare] [--voice=<tên-khác>] [--brand=brand.json]
# new-project tự copy bed 116 BPM → assets/audio/music/bgm-raw.mp3 (63.49 s)

# 1. data: facts.md (nguồn từng option) → script.json (≤190 âm tiết) → storyboard.json → cues.json
#    cues: copy data/cues.example.json, đổi scene ids; kept glitch mỗi cut + tick option; data/sfx.json = []
# 2. voice + align (1 take)
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs                   # mỗi scene ≥85%
# 3. nhạc: KHÔNG chạy generate-sfx-and-music (bed bundled + sfx-glitch/stamp/tick có sẵn)
#    copy example arrangement rồi sửa scene ids:
cp data/music-arrangement.example.json data/music-arrangement.json
node scripts/arrange-music.mjs
python scripts/verify-arrangement.py .             # lag 0 ms
# 4. timeline: duration ≤56 s; drops/kick để rỗng (kit không cần)
node scripts/build-timeline.mjs --dry              # 0 warning + all anchors spoken
node scripts/build-timeline.mjs --stems
python scripts/measure-mix-balance.py .            # 4–6 dB dưới voice (busy section)
# 5. snapshot + tự soi
node scripts/snapshot-scenes.mjs --at=0.93
# mở renders/contact-sheet.jpg: 4 option đúng thứ tự + màu theo index, chip hiện đủ, pick "?"
#   poster: chụp sau khi màu stack settle (~4.55 s) — không lấy frame đang shuffle
# 6. gate A → B → render → C
python scripts/review-motion-script.py --project .
python scripts/review-ui.py --project . --capture
python scripts/review-gate.py stamp --project . --gate A --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python scripts/review-gate.py stamp --project . --gate B --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
node scripts/render-and-verify.mjs --social --require-review
python scripts/review-gate.py stamp --project . --gate C --artifact "$PWD/renders/<slug>.mp4" --reviewer <reviewer> --author <builder> --verdict pass --notes "..." --reviewer-kind subagent
python scripts/review-gate.py status --project .
```

## 5. Đóng gói `out/`

Như playbook farm: master copy byte, social, poster (frame settle ~4.55 s), `captions.srt` (copy `$SKV/scripts/gen-srt.py` → `scripts-local/` rồi `python scripts-local/gen-srt.py .`), `qc-report.txt` (lead-qc + gates), `README.md` (spec + nguồn license từng option + reviewer).

Trước khi giao, QC phụ đề (bắt buộc PASS):

```bash
ROOT="/Users/luongthanhvanlong/Documents/VScode/Content Creater"
python3 "$ROOT/tools/srt-qc.py" out/captions.srt --video out/master-9x16.mp4
# PASS thì ghi vào qc-report.txt; WARN thì ghi lý do chấp nhận; FAIL thì sửa SRT rồi chạy lại
```

Cần sửa tay / căn chỉnh phụ đề song ngữ: **Subtitle Edit** (https://github.com/SubtitleEdit/subtitleedit, GPL-3.0,
Whisper offline) — mở `out/captions.srt`, sync lại rồi lưu đè, chạy lại `srt-qc.py`.

## 6. Lỗi hay gặp riêng kit

- **Không** chạy `generate-sfx-and-music.mjs` — kit đã có bed + 3 SFX; `data/sfx.json = []`.
- Align thấp do acronym ("CC-BY", "YT Audio") và tiểu từ cuối câu: viết acronym bằng tiếng Việt trong lời, giữ acronym trên chip/hình.
- Take dài → video vượt 56 s: rút âm tiết (bỏ "nhé", gộp câu) rồi re-voice; đừng cắt tay.
- Rule line dài hơn advisory 34 ký tự vẫn render được nếu wrap đẹp — reviewer kiểm frame (không clip/overlap) rồi ghi notes.
- Frame 85% có thể bắt chip đang reveal → snapshot 0.93 xác nhận, ghi notes; `rm -rf snapshots` trước gate B nếu report stale.
- Lỗi chung: `$SKV/references/troubleshooting.md`.

## 7. Checklist trước khi giao

- [ ] Đúng 3–4 option cùng trục; option cuối "chỉ khi…"; không absolute/quote bịa.
- [ ] Mỗi định nghĩa/giới hạn có nguồn trong `data/facts.md`.
- [ ] Màu option đúng index; poster chụp sau settle; ≤56 s; ≤190 âm tiết.
- [ ] Align ≥85%; mix 4–6 dB; gate A/B/C pass; brand SoKinL AI (hoặc brand khách).
- [ ] Mỗi option có icon trong `assets/icons/` + `LICENSE-MANIFEST.txt` được giữ lại và credit trong `out/README.md`.
- [ ] `srt-qc.py` trả **PASS** cho `out/captions.srt` (kết quả ghi trong `qc-report.txt`).
- [ ] `out/` đủ file; ghi bài học (frame nào dễ dính reveal…).

## 8. Ví dụ cấu trúc

Project mẫu: `option-compare-music-sources-9x16/`, `option-compare-editors-9x16/` — xem data + `scripts-local/gen-srt.py`; bản render cũ mang brand AgentVid, chỉ dùng tham chiếu shape.
