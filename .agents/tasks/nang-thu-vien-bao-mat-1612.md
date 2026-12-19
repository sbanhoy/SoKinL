# Task: Nâng thư viện có cảnh báo bảo mật ở tools/browse-deps và skills/design-dna/scripts

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-16T14:10+07:00
map_note=khong-doi: chỉ nâng phiên bản thư viện, không đổi cách dùng
muc_tieu_cha=M-NEN
write_scope=tools/browse-deps/package.json
write_scope=tools/browse-deps/package-lock.json
write_scope=skills/design-dna/scripts/package.json
write_scope=skills/design-dna/scripts/package-lock.json
write_scope=tmp/eyes/nang-thu-vien-1612.png
qc=cd tools/browse-deps && npm audit --omit=dev --audit-level=high
qc=cd skills/design-dna/scripts && npm audit --omit=dev --audit-level=high
qc=cd skills/design-dna/scripts && npm test
qc=node tools/browse.mjs https://sbanhoy.github.io/SoKinL/ tmp/eyes/nang-thu-vien-1612.png
-->

## Mục tiêu
GitHub Dependabot báo cảnh báo bảo mật (anh Long duyệt xử lý 16/12/2026). Nâng thư viện ở đúng 2 thư mục trên tới bản hết cảnh báo mức high/critical, giữ công cụ chạy như cũ.

## Việc
1. `cd tools/browse-deps && npm audit` ghi lại số cảnh báo trước. Chạy `npm audit fix`; nếu còn high/critical thì nâng `puppeteer-core` lên bản mới nhất cùng major trước, khác major thì được, miễn `tools/browse.mjs` vẫn chạy (bước qc cuối).
2. `cd skills/design-dna/scripts && npm audit`, ghi số trước. `npm audit fix`; nếu còn thì nâng `sharp` (0.33 → bản mới nhất). `npm test` phải xanh.
3. Không sửa mã nguồn `.mjs` nào. Nâng xong mà công cụ hỏng thì hoàn lại `package.json` + lock của thư mục đó, ghi lý do, không cố vá mã.
4. Không đụng `skills/minimal-talking-head/` và `kits/` (để Claude Team xử lý riêng).

## Báo cáo
RESULT.md ≤ 20 dòng: số cảnh báo trước/sau mỗi thư mục (dán dòng cuối `npm audit`), phiên bản cũ → mới, output dòng cuối `npm test`, đường ảnh `tmp/eyes/nang-thu-vien-1612.png`.
