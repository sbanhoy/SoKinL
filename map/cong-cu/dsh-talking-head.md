---
loai: cong-cu
cap_nhat: 2026-12-01
nguon: lời anh Long 01/12/2026; E:\AI\Claude\jobs\ (status.md từng việc); HANDOFF.md của skill (vùng §16, cấm ghi trừ Pro); hop-viec\
chu_so_huu: claude-pc-pro
---
# dsh-talking-head: anh Long đang training AI (3 luồng, 1 skill)

## Hiểu đúng trước khi nhận việc
- Anh Long đang **training AI**: dạy cho một skill bằng video mẫu, nhận xét và chấm điểm của anh. Không phải huấn luyện trọng số mô hình.
- Ba việc dưới đây **không phải ba sản phẩm rời**. Tất cả sẽ về một skill: `dsh-talking-head` (thư mục `skills/minimal-talking-head/`; ai được ghi: xem §16, DSH CẤM).
- Đích: skill đủ rõ để model rẻ làm được phần máy; phần gu (chọn lời, thiết kế cảnh, soi duyệt) vẫn do model mạnh.
- Minimal là xương sống. Học thêm là lồng ghép vào, không phải chọn một bỏ một.

## Sơ đồ

    Luồng 1  UPGRADE (nhánh gốc minimal) ──────┐
    Luồng 2  BẢN NÂNG CAO (training thêm) ─────┼──> skill dsh-talking-head (bản gộp, anh duyệt)
    Luồng 3  TRAINING KALLAWAY ────────────────┘

- Luồng 2 sẽ gộp với luồng 1. Luồng 3 sẽ gộp vào skill.
- Chưa chốt: thời điểm gộp và thứ tự gộp. Mỗi lần gộp phải có anh duyệt.

## Luồng 1: upgrade skill dsh-talking-head
- Mẫu: video lnF3TUIWkO4 + nhận xét của anh trên các bản dựng thật.
- Đang làm: Claude Pro (worker) dưới quyền Claude Team; bàn giao theo HANDOFF.md trước 15/12.
- Trạng thái 01/12: lượt 1 đã khoá; skill đã đóng gói 30/11 nhưng **chưa commit**; lượt 3 (video Kin "trả tối thiểu thẻ tín dụng") có master v4, chờ anh xem.
- Việc: PC `jobs\2026-11-15-minimal-talking-head\`, `jobs\2026-11-30-kin-tra-toi-thieu-quay-lai\`; Mac `work/2026-11-30-mth-luot3-kin/`.

## Luồng 2: training bản nâng cao (`minimal-nang-cao`)
- Mẫu: video g9xoKm5DEeU (cùng tác giả) + 66 reel @arthurcbrooks, chỉ tham khảo nội bộ.
- Đang giữ: **Claude Team, 100 % từ 01/12** (phiếu `C-20261201-01`).
- Trạng thái 01/12: kế hoạch bản 2 anh đã duyệt, 4/29 ô; DSH đang chạy bài thử kiểm chứng `mnc-dsh-kc2-0112`.
- Anh chốt 01/12: Team toàn quyền, được ghi vào thư mục skill ngay (§16 đã sửa).
- Việc: PC `jobs\2026-12-01-minimal-nang-cao\`; Mac `work/2026-12-01-minimal-nang-cao/`.

## Luồng 3: training Kallaway
- Mẫu: tham khảo "17 loại cảnh". Học kỹ thuật chuyển A-roll và B-roll: thẻ người nói (FS-T), cắt thẳng, nhịp.
- Đang làm: Claude Pro (worker) ra đề và duyệt, DSH dựng; Claude Team chỉ huy.
- Trạng thái 01/12: bản thử lồng ghép v1 xong, anh "tạm ổn", yêu cầu nâng chất lượng; DSH đang chạy `lg-cl1`; sau đó anh chọn màu. Luật L1–L7 **chưa** đưa vào skill, chờ anh duyệt.
- Việc: PC `jobs\2026-11-30-tham-khao-kallaway\`, `jobs\2026-12-01-minimal-long-ghep\`; Mac `work/2026-12-01-minimal-long-ghep/`.

## Luật khi làm
- Ghi rõ việc thuộc luồng 1, 2 hay 3 trong đề bài và báo cáo.
- Mỗi luồng ghi vào thư mục việc của mình. Chưa được anh duyệt thì không đưa luật của luồng 2, 3 vào luật nhánh gốc.
- `SKILL.md`: mỗi lúc một phiên sửa, giữ bản cũ bằng hậu tố.
- Chỉ huy: Claude Team. Pro là worker. DSH không ghi vào thư mục skill, xem [[vung-cam]] và [[pro-ca-nhan]].
