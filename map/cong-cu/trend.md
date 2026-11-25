---
loai: cong-cu
cap_nhat: 2026-11-25
nguon: hồ sơ khảo sát trend-mcp 24/11, kế hoạch v3 mục 4, kiểm Mac 25/11
chu_so_huu: chi-huy
---
# Trend

**Trạng thái: CHƯA CÓ.** Kiểm 25/11: `$WS/tools/trends/` không tồn tại. Không có MCP trend nào đã cài (PC lẫn Mac). DSH chưa từng quét trend mạng xã hội (`.agents/RND.md` dòng 33: chỉ quét GitHub Trending và paper).

## Kế hoạch (đã duyệt, chưa làm)
Tầng 1, máy, 0 token:
- DSH viết `$WS/tools/trends/pull.mjs`; launchd chạy 06:00 và 18:00.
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
