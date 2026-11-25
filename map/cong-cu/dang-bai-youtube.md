---
loai: cong-cu
cap_nhat: 2026-11-25
nguon: kiểm Mac 25/11 ($WS/tools/youtube/*.mjs), CLAUDE.md (PC) mục cổng duyệt đăng YouTube, kế hoạch v3 mục 3.8 và 8
chu_so_huu: chi-huy
---
# Đăng bài YouTube

Luật 1: agent KHÔNG tự đăng. Đăng, public, xoá video đều là R3: chỉ anh duyệt. Agent không tự đăng FB/TikTok (kể cả đăng thử).

## File
- Thư mục: `$WS/tools/youtube/`.
- `upload.mjs`: upload qua YouTube Data API. Mặc định `unlisted`; chỉ `--public` hoặc `--privacy x` mới đổi.
- `publish-gate.mjs`: cổng duyệt theo sha256 của video.
- `run-shift.mjs`: ca đăng (launchd `com.sokinl.shift-20h`, `shift-20h-retry`, `shift-00h`, ...).
- `metrics.mjs`: kéo số liệu video và ghi vào `.agents/state/sokinl-intelligence-ledger.json`.
- Khoá OAuth: `.agents/state/youtube.env` và `.agents/state/oauth-desktop.json`. CHỨA KHOÁ, cấm đọc, chỉ ghi đường dẫn.
- Tài liệu: `README.md`, `LƯU Ý.md` cùng thư mục.

## Cổng duyệt
- Duyệt = file JSON trong `$WS/.agents/state/approvals/youtube/<sha256>.json`.
- Video render lại hay nén lại thì sha đổi, phải duyệt lại.
- Chưa duyệt: `action=awaiting-approval`, Telegram báo 1 lần lúc 20:00; chạy lại 20:30/21:30/22:30 tự đăng nếu anh duyệt kịp.
- Chỉ khi anh nói rõ trong chat, Claude chạy (DSH KHÔNG được chạy):
```bash
cd "$WS"; node tools/youtube/publish-gate.mjs approve --video <videoPath> --note "<lời anh>"
node tools/youtube/publish-gate.mjs status --video <videoPath>
node tools/youtube/publish-gate.mjs pending
```
- Từ PC: `.\tools\mac-run.ps1 -Script 'cd "$WS"; node tools/youtube/publish-gate.mjs status --video <p>'`.
- Bộ kiểm cổng: `node tools/studio-ci/checks/check-publish-gate.mjs`.

## THIẾU: nhãn AI (phải vá trước video đầu)
- `grep -c containsSyntheticMedia tools/youtube/upload.mjs` = **0** (kiểm 25/11).
- YouTube bắt buộc khai nội dung tổng hợp/AI. Kế hoạch v3: DSH vá `upload.mjs` thêm `containsSyntheticMedia` (trong `status`), Claude viết bộ kiểm trước.
- Nghiệm thu: `grep -c containsSyntheticMedia tools/youtube/upload.mjs` ≥ 1, cộng test `upload.test.mjs`. Hiện chưa nghiệm thu.
- Hiện tại `status` chỉ có `privacyStatus` và `selfDeclaredMadeForKids`.

## Số liệu kênh
- `metrics.mjs` hiện kéo view, like, comment, thời lượng (Data API). Analytics (thời lượng xem trung bình) cần scope `yt-analytics.readonly`.
- Kế hoạch: thêm CTR và retention. Chưa làm.
- Lệnh: `node tools/youtube/metrics.mjs --ids VID1,VID2 --json` (hoặc `--kit <id>`, `--playlist "..."`).

## Luật kênh (tóm tắt, nguồn: kế hoạch v3 mục 8)
- Tài khoản OAuth upload tách khỏi tài khoản sở hữu kênh.
- Đăng unlisted rồi anh bật public. Anh tự đăng FB/TikTok.
- Không tên ngân hàng, không dữ liệu khách; mỗi tập nêu giới hạn của AI.
- Một kênh, nhiều ngách, mỗi ngách một danh sách phát. Cấm clip/highlight của người khác.
- Gói đăng: 3 tiêu đề + 2 thumbnail (Test & Compare chỉ trên Studio máy tính, không áp dụng Shorts).

## Định dạng
- YouTube dài: 16:9 1920×1080, 30 fps, H.264, thumbnail 1280×720. Shorts: 9:16, tối đa 3 phút.
- Bitrate 8 Mbps và giới hạn thumbnail 2 MB: chưa xác minh trên trang hiện hành.

## Liên quan
[[kiem-chat-luong]] · [[long16]] · [[trend]]
