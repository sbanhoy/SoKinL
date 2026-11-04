# Task: Đại tu giao diện Studio + Flow — hết "cảm giác AI", thành sản phẩm thật

<!-- meta
mode=accept-edits
effort=high
qoder_model=DeepSeek-Flash
qoder_max_turns=200
timeout_min=55
risk=normal
approved_by=anh
approved_at=2026-10-27T10:55+07:00
resource=normal
subagents=no
write_scope=sokinl-ai/web/**
write_scope=sokinl-ai-flow/web/**
write_scope=.agents/reviews/**
qc=node --check sokinl-ai-flow/app/server.mjs
qc=test -f .agents/reviews/ui-after-editor-home.png
qc=test -f .agents/reviews/ui-after-editor-wizard.png
qc=test -f .agents/reviews/ui-after-flow-home.png
qc=grep -q ":root" sokinl-ai/web/style.css
qc=grep -q "font-family" sokinl-ai/web/style.css
qc=grep -q ":root\|--" sokinl-ai-flow/web/style.css
qc=PORT=4395 node sokinl-ai/app/server.mjs >/tmp/ui4395.log 2>&1 & p=$!; sleep 2; c=$(curl -s -m 5 -o /dev/null -w '%{http_code}' http://127.0.0.1:4395/login); kill $p 2>/dev/null; [ "$c" = "200" ] && echo "studio boot OK"
-->

## Mục tiêu

Anh Long nhận xét: **"giao diện vẫn rất AI"**. Đại tu UI/UX 2 app đang live (`sokinl-ai` = editor `https://editor.kimminso.com`, `sokinl-ai-flow` = `https://flow.kimminso.com`) để trông như **sản phẩm studio chuyên nghiệp của một công ty thật** (editorial, tối giản, đáng tin), không phải landing page AI-generic.

## Chỉ dấu "giao diện AI" cần loại bỏ (đọc code để thấy)

- Gradient tím/xanh kiểu AI, glassmorphism, glow/shadow màu mè, emoji rải rác, icon vô nghĩa.
- Heading marketing sáo ("Siêu năng lực AI", "Powered by..."): copy phải cụ thể, nghiệp vụ, tiếng Việt tự nhiên.
- Layout một cột dài, card bo tròn quá mức, mật độ thông tin thấp, không có system design tokens.
- Typography mặc định (system-ui) thiếu phân cấp, số liệu/label lẫn lộn.

## Hướng thiết kế (bắt buộc làm thành design tokens dùng chung)

1. Đọc `sokinl-brand/README.md` + `sokinl-brand/brand.default.json` (+ `assets/`) để lấy màu/font/logo chuẩn SoKinL AI; nếu brand chưa đủ, chọn palette trung tính kiểu editorial (giấy trắng/đen than + 1 accent đậm), font: 1 serif cho tiêu đề + 1 sans cho UI (dùng font hệ thống hoặc font có sẵn, KHÔNG tải mạng nếu không cần).
2. Tạo `:root` design tokens (màu, spacing 4/8, radius nhỏ 4–8px, type scale 12/14/16/20/28/40, shadow tối giản, border 1px) — áp cho cả 2 app, cùng ngôn ngữ thị giác.
3. Dựng lại các màn chính theo bố cục chuyên nghiệp:
   - Studio: trang chủ/landing (giới thiệu sản phẩm + 3 bước bắt đầu + danh sách project), wizard chọn kit (8 kit chia nhóm rõ, card kiểu editorial có thumbnail/typographic preview, không emoji), trang project (cột trái điều hướng bước, cột phải nội dung; trạng thái/gate rõ), trang advanced giữ chức năng.
   - Flow: landing + trang project 6 bước (Brief → Storyboard → Hero → Batch → QC → Master) dạng stepper chuyên nghiệp, banner auth-gate rõ, bảng credit/estimate gọn.
4. Giữ nguyên **toàn bộ chức năng + id/class hook JS** hiện có; nếu phải đổi cấu trúc DOM thì cập nhật JS tương ứng, không làm vỡ luồng tạo project/chạy job/upload.
5. Chụp ảnh so sánh: dùng Playwright có sẵn trong skill `~/.claude/skills/ui-demo` (hoặc `npx playwright` nếu có) chụp local (không cần đăng nhập nếu trang public; với trang cần passcode dùng `?token=` lấy từ file `.access-token` nhưng **không in token ra log/báo cáo**) → lưu:
   - `.agents/reviews/ui-after-editor-home.png`, `ui-after-editor-wizard.png`, `ui-after-flow-home.png` (1440×900, PNG).
   - Nếu Playwright không chạy được: dùng `screencapture` sau khi mở Chrome headless? Không được thì ghi rõ "chưa chụp được" + vẫn phải có 2 ảnh đầu — đây là qc bắt buộc, nên ưu tiên làm Playwright chạy (không cần cài package nếu skill ui-demo có sẵn node_modules; kiểm tra trước).
6. Test local cổng **4395** (studio) và **4396** (flow): `/login` 200, trang chủ authed 200, wizard render; kill pid. Không restart 4317/4318 live.
7. Ghi ngắn `.agents/reviews/UI-REVIEW.md`: trước/sau, tokens, ảnh, việc còn lại.

## Acceptance

- [ ] Tất cả `qc=` pass (gồm 3 ảnh PNG tồn tại).
- [ ] 2 app dùng chung design tokens; không còn gradient tím/glass/glow; copy không sáo rỗng; phân cấp typography rõ.
- [ ] Chức năng cũ không hỏng: picker 8 kit + flow, trang project, `/api/kits` vẫn 8, flow project pages 200.
- [ ] Không sửa `sokinl-ai/app/**`, `sokinl-ai-flow/app/**` (chỉ web/ + thêm file hook nếu bắt buộc — nếu bắt buộc sửa app thì ghi lý do trong báo cáo), không đụng `~/.claude/skills/**`, không in secret.
- [ ] Báo cáo JSON + ảnh chụp minh chứng.

## Ràng buộc

- Không thêm framework/CSS ngoài (không Tailwind/Bootstrap), giữ vanilla HTML/CSS/JS hiện có.
- Không phá responsive mobile (>=390px) và desktop 1440px.
- Không dùng asset không rõ license; ưu tiên CSS thuần.
