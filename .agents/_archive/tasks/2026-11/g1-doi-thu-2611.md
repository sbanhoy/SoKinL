# Task: G1 tập 1 kênh Kin — tra 15 kênh đối thủ + tín hiệu Google Trends, đề xuất 5 đề

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=R1
approved_by=anh
approved_at=2026-11-26T12:00+07:00
resource=normal
depends_on=
subagents=no
constitution=
write_scope=work/2026-11-30-g1/**
write_scope=.agents/runs/g1-doi-thu-2611/**
qc=bash tools/night/checks/check-g1-doi-thu.sh
-->

## Mục tiêu
Báo cáo `work/2026-11-30-g1/BAO-CAO.md` (≤150 dòng) cho họp G1 CN 30/11/2026: tra 15 kênh YouTube đối thủ/tham chiếu của kênh "Kin" (AI + tiền bạc, tiếng Việt, mặt thật), tín hiệu Google Trends, và xếp hạng 5 đề tập 1 có lý do. Mọi số liệu (sub, view, ngày) kèm URL nguồn; không kiểm được thì ghi đúng chữ "chưa kiểm". AGENTS.md §5: không bịa số.

## Đọc trước
`map/kenh/dinh-vi.md` (ngách, 10 tập đầu, điều cấm), `map/kenh/lo-trinh.md`, `map/cong-cu/trend.md`.

## Công cụ (quan trọng: KHÔNG giả định có web tool)
Chưa có bằng chứng DSH headless có công cụ web (WORKER.md không nhắc; run nghiên cứu cũ c15-research2 tìm web bằng mã `fetch` trong script). Dùng shell:
- `yt-dlp --flat-playlist --playlist-end 10 -J "https://www.youtube.com/@handle/videos"` và `yt-dlp -J --skip-download "<url video>"` lấy tiêu đề, view, ngày đăng, sub (`channel_follower_count`) công khai.
- `curl -s "https://trends.google.com/trending/rss?geo=VN"` lấy chủ đề đang lên (nguồn đã chạy thử 24/11). Không cào TikTok, không cài MCP, không đăng nhập (CẤM theo map/cong-cu/trend.md).
- Lệnh nào lỗi thì ghi "chưa kiểm" cho số đó và ghi vào Lệch spec, không đoán.
- Lưu dữ liệu thô vào `work/2026-11-30-g1/raw/`.

## Việc phải làm
1. Chọn 15 kênh: đủ nhóm kênh ngân hàng/ví, báo tài chính, người làm AI + tiền bạc tiếng Việt, kênh AI chung, vài kênh tham chiếu quốc tế. Mỗi kênh 1 dòng: tên, URL kênh, sub, 2 video gần nhất kèm view + ngày + URL, nhận xét 1 câu (gồm khoảng trống Kin chen được).
2. Mục Google Trends: tối đa 20 từ khoá/chủ đề liên quan (vay, lãi, nợ xấu CIC, thẻ tín dụng, deepfake ngân hàng, AI...), mỗi mục kèm nguồn và ngày lấy; thiếu thì "chưa kiểm".
3. Mục "5 đề tập 1": xếp hạng 1-5, mỗi đề có lý do + nguồn tín hiệu. Phải tôn trọng điều cấm trong dinh-vi.md (không tên ngân hàng, không khuyên sản phẩm, không TTS, không đọc lại tin người khác) và quay được thứ Bảy.
4. Mục "Lệch spec" (ghi `không` nếu không lệch).
5. Ghi RESULT.json theo hợp đồng (AGENTS.md §10).

## Acceptance (đo được)
- [ ] `work/2026-11-30-g1/BAO-CAO.md` tồn tại, ≤150 dòng, ≥15 kênh
- [ ] Mọi dòng có số liệu có URL `https://` hoặc "chưa kiểm"
- [ ] Đúng 1 mục "5 đề tập 1" với 5 đề; có mục "Lệch spec"
- [ ] `qc=` xanh; không ghi ngoài `write_scope`

## Ràng buộc
- Không ghi `tools/night/checks/**`. Không đăng bài, không chi tiền, không đăng nhập.
- Điều kiện dừng: sau 40 phút hoặc đủ báo cáo thì dừng; lỗi mạng kéo dài thì nộp bản có "chưa kiểm" + `status=blocked` nếu <15 kênh.

## Lệch spec
Liệt kê mọi chỗ làm khác spec; không lệch thì ghi `không`.

## Ghi chú quản lý (đã thử 26/11)
- macOS không có lệnh `timeout`; dùng `perl -e 'alarm 90; exec @ARGV' <lệnh>`.
- Lệnh đã chạy được: `yt-dlp --skip-download --playlist-items 1 --print '%(channel_follower_count)s|%(view_count)s|%(upload_date)s' "https://www.youtube.com/@<handle>/videos"` (WARNING thiếu JS runtime bỏ qua được).
