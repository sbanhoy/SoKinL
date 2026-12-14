# Task: Option Compare Pro-equivalent — 4 look mới + demo

<!-- meta
mode=accept-edits
effort=high
model=gemini-3.8-flash-high
timeout_min=60
risk=normal
approved_by=lead
approved_at=2026-10-23T13:22+07:00
write_scope=agentvid-kits-2026-10/A-pro-voice/**
write_scope=~/.claude/skills/agentvid-motion-option-compare-pro-9x16/**
qc=test -d agentvid-kits-2026-10/A-pro-voice/option-pro/skill/template
qc=test -f agentvid-kits-2026-10/A-pro-voice/option-pro/REPORT.md
qc=find agentvid-kits-2026-10/A-pro-voice/option-pro/skill/template/styles -name '*.css' | wc -l | tr -d ' ' | grep -qE '^([5-9]|[1-9][0-9])$'
qc=for s in card-table terminal-amber titanium-select industrial-panel; do ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "agentvid-kits-2026-10/A-pro-voice/option-pro/demos/$s.mp4" | grep -q '^1080,1920$' && ffprobe -v error -select_streams a:0 -show_entries stream=codec_name -of csv=p=0 "agentvid-kits-2026-10/A-pro-voice/option-pro/demos/$s.mp4" | grep -q '^aac$'; done
-->

## Mục tiêu
Build **Option Compare Pro-equivalent** (không có gói Pro official): skill mới có **5 look** = Basic `crt-signal-hud` + 4 look mới, mỗi look render được MP4 5s 1080×1920. Không sửa skill Basic.

## Input
- Basic gốc (ĐỌC, KHÔNG SỬA): `~/.claude/skills/agentvid-motion-option-compare-basic-9x16/`
- Layout map: `template/scenes/oc-core.js` (`STYLE_LAYOUT` đã có cards/select/panel)
- Brand SoKinL AI; font/safe-zone lấy từ Basic; aspect 9:16 30fps.
- Nếu tìm thấy gói Pro official trong máy thì dùng; nếu không, build equivalent và ghi rõ experimental.

## Việc phải làm
1. Copy Basic → `agentvid-kits-2026-10/A-pro-voice/option-pro/skill/`; đổi tên skill/theme; giữ scripts.
2. Thêm 4 look theo layout map: `card-table` (cards), `terminal-amber` (crt), `titanium-select` (select), `industrial-panel` (panel). Bổ sung CSS/layout còn thiếu; cập nhật `theme.json`/`new-project --style`; test scaffold 5 style.
3. Tạo demo data chung; render `demos/<style>.mp4` 5s cho 4 look mới; kiểm 1080×1920, 30fps, có audio.
4. README/SKILL: mô tả 5 look, ghi **experimental equivalent**, không claim official Pro.
5. Copy skill mới sang `~/.claude/skills/agentvid-motion-option-compare-pro-9x16/` nếu ghi được; nếu không, báo rõ trong report.

## Acceptance
- [ ] Staging skill + 4 demo MP4 + REPORT.md đúng path/QC.
- [ ] 5 style CSS; scaffold được cả 5 style; 4 demo hợp lệ.
- [ ] Không ghi ra ngoài write_scope; Basic không bị sửa.
- [ ] Report nêu: style đã làm, lệnh render, measurements, rủi ro, official/experimental.

## Ràng buộc
- Không đụng 5 kit, studio, `sokinl-ai`, COORDINATION.
- Render phải giữ `agentvid-kits-2026-10/.claims/render`; trả lock sau.
- Không fake QC; nếu fail ghi rõ.
