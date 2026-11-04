# BRIEF — Video D: Option compare "CapCut, Premiere, After Effects hay AI agent?"

Ngày: 2026-10-23 · Lead: `lead` · Builder: `comic-builder` · Reviewer: `gate-reviewer`
Kit: `~/.claude/skills/agentvid-motion-option-compare-basic-9x16` (v1.1.0, Basic, look `crt-signal-hud`)
Project mới: `option-compare-editors-9x16/` (chưa tồn tại)

## Sản phẩm
Video D: 1080×1920, 30 fps, **40–56 s** (aim ~46–50 s), tiếng Việt, voice VieNeu `Hải Đăng`, caption karaoke, bed bundled 116 BPM (không chạy generate-sfx-and-music; `data/sfx.json=[]`).

## Nội dung (facts duy nhất: `FACTS-option-compare-editors.md`)
4 lựa chọn, **thứ tự bắt buộc**:
1. **CAPCUT** (icon `smartphone`) — app dựng video điện thoại/máy tính; Free đủ cơ bản, Pro mở template/AI.
2. **PREMIERE** (icon `laptop`) — phần mềm dựng phim chuyên nghiệp của Adobe; timeline/audio/chỉnh màu; thuê bao.
3. **AFTER FX** (icon `sliders-horizontal`) — motion graphics + VFX; Adobe nói cắt/dựng chính vẫn là Premiere; thuê bao.
4. **AI AGENT** (icon `bot`) — nhận mô tả/bài viết → tự dựng video dọc theo template; **option cuối = "chỉ khi..."** (hàng loạt video ngắn, không sửa từng khung, chất lượng theo mẫu).
Câu chốt: "Không có công cụ nào hợp mọi việc." / "Chọn theo việc, không theo tên." / "Việc lặp lại thì giao cho agent."

## Script gợi ý (builder có thể chỉnh, phải ≤190 âm tiết & pass build-timeline)
- s01-stack: "CapCut, Premiere, After Effects, AI agent:" / "bốn cách dựng video, dễ chọn nhầm." — alert "DỄ CHỌN NHẦM" từ "nhầm".
- s02-capcut: "CapCut là app dựng video điện thoại, máy tính." / "Bản free đủ cơ bản; Pro thêm template, AI."
- s03-premiere: "Premiere là phần mềm dựng phim chuyên nghiệp của Adobe." / "Mạnh timeline, audio, chỉnh màu." / "Trả phí thuê bao."
- s04-after: "After Effects chuyên chuyển động, hiệu ứng." / "Cắt dựng chính vẫn là Premiere, theo Adobe." / "Cũng trả phí thuê bao."
- s05-ai: "AI agent nhận mô tả, tự dựng video dọc." / "Voice, phụ đề, nhạc theo mẫu." / "Không sửa từng khung như editor."
- s06-pick: "Điện thoại: CapCut." / "Video dài: Premiere." / "Hiệu ứng: After Effects." / "Còn AI agent?"
- s07-focus: "AI agent chỉ khi cần hàng loạt video ngắn." / "Cùng mẫu, nhiều chủ đề." / "Chấp nhận chất lượng theo mẫu."
- s08-rule: 2–3 dòng trong FACTS §Rule.
- s09-outro: "Lưu lại khi chọn công cụ."

> Lưu ý phát âm: tên tiếng Anh dày (CapCut, Premiere, After Effects, AI agent) → nếu align <85% hoặc ASR nghe sai, thêm `say` phiên âm tiếng Việt gọn (vd "Cáp-cắt", "Prê-mi-e", "Ép-phếch") và/hoặc rút bớt tên trong lời (giữ tên trên hình/chip). Chips/pick/rule/bullets dùng đúng FACTS (≤19/≤28/≤34/≤30 ký tự).

## Pipeline (như video C)
1. `node <skill>/scripts/new-project.mjs "<abs>/option-compare-editors-9x16" --language=vi` (style mặc định crt-signal-hud, voice Hải Đăng; bed + 3 SFX có sẵn).
2. `data/facts.md` (từ FACTS này) → `data/script.json` 9 scene (bỏ teaser, outro true) → `data/storyboard.json` (options CAPCUT/PREMIERE/AFTER FX/AI AGENT; stack items/alert; 4 option chips; pick rows, hàng 4 "?"; focus kicker "CHỈ KHI CẦN HÀNG LOẠT" + bullets; rule 2–3 dòng) → `data/cues.json` (copy example VI, đổi scene ids + stamp word "nhầm"; glitch mỗi cut, tick option scenes; bỏ cue teaser).
3. Voice 1 take + align local; patch ASR nếu cần (project-local, skill gốc không sửa). Music: `music-arrangement.json` 1 segment, `fadeOut.beat = duration×116/60 − 4`; verify-arrangement ok; `timeline-config.json` duration/kick/drops rỗng; build-timeline --dry 0 warning + all anchors spoken → --stems → measure-mix-balance busy 4–6 dB.
4. Patch project-local `scripts/review-ui.py` pin `hyperframes@0.8.75`; `rm -rf snapshots`; `snapshot-scenes --at=0.93`; mở contact sheet kiểm layout/dấu Việt/màu option.
5. Gate A report → nhắn Lead `READY A/B: option-compare-editors` (chưa stamp/render). Sau stamp A/B: `review-ui.py --capture` → `render-and-verify.mjs --social --require-review` → `READY C`. Sau stamp C: đóng gói `out/` (master copy nguyên byte, social, poster frame stack ~4.2s, captions.srt, qc-report, README) + brief.md/shotlist.md → `OPTION-COMPARE-EDITORS DONE` kèm sha + số đo.

## Tiêu chí
- 1080×1920 30fps, 40–56 s, −14 LUFS ±1, TP ≤ −1 dBTP, no black >0.2 s, mix 4–6 dB dưới voice.
- 4 option đúng thứ tự; option 4 = AI agent "chỉ khi..."; không absolute/không hứa thay thế editor; không logo bên thứ ba; không giá trên hình.
- Gate A/B/C pass bởi reviewer độc lập (`gate-reviewer`, author `comic-builder`, `--reviewer-kind subagent`); không tự stamp; đóng băng input sau stamp B.

## Ghi chú
- Đây là video demo cho cộng đồng của chủ dự án (so sánh công cụ dựng video); giọng điệu trung lập, không quảng cáo trá hình cho AgentVid — chỉ nêu AI agent đúng như tài liệu skill (mô tả → video dọc theo template, cần người duyệt).
- Không chạm project khác; không git; không restart server.
