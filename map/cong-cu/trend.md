---
loai: cong-cu
cap_nhat: 2026-11-26
nguon: hồ sơ khảo sát trend-mcp 24/11, kế hoạch v3 mục 4, kiểm Mac 26/11 (commit 746d318, a8c7f95, 2565b90, f14427b)
chu_so_huu: chi-huy
---
# Trend

**Trạng thái 26/11: CHẠY TAY ĐƯỢC, CHƯA CÓ LỊCH.** `$WS/tools/trends/` có từ 26/11 (task DSH `trends-pull-2611`). Chưa có launchd, chưa vào brief 06:30. Không MCP trend nào được cài.

## Đang có (26/11)
- Lệnh: `node tools/trends/pull.mjs [--date YYYY-MM-DD] [--out <dir>] [--fixture <dir>]` → `.agents/state/trends/<ngày>.json` (schema `trends.v1`: `sources[]` + `items[]` đã gắn ngách, rank).
- 4 nguồn (lượt 26/11: 333 item): `google_trends_rss` 10 · `google_news_rss` 240 · `kworb_vn` 63 · `youtube` 20 (Data API qua OAuth có sẵn của `tools/youtube`, chỉ GET, ~201 đơn vị quota/lượt, trần 1500). Không API key mới.
- Lọc ngách ở `tools/trends/keywords.mjs` (v3, `f14427b`): `tiền` là từ yếu (`WEAK`), cần thêm từ mạnh; `AI` chỉ khớp chữ hoa; EXCLUDE thêm `trọn bộ`/`tổng tài`/`xuyên không` (phim truyện). Trên 20 video thật 26/11: giữ 16 → 12, cả 12 đúng tài chính/AI.
- Bộ kiểm có khoá: `tools/night/checks/check-trends-niche-v3.sh` + fixture đóng băng `fixtures/trends-yt-real-2026-11-26.json`. Test: `node --test tools/trends/` (16 PASS ở `build.test.mjs`).
- Đã dùng thật: dữ liệu thô G1 30/11 ở `work/2026-11-30-g1/raw/`.

## Còn thiếu so với kế hoạch
- launchd 06:00/18:00 (plist = R3, anh duyệt) và mục trend trong brief 06:30.
- Tầng 3 chấm điểm top 10 bằng DeepSeek.

## Kế hoạch gốc (đã duyệt 24/11)
Tầng 1, máy, 0 token:
- DSH viết `$WS/tools/trends/pull.mjs` (XONG 26/11); launchd chạy 06:00 và 18:00 (CHƯA).
- Ghi ra `.agents/state/trends/<ngày>.json`, `brief.mjs` kéo vào brief 06:30.
- Nguồn:
  1. Google Trends RSS VN: `https://trends.google.com/trending/rss?geo=VN`. Không cần khoá. Đã chạy thử được 24/11.
  2. YouTube Data API `videos.list?chart=mostPopular&regionCode=VN`, lọc `videoCategoryId` (28 Khoa học & Công nghệ, 27 Giáo dục, 22 People & Blogs). 1 đơn vị quota/lần. Cần API key. Kế hoạch v3 §4 ghi key đặt trong project Google Cloud upload hiện có; hồ sơ khảo sát đề nghị project TÁCH (tạo project/key mới = R3). Chưa chốt, hỏi chỉ huy trước. Lưu ý: `tools/youtube` hiện chỉ dùng OAuth, chưa có API key.
  3. kworb VN: `https://kworb.net/youtube/trending/vn.html`. Nguồn bên thứ ba, chỉ để đối chiếu, mỗi ngày 1 lần.

Tầng 2, tay (~5 phút cuối tuần):
- Anh hoặc Gemini TK-1 xem TikTok Creative Center sau khi đăng nhập TikTok for Business (tạo tài khoản = R3).
- Không đăng nhập chỉ xem được top 3 hashtag VN.

Tầng 3:
- DeepSeek chấm điểm file ngày theo bộ tiêu chí cố định, ra top 10.
- Claude đọc top 10 ở cổng G1 (Chủ nhật). Mức tốn hạn mức tuần (~1–2%): ước tính, chưa xác minh.

## CẤM
- Cào TikTok (API nội bộ `creative_radar_api`, actor Apify cào TikTok): trái điều khoản.
- Cài MCP trend bên thứ ba khi chưa được chỉ huy duyệt. Hồ sơ không khuyến nghị: vidIQ MCP (OAuth vào kênh, giá/credit chưa xác minh), TikTok for Business MCP (chỉ quảng cáo), Google Trends MCP cộng đồng (hay lỗi 429).

## Lọc đề (tiêu chí)
- Loại (theo kế hoạch §4): bóng đá, phim, nhạc/trailer có bản quyền (Content ID), vụ án, chính trị.
- Đề tài chính chỉ nhận khi giải thích được cơ chế, không khuyến nghị sản phẩm cụ thể.
- Đề xuất, chưa duyệt: video dài chỉ nhận trend sống từ 7 ngày; bản dọc bắt trend trong 48 giờ.
- Phải có góc nhìn của anh và quay được vào thứ Bảy. Không sinh hàng loạt video theo trend (luật 4, inauthentic).

## Ghi chú nguồn
- YouTube đã bỏ trang Trending từ 21/7/2025; `charts.youtube.com` chỉ có bảng nhạc.
- Số liệu mẫu 24/11 (hashtag, top kworb) chỉ là ảnh chụp một thời điểm, không dùng làm sự thật hiện tại.
- Ý nghĩa hashtag #traigiamhanhphuc: chưa xác minh.

## Nghiệm thu
- `pull.mjs` chạy launchd; brief có mục trend 3 ngày liền. Chưa nghiệm thu.

## Liên quan
[[dang-bai-youtube]] · [[kiem-chat-luong]] · [[do-thi-code]]
