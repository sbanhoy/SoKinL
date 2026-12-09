# Task: Đo lõi trước khi rút `sokinl-core` (Đợt 2, chỉ ĐỌC + đo, không sửa mã sản phẩm)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026; ARCHITECTURE §3, IMPLEMENTATION_PLAN Đợt 2)
approved_at=2026-11-14T10:40+07:00
resource=light
subagents=no
write_scope=.agents/reports/claude-2026-11-14/core-audit/**
write_scope=tools/kit-matrix/**
write_scope=.agents/runs/c16-core-audit/**
qc=node tools/studio-ci/checks/check-core-audit.mjs
-->

## Mục tiêu
Đợt 2 sẽ rút một **lõi dùng chung** (`sokinl-core/`) cho các kit HyperFrames và làm **engine Motion v2** thí điểm cho `tech` + `option-compare`. Trước khi viết mã, cần 3 câu trả lời có dẫn chứng. Ma trận kit đã có: `.agents/reports/claude-2026-11-13/kit-matrix/kit-matrix.json` (14 họ script, mỗi họ 2–6 biến thể, thường 31/33 kit dùng chung 1 bản).

## Ba câu hỏi
1. **Project được tạo từ kit thế nào** (`sokinl-ai/app/projects.mjs` `createProject`, `kits.mjs` `skillDir`/`ROOT_SCRIPT_KITS`/`stepsFor`): thư mục `scripts/` của project là bản **copy**, **symlink**, hay studio chạy thẳng script của template? File nào khác được chép (index.html, scenes, css, brand…)? Lệnh bước (`node scripts/x.mjs`) chạy với cwd nào? Nếu đổi sang lõi dùng chung thì phải sửa ở đâu (file:dòng).
2. **14 họ script** (`render-and-verify, snapshot-scenes, build-timeline, timeline-config, check-storyboard, generate-voiceover, inject-timing, match-script-words, project-io, resolve-sfx-cues, schedule-voice-lines, tts-engines, vieneu-env, align-voiceover`): với mỗi họ, diff các biến thể với biến thể đông nhất, phân loại từng khác biệt: `bugfix` (sửa lỗi mà bản đông nhất thiếu), `kit-param` (khác vì đặc thù kit — nên thành tham số/cấu hình), `feature`, `cosmetic`, `drift-unknown`. Đề xuất **bản chuẩn**: lấy biến thể nào làm gốc + gộp những bugfix nào + tham số hoá những gì.
3. **Bố cục K2** cho `tech`, `option-compare`, `comic`: (a) vì sao ~45% khung dưới trống ở tech/option-compare (CSS/layout của cảnh, chiều cao nội dung, safe-area — chỉ ra file:dòng); (b) vì sao khung đầu (0–1,5 s) của comic chỉ thấy logo "SoKinL Studio" trong ô nổ mà chưa có tiêu đề/hook (thời điểm hiện chữ, cảnh cover — file:dòng). Không xem được ảnh thì đọc mã + dữ liệu mẫu, đo bằng số (top/height trong CSS, thời điểm tween).

## Đầu ra (bộ kiểm `tools/studio-ci/checks/check-core-audit.mjs` kiểm đúng cấu trúc này — đọc nó trước)
`.agents/reports/claude-2026-11-14/core-audit/core-audit.json`:
```json
{
  "createFlow": {"summary": "...", "scriptsMode": "copy|symlink|direct|mixed", "refs": ["sokinl-ai/app/projects.mjs:453", "..."]},
  "families": [{"name": "build-timeline.mjs",
                "variants": [{"sha256": "<64 hex>", "kits": ["..."], "lines": 93}],
                "diffs": [{"between": "<sha8> vs <sha8>", "class": "bugfix|kit-param|feature|cosmetic|drift-unknown", "summary": "..."}],
                "canonical": {"base": "<sha8>", "mergeNotes": "gộp bugfix X từ <sha8>; tham số hoá Y"}}],
  "k2Layout": {"tech": {"bottomEmpty": "...", "openingFrame": "...", "refs": ["<file>:<dòng>"]}, "option-compare": {...}, "comic": {...}},
  "notes": "..."
}
```
Dẫn chứng `refs` dạng `đường/dẫn:dòng` (tương đối workspace hoặc tuyệt đối) — bộ kiểm mở file kiểm dòng có thật. `core-audit.md` ≤ 150 dòng tiếng Việt: tóm tắt 3 câu trả lời + **đề xuất lộ trình rút lõi** (bước, rủi ro, cách so khớp kết quả cũ/mới).
Được viết script đo trong `tools/kit-matrix/` (vd `core-diff.mjs`) để tạo JSON; diff dài để trong file phụ trong thư mục báo cáo, không nhét vào JSON.

## Cấm
- CHỈ ĐỌC mã sản phẩm, template kit, `~/.claude/skills/**`. Không sửa gì ngoài `write_scope`. Không dựng/render, không gọi LLM ngoài phiên này, không restart.

## Acceptance
- [ ] `qc=` pass. RESULT.md ≤ 40 dòng.
