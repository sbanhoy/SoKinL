# Task: Rút lõi pipeline dùng chung `sokinl-core/pipeline` + công cụ so khớp cũ/mới (Đợt 2B, bước 1)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026; ARCHITECTURE §3, báo cáo đo lõi c16-core-audit)
approved_at=2026-11-14T15:40+07:00
resource=light
subagents=no
write_scope=sokinl-core/**
write_scope=tools/core/**
write_scope=.agents/runs/c17-core-extract/**
qc=node tools/studio-ci/checks/check-core.mjs
qc=node --test tools/core/
-->

## Bối cảnh
Đọc trước: `.agents/reports/claude-2026-11-14/core-audit/core-audit.md` + `core-audit.json` (bản chuẩn + bugfix cần gộp cho 14 họ script). Project được tạo bằng cách **COPY** `scripts/` từ template kit; lệnh bước chạy với cwd = thư mục project (`jobs.mjs:796`). Task này CHỈ tạo lõi + công cụ so khớp; **chưa** nối vào studio (task sau), không sửa template kit (`~/.claude/skills/**` là tầng đóng băng, chỉ đọc).

## Việc phải làm
1. `sokinl-core/pipeline/scripts/`: 14 họ (`render-and-verify, snapshot-scenes, build-timeline, timeline-config, check-storyboard, generate-voiceover, inject-timing, match-script-words, project-io, resolve-sfx-cues, schedule-voice-lines, tts-engines, vieneu-env, align-voiceover` `.mjs`) lấy **đúng bản chuẩn** (`canonical.base`) trong báo cáo, chuẩn hoá LF, + mọi file mà chúng import tương đối (`./lib/...`, …) để lõi tự đủ. Gộp các bugfix/tham số hoá báo cáo liệt kê (`--music-only`, `override`, `spokenText` nhận string, `resolve-sfx-cues --lenient`, đường dẫn tương đối render-report…). Mỗi họ có gộp → `sokinl-core/pipeline/merges/<tên>.diff` (diff so với bản chuẩn). KHÔNG đổi tên file, KHÔNG đổi CLI/đường dẫn import (để project hiện có chạy được).
2. `sokinl-core/pipeline/MANIFEST.json`: `{"version":"1","files":[{"name","baseSha":"<sha256 bản chuẩn>","sha":"<sha256 file lõi>","merged":["..."],"mergeNotes":"...","from":"<thư mục kit đã lấy bản chuẩn>"}]}`.
3. `tools/core/golden.mjs --project <dir> --kit <id> [--json <file>|-]`: chép project vào 2 thư mục tạm (A giữ `scripts/` của project, B thay các file thuộc MANIFEST bằng bản lõi), chạy ở cả hai các bước **không gọi TTS/whisper/render/LLM** (tối thiểu `build-timeline` và `check-storyboard`; thêm bước khác nếu chạy được offline), rồi so đầu ra (`data/timeline.json`, `data/voice-lines.json` nếu có, file timeline/caption sinh ra, mã thoát + cảnh báo của check-storyboard). Chuẩn hoá trường thời điểm/đường dẫn tuyệt đối trước khi so; số thời lượng lệch ≤ 0,05 s coi là khớp. In JSON `{project, kit, match, files:[{file, status:"khop"|"lech"|"thieu", detail}]}`; exit 0 khi khớp, 1 khi lệch, 2 khi không chạy được. **Không bao giờ ghi vào project gốc.** Test `tools/core/*.test.mjs` (node --test) cho phần so/chuẩn hoá.
4. `sokinl-core/pipeline/GOLDEN.json`: `{"projects":[{"dir","kit","expected"}]}` — chọn ≥ 4 project có sẵn trong workspace (đủ `data/` + audio giọng/align) thuộc ≥ 3 kit, ưu tiên `tech`, `option-compare`, `comic`, `farm`, `kids-story`. Project nào lệch thì `expected` giải thích VÌ SAO lệch (vd "farm dùng build-timeline cũ thiếu V5 fix 05/11 — lõi nới duration") — Claude sẽ duyệt từng giải thích.
5. `sokinl-core/README.md` ≤ 40 dòng: lõi là gì, cách so khớp, cách thêm bugfix (sửa ở lõi, không sửa từng kit).

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa `sokinl-ai/**`, template kit, project có sẵn. Không render, không gọi LLM, không TTS. Không restart.
- Phiên trước bị ngắt khi soạn module lớn: ghi file ngay từng phần, đừng phân tích dài trong đầu.

## Acceptance
- [ ] 2 lệnh `qc=` pass (bộ kiểm của Claude tự băm lại bản chuẩn và chạy golden, kiểm project gốc không bị đổi).
- [ ] RESULT.md ≤ 40 dòng: bảng golden (project · kit · khớp/lệch · lý do).
