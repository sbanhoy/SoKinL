# Task: Dựng VPS Oracle Always Free (ARM) dự phòng

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R3
approved_by=anh-long
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-13T09:00+07:00
map_note=map/cong-cu/vps-oracle.md (tạo mới, ghi Tenancy/IP, KHÔNG ghi khoá)
muc_tieu_cha=M-NEN
write_scope=work/2026-12-13-oracle-vps/**
qc=test -f work/2026-12-13-oracle-vps/RESULT.md
qc=git check-ignore -q work/2026-12-13-oracle-vps/secret
-->

## Mục tiêu
Có 1 VM Oracle Cloud Always Free ARM (Ubuntu 24.04 Minimal aarch64) trên tài khoản longkin93@gmail.com, Home Region Singapore, SSH được từ Mac mini. Anh Long tự nhập thẻ và OTP ngân hàng.

## Input
- Email: longkin93@gmail.com. Tên: LUONG THANH VAN LONG. SĐT: 0933522175. Địa chỉ khớp sao kê thẻ (hỏi anh nếu chưa có trong file nào của workspace).
- Trình duyệt: `node tools/browse.mjs` (ảnh vào `tmp/eyes/`). Tắt VPN/Proxy.

## Việc phải làm
1. Kiểm quyền trình duyệt trước. Không chạy được GUI thì ghi `RESULT.md` = blocked + lý do, DỪNG, không nhờ anh bấm.
2. Đối chiếu trên trang Oracle chính thức hạn mức Always Free A1 hiện hành (phiếu ghi 2 OCPU/12 GB, boot 47 GB, chưa kiểm chứng). Ghi số thật + link nguồn vào RESULT.md; dùng mức tối đa thật.
3. Đăng nhập cloud.oracle.com; nếu đã có Tenancy thì sang bước 5. Chưa có: đăng ký mới (cửa sổ ẩn danh), Home Region Singapore. Mã OTP email: lấy từ hộp longkin93@gmail.com chỉ khi đã đăng nhập sẵn trong trình duyệt; không có thì dừng báo anh.
4. **ĐIỂM DỪNG anh:** tới bước thẻ tín dụng và OTP ngân hàng thì ghi `RESULT.md` = cho-anh, dừng. Không nhập thẻ, không đọc/in số thẻ.
5. Compute → Instances → Create: Ubuntu 24.04 Minimal aarch64, VM.Standard.A1.Flex (mức tối đa thật ở bước 2), public IPv4. Out of host capacity: thử AD-1/2/3, rồi hạ cấu hình.
6. Generate key pair, lưu `.key` vào `work/2026-12-13-oracle-vps/secret/` (đã git-ignore), chmod 400. Không in nội dung khoá.
7. Security List: SSH 22 chỉ cho IP nhà của anh (hoặc Tailscale); KHÔNG mở 80/443 khi chưa có service chạy.
8. SSH thử vào VM, chạy `uname -m` và `free -h`, chép kết quả.

## Cấm
- Không cài giả tải để né chính sách idle của Oracle (rủi ro khoá tài khoản). Chống thu hồi bằng một job thật, anh quyết sau.
- Không in khoá, thẻ, OTP vào log hay RESULT.

## Acceptance (đo được)
- [ ] RESULT.md: trạng thái (xong / cho-anh / blocked), Tenancy, IPv4, đường dẫn `.key`, lệnh `ssh -i ... ubuntu@IP`, đầu ra `uname -m`
- [ ] Tất cả `qc=` pass
- [ ] Không đụng file ngoài `write_scope`

## Lệch spec
- Bỏ mục giả tải idle; siết SSH, bỏ mở 80/443 mặc định; thêm bước kiểm hạn mức thật; khoá lưu trong workspace (git-ignore) thay vì thư mục ngoài vì write_scope cấm ngoài $WS.
