# HANDOFF 10/12/2026: kế hoạch kiếm tiền YouTube (kênh Kin, dự án Kiếm tiền Social)

Chat gốc: `session_01PeAP36nH55kDeyhswsK7We`. Anh Long 10/12: «Ok. Bắt đầu kế hoạch kiếm tiền» (việc đã ghim 09/12).
Đầu ra là KẾ HOẠCH để anh duyệt, chưa phải sản xuất. Dùng skill `brainstorming` / `writing-plans` nếu hợp.

## Đọc trước
- `map/kenh/kiem-tien-nen-tang.md` (số 24–25/11: fan funding 500 sub + 3 video/90 ngày + 3.000 giờ/12 tháng hoặc 3 tr view Shorts/90 ngày; YPP nộp từ 1/2/2027 cần 1.000 sub + 8.000 giờ hoặc 20 tr view Shorts/90 ngày; RPM VN ~0,16 USD/1k view; năm đầu không nhận affiliate/tài trợ tài chính).
- `map/kenh/lo-trinh.md` (mốc cha), `map/kenh/dinh-vi.md` (10 tập đầu), `map/luat/noi-dung-nen-tang.md`, `map/kenh/ngan-hang-ymyl.md`.
- Memory: `dich-cuoi-la-kenh-kin.md`, `ghim-tap-trung-kiem-tien-youtube.md`, `kin2-v7-chi-training-khong-golive.md`.

## Các bước
1. **Bản gốc kế hoạch v3** ở PC `C:\Users\Long\.claude\plans\claudeteam-th-suy-ngh-polished-fox.md`: thử chép về Mac (SSH `admin-pc`, memory `lam-o-mac-mini-pc-tu-ssh.md`; 08/12 bị quá thời gian). Không được thì ghi rõ và làm tiếp, không chặn.
2. **Kiểm lại số liệu nền tảng** (ghi chú cũ 2 tuần): ngưỡng YPP/fan funding, mốc 1/2/2027, RPM VN. Mỗi số có nguồn + ngày; không có nguồn chính thức thì ghi «chưa xác minh». Cập nhật `kiem-tien-nen-tang.md`.
3. **Đo hiện trạng kênh Kin**: số video công khai, sub, giờ xem, view (tập 1 public 08/12). Lấy từ nguồn chạy lại được (YouTube Studio/API nếu có quyền); không lấy được thì hỏi anh số.
4. **Phỏng vấn anh** khi thiếu dữ kiện chặn (≤ 3 câu mỗi lượt, kèm mặc định): mục tiêu doanh thu/thời hạn, nhịp đăng anh chịu được, ngân sách (credit Flow, quota Claude), giới hạn chủ đề.
5. **Viết kế hoạch** `map/kenh/ke-hoach-kiem-tien-youtube.md` (+ map-lint):
   - Đích: mốc fan funding (500 sub, 3.000 giờ) và có kịp nộp YPP trước 1/2/2027 không; tính ngược số video, giờ xem cần/tuần, có số giả định rõ.
   - Cơ cấu nội dung: video dài (giờ xem) + Shorts (kéo sub), tỉ lệ, nhịp/tuần.
   - Dây chuyền sản xuất theo 4 agent: Opus thẩm mỹ, DSH cơ khí, Pro, Gem; mỗi video một `JOB.md`; skill nào dùng (kho `skills/`, `skills/SKILLS.md`).
   - Chỉ số theo dõi tuần + điểm dừng đổi hướng (bao lâu không đạt thì đổi).
   - Nguồn doanh thu theo thứ tự (fan funding, affiliate ngoài tài chính, quảng cáo phụ); rủi ro YMYL/chính sách.
   - Chi phí (token, credit) ước lượng.
6. Báo anh ≤ 15 dòng, chờ duyệt. Không tự đăng gì, không tiêu credit trả phí.

## Luật nhắc
Số liệu chỉ khi nguồn chạy lại được (§5). Không tự bịa luật chặn việc. WARN → ghi handoff, `send_message` chat cha, không tự mở chat. Cuối turn `bash tools/ctx-meter.sh --brief`.
