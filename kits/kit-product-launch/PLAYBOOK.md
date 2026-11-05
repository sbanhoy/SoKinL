# PLAYBOOK — kit-product-launch (Teaser ra mắt sản phẩm)

Slot #24 · 9:16 1080×1920 · đúng 15 giây (±1s) · chữ + ảnh sản phẩm + motion, nhịp nhanh, có giá.
Research G1: `sokinl-ai/docs/research/KIT-PRODUCT-LAUNCH.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có sản phẩm **mới ra mắt hoặc vừa lên kệ**, có tin để báo: tên, ảnh thật, giá/offer, kênh nhận đơn.
- Chỉ có ảnh + chữ, không có footage quay tay, không có người lên hình.
- Mục tiêu là một hành động duy nhất: nhắn tin, vào link, hoặc đặt trước.

**Không dùng — sang kit khác:**
- Sản phẩm đã bán lâu, chỉ muốn khoe đẹp kiểu studio, không lời → `product-promo`.
- Cần giải thích cách dùng app từng bước → `saas-demo`; cần giải thích cơ chế/công nghệ → `tech-brief`.
- Không có ảnh sản phẩm thật, chỉ có chữ và thông điệp chạy nhạc → `kinetic-type`. Không đẻ ảnh AI giả sản phẩm.
- Có footage động thật (tay cầm, đập hộp) → `footage-bum`; có hộp và quá trình mở → hướng unboxing, không phải teaser.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `product_name` | Có | Tên sản phẩm + 1 dòng định vị ("là gì, cho ai") |
| `photos[]` | Có | 3–6 ảnh sản phẩm thật: ảnh chính, chi tiết, ảnh kết quả sau khi dùng; ưu tiên ảnh dọc |
| `pain` | Có | Đúng 1 friction cụ thể của khách, có hình dung được ("6 vòng duyệt", không phải "chậm") |
| `mechanism` | Có | 1 cơ chế giải quyết đúng pain đó, động từ chủ động; không danh sách tính năng |
| `price_offer` | Có | Giá niêm yết hoặc offer ra mắt; hạn khuyến mãi phải là hạn thật |
| `cta` | Có | Một hành động duy nhất + URL hoặc kênh nhận đơn; URL phải dẫn đúng offer |
| `proof` | Không | Đúng 1 tín hiệu kiểm chứng được (số đơn thật, review kèm ảnh, logo khách thật); không có thì bỏ, không bịa |
| `brand` | Không | Logo, màu, font của shop; mặc định brand SoKinL AI |
| `music` | Không | Nhạc nhịp nhanh có license; mặc định chọn từ music-lib |
| `vo_text` | Không | Không có thì thuần chữ + nhạc; thông điệp phải hiểu trọn khi tắt tiếng |

## 3. Bốn nhịp dựng

1. **Mở — 0–3s (hook):** ảnh sản phẩm mạnh nhất + 1 câu pain hoặc tuyên bố ≤ 8 từ. Text hiện đủ ngay khung 1 — không gõ chữ, không logo dạo đầu, không chào hỏi. Ba lớp cùng nổ một lúc: khung hình lạ mắt, câu chữ cụ thể, đọc được khi tắt tiếng.
2. **Thân — 3–10s (vấn đề → reveal):** 3–6s cho đúng 1 cảnh friction cụ thể, không nhét pain thứ hai. 6–10s sản phẩm xuất hiện, show **kết quả sau khi dùng** chứ không tour tính năng; mỗi cảnh 2–3s, chuyển cảnh dứt khoát theo beat.
3. **Chốt — 10–12s (giá + proof):** giá hoặc offer ra mắt chiếm khung chính; hạn offer ghi đúng sự thật. Có `proof` thật thì chèn 1 dòng nhỏ; không có thì để giá một mình, không lấp chỗ trống bằng claim bịa.
4. **CTA/kết — 12–15s:** một hành động duy nhất + URL/kênh, khung giữ 2–3s. Không "vừa nhắn tin vừa follow vừa vào link".

## 4. Ba lỗi hay gặp + cách tránh

1. **Nhét nhiều tính năng vào 15 giây** → loãng, không cảnh nào kịp hiểu. Trước khi render, đếm: đúng 1 pain, 1 cơ chế, 1 giá, 1 CTA — thừa là cắt, không thương lượng.
2. **Hook chết vì text gõ chậm / mở bằng logo** → mất đa số người xem tắt tiếng ở khung 1. Text hook pre-render tĩnh, hiện đủ ngay frame 1; tự xem lại video ở chế độ tắt tiếng, không hiểu là viết lại.
3. **Proof và giá bịa hoặc lệch trang bán** → vỡ trust, hỏng cả đợt ra mắt. Giá/offer/hạn trong video đối chiếu trực tiếp với trang bán trước gate; `proof` phải trace được về nguồn thật, không trace được thì xoá cảnh đó.

## 5. Gate kiểm

**QC máy (script, bắt buộc PASS trước khi giao):**
- Container MP4, 9:16, đúng **1080×1920**, **30fps**.
- Loudness tích hợp **−14 LUFS** (dung sai ±1), true peak ≤ −1 dBTP.
- **0 khung đen**, **0 khung đứng** (freeze) quá 1s ngoài khung CTA chủ đích; chạy `~/.claude/skills/ds-tao-video/scripts/qc-video.sh`.
- Thời lượng 14–16s.
- Có caption (SRT hoặc cháy máy) và khớp audio nếu có thoại.

**Gate nội dung (người duyệt, không giao worker tự kết luận):**
- Đúng cung 5 nhịp: hook pain → 1 vấn đề → reveal kết quả → giá/offer → 1 CTA; không cảnh nào quá 4s.
- Giá, offer, hạn, URL khớp trang bán/kênh nhận đơn; URL bấm được, dẫn đúng offer.
- Mọi số trên hình (giá, proof, thông số) trace được về nguồn khách cung cấp; không số tự bịa.
- Không claim cấm: không "rẻ nhất/tốt nhất", không cam kết kết quả, không đếm ngược hay khan hiếm giả, không testimonial/logo bịa, không bait-and-switch giữa hook và thân.
- Text đọc được khi tắt tiếng, không đè sản phẩm, không dính UI TikTok (chừa 120px trên, 220px dưới); ảnh AI/dàn dựng phải gắn nhãn.
