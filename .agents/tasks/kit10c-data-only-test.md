# Task: Test cuối — kinetic-type bằng DỮ LIỆU trên scene tech-brief có sẵn (KHÔNG viết scene mới)

<!-- meta
mode=accept-edits
effort=high
model=deepseek/deepseek-v4-pro
timeout_min=35
risk=normal
approved_by=anh
approved_at=2026-11-01T14:45+07:00
resource=normal
depends_on=kit10b-tech-type-inherit
subagents=no
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/data/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/**
write_scope=/Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/data/**
qc=test "$(cd /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/scenes && find . -name '*.js' -print0 | sort -z | xargs -0 shasum | shasum | cut -d' ' -f1)" = "bc427e0c02ca07395d798b573c64641afde44219"
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/template/scenes/*.js | wc -l | tr -d ' ')" -eq 13
qc=test "$(cd /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-brief-9x16 && find . -type f -not -path '*/node_modules/*' -not -path './out/*' -print0 | sort -z | xargs -0 shasum | shasum | cut -d' ' -f1)" = "171095be6a93755c20813e73ecd9a2dd1ba8665a"
qc=test -f /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-datatest-10s.mp4
qc=ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-datatest-10s.mp4 | grep -q '^1080,1920,30/1$'
qc=ffprobe -v error -show_entries format=duration -of csv=p=0 /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/proof-datatest-10s.mp4 | awk '{exit !($1>=8 && $1<=14)}'
qc=test "$(ls /Users/luongthanhvanlong/.claude/skills/agentvid-motion-tech-type-9x16/out/qa-datatest/*.jpg 2>/dev/null | wc -l | tr -d ' ')" -ge 5
-->

## Mục đích của test này

4 lần trước đều thất bại ở **bố cục do worker tự viết** (3 vòng kit10, kit12, kit10b). Test này loại bỏ hoàn toàn biến đó:

- **Bố cục**: dùng **nguyên scene đã được duyệt** của tech-brief (13 file `.js`, đóng băng bằng checksum `bc427e0c…`).
- **Chỉ đổi dữ liệu**: viết `data/script.*.json` mới + chọn style, rồi render.
- Nếu ra vẫn xấu → kết luận dứt khoát: nội dung/typography ngắn không hợp khung tech-brief, đóng nhánh.

## Input

- Engine: `~/.claude/skills/agentvid-motion-tech-type-9x16/` (bản sao tech-brief, đã có 3 style: `night-teal`, `grid-whiteboard`, `paper-type`).
- Schema dữ liệu mẫu: `template/data/script.example.vi.json` (khoá `title`, `source`, `voice`, `align`, `scenes[]` với `scenes[].lines[]`).
- Scene được phép dùng (whitelist, **chỉ 4 cái này**): `tb-scene-title-stat-outro.js`, `tb-scene-segments.js`, `tb-scene-tree-stack.js`, `tb-scene-compare-bars.js`.
- Card tham chiếu nhịp (chỉ đọc, không copy code): `references/cards/*.md`.

## Việc phải làm

1. **Viết `template/data/script.kinetic-test.json`** — nội dung mẫu tiếng Việt, 1 chủ đề duy nhất, ~10 s, KHÔNG bịa số liệu (dùng số minh hoạ có nhãn hoặc số 0 đồng/10x dạng ẩn dụ, ghi rõ trong `source`):
   - `s01`: hook 1 câu ngắn (≤6 từ) — map vào `tb-scene-title-stat-outro`.
   - `s02`: 3 ý song song — map vào `tb-scene-segments`.
   - `s03`: 1 con số chủ đạo + nhãn — map vào `tb-scene-title-stat-outro` (biến thể stat).
   - `s04`: outro — logo + tagline — map vào `tb-scene-title-stat-outro` (biến thể outro).
2. **Chọn style**: thử `paper-type` trước; nếu `paper-type` không render được thì dùng `night-teal` và ghi lý do.
3. **Không sửa bất kỳ file `.js` nào** trong `template/scenes/` (checksum sẽ chứng minh). Nếu scene không nhận được dữ liệu (thiếu trường), **thêm trường vào JSON**, không sửa scene.
4. **Render**: `out/proof-datatest-10s.mp4` (1080×1920, 30 fps, 8–14 s, music-only) + 5–6 ảnh `out/qa-datatest/*.jpg`.
5. Ghi `RESULT.md` ≤ 30 dòng: scene nào dùng cho cảnh nào, dữ liệu nào phải thêm trường, ảnh nào mạnh/yếu nhất.

## Acceptance (đo được)

- [ ] 13 file scene giữ nguyên checksum `bc427e0c02ca07395d798b573c64641afde44219`.
- [ ] tech-brief vẫn nguyên (`171095be…`).
- [ ] `proof-datatest-10s.mp4` 1080×1920 @30fps, 8–14 s, không frame đen đầu/cuối.
- [ ] ≥5 ảnh `out/qa-datatest/*.jpg`.
- [ ] Data JSON mới chỉ dùng 4 scene trong whitelist.
- [ ] Không sửa `sokinl-video/`, `sokinl-ai/`, playbook (test này **không** cập nhật playbook).
- [ ] `RESULT.md` ≤ 30 dòng.

## Ràng buộc

- **Không viết scene mới. Không sửa layout.** Đây là test dữ liệu, không phải test code.
- Không thêm dependency, không đổi aspect/brand.
- Không dùng voice (music-only) để loại biến âm thanh.
- 35 phút; nếu scene tech-brief không nhận được câu ngắn và buộc phải sửa layout → **dừng**, ghi rõ scene nào cứng nhắc và tại sao (đó chính là kết quả test).

## Báo cáo cần có

- Bảng: cảnh → scene dùng → dữ liệu vào → có phải sửa gì không.
- Xác nhận 2 checksum.
- 1 câu kết luận: 10 s chữ động có sống được trong khung tech-brief không.
