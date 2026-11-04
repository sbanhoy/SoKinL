# Research — chủ đề kit `property` ("Vị trí BĐS", video bản đồ)

- Ngày: 2026-11-01 · trạng thái: **đủ để chốt chủ đề**, ngách hẹp hơn kit `review` nên tài liệu ngắn.
- Câu hỏi: *"Video vị trí BĐS (ảnh dự án → bản đồ → số phút tới tiện ích) đang được bán/ làm thế nào, mình đứng ở đâu?"*

## Nguồn (truy cập 2026-11-01)

| # | Nguồn | Lấy được gì | Độ tin |
|---|-------|-------------|--------|
| 1 | [reelcrew.io/huong-dan](https://reelcrew.io/huong-dan) + [video mẫu 9:16](https://www.youtube.com/watch?v=L9mlD5k8Orw) | định dạng chuẩn ngách: ảnh dự án → bản đồ tối → tuyến phát sáng tới trường/chợ/metro **kèm số phút**, giọng đọc | cao — sản phẩm đang bán, khớp đúng thứ kit này làm |
| 2 | [editbds.com](https://editbds.com/) | bán template "bản đồ BĐS viral": bay 3D, highlight thửa đất, số đo tự hiện, **mua 1 lần – render local – không watermark** | cao (định vị + giá công khai) |
| 3 | [mapeffect.app](https://mapeffect.app/) · [bds.aimastery.vn](https://bds.aimastery.vn/) | đối thủ dạng web-tool: khoanh vùng, vẽ tuyến, callout, camera bay; 3 video miễn phí | cao |
| 4 | [adzio.vn](https://adzio.vn/xay-kenh-tiktok-bat-dong-san.html) | nhịp đăng 12–30 clip/tháng, hook 3s, CTA ra lead; "review dự án thực địa nên quay thật" | trung bình (agency) |

## Phát hiện

1. **"Không watermark, render local, mua 1 lần" là lợi thế bán được** (nguồn 2) — kit này đã đúng thế: HTML + Playwright + ffmpeg, 0đ, không logo lạ.
2. **Số phút/km là thứ người mua template trả tiền để có** (nguồn 1, 3) — nhưng đa số tool cho kéo tay. Mình có OSRM thật → khác biệt là **số đo được, có ngày truy vấn**, không phải "số tự bịa cho đẹp".
3. **Ai cũng bắt đầu bằng ảnh dự án** (nguồn 1, 2) → ảnh là input bắt buộc; thiếu ảnh có quyền thì dùng chế độ "chỉ bản đồ + số", phải nói rõ là mô phỏng.
4. **Thời lượng ngắn, nhịp nhanh**: 20–40s cho bản 9:16, hook 3s nêu khoảng cách/tiện ích gây tò mò (nguồn 4).
5. **Rủi ro pháp lý nằm ở câu chữ, không ở bản đồ**: không hứa "sinh lời", "cam kết", không ghi giá như báo giá chào bán; quy hoạch/tuyến đường phải ghi nguồn + ngày.

## Luật tách với kit `review` (bắt buộc, tránh 2 kit chồng nhau)

| | `property` (#21) | `review` (#22) |
|---|---|---|
| Câu hỏi video trả lời | "Chỗ này đi đâu, bao xa, mất mấy phút?" | "Dự án này có đáng mua/ thuê không?" |
| Cảnh | ảnh → bản đồ → tuyến → điểm dừng | hook → bản đồ → số liệu → tiện ích → giá/tỷ suất → kết |
| Intent | `sales` | `knowledge` |
| Dài | 20–40s | 25–40s |
| Bắt buộc | ảnh + toạ độ + OSRM | số liệu có `sources[]` + giá tham khảo tháng |

Dự án mới: **chọn 1 trong 2**, không tạo kit thứ 3. Muốn tách kiểu mới (vd "so sánh 2 dự án") → phải qua
`KIT-FORMATION-RULE.md` (slot + research riêng) trước.

## Việc còn nợ của kit này (từ research)

- Chưa nối `photos[]` thật vào template (ảnh đang là input khai báo) — cần cảnh "ảnh dự án" chạy được.
- QC của mẫu cũ chỉ có `mp4`, thiếu `qc.json` → gate G3 đang ✗; lần render tới phải xuất `qc.json`.
- Chưa có video mẫu mới sau khi tách luật với `review`.
