# Task: big-canvas mẫu — nội dung + voice + timeline + check sạch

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
approved_at=2026-10-30T12:30+07:00
write_scope=big-canvas-sample-9x16/**
qc=test -f big-canvas-sample-9x16/data/vo-lines.json
qc=test -f big-canvas-sample-9x16/assets/audio/mix.m4a
qc=cd big-canvas-sample-9x16 && node scripts/build-timeline.mjs --dry 2>&1 | grep -q "storyboard: all anchors spoken"
qc=cd big-canvas-sample-9x16 && ! (npx --yes hyperframes@0.8.75 check 2>&1 | grep -q "\[canvas\]")
-->

## Mục tiêu
Project `big-canvas-sample-9x16` (đã scaffold, kit `agentvid-motion-big-canvas-mindmap-9x16`, brand SoKinL AI, voice VieNeu Hải Đăng) có đủ nội dung tiếng Việt + voice + nhạc + timeline + `hyperframes check` **sạch cảnh báo `[canvas]`**, sẵn sàng để DSH render. **KHÔNG render, KHÔNG đụng ngoài project này.**

## Input
- Kit: `~/.claude/skills/agentvid-motion-big-canvas-mindmap-9x16` — đọc `SKILL.md` + `references/storyboard-reference.md`, `references/writing-voice.md`, `references/craft.md`, `references/pipeline.md`, `references/music-and-mix.md`, `references/review-gates.md`.
- Project: `big-canvas-sample-9x16/` (template + scripts + example data đã copy, `data/*.json` đang là ví dụ "cửa hàng online").
- Nhạc: dùng nhạc synth local — đặt `data/music-plan.json` = `{"source":"synth"}` rồi chạy `node scripts/compose-synth-music.mjs` (cần `data/vo-lines.json` trước). Không dùng API key ngoài.
- SFX: copy từ `test5-farm-market-9x16/assets/audio/sfx/*.mp3` (page, pencil, pop, swish, chime) sang `big-canvas-sample-9x16/assets/audio/sfx/` nếu cue cần.

## Nội dung video (do lead chốt — worker chỉ thi công)
- **Chủ đề**: "Một video AI gồm những gì" — bản đồ tư duy về chính quy trình làm video ngắn (đúng thật, không số liệu, không claim).
- **Hub** (root): `Một video AI` · tone ink.
- **Hook (sticky)**: ý "nhìn 30 giây thì đơn giản, bên trong là sáu lớp việc".
- **6 nhánh, đúng thứ tự này** (nhãn trên map ngắn, mỗi nhánh 2–4 phần, có icon):
  1. `Ý tưởng` — hook 3 giây, một câu chốt, người xem thấy gì trước
  2. `Kịch bản` — vài nhịp, mỗi nhịp một ý, chữ trên màn hình ít
  3. `Giọng đọc` — một người đọc suốt, tốc độ vừa, nghỉ đúng chỗ
  4. `Nhạc nền` — nền dưới giọng, tiếng động đánh nhịp
  5. `Hình` — khung 9:16, chuyển cảnh theo nhịp
  6. `Kiểm tra` — đúng khung, đúng âm lượng, không lỗi chữ
- **Recap**: camera lùi thấy cả map; sticky liệt kê đủ 6 phần đã nói; sticky chốt 1 câu takeaway (ví dụ "Sáu lớp việc, một video").
- **Độ dài mục tiêu**: 95–110 s (đo bằng voice thật, không đoán). Tốc độ VieNeu VI ~4.1 từ/giây.
- Ngôn ngữ: tiếng Việt đúng dấu, giọng người thật, không slogan/không bịa số.

## Việc phải làm
1. Đọc SKILL + references ở trên, xem kỹ `data/script.example.vi.json`, `data/storyboard.example.vi.json`, `data/cues.example.json` để đúng schema.
2. Viết lại **toàn bộ**: `data/facts.md`, `data/script.json`, `data/storyboard.json`, `data/cues.json`, `data/music-plan.json` (source synth), và cập nhật `data/timeline-config.json` khi cần. Thay hết nội dung ví dụ "cửa hàng online".
3. Chạy `node scripts/generate-voiceover.mjs` (một take, không `--per-scene`). VieNeu đã sẵn (`python scripts/setup-vieneu.py --check` = ready). Nếu script quá dài/ngắn so với 95–110 s thì sửa `data/script.json` rồi chạy lại.
4. `node scripts/compose-synth-music.mjs`; đặt `data/timeline-config.json` `duration` = voice end của scene cuối + 4 s.
5. `node scripts/build-timeline.mjs` phải in `storyboard: all anchors spoken`, 0 warning storyboard.
6. `npx --yes hyperframes@0.8.75 check`: **sửa hết mọi cảnh báo `[canvas]`** (thường là "the pen is still writing N s after the scene ends" = scene quá nhiều chữ → bớt nhánh/phần/chữ hoặc rút line). Đọc `references/storyboard-reference.md` mục bảng writing-time. Lặp đến khi không còn `[canvas]`.
7. Xem nhanh vài frame bằng `npx --yes hyperframes@0.8.75 snapshot --at <t> --describe false` để chắc mỗi cảnh không cắt chữ / không lệch khung (chỉ cần liếc contact sheet, không cần gửi ảnh về).
8. Ghi `RESULT.md` theo mẫu báo cáo dưới.

## Acceptance (đo được)
- [ ] `big-canvas-sample-9x16/data/script.json` có 8 scene (hook + 6 nhánh + recap), `outro: true` ở scene cuối; 0 chữ nào trên map mà voice không nói trong scene đó.
- [ ] `assets/audio/vo/` có đủ wav mỗi scene; `assets/audio/mix.m4a` tồn tại; voice dài 95–110 s (ghi số đo thật vào RESULT).
- [ ] `node scripts/build-timeline.mjs --dry` in `storyboard: all anchors spoken`; 0 dòng `storyboard:` / `style:` warning.
- [ ] `npx --yes hyperframes@0.8.75 check` exit 0, **không có dòng `[canvas]`**.
- [ ] Tất cả `qc=` ở meta pass.
- [ ] Không ghi file ngoài `big-canvas-sample-9x16/**` (không sửa kit, không sửa `sokinl-ai/`, không render).

## Ràng buộc
- Không render MP4 (`render-and-verify` để DSH chạy).
- Không đổi theme/style (`night-teal`), không đổi brand, không đổi voice (Hải Đăng).
- Không bịa số liệu/testimonial; mọi câu trên map phải nói trong scene của nhánh đó.
- Không in API key; không gọi mạng để tải tài nguyên ngoài npx hyperframes (đã có cache).
- Máy 16 GB: không chạy song song nhiều Chrome.

## Gợi ý kỹ thuật
- Scene id theo mẫu: `s01-hook`, `s02-…` … `s08-recap`.
- Nếu `generate-voiceover` cần align engine mà thiếu faster-whisper: dùng `data/script.json` `"align": "auto"` như mặc định; kit đã cấu hình sẵn.
- Nếu nhạc synth lệch beat, đọc `references/music-and-mix.md`; mục tiêu `musicDb` 0.5 (~4–5 dB dưới voice).

## Báo cáo cần có (RESULT.md)
- Tóm tắt 3–5 dòng; bảng 8 scene (id, số từ, voice start–end, số phần trên map).
- File đã ghi; độ dài voice đo thật (giây); số warning `[canvas]` trước/sau; lệnh QC + kết quả; rủi ro; việc tiếp theo.
