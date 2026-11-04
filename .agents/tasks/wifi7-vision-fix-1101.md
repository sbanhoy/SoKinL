# Task: Sửa 3 lỗi vision của bản 86s (wifi7 · Hypit)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=35
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-11-01T00:30+07:00
write_scope=hypit-lab/wifi7/plan.json
write_scope=hypit-lab/wifi7/style.svs
write_scope=hypit-lab/wifi7/packages/**
qc=node -e "JSON.parse(require('fs').readFileSync('hypit-lab/wifi7/plan.json','utf8'));console.log('plan ok')"
qc=node -e "const p=require('./hypit-lab/wifi7/plan.json');const s=p.scenes.find(x=>x.id==='s07-limit');const n=(s.props.sub||'').length+(s.props.example||'').length;if(n>115)process.exit(1);console.log('s07 chars='+n)"
qc=! grep -rq "Math.round(val6" hypit-lab/wifi7/packages/bar-compare/src hypit-lab/wifi7/packages/bar-compare/dist
qc=grep -q "toFixed(1)" hypit-lab/wifi7/packages/bar-compare/src/render.ts
qc=grep -q "toFixed(1)" hypit-lab/wifi7/packages/bar-compare/dist/render.js
qc=node -e "const fs=require('fs');const a=fs.readFileSync('hypit-lab/wifi7/packages/karaoke/src/render.ts','utf8');const b=fs.readFileSync('hypit-lab/wifi7/packages/karaoke/dist/render.js','utf8');const f=s=>+(s.match(/font-size:\s*(\d+)px/)||[0,0])[1];if(f(a)<60||f(b)<60)process.exit(1);console.log('karaoke font='+f(a)+'/'+f(b))"
qc=! grep -rn "10 Gbps\|10Gbps" hypit-lab/wifi7/plan.json hypit-lab/wifi7/packages/*/src hypit-lab/wifi7/packages/*/dist
-->

## Mục tiêu
Sửa đúng 3 lỗi vision của `hypit-lab/wifi7/output/final-86s.mp4` (nguồn: `hypit-lab/wifi7/plan.json` + `packages/*`):
1. **Chữ phụ (phụ đề karaoke) quá nhỏ** → tăng cỡ, vẫn nằm trong `caption-frame` (top 1500 → bottom 1780, rộng 1000px).
2. **Số lệch 9,6 vs 10 Gbps** → hiện "10 Gbps" ở cảnh bar-compare trong khi thoại và cảnh khác nói 9,6.
3. **Cảnh cảnh báo (s07-limit) quá nhiều chữ** → cắt còn 1 ý + 1 ví dụ ngắn.

KHÔNG render video (DSH tự render sau). Chỉ sửa nguồn + verify tĩnh.

## Input / bối cảnh
- Project Hypit: `hypit-lab/wifi7/` (`plan.json` 10 scene, `author.svml`, `style.svs`, `packages/*` = component `@sokinl/*`).
- Mỗi package có `src/*.ts` (nguồn) và `dist/*.js` (bản runtime thật được nhúng vào build — **không minify**). Sửa **cả hai** cho khớp.
- Lỗi số: `packages/bar-compare/dist/render.js` có `num6.textContent = Math.round(val6 * easeOutCubic(pFill6)) + unit;` với `val6 = 9.6` → `Math.round(9.6) = 10` ⇒ chữ hiện "10Gbps". Ngoài ra đang thiếu dấu cách trước đơn vị ("9,6Gbps").
- Karaoke: `packages/karaoke/{src,dist}/` đang `font-size: 52px` (dòng ~103 trong `src/render.ts`).

## Việc phải làm
1. **Karaoke (`packages/karaoke`)**: `font-size` 52px → **62px** (cả `src/render.ts` và `dist/render.js`); giữ nguyên màu/highlight/glow và logic word-level. Nếu chữ 3 từ dài tràn khung 1000px thì giảm letter-spacing hoặc padding, **không** vượt quá 64px và không đổi `caption-frame` trong `author.svml`.
2. **Bar-compare (`packages/bar-compare`)**: thay đếm số bằng format có 1 chữ số thập phân kiểu Việt:
   ```js
   const fmt = (v) => (Number.isInteger(v) ? String(v) : v.toFixed(1).replace('.', ',')) + ' ' + unit;
   ```
   Cuối animation phải hiện đúng `9,6 Gbps` và `23 Gbps` (dấu cách trước đơn vị). Sửa cả `src/render.ts` và `dist/render.js`. Kiểm tra `compare-table`/các component khác xem có chỗ nào in `9.6`/`10` sai định dạng thì sửa tương tự.
3. **Chữ phụ trong scene**: tăng nhẹ (2–4px) cỡ chữ phụ ở `.sub`, `.bar-note`, `.step-desc`, `.c*Desc`, `.hl-desc` trong `packages/{bar-compare,compare-table,flow-steps,three-cards,proof-card,verdict-stat}` — mục tiêu đọc được ở 1080×1920 trên điện thoại; **không** to hơn tiêu đề chính, không tràn khung.
4. **s07-limit (`plan.json`)**: viết lại `sub` ≤ 58 ký tự và `example` ≤ 52 ký tự, tổng 2 trường ≤ 110 ký tự, giữ đúng sự thật: gói cước nhà bao nhiêu thì tốc độ ra Internet vẫn bấy nhiêu, không tự thành 23 Gbps. Giữ nguyên `badge`/`bigWord`/`verdict` nếu không cần; tiếng Việt đúng dấu.
5. Không đổi timeline (`start`/`end`/`duration`), không đổi `assets/captions.srt`, không đổi `author.svml`, không đụng `output/`.

## Acceptance (đo được)
- [ ] `plan.json` parse được; `s07-limit` tổng `sub`+`example` ≤ 115 ký tự.
- [ ] Không còn `Math.round(val6` / `Math.round(val7`; có `toFixed(1)` + `.replace('.', ',')` trong cả `src` và `dist` của bar-compare.
- [ ] `karaoke` font-size ≥ 60px ở cả `src` và `dist`.
- [ ] Không còn chuỗi `10 Gbps` / `10Gbps` trong `plan.json` và `packages/*/{src,dist}`.
- [ ] Tất cả `qc=` pass; không ghi file ngoài `write_scope`; `output/` không bị sửa (mtime giữ nguyên).

## Ràng buộc
- **CẤM chạy render**: không `bash render.sh`, không `hypit build`, không ffmpeg encode (DSH render sau, có render lock).
- Không cài package mới, không `npm i`, không sửa `node_modules`.
- Không sửa `~/.claude/skills/**`, không sửa project khác trong `hypit-lab/`.
- Timeout 35 phút.

## Báo cáo cần có
- Bảng 3 lỗi → file:dòng đã sửa → cách verify (lệnh + output thật). Tối đa 40 dòng.
