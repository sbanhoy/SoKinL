# Research — chủ đề kit `review` (Review nhà / dự án BĐS 9:16)

- Ngày research: 2026-11-01 · người làm: DSH · trạng thái: **đủ để chốt chủ đề kit**, chưa đủ để chốt claim pháp lý.
- Câu hỏi: *"Video review nhà/dự án BĐS 9:16 ở VN đang được làm theo khuôn nào, ai đang bán khuôn đó, và kit của mình khác gì?"*
- Kết luận 1 dòng: **đây là một ngách có sản phẩm thương mại thật (Reelcrew, editbds, BDS MapTour), khuôn chung = hook 3s → vị trí/bản đồ có số → tiện ích → giá + CTA; khác biệt của mình phải là SỐ THẬT có nguồn + ngày, render local 0đ, không watermark.**

## Nguồn (truy cập 2026-11-01)

| # | Nguồn | Dùng để lấy gì | Độ tin |
|---|-------|----------------|--------|
| 1 | [adzio.vn — Xây kênh TikTok BĐS 2026](https://adzio.vn/xay-kenh-tiktok-bat-dong-san.html) | nhịp đăng 12–30 clip/tháng, hook 3s quyết định, 2–3 tháng mới ra lead, "review dự án thực địa nên quay thật, AI hợp với kiến thức/trend" | trung bình (agency bán dịch vụ, số liệu không dẫn nguồn) |
| 2 | [baselify.vn — Hướng dẫn video review BĐS](https://www.baselify.vn/blog/agent/huong-dan-lam-video-review-bat-dong-san-thu-hut) | cấu trúc 5 phần (hook → tổng quan → tour → tiện ích → CTA), short-form 15–60s 9:16, text-on-screen vì xem không tiếng | trung bình (sàn BĐS; các % như "85% xem video trước khi liên hệ" **chưa kiểm chứng — không dùng làm claim**) |
| 3 | [reelcrew.io](https://reelcrew.io/huong-dan) + [video mẫu](https://www.youtube.com/watch?v=L9mlD5k8Orw) | đối thủ trực tiếp: skill/template dựng "video vị trí" — ảnh dự án rồi bản đồ tối, tuyến phát sáng tới trường/chợ/metro kèm số phút | cao (sản phẩm đang bán, mô tả khớp định dạng mình đang dựng) |
| 4 | [editbds.com](https://editbds.com/) · [bds.aimastery.vn](https://bds.aimastery.vn/) · [mapeffect.app](https://mapeffect.app/) | cùng ngách template bản đồ BĐS (bay 3D, highlight thửa đất, số đo tự hiện, mua 1 lần render local, không watermark) | cao (giá/định vị công khai) |
| 5 | [phufilms.vn/aihub](https://phufilms.vn/aihub/) | hệ sinh thái tool BĐS VN (GEO3, talking-head sale, TVC) — chuẩn so sánh về "bộ đồ nghề" | trung bình |
| 6 | [DuckDuckGo HTML](https://html.duckduckgo.com/html/?q=review+b%E1%BA%A5t+%C4%91%E1%BB%99ng+s%E1%BA%A3n+TikTok) | kênh dò khi `web_search` không có API key (xem ghi chú cuối) | — |

## Phát hiện

1. **Ngách có thật, có người trả tiền.** Ít nhất 4 sản phẩm bán template/skill cho đúng định dạng "bản đồ + số km/phút" (nguồn 3–5). Nghĩa là chủ đề kit `review` không phải ý bốc đồng — nhưng cũng nghĩa là **không được làm bản nhái**: trùng khuôn mà không có số thật thì thua ngay.
2. **Khuôn nội dung ổn định:** hook 3s (giá/vị trí gây sốc) → tổng quan (vị trí, giá tham khảo, diện tích) → tiện ích **kèm số** → CTA. 15–60s, 9:16, text-on-screen (nguồn 1–2).
3. **Số là linh hồn.** Các template bán ra đều hứa "số đo tự hiện / số phút tới trường, chợ, metro" (nguồn 3–5). Ai có số **đo được, dẫn được, có ngày** thì hơn — mình đang có OSRM + Photon (`tools/house-review/geo.mjs`).
4. **Nhịp sản xuất mới là chỗ kit thắng.** 12–30 clip/tháng (nguồn 1) → kit phải chạy lại được bằng cách sửa `project.json`, không phải dựng lại từ đầu. Kit hiện tại đã đúng hướng.
5. **Ảnh thật vs AI:** nguồn 1 nói review dự án nên quay thật, AI hợp nội dung kiến thức. → Kit phải có **chế độ không ảnh** (chạy bằng số liệu + bản đồ), và nếu dùng ảnh AI thì bắt buộc disclosure (kit đã có `hook.disclosure`).

## Hệ quả cho kit `review` (đã đối chiếu với `sokinl-ai/app/kits.mjs`)

| Việc | Trạng thái |
|---|---|
| Có bước `geo` lấy km/phút thật + lưu `map-spokes.json` | ✅ đã có |
| Cảnh bản đồ neon, camera bám tuyến | ✅ đã có |
| Chế độ không ảnh (số liệu + bản đồ) | ✅ mặc định |
| `sources[]` mỗi số 1 nguồn + ngày, credit ở cảnh kết | ✅ đã có trong notes |
| Giá luôn ghi "giá tham khảo" + tháng | ✅ đã có trong notes |
| Hook 3s + CTA cuối (khuôn nguồn 1–2) | ⚠️ cần kiểm tra `template.html`: hook có nêu giá/vị trí trong 3s đầu chưa; outro có CTA liên hệ chưa |
| Độ dài 25–40s | ✅ khớp 15–60s |
| Nối `photos[]` (ảnh thật có quyền) | ❌ chưa (đã ghi trong handoff) |
| Phân biệt với kit `property` ("Vị trí BĐS") | ⚠️ **hai kit đang chồng chủ đề** — xem luật tách bên dưới |

## Luật tách `property` vs `review` (chốt để không đẻ kit trùng)

- `property` = **video vị trí**: ảnh dự án → bản đồ → đường tới tiện ích kèm km/phút. Mục tiêu: bán/cho thuê. `primaryIntent=sales`. 20–40s.
- `review` = **review dự án**: thêm số liệu dự án, tiện ích nội khu, giá + tỷ suất (chỉ tham khảo), kết luận "ai nên mua/không". `primaryIntent=knowledge`. 25–40s.
- Dự án mới **không rơi vào 1 trong 2** → **không tạo kit mới ngay**: thêm slot vào `kit-roadmap.md` + research riêng trước (luật ở `sokinl-ai/docs/KIT-FORMATION-RULE.md`).

## KHÔNG làm (từ research này)

- Không dùng các % kiểu "85% khách xem video trước khi liên hệ" làm claim trong video (nguồn phụ, không kiểm chứng).
- Không hứa lợi nhuận/sinh lời, không "cam kết" giá trị gia tăng — BĐS VN là ngành bị siết quảng cáo; mọi câu về giá chỉ ở mức "giá tham khảo tháng X".
- Không copy nhận diện/âm thanh của Reelcrew/editbds; chỉ học khuôn nhịp.
- Không dùng ảnh không rõ quyền; ảnh AI phải có disclosure.

## Ghi chú hạ tầng (dùng lại lần sau)

- Tool `web_search` của DSH **không có key** (`DEEPSEEK_API_KEY` thiếu) → research web đi bằng `web_fetch` trên
  `https://html.duckduckgo.com/html/?q=...` rồi fetch trang gốc. Ghi vào handoff khi cần.
