# Research — chủ đề kit `food-recipe` (Món ăn 30 giây, 9:16)

- Ngày research: 2026-11-01 · người làm: DSH · trạng thái: **đủ để chốt chủ đề kit**, chưa đủ để chốt claim dinh dưỡng.
- Slot: **14** trong `.agents/state/kit-roadmap.md` ("Món ăn 30 giây — công thức 3 bước").
- Câu hỏi: *"Video công thức nấu ăn 20–40s dạng 3 bước đang được làm theo khuôn nào, cái gì khiến người ta lưu/clip, và kit của mình phải khác gì để không đụng `farm-market`/`product-promo`?"*
- Kết luận 1 dòng: **khuôn thắng = mở bằng MÓN THÀNH PHẨM (không mở bằng nguyên liệu thô) → 3 bước có định lượng + thời gian → CTA "lưu để nấu"; text trên màn hình là kênh hook mạnh nhất, thiếu nó là tự chặn reach; mọi câu về sức khoẻ bị luật VN siết nên kit phải cấm từ gốc.**

## Nguồn (truy cập 2026-11-01, qua DuckDuckGo HTML vì `web_search` không có key)

| # | URL | Lấy được gì | Độ tin |
|---|-----|-------------|--------|
| 1 | [thecontentlabs.app — Best TikTok Hooks for Food & Cooking (124 video)](https://thecontentlabs.app/playbooks/cooking/best-tiktok-hooks) | median view theo kiểu hook: Magician (mở bằng hình reveal) **207.627** n=12 · Experimenter 145.800 n=19 · Investigator (câu hỏi kiến thức) 133.197 n=29 · Teacher (mở bằng "hôm nay tôi dạy…") **48.500** n=22 — thấp nhất | trung bình (124 video, 1 tool tự công bố, chưa kiểm toán độc lập) |
| 2 | [thecontentlabs.app — On-screen text: 14x reach gap (5.354 video)](https://thecontentlabs.app/blog/do-tiktok-videos-need-on-screen-text) | Ảnh+Text **25.492** median (n=1.176) vs Ảnh+Giọng nói **1.828** (n=382) → chênh **14×**; TikTok Ảnh+Text+Giọng 18.400 vs Ảnh+Text 13.550; text+giọng nên **nói y hệt nhau** | trung bình (số của chính tool; phương pháp ghi rõ, median chứ không mean) |
| 3 | [conbersa.ai — Best TikTok Hooks for Food](https://www.conbersa.ai/learn/best-tiktok-hooks-for-food) | 5 kiểu hook món ăn (visual reveal / recipe shortcut / secret ingredient / reaction / so sánh); cấu trúc sau hook: quay overhead + close-up, **text ghi nguyên liệu + định lượng + thời gian nấu** vì nhiều người xem không tiếng; khuyến nghị **< 60s/món**; lỗi giết video: mở bằng nguyên liệu thô, thiếu sáng, nói nhiều hơn cho xem, lấn át tiếng sôi/xèo | trung bình (blog agency, không nêu cỡ mẫu); con số "63% video top hook trong 3 giây" dẫn TikTok for Business → **chưa kiểm chứng gốc** |
| 4 | [vietjack — NĐ 15/2018/NĐ-CP, Chương VIII (Điều 26–27), đọc toàn văn](https://vietjack.me/phap-luat/nghi-dinh-15-2018-nd-cp/chuong-viii-6984.html) | Đ27.2: nội dung QC phải đúng công dụng đã công bố, **cấm dùng hình ảnh/ tên bác sỹ, cơ sở y tế, thư cảm ơn người bệnh**; Đ27.3: TPBVSK phải có khuyến cáo "Thực phẩm này không phải là thuốc…"; < 15 giây trên báo hình/báo nói **không phải đọc** nhưng vẫn phải thể hiện khuyến cáo | cao (toàn văn điều luật, đọc trực tiếp) |

## Phát hiện

1. **Khuôn video công thức (chốt):** 0–2s món thành phẩm cận cảnh (xèo/sốt/cắt đôi) → 2–4s chốt "3 bước, X phút, Y người ăn" → bước 1/2/3 mỗi bước **định lượng + thời gian** → 2s món hoàn thiện lần 2 (khác góc) → CTA "lưu lại". **Không mở bằng nguyên liệu thô** (nguồn 3).
2. **Hook mạnh nhất là HÌNH, không phải lời chào.** Reveal bằng hình đạt median cao nhất, "hôm nay tôi dạy…" thấp nhất (nguồn 1). → kit `food-recipe` phải có **ảnh món bắt buộc ở frame 0**, không có ảnh món thì không render.
3. **Text-on-screen là kênh hook chứ không phải phụ đề.** Bỏ text mà chỉ có giọng = 1.828 median, chênh 14× so với có text (nguồn 2). Càng quan trọng với món ăn vì người ta xem không tiếng trong bếp (nguồn 3). Text và giọng nên **nói cùng một câu**.
4. **Cái khiến người xem LƯU/CLIP:** hook "công thức tắt" (nhanh–rẻ–ít nguyên liệu) vì người ta lưu để **mang ra bếp dùng lại**; lưu là tín hiệu phân phối (nguồn 3, định tính — **không có số save rate, chưa kiểm chứng**). Hệ quả: mỗi video phải **dùng lại được như tờ công thức**, tức định lượng phải đọc được trong 1 khung hình.
5. **Nhịp cắt:** nguồn 3 yêu cầu cắt nhanh + "cho xem, đừng giảng"; không nguồn nào cho số giây/cắt đáng tin → **kit tự chốt 1,2–2,0s/cắt** ở 20–40s (≈ 12–18 cảnh), ghi là *quy ước nội bộ*, không phải số liệu thị trường.
6. **Sai lầm phổ biến:** (a) mở bằng nguyên liệu thô; (b) thiếu sáng/thiếu close-up; (c) nhồi chữ dày, không đọc được trên điện thoại; (d) không có định lượng ("một ít", "vừa đủ") → vô dụng khi nấu lại; (e) nhạc/giọng lấn tiếng sôi–xèo; (f) claim sức khoẻ để đẩy view.
7. **Rủi ro pháp lý VN (nguồn 4):** nếu video gắn với sản phẩm thực phẩm (TPBVSK, thực phẩm dinh dưỡng) thì phải đăng ký nội dung QC trước và phải có khuyến cáo; **cấm** dùng bác sỹ/cơ sở y tế làm hình ảnh. Video công thức thuần (không bán TP) nhẹ hơn, nhưng **câu "chữa bệnh/giảm cân/thải độc" vẫn là claim y tế** → cấm tuyệt đối.

## Hệ quả cho kit `food-recipe`

**Scene bắt buộc (7 cảnh, 20–40s):** 1) hero món (ảnh thật, full-bleed) · 2) chip "N bước · X phút · Y người" · 3) bước 1 · 4) bước 2 · 5) bước 3 · 6) món hoàn thiện góc khác + "ăn nóng" · 7) CTA lưu.

