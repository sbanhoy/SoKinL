# BRIEF — Video C: Option compare "4 nguồn nhạc/SFX free hay bị lẫn"

Ngày: 2026-10-22 · Lead: `lead` · Builder: `comic-builder` (dùng lại kinh nghiệm motion kit) · Reviewer: `gate-reviewer`

## Kit mới (đã cài)
`~/.claude/skills/agentvid-motion-option-compare-basic-9x16` (v1.1.0, Basic edition, look `crt-signal-hud`).
Môi trường: Node v26, FFmpeg 9, `npx hyperframes@0.8.75` (Chrome cache), Python `$HOME/.agentvid/py/bin/python3`, VieNeu env. **Không cần API key, không cần audio-smith**: kit có sẵn bed 116 BPM (63.49 s, `template/assets/audio/music/bgm-default-a.mp3`) + 3 SFX `sfx-glitch/stamp/tick`; `data/sfx.json` để rỗng, **bỏ qua bước generate-sfx-and-music**.

## Sản phẩm
Project mới: `option-compare-music-sources-9x16/` (chưa tồn tại).
Video C: 1080×1920, 30 fps, **40–56 s** (aim ~46–50 s), tiếng Việt, look CRT signal HUD, voice VieNeu `Hải Đăng`, caption karaoke, bundled bed.

Nội dung: so sánh **4 nguồn nhạc/SFX free người làm video hay lẫn**:
1. PIXABAY — nguồn: FACTS-option-compare-music-sources.md
2. MIXKIT
3. YT AUDIO (YouTube Audio Library)
4. **FREESOUND** — option cuối = "chỉ khi..." (chỉ khi cần SFX lẻ + chịu đọc license từng file)
Câu chốt: "Miễn phí không có nghĩa là dùng được mọi nơi — đọc giấy phép từng bài trước khi xuất."
Không absolute ("tốt nhất/nhanh nhất/an toàn 100%"), không hứa hết bị gậy, không brand logo bên thứ ba (tên trong option list là text, hợp lệ vì video nói về các nguồn này).

## Pipeline (theo SKILL.md + references/pipeline.md)
0. Đọc `SKILL.md`, `references/storyboard-reference.md`, `references/pipeline.md`, `references/music-and-mix.md`, `references/review-gates.md`.
1. `node ~/.claude/skills/agentvid-motion-option-compare-basic-9x16/scripts/new-project.mjs "<abs>/option-compare-music-sources-9x16" --language=vi`
   (expect: style crt-signal-hud, voice vieneu/Hải Đăng, brand AgentVid; bed copy sẵn `assets/audio/music/bgm-raw.mp3` + 3 SFX).
2. `data/facts.md` (copy từ FACTS-option-compare-music-sources.md, kèm nguồn + ngày đọc) → `data/script.json` (8 scene: stack + 4 option + pick + focus + rule + outro, **bỏ teaser** cho ngắn; ≤190 âm tiết VI; dòng ≤18 âm tiết; `outro: true` scene cuối).
3. `data/storyboard.json` đúng reference: `topic`, `options` (4 item name/icon), scenes stack/option/pick/focus/rule/outro; anchors trỏ đúng từ voice nói. `data/cues.json`: copy example VI rồi đổi scene ids + stamp word ("nhầm"), giữ `sfx-glitch` mỗi cut + `sfx-tick` ở option scenes; **bỏ cue teaser**.
4. Voice: `node scripts/generate-voiceover.mjs` (1 take VieNeu) → `node scripts/align-voiceover.mjs` (local whisper; nếu gặp hallucination take dài như video A, dùng lại patch project copy `scripts/lib/recognise-words.mjs` từ `comic-hype-free-music-sfx-9x16/scripts/lib/recognise-words.mjs` — skill gốc không sửa).
5. Music: `data/music-arrangement.json` một segment `to:[0,N]`, `fadeOut.beat = duration×116/60 − 4`; `python scripts/verify-arrangement.py .` ok. `data/timeline-config.json`: `duration` = video length, `kick`/`drops` rỗng, `musicDb` chỉnh theo measure.
6. `node scripts/build-timeline.mjs --dry` (0 warning, "all anchors spoken") → `--stems` → `python scripts/measure-mix-balance.py .` (nhạc **4–6 dB dưới voice**; chỉnh musicDb).
7. **Patch project-local `scripts/review-ui.py`**: pin `npx --yes hyperframes@0.8.75` (bản latest ghi snapshot vào `.hyperframes/artifacts/` nên gate B không thấy frame) — giống video A; ghi chú trong docstring.
8. `rm -rf snapshots` rồi `node scripts/snapshot-scenes.mjs --at=0.93` → mở `renders/contact-sheet.jpg` bằng read_image: tên option nằm gọn cột/sliver, không chữ ở caption band, dấu Việt nguyên vẹn, cùng option cùng màu, chips/rows đọc được.
9. Gate A: `python3 scripts/review-motion-script.py --project .` → nhắn Lead `READY A/B: option-compare`. **Không tự stamp, không render** trước stamp A+B.
10. Sau stamp: `python3 scripts/review-ui.py --project . --capture` (mở `review/ui-contact-sheet.jpg` + snapshots), rồi `node scripts/render-and-verify.mjs --social --require-review` → báo `READY C`.
11. Sau stamp C: đóng gói `out/`: master-9x16.mp4 = copy nguyên byte `renders/<slug>.mp4`, master-9x16-social.mp4, poster.jpg (frame stack hook ~1.2 s), captions.srt từ `data/timeline.json`, qc-report.txt (probe/LUFS/TP/black/gates/mix), README.md; project root có brief.md + shotlist.md.

## Tiêu chí gate/QC
- `render-and-verify` all ok: 1080×1920, 30 fps, 40–56 s, −14 LUFS ±1, TP ≤ −1 dBTP, no black >0.2 s.
- Mix 4–6 dB dưới voice; last word ≤54 s.
- Mọi claim trên hình có trong `data/facts.md` (kèm nguồn + ngày); không absolute; đúng 4 option, option 4 là "chỉ khi...".
- Reviewer độc lập stamp A/B/C (reviewer `gate-reviewer`, author `comic-builder`, `--reviewer-kind subagent`); builder không tự stamp.

## Báo cáo
Nhắn `lead`: `READY A/B` → (sau stamp) render → `READY C` → `OPTION-COMPARE DONE` kèm path, duration, LUFS/TP, gates, sha `out/master-9x16.mp4`. Không bịa "xong" khi thiếu file/gate.
