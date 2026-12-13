---
loai: kenh
cap_nhat: 2026-12-10
nguon: handoff HO-20261210-ke-hoach-kiem-tien-youtube; support.google.com/youtube/answer/13429240 + 72851; blog.youtube «youtube-partner-program-updates-2027» (kiểm 10/12); dynamoi.com/data/youtube-adsense-rpm/vn (kiểm 10/12); trang công khai youtube.com/@sbanhoy (đo 10/12)
chu_so_huu: anh-long
trang_thai: anh chốt mặc định 10/12
---

# Kế hoạch kiếm tiền YouTube (dự án Kiếm tiền Social, kênh Kin)

10/12/2026 anh chốt theo 3 mặc định: (1) tập 1 chưa quay, ngày public theo ngày anh chốt; (2) đích là fan funding ~05/2027, chưa đặt số tiền/tháng; (3) nhịp 1 dài + 2–3 Shorts/tuần, anh ≤4 giờ/tuần, ≥1 clip Flow/tập. Bản gốc v3 trên PC (`claudeteam-th-suy-ngh-polished-fox.md`) chưa chép được vì SSH `admin-pc` quá thời gian (10/12). Bản này dựa trên [[lo-trinh]], [[dinh-vi]], [[kiem-tien-nen-tang]], [[noi-dung-nen-tang]].

## 1. Hiện trạng (đo 10/12, chạy lại được)
| Mục | Số | Nguồn |
|---|---|---|
| Kênh | `@sbanhoy`, tên hiển thị **SoKinL** (chưa đổi sang tên Kin) | trang công khai `/@sbanhoy/videos` |
| Sub | **3** | như trên |
| Video công khai | **4**, đều là video mẫu kit (comic 9 view, NVMe 48, nông sản 3, tiếng Anh 22) | như trên |
| Tập 1 «Kin» | **Không thấy trên kênh**. Mốc `M1208-TAP1` (08/12) chưa đạt, hoặc tập 1 nằm ở kênh khác | như trên |
| Giờ xem 12 tháng | **chưa đo được**: refresh token YouTube lỗi `invalid_grant`; token cũ cũng thiếu scope `yt-analytics.readonly` | `tools/youtube/metrics.mjs` |

Hệ quả: coi như kênh bắt đầu từ 0. Bốn video kit còn công khai là rủi ro «inauthentic/template» khi xét YPP (xem [[noi-dung-nen-tang]]); gỡ hay ẩn là R3, anh quyết từng video.

## 2. Ngưỡng nền tảng (kiểm lại 10/12)
- **Fan funding** (YPP mở rộng, VN có): 500 sub + 3 video công khai/90 ngày + 3.000 giờ xem công khai/12 tháng, hoặc 500 sub + 3 video/90 ngày + 3 triệu view Shorts/90 ngày; cần bật xác minh 2 bước. Đạt ngưỡng phải tự nộp đơn, không tự vào. Nguồn: support.google.com/youtube/answer/13429240.
- **YPP quảng cáo**: hiện 1.000 sub + 4.000 giờ/12 tháng hoặc 10 triệu view Shorts/90 ngày. **Từ 1/2/2027** kênh nộp mới cần 1.000 sub + 8.000 giờ/365 ngày hoặc 20 triệu view Shorts/90 ngày; ngưỡng fan funding không đổi. Giờ xem chỉ tính video dài công khai; Shorts, video riêng tư/không công khai/đã xoá không tính. Nguồn: blog.youtube 2027 + answer/72851.
- **RPM VN**: 0,176 USD/1.000 view (11/2025–10/2026), dao động tháng 0,018–0,178 USD. Chỉ đo trên kênh nối Dynamoi, gộp mọi định dạng: **ước tính, không phải số chính thức**. Nguồn: dynamoi.com.

## 3. Đích và tính ngược
Giả định (ghi rõ để sửa khi có số thật): video dài 8–12 phút, thời lượng xem trung bình **3,5 phút** → 1.000 view ≈ **58 giờ xem**.

| Đích | Cần | Với nhịp 1 dài/tuần |
|---|---|---|
| Nộp YPP trước 1/2/2027 (ngưỡng cũ 4.000 giờ) | ~69.000 view dài trong ~7 tuần, kênh 3 sub | **Không khả thi**. Bỏ đích này, không chạy đua |
| **Đích 1: fan funding** (500 sub + 3.000 giờ) | ~52.000 view dài/12 tháng; ~21 sub/tuần trong 24 tuần | 24 tập tới ~24/05/2027 → trung bình **~2.200 view/tập dài** |
| Đích 2: YPP ngưỡng mới (1.000 sub + 8.000 giờ) | ~138.000 view dài/12 tháng | Sau đích 1, xét lại khi có số thật; dự kiến 2027 H2 |

Tiền quảng cáo VN rất nhỏ: 138.000 view × 0,176 USD/1.000 ≈ **24 USD/năm**. Quảng cáo chỉ là phụ; muốn có tiền phải dựa fan funding + affiliate.

