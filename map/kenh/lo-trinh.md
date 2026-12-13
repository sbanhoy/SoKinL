---
loai: kenh
cap_nhat: 2026-12-10
nguon: kế hoạch SoKinL v3 §10, §11; kiểm Mac 25/11; plan sokinl-tu-chay P1.1 (cột ID, 26/11)
chu_so_huu: anh-long
---

# Lộ trình và ngưỡng đổi hướng

Dự án: **Kiếm tiền Social** (anh chốt 08/12/2026), kênh bí danh "Kin". Tên kênh chưa đổi, xem mốc `M1208-TAP1`.

Nhịp: 1 video dài + 1 bản dọc mỗi tuần. Chi tiết nhịp xem [[day-chuyen-video]].

## Mốc
| ID | Mốc | Bộ máy | Kênh |
|---|---|---|---|
| `M1208-TAP1` | **08/12** | — | Đổi tên kênh + xoá video cũ (sau xác nhận). FB Page + TikTok. F0 v6 public. **Tập 1** public |
| `M1208-O40` | **08/12** | Lô A+B dọn ổ xong (~40 GB trống), lô C theo duyệt. Job tự dọn chạy dry-run | — |
| `M1208-DRIVE` | **08/12** | RM ra khỏi bản lên Drive. Drive mount + thử khôi phục | — |
| `M1208-NHANAI` | **08/12** | Nhãn AI trong upload | — |
| `M1208-TREND` | **08/12** | Trend lên brief | — |
| `M1208-LONG16` | **08/12** | `long16` v0 qua bộ kiểm | — |
| `M1208-KALLAWAY` | **08/12** | Luồng 3 (training Kallaway) xong: bản lồng ghép anh duyệt, luật L1–L7 anh duyệt và vào skill `minimal-talking-head`, gộp luồng 3 vào skill có anh duyệt. Anh chốt 02/12 | — |
| `M2412-NIGHT10` | **24/12** | Night-run ổn ≥10 đêm (bộ não tự chạy). Không tuần nào cạn hạn mức | — |
| `M2412-4X4` | **24/12** | Nhận bàn giao minimal 15/12. `long16` v1 | 4 tập dài + 4 bản dọc |
| `M-NEN` | liên tục | Việc nền không gắn ngày: ổ luôn ≥40 GB, sao lưu, bảo mật, dọn dẹp, sửa lỗi xưởng | — |
| — | **22/02/2027** (12 tập) | Auto-build hỏng <10%. 25/25 lỗi xưởng đóng hoặc chấp nhận. Diễn tập 72 giờ | Xét ngách. Mục tiêu FB 500 follower để mở Stars |
| — | **24/05/2027** (24 tập) | Anh ≤4 giờ/tuần. Biết chi phí mỗi video | Mục tiêu fan funding YouTube (500 sub + 3.000 giờ) |

Cột ID là giá trị hợp lệ cho meta `muc_tieu_cha=` của mọi task (`.agents/task-template.md`). Kiểm: `node tools/night/checks/check-parent-goal.mjs --since <YYYY-MM-DD>`. Mốc ghi `—` chưa có ID, chưa giao task vào đó.

## Hiện trạng đo 10/12
- `M1208-TAP1` **chưa đạt**: kênh `@sbanhoy` (tên hiển thị SoKinL) có 3 sub, 4 video công khai đều là video mẫu kit, chưa có tập 1. Tập 1 chưa quay; ngày public theo ngày anh chốt. Kế hoạch: [[ke-hoach-kiem-tien-youtube]]; hồ sơ tập 1: `work/2026-12-10-kin1/JOB.md`.

## Hiện trạng so với mốc 08/12 (đo 25/11)
- Ổ trống: ~32 GiB, chưa tới 40 GB.
- `backup-drive`: tạm dừng. Sửa loại RM: chưa làm.
- `tools/vfx/long16/`: đã có v0 (`make.sh`, `loud.py` — dựng khung ngang 1920×1080 + `loudnorm`, chưa phụ đề/b-roll/cắt lặng).
- `tools/trends/pull.mjs`: đã có (kéo Google Trends RSS, Google News, Kworb, YouTube API → `.agents/state/trends/<ngày>.json`).
- `containsSyntheticMedia` trong `upload.mjs`: đã có trong mã (mặc định bật), `upload.test.mjs` 21/21 xanh, chờ chạy thật trên video đầu.
- `BRAND.md`: còn v1.1.
- AGENTS.md v3 đã áp (766f746). Result-check chạy gián tiếp qua `fallback-result.mjs` trong `run-task.sh` (kiểm 26/11).
- Kênh: chưa đổi tên. Tập 1 chưa quay. Chưa kiểm 15 kênh đối thủ.
- G1 đầu tiên: CN 30/11 (tra 15 kênh + Trends, chọn tập 1).

## Thứ tự Đợt 0 và tuần 0 (25–30/11)
- Đã làm 25/11: tạm dừng `backup-drive`, dọn lô A, xoá ComfyUI, tag `pre-reorg-20261125`, đẩy nhánh `f2696de`, AGENTS v3.
- Anh làm: cài Drive, gỡ Adobe, dọn Zalo trong app, cài macOS update, mua thiết bị, 2FA, FB Page/TikTok, chọn tên kênh + handle, xác nhận ace-step.
- DSH làm (task do Claude viết, bộ kiểm viết trước): result-check, trend pull, nhãn AI, metrics CTR/retention, job tự dọn dry-run, `long16` v0.
- DSH nghiên cứu ngách thứ hai theo đề; báo cáo ≤150 dòng có nguồn; Claude kiểm chéo, trình anh ở G1 tuần 2.

## Ngưỡng đổi hướng
- **Dừng ngay**, chuyển hẳn sang nhánh văn phòng: ngân hàng thu hẹp phạm vi cho phép, hoặc anh bị nhận ra nơi làm.
- **Tập 3:** cả 3 tập giữ chân dưới 20% thì viết lại phần mở đầu.
- **Tập 12:** CTR dưới 2% thì sửa đóng gói. Giữ chân dưới 30% thì sửa nội dung. View trung vị dưới 180 thì đổi góc.
- **Tập 24:** đổi ngách nếu dưới 300 sub, hoặc không tập nào vượt 3.000 view, hoặc dưới 500 giờ xem.
- Ngách thứ hai: đo sau 4 video, xem [[dinh-vi]].

## Ràng buộc thời gian
- Pro cá nhân hết hạn 15/12. Skill `minimal-talking-head` bàn giao 15/12. Engine Footage F1 đã gỡ 08/12/2026 (anh Long lệnh).
- 1/2/2027: YPP đổi ngưỡng cho kênh nộp mới. Xem [[kiem-tien-nen-tang]].
- Kênh còn rất nhiều việc chưa kiểm. Chưa chốt ngày public tập 1 ngoài mốc 08/12.

## Nguyên tắc
- Chưa kiểm thì ghi **chưa nghiệm thu**.
- Hạn mức Claude: tuần còn dưới 30% thì dùng Haiku/Sonnet low. Cửa sổ 5 giờ trên 80% thì hoãn workflow.
