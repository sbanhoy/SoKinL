# Task: Dò cặp font "không AI" từ open-design, đủ dấu tiếng Việt

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=50
risk=low
approved_by=anh Long (chat 14/11/2026: "font chữ rất AI quá, https://github.com/nexu-io/open-design trong này có nhiều font phối hợp")
approved_at=2026-11-14T21:50+07:00
resource=light
subagents=yes
write_scope=brand/sokinl/font-scout/**
write_scope=tmp/open-design/**
write_scope=.agents/runs/font-scout/**
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-font-scout.py brand/sokinl/font-scout
-->

## Bối cảnh
Anh chê font video và bảng thương hiệu "rất AI" (Be Vietnam Pro + Anton). Repo https://github.com/nexu-io/open-design (Apache-2.0) có 151 bộ thiết kế trong `design-systems/<slug>/`, mỗi bộ khai font trong `tokens.css` (`--font-display`, `--font-body`, …) và `DESIGN.md`.

## Việc
1. `git clone --depth 1 https://github.com/nexu-io/open-design tmp/open-design` (chỉ đọc, không chạy code của repo, không npm install).
2. **Kiểm kê** → `brand/sokinl/font-scout/inventory.csv`: mỗi dòng 1 bộ thiết kế: `slug, display, body, mono, mood (1 câu từ DESIGN.md)`. Chia 151 bộ cho tối đa 3 subagent song song nếu muốn (mỗi subagent ghi file csv riêng `inventory-part-N.csv`, phiên chính gộp).
3. **Lọc**: font phải (a) tải được miễn phí từ nguồn chính thức (Google Fonts / repo font chính thức / thư mục `fonts/` của bộ đó) với giấy phép mở (OFL/Apache) — ghi file giấy phép; (b) **đủ dấu tiếng Việt** (kiểm bằng fontTools với chuỗi "ẮẰẲẴẶẤẦẨẪẬẾỀỂỄỆỐỒỔỖỘỚỜỞỠỢỨỪỬỮỰĐăâêôơưđịọụỹ"). Loại Inter, Be Vietnam Pro, Anton, Roboto, Arial, system-ui.
4. **Chọn 8–12 cặp** (display + body) có cá tính, hợp kênh AI/công nghệ/tài chính tiếng Việt, đa dạng (grotesk có cá tính, serif biên tập, geometric, condensed…). Ghi `pairs.json`: `[{"name","display":{"family","weight","file","license_file"},"body":{…},"source_packages":["slug",…],"mood","vi_note"}]`. Font tải về để trong `brand/sokinl/font-scout/fonts/`.
5. **`specimen.png`** (≥ 1600 px ngang, nền `paper` #F8FAFC, chữ `navy` #1F2B5B, nhấn `spark` #FFA800): mỗi cặp 1 ô gồm tên cặp, tiêu đề "Tiết kiệm token với Claude Code & DeepSeek", 1 dòng phụ đề kiểu video "Claude **phải** làm từ trên xuống dưới" (chữ đang nói màu spark), 1 đoạn thân bài 2 dòng, chữ in hoa "GIẢM GẦN 90%". Dựng bằng HTML + Chrome headless rồi chụp.
6. Tự soi `specimen.png` (đường dẫn tuyệt đối): dấu tiếng Việt có vỡ/chồng không, cặp nào trông "AI/mặc định" thì thay. Ghi `brand/sokinl/font-scout/NOTES.md`: 3 cặp em (DSH) đề xuất nhất và vì sao.

## Luật
Không sửa `brand/sokinl/brand.json` (Claude + anh chọn xong mới sửa). Không chạy script/npm của repo clone. Không tải font từ trang tổng hợp không chính thức.