**Input cần:** tên món · **ảnh món thành phẩm (bắt buộc, ≥1)** · ảnh nguyên liệu (tuỳ chọn, tối đa 2) · 3 bước, mỗi bước ≤ 12 từ · **định lượng từng nguyên liệu (số + đơn vị)** · thời gian nấu mỗi bước · số người ăn · mẹo 1 dòng (tuỳ chọn). Thiếu định lượng → kit **cảnh báo, không tự bịa** ("một ít" bị chặn ở Gate A).

**Claim bị cấm (chặn ở Gate A, không chỉ cảnh báo):** chữa bệnh · trị bệnh · thay thế thuốc · giảm cân/giảm mỡ · thải độc/detox · "tốt cho gan/thận" · "bổ máu"/"bổ não" · "phòng ung thư" · "100% an toàn" · "ai ăn cũng hợp" · calo/kcal không có nguồn · hình bác sỹ/áo blouse/bệnh viện · trước–sau cơ thể.

## Luật tách (`food-recipe` vs `farm-market` vs `product-promo`)

- `farm-market` = **bán nông sản**: nhân vật người bán, 3–5 ảnh chợ/vườn, có **giá + tồn + ship**, `primaryIntent=sales`, CTA chốt đơn. 25–45s, có voice.
- `product-promo` = **quảng cáo shop**: 1–6 sản phẩm, **không voice – chỉ nhạc**, không công thức, không bước nấu, CTA mua. 15–25s, `kind=promo`.
- `food-recipe` = **dạy nấu**: món ăn là *kết quả*, không phải hàng; **không giá, không tồn kho, không tên shop**; `primaryIntent=knowledge`, CTA = lưu/clip/lưu công thức. 20–40s, có voice + text định lượng.
- Đường ranh: có **bước nấu + định lượng** → `food-recipe`. Có **giá/đơn hàng** → `farm`/`product-promo`. Có cả hai → tách 2 video, **không trộn kit**.

## Việc còn nợ

- Chưa có số liệu VN: chưa tìm được nghiên cứu nào đo hook/độ dài cho người xem Việt — mọi số ở trên là thị trường EN, phải ghi rõ khi dùng.
- Chưa kiểm chứng gốc "63% hook trong 3 giây" (nguồn 3 dẫn TikTok for Business, chưa mở được trang gốc).
- Chưa chốt: 1 ảnh món có đủ cho 7 cảnh không, hay cần 2 ảnh (món + 1 bước) để tránh nhàm — cần dựng video mẫu G3 rồi đo.
- Chưa có bộ ảnh món có license rõ để làm mẫu (không dùng ảnh trôi nổi).
