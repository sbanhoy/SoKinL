# Task: Beatcut vào 3 playbook + tool hypit-render & intent "video từ SRT"

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=allow
approved_at=2026-11-01T00:30+07:00
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-comic-hype/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-tech-brief/**
write_scope=/Users/luongthanhvanlong/.claude/skills/sokinl-kit-big-canvas/**
write_scope=tools/tool-registry/**
write_scope=tools/hypit-render/**
qc=node tools/tool-registry/registry.mjs validate
qc=node --test tools/tool-registry/
qc=grep -q "beatcut" ~/.claude/skills/sokinl-kit-comic-hype/SKILL.md
qc=grep -q "beatcut" ~/.claude/skills/sokinl-kit-tech-brief/SKILL.md
qc=grep -q "beatcut" ~/.claude/skills/sokinl-kit-big-canvas/SKILL.md
qc=node -e "const r=require('./tools/tool-registry/registry.json');const t=r.tools.find(x=>x.name==='hypit-render');if(!t)process.exit(1);console.log(t.run.cmd.join(' '))"
qc=node -e "const i=require('./tools/tool-registry/intents.json');const x=i.intents.find(y=>y.id==='video-from-srt');if(!x)process.exit(1);console.log(x.steps.join('>'))"
qc=bash tools/hypit-render/render.sh --help
qc=bash tools/hypit-render/render.sh --dry-run --srt hypit-lab/wifi7/assets/captions.srt --plan hypit-lab/wifi7/plan.json --audio hypit-lab/wifi7/assets/mix.wav --out /tmp/hypit-dry
-->

## Mục tiêu
1. Chèn **bước chuẩn bị beatcut** (lưới phách) vào pipeline của 3 playbook: comic-hype, tech-brief, big-canvas.
2. Thêm tool `hypit-render` + wrapper `tools/hypit-render/render.sh` (SRT → MP4 trong 1 lệnh) vào `tools/tool-registry/registry.json`.
3. Thêm intent `video-from-srt` (alias tiếng Việt) vào `tools/tool-registry/intents.json`.

Bằng chứng đã đo trước đó (dùng trong docs): beatlock comic-hype 15s đạt `on_beat_ratio = 1.0` (5/5 cảnh khớp phách, lệch max 14,7 ms) — xem `hypit-lab/beatlock/REPORT.md`.

## Input
- `tools/beat-sync/beatcut.py` — dò BPM + sinh mốc cắt (`--min-cut`, `--fps`, `--emit-ffmpeg`). Đọc `tools/beat-sync/README.md`.
- `tools/tool-registry/{registry.json,intents.json,registry.mjs,registry.test.mjs}` — xem schema tool hiện có (`beatcut`, `probe`…).
- `hypit-lab/lib/bin/generate.mjs` — build project từ `--srt/--words --plan --audio --brand --out`. Đọc usage trong file.
- `hypit-lab/wifi7/render.sh` — mẫu dựng thật: `hypit build author.svrun` → `hypit get <buildId> --to output/hypit-raw.mp4` → `ffmpeg` encode 6.5M CBR AAC 192k; có render lock `.claims/render`.
- 3 playbook: `~/.claude/skills/sokinl-kit-{comic-hype,tech-brief,big-canvas}/SKILL.md`.

## Việc phải làm
1. **Playbook (3 file)** — thêm mục riêng ngay SAU khối "## Đường Hypit" (trước "## 1. Khi nào dùng"):
   `## Bước chuẩn bị — lưới phách (beatcut)`
   Nội dung ngắn (≤ 22 dòng/file), gồm: khi nào bắt buộc (mọi video có nhạc + ≥5 mốc cảnh/SFX), lệnh sinh lưới
   ```bash
   python3 tools/beat-sync/beatcut.py assets/audio/music/bgm-raw.mp3 --fps 30 --min-cut 1.2 > data/beatgrid.json
   ```
   luật snap (mốc cảnh/drop/SFX lệch ≤ 40 ms so với phách hoặc bội nhịp; nhạc half-time ép `--bpm` gấp đôi), cách đo
   (`python3 tools/beat-sync/beatcut.py ... --emit-ffmpeg` + đếm `on_beat_ratio` như `hypit-lab/beatlock/output/beatlock.json`),
   và câu chốt: mỗi playbook ghi rõ **ngưỡng đạt `on_beat_ratio ≥ 0,8`** trước khi sang render.
   Giọng văn khớp phần còn lại của playbook đó (tiếng Việt, ngắn, mệnh lệnh). KHÔNG đổi front matter YAML (không thêm key `updated` — sẽ làm skill bị loại khỏi catalog).
2. **`tools/hypit-render/render.sh`** (mới, bash, `set -euo pipefail`, chmod +x):
   - Args: `--srt <file>` (hoặc `--words`), `--plan <file>`, `--audio <file>`, `--out <path>`, `--brand <file>` (tuỳ chọn), `--project <dir>` (tuỳ chọn, mặc định dựng project tạm cạnh `--out`), `--dry-run`, `--help`.
   - Việc: `node hypit-lab/lib/bin/generate.mjs ... --out <project>` → copy `render.sh` mẫu? KHÔNG copy wifi7; thay vào đó gọi `hypit build` + `hypit get` + `ffmpeg` trực tiếp trong script (dùng `hypit-lab/wifi7/node_modules/.bin/hypit`, fallback `npx hypit`).
   - Bắt render lock `agentvid-kits-2026-10/.claims/render` (mkdir, trap rm như render.sh mẫu).
   - `--dry-run`: chỉ in ra các bước + đường dẫn sẽ tạo, exit 0, KHÔNG build, KHÔNG tạo file media.
   - `--help`: in usage, exit 0.
3. **registry.json**: thêm tool `hypit-render` cùng schema với tool khác (name, description tiếng Việt, lane `video`, cost 0, inputs gồm `srt|words|plan|audio|out`, outputs `video`, run.cmd gọi `bash tools/hypit-render/render.sh ...`, accept hợp lý). Không sửa/xoá tool cũ.
4. **intents.json**: thêm intent `{"id":"video-from-srt","aliases":[...tiếng Việt: "video từ srt","dựng video từ phụ đề","srt thành video","phụ đề thành video","hypit render","render từ phụ đề"],"steps":["probe","hypit-render"],"note":"..."}`. Không đổi intent cũ.
5. Cập nhật `registry.test.mjs` nếu test đang assert số lượng tool/intent cố định (giữ tổng test pass).

## Acceptance (đo được)
- [ ] 3 playbook có mục "Bước chuẩn bị — lưới phách (beatcut)" + có chữ `beatcut`; front matter YAML không đổi (so `git diff` chỉ phần thân).
- [ ] `node tools/tool-registry/registry.mjs validate` → pass; `node --test tools/tool-registry/` → pass 100%.
- [ ] `registry.json` có `hypit-render`; `intents.json` có `video-from-srt`; các tool/intent cũ giữ nguyên.
- [ ] `bash tools/hypit-render/render.sh --help` exit 0; `--dry-run` in kế hoạch, exit 0, không tạo mp4.
- [ ] Tất cả `qc=` pass; không ghi file ngoài `write_scope`.

## Ràng buộc
- Tầng skill là tầng đóng băng: **chỉ 3 file SKILL.md ở trên**, không sửa file khác trong `~/.claude/skills/**`.
- KHÔNG render video thật (không chạy `hypit build` thật, không ffmpeg encode) — chỉ dry-run.
- Không cài dependency mới; dùng node/bash có sẵn trong repo.
- Timeout 40 phút.

## Báo cáo cần có
- Tóm tắt; danh sách file đã ghi; kết quả từng `qc=`; rủi ro; việc tiếp theo (≤ 40 dòng, ghi vào RESULT của wrapper).
