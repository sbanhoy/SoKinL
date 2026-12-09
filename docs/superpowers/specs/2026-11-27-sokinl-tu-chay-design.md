# Spec ngắn: SoKinL tự chạy 24/7

> Anh duyệt 26/11/2026 (plan v3.1). Plan đầy đủ: `docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md`.

## Vấn đề
Mọi việc vẫn đổ về anh: không có vòng quản lý tự chạy, luật bắt R3 chờ anh trong chat, và AI không nhớ, lạc đề, đọc đi đọc lại tốn token.

## Mục tiêu
- Tới 24/12: night-run chạy ổn ≥10 đêm, anh ≤4 giờ/tuần.
- Không làm trễ tập 1 kênh Kin ngày 08/12: trước 08/12 chỉ làm nền móng và chạy shadow.

## Thang người quyết
| Bậc | Ai | Làm gì | Chi phí |
|---|---|---|---|
| 0 | Tick `tools/brain/tick.mjs` (launchd 10 phút) | việc máy làm được: hàng đợi, verify, NOW.md, Telegram, đăng đến hạn | 0 token |
| 1 | DSH trực ca | chia kế hoạch ngày thành task R0–R1, phán đoán thường ngày, ≤6 lần/ngày | rẻ |
| 2 | Claude Team Opus nền (`claude -p`) | kế hoạch ngày 05:30, duyệt phiếu R2/R3a, nghiệm thu bậc 1, duyệt ký ức; lịch 6 lượt/ngày | 0$ API, quota Team |
| 3 | Fable 5.2 qua `fable-gate.mjs` | duyệt đăng, kế hoạch tuần, leo thang (≤10/tháng), kiểm toán ngày 1 | 15$ + 5$ dự phòng, trần ngày 1,5$ |
| Anh | anh Long | R3b, quay video, việc của Fable khi chạm 80% | — |

## Ranh giới
- R3a (anh im lặng = đồng ý): đăng bài khi Fable đã duyệt, xoá backup đã kiểm, restart dịch vụ, push `feat/*`.
- Fable vắng thì duyệt đăng mặc định **hoãn**. Không có kế hoạch ngày thì dùng kế hoạch hôm trước, rồi kế hoạch tuần, rồi chỉ task `M-NEN`.
- Cổng Fable cộng mức chi xấu nhất trước khi gọi; vượt trần thì không gọi, không tự thử lại.
- Khoá một file `~/.config/sokinl/secrets.env` (600), chỉ tiến trình ngoài sandbox DSH đọc; loader không bao giờ in giá trị.

## Thứ tự
P0 nền móng (27–30/11) → P1 não chung → P2 bộ não shadow (1–5/12) → P3 trực ca thật sau tập 1 (9–14/12) → P4 quyết thật (14–24/12) → P5 ECC 2.2.3.
Rủi ro lớn nhất: `claude -p` dưới launchd (P0.7) — kiểm trước khi dựng P2.