## 4. Cơ cấu nội dung
- **1 video dài/tuần** (8–12 phút, mặt thật, ngách AI + tiền bạc, series «Kin soi |») — tạo giờ xem. Theo 10 tập ở [[dinh-vi]].
- **2–3 Shorts/tuần cắt từ chính video dài** (1 bản dọc là sàn hiện tại; tăng lên 2–3 khi dây chuyền cắt chạy trơn) — kéo sub, dẫn về video dài. Shorts không tính giờ xem.
- Tỉ lệ công sức: ~75% video dài, ~25% Shorts. Mỗi nền tảng một bản sạch, không watermark chéo.

## 5. Dây chuyền mỗi tập (một `JOB.md` từ `.agents/templates/JOB-template.md`, thư mục `work/<ngày>-kin<N>/`)
| Bước | Ai | Skill / công cụ |
|---|---|---|
| Chọn đề, kịch bản văn nói, hook, tiêu đề, thumbnail ý | **Opus** (gu); anh duyệt kịch bản | `quy-luat-content-viet`, `ds-viet-writing` |
| Quay | **Anh** (≤4 giờ/tuần gồm quay + duyệt) | — |
| Cắt, khử lặng, chép lời, phụ đề, mux, render, xuất lưới, chạy bộ kiểm | **DSH** (phiếu) | `minimal-talking-head` (bản dọc), `tools/vfx/long16/` (bản ngang) |
| B-roll, đồ hoạ, chuyển động | **Opus** viết mã riêng từng cảnh | `ds-flow-video` cho ≥1 clip Flow (credit Flow anh, ảnh tĩnh duyệt trước) |
| Việc R0–R1 lặt vặt: soát phiếu, gom số, nháp mô tả | **Gem** | phiếu `.agents/inbox/gem/` |
| Bản dọc theo chuẩn minimal | **Pro** tới 15/12, sau đó Claude Team nhận bàn giao | `minimal-talking-head` |
| Nghiệm thu: nghe lại, soi lưới, nhãn AI, QC MP4 | **Opus** + bộ kiểm số | `tools/youtube/publish-gate.mjs` |
| Đăng | **Anh** bật public (agent chỉ upload unlisted khi anh cho) | `tools/youtube/upload.mjs` |

## 6. Chỉ số tuần và điểm đổi hướng
Mỗi thứ Hai: `metrics.mjs` (cần token mới có scope Analytics) ghi view, giờ xem, CTR, % giữ chân, sub mới mỗi tập.

| Mốc | Đạt | Không đạt thì |
|---|---|---|
| Hàng tuần | ≥21 sub mới, ≥125 giờ xem | 3 tuần liền dưới 50%: xem lại đề + thumbnail |
| Tập 3 | giữ chân ≥20% | viết lại mở đầu |
| Tập 12 (~03/2027) | CTR ≥2%, giữ chân ≥30%, view trung vị ≥180 | sửa đóng gói / nội dung / đổi góc |
| Tập 24 (~05/2027) | ≥300 sub, ≥500 giờ, ≥1 tập >3.000 view | đổi ngách ([[lo-trinh]]) |
| Dừng ngay | ngân hàng thu hẹp phạm vi, hoặc anh bị nhận ra nơi làm | chuyển nhánh văn phòng |

Ghi chú: ngưỡng tập 24 ở [[lo-trinh]] (300 sub, 500 giờ) thấp hơn nhiều so với đích fan funding (500 sub, 3.000 giờ). Đạt ngưỡng tập 24 nghĩa là **không đổi ngách**, chưa có nghĩa là **có tiền**.

## 7. Nguồn doanh thu theo thứ tự
1. **Fan funding** YouTube (Super Thanks, Membership) khi đạt đích 1.
2. **Affiliate ngoài tài chính**: công cụ AI, sách, thiết bị quay; Shopee affiliate qua FB. Năm đầu **không** affiliate/tài trợ ngành tài chính ([[dinh-vi]]).
3. FB Stars khi Page đạt 500 follower (mốc 22/02/2027).
4. Quảng cáo YouTube sau YPP: phụ.

Rủi ro: YMYL (mỗi tập nêu giới hạn AI, khẳng định có nguồn công khai), inauthentic (cấm TTS + slideshow, template chỉ làm B-roll; 4 video kit đang công khai), nhãn AI cho cảnh tổng hợp trông như thật, Content ID (không nhạc/phim/bóng đá).

## 8. Chi phí (ước lượng, chưa đo)
- Claude: nằm trong gói Team, không trả thêm; giữ luật hạn mức ở [[lo-trinh]].
- DSH (`deepseek-v4.1-flash`): rẻ, **chưa có số/tập**; ghi sổ chi phí từ tập 1, mục tiêu biết chi phí mỗi video ở mốc 24/05.
- Flow/Veo: ≥1 clip/tập, credit tài khoản anh; số credit/tập **chưa đo**.
- Kế hoạch này không tiêu credit trả phí nào.

## 9. Việc ngay khi anh duyệt
1. Anh: chạy `node tools/youtube/upload.mjs --auth` để cấp lại token (thêm scope `yt-analytics.readonly`); em đo lại giờ xem.
2. Anh: quyết 4 video kit công khai (giữ/ẩn) và đổi tên kênh (`M1208-TAP1`, R3).
3. Opus: kịch bản tập 1 «Hợp đồng vay mẫu: 3 AI bỏ sót gì» → anh duyệt → quay. **Đã mở** `work/2026-12-10-kin1/JOB.md` (10/12).
4. Sửa [[lo-trinh]]: dời mốc tập 1 public theo ngày anh chốt.
