---
loai: kenh
cap_nhat: 2026-12-08
nguon: $WS/brand/sokinl/brand.json (v1.2.1), BRAND.md (v1.2, kiểm 08/12), kế hoạch v3 §1, khảo sát thương hiệu 24/11
chu_so_huu: claude-chi-huy
---

# Nhận diện SoKinL v1.2

Nguồn thật: `$WS/brand/sokinl/brand.json`, `"version": "1.2.1"` (08/12: đồng bộ font, màu giữ nguyên v1.2.0). Đọc file đó trước khi làm đồ hoạ.

## Lệch cần sửa
- Đã xong 08/12 (anh duyệt): `BRAND.md` nay là v1.2, trỏ `brand.json` 1.2.1; bản cũ lưu ở `BRAND.v1.1.md`.
- Bảng `E:\AI\Claude\tham-khao\brand-2026\sokinl-brand-board-v2.webp` còn chữ "Shinhan Blue" và "studio.kimminso.com". Không chiếu trong video.
- File lưu: `brand.v1.0.json`, `brand.v1.1.json`, `brand.v1.2.0.json`, `BRAND.v1.1.md`. Không sửa, chỉ để đối chiếu.

## Màu
| Tên | Mã | Dùng |
|---|---|---|
| blue | #0046FF | Nhấn chính |
| sky | #00B4FF | Phụ |
| violet | #7A2BFF | Gradient |
| spark | #FFA800 | Điểm nhấn duy nhất |
| navy | #1F2B5B | Chữ trên nền sáng |
| ink | #0B1638 | Nền tối |
| paper | #F8FAFC | Nền sáng |

- Gradient: #0046FF sang #7A2BFF.
- **Video dài:** nền paper, chữ navy, đúng một điểm nhấn spark (khoanh, số, CTA).
- **Bản dọc:** nền ink, chữ trắng (kiểu SoKinL Minimal).
- Cảnh nói về một sản phẩm dùng tông của hãng đó (Claude kem `#E3DACC`/`#D97757`, DeepSeek `#4D6BFE`).
- **Spark chỉ làm khối hoặc khoanh.** Không làm màu chữ trên nền sáng. Không đặt spark làm chữ nhỏ trên nền blue: tương phản chỉ 3,27:1.

## Tương phản
- Phụ đề ≥ 7:1. Chữ to ≥ 4,5:1.
- Bộ kiểm đã bắt được một lỗi 4,1:1 (Q24).

## Font
- Tiêu đề, thumbnail: Bricolage Grotesque 700.
- Phụ đề, thân chữ: Onest.
- Chữ to, chữ sau đầu: Phudu 800 (thay Anton).
- Video tài chính, ngân hàng cao cấp: Libre Bodoni 600; không dùng mặc định.
- Font nằm ở `brand/sokinl/fonts/`.

## Khung hình
- 16:9: anh ngồi 1/3 trái, thẻ `editorial_card` hoặc màn hình bên phải. Mỗi cảnh một tông.
- 9:16: phụ đề đặt ngang ngực, tránh dải y≈1610–1718 (vùng chữ mô tả của TikTok).
- Chữ sau đầu che tối đa 1/5 rồi chuyển động để lộ trọn chữ.
- 5–8 điểm nhấn mỗi 2 phút. Hiệu ứng nào cũng phải có lý do gắn với lời.
- Số to chỉ khi đã đo. "Giảm gần 90%" là trải nghiệm cá nhân, không làm số to.

## Thumbnail
- Mặt thật, biểu cảm thật, tối đa 4 chữ. Tô 1 chữ bằng spark. Logo công cụ thật.
- Không làm ảnh mặt bằng AI. Quay 5 biểu cảm cuối buổi.
- Dùng Test & Compare của YouTube (tối đa 3 bản).

## Câu mở và kết
- Mở: "Kin đây. Hôm nay AI đọc ___, mình soi."
- Kết: "Kiến thức chung, không phải tư vấn. Hỏi lại ngân hàng của bạn."
- Giọng kiểu mách nhau. Có chỗ hỏng thì nói ra.

## Đa nền tảng
- Cùng tên, cùng avatar. Avatar: mặt thật trên nền gradient SoKinL. Logo chữ S chỉ cho xưởng và end-card.
- Bio: "Người trong nghề soi AI nói về tiền."
- Link về YouTube. Không gắn `kimminso.com`.
- FB và Zalo dùng Page riêng, không dùng trang cá nhân có đồng nghiệp và khách.
- Watermark duy nhất: "SoKinL AI". Mỗi nền tảng một bản sạch, không watermark chéo.

## Gu anh đã chốt
- Tiêu đề giọng mách nhau, tối đa 100 ký tự.
- Nội dung học dùng nền sáng kiểu giấy và mực, một màu nhấn.
- Dễ hiểu, dễ nhìn, dễ nhớ. Không bịa số.
- Gu cá nhân `ds-gu-anh-long` chỉ mở khi anh gõ `/ds-gu-anh-long` (AGENTS.md §14.3). Không chép sang worker.

## Logo của sản phẩm khác
- Được dùng logo thật và ảnh chụp thật của sản phẩm đang nói tới. Logo nguyên bản, không chế, không làm như được tài trợ, ghi ngày chụp giá. Cấm dựng giả giao diện app thật.

Xem [[dinh-vi]], [[day-chuyen-video]].
