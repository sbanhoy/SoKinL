# Task: Phủ 41/41 kit đổi màu theo FrameJam Style (6 kit code-rendered còn lại)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-07T10:25+07:00
write_scope=sokinl-ai/app/tools/**
write_scope=tools/kit-style-coverage.mjs
qc=node --check sokinl-ai/app/tools/kit-style-inject.mjs
qc=node --check sokinl-ai/app/tools/framejam-bridge.mjs
qc=node tools/kit-style-coverage.mjs
-->

## Mục tiêu

`node tools/kit-style-coverage.mjs` in ra **41/41** và exit 0, nghĩa là cả 41 kit đổi màu khi áp một FrameJam Style, **không sửa một byte nào trong `~/.claude/skills/**`**.

## Bối cảnh đã đo (đừng đo lại từ đầu)

- 35/41 kit đã đạt: 34 kit đọc trực tiếp `var(--paper/--ink/--accent/--surface)`, 1 kit đạt nhờ alias động trong `framejam-bridge.mjs` (`collectPaletteAliases` phát `--fg: var(--ink)`…).
- 6 kit còn lại, nguồn màu thật:

| Kit | Nguồn màu |
|---|---|
| `product-promo` | 1 tệp CSS trong `~/.claude/skills/agentvid-motion-product-promo-9x16`, hex cứng |
| `footage-bum` | 2 tệp CSS trong `~/.claude/skills/sokinl-kit-footage-bum`, hex cứng |
| `saas-demo` | `theme.json` (có sẵn hệ style `ink-press`…) + HTML inline 12 mã hex |
| `property` | template chỉ có `project.json` + assets |
| `review` | `project.json`, `map.json`, `sokinl-kit.json` |
| `unboxing` | `sokinl-ai/kits/unboxing/render.mjs` |

- Luật cứng: **cấm ghi** `~/.claude/skills/**`, `agentvid-kits-2026-10/**` (làn đóng băng), `.agents/**`. Chỉ ghi `sokinl-ai/**` và `tools/**`.

## Việc phải làm

1. Tạo `sokinl-ai/app/tools/kit-style-inject.mjs`, export `injectKitStylePalette(projectDir, styleId, kitId)`. Với **bản copy project** (không phải template):
   - Có CSS: chạy lại logic của `kit-css-vars.mjs` trên CSS của project (import hàm, đừng shell ra), thêm alias đúng vai trò (`--fg/--text/--foreground→--ink`, `--bg/--page/--canvas→--paper`, `--panel/--card→--surface`, `--primary/--brand→--accent`).
   - Có `theme.json`: thêm entry `framejam-<styleId>` với `{paper, ink, accent}` lấy từ `listFramejamCatalog()`, set `"default"` trỏ entry mới, giữ nguyên entry cũ.
   - Trả `{ ok, applied: ["css"|"theme"|"alias"|"none"], notes }`.
2. Gọi `injectKitStylePalette()` ở cuối `applyFramejamStyleToProject()` trong `sokinl-ai/app/tools/framejam-bridge.mjs`, sau khi đã ghi `framejam-style.css`. Không được làm hỏng 35 kit đang chạy được: nếu project không có CSS/theme thì trả `applied: ["none"]`, không ném lỗi.
3. Viết `tools/kit-style-coverage.mjs`: import `KITS` từ `sokinl-ai/app/kits.mjs`, kiểm từng kit có ít nhất một nguồn (CSS dùng biến FrameJam · `theme.json` có entry `framejam-*` · alias bridge phát được). In `n/41` + liệt kê kit fail; exit 1 khi < 41. Kit nào không có nguồn màu đọc được thì **in rõ tên + lý do**, vẫn tính là fail.
4. Test thật: tạo 1 project tạm cho `product-promo`, `saas-demo`, `unboxing` (copy template vào `/tmp/<kit>` nếu cần), gọi `injectKitStylePalette` với 1 style tối, rồi chứng minh bằng `diff`/`jq` là file màu đã đổi. Dán lệnh + kết quả vào báo cáo.

## Quyết định đã chốt (không hỏi lại)

- Palette chỉ 3 màu gốc `paper/ink/accent`; nền card suy ra `1 -` surface như v12.2 (92% paper + 8% ink).
- Kit không có nguồn màu đọc được thì không ép, ghi rõ trong báo cáo; báo cáo phải nói thẳng kit nào **chưa** đạt để DSH xử tiếp.
- Không restart studio 4317, không render video thật (chỉ cần chứng minh file màu đổi).

## Acceptance

- `node tools/kit-style-coverage.mjs` → in `41/41`, exit 0.
- `node --check` 2 tệp pass.
- `git diff --stat` chỉ có `sokinl-ai/app/tools/**` và `tools/kit-style-coverage.mjs`.
- Báo cáo cuối nêu rõ: kit nào đạt bằng nguồn nào, kit nào fail + lý do, lệnh tái hiện.
