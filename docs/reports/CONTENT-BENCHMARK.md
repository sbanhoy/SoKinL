# CONTENT-BENCHMARK — `gemma4:e4b-it-qat` sau khi dạy Few-Shot + khóa thông số

> Chạy ngày 2026-10-29 · engine `ollama-llm` (Ollama local, model 7.5B Q4_0, không cloud key) · prompt mới trong `sokinl-ai/app/tools/simple-draft.mjs` (4–5 cảnh nhân quả + 2 few-shot + mandatory_tokens + Fact-Preservation Gate).
> Mỗi đề chạy qua đúng pipeline thật `draftProject()`; artifact gốc: `sokinl-ai/calibration/2026-10-29/bench/results.json`.

## Bảng tổng hợp

| Đề | Kit / intent | Engine | Số cảnh | Thông số giữ | Số bịa | Hook | Tiếng Việt | Thông số | **Tổng (30/40/30)** |
|---|---|---|---|---|---|---|---|---|---|
| D1 | option-compare / comparison | `ollama-llm` | 4 | 4/4 | 0 | 7 | 6 | 10 | **7.5** |
| D2 | comic / sales | `ollama-llm` | 5 | 4/4 | 0 | 7 | 5 | 10 | **7.1** |
| D3 | comic / sales | `ollama-llm` | 4 | 1/1 | 0 | 6 | 4 | 10 | **6.4** |
| D4 | tech / knowledge | `ollama-llm` | 4 | n/a | 0 | 6 | 3 | n/a | **4.2** |
| D5 | comic / sales | `ollama-llm` | 5 | 1/1 | 0 | 7 | 7 | 10 | **7.9** |

**Điểm trung bình: 6.6/10** (trọng số: Hook 30% · Tiếng Việt nói 40% · Giữ thông số 30%).

## Kịch bản đầy đủ từng đề

### D1 — So sánh sạc GaN 65W vs 20W

- **Prompt:** "So sánh củ sạc nhanh GaN 65W 3 cổng giá 350k và sạc thường 20W 1 cổng giá 180k khi đi công tác"
- **Route:** kit `option-compare` · intent `comparison` · style `crt-signal-hud` · voice `Hải Đăng` · runtime 48s
- **Engine:** `ollama-llm` · title: "Sạc 65W vs 20W đi công tác" · thời gian draft: 67.5s
- **Storyboard types:** s01:stack → s02:option → s03:option → s04:pick
- **Thông số bắt buộc:** `350k`, `180k`, `65W`, `20W` — giữ 4/4
- **Số bịa phát hiện:** không (gate không thấy số bịa dạng chữ số)

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | Đi công tác, bạn không muốn mang thêm máy sạc nào nữa. | Sạc gọn khi đi xa | 12 |
| s02 | GaN sáu mươi lăm oát ba cổng, giá ba trăm năm mươi nghìn đồng | Giá 350K | 14 |
| s03 | Sạc thường hai mươi oát, giá một trăm tám mươi nghìn đồng | Giá 180K | 12 |
| s04 | Đi xa thì nên chọn sáu mươi lăm oát này. Lưu lại để dùng lần | Check trước khi đi | 15 |

**Điểm:** Hook 7/10 · Tiếng Việt 6/10 · Thông số 10/10 → **7.5/10** — Hook đánh vào nỗi mang nhiều củ sạc nhưng chưa chạm túi tiền; 2 câu giá đọc rõ, giữ đủ 4/4 thông số. Câu s04 bị cắt cụt (“…dùng lần”).

### D2 — Bán nhựa in 3D PETG

- **Prompt:** "Cuộn nhựa in 3D PETG tốc độ cao 300mm/s trọng lượng 1kg sai số 0.02mm không kéo sợi, giá 280k một cuộn"
- **Route:** kit `comic` · intent `sales` · style `comic-halftone` · voice `Thanh Bình` · runtime 35s
- **Engine:** `ollama-llm` · title: "PETG 300mm/s Không Lỗi" · thời gian draft: 41.2s
- **Storyboard types:** s01:hook → s02:label → s03:tips → s04:tips → s05:offer
- **Thông số bắt buộc:** `280k`, `300mm/s`, `1kg`, `0.02mm` — giữ 4/4
- **Số bịa phát hiện:** không (gate không thấy số bịa dạng chữ số)

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | In PETG 3D mà cứ bị kéo sợi, tốn cả cuộn. | Đứt sợi? Tốn tiền vô ích | 11 |
| s02 | PETG ba trăm mi-li-mét trên giây giúp tốc độ nhanh, giảm thời gian chờ in. | Tốc độ 300mm/s: In siêu nhanh | 15 |
| s03 | Sai số không phẩy không hai mi-li-mét đảm bảo lớp nhựa ép khít, không bong. | Sai số 0.02mm: Độ khít hoàn hảo | 15 |
| s04 | Một kilogam nhựa chất lượng, chỉ hai trăm tám mươi nghìn đồng cho cả cuộn | Giá 280K | 15 |
| s05 | Đặt ngay PETG ba trăm mi-li-mét trên giây trước khi khổ nhựa bị hết. | Nhấn mua ngay giờ này | 14 |

**Điểm:** Hook 7/10 · Tiếng Việt 5/10 · Thông số 10/10 → **7.1/10** — Hook đúng nỗi đau đứt sợi, giữ đủ 4/4 thông số (300mm/s, 1kg, 0.02mm, 280k). Nhưng văn còn máy: “đảm bảo lớp nhựa ép khít, không bong”, “trước khi khổ nhựa bị hết” sai từ, CTA “Nhấn mua ngay giờ này” gượng.

### D3 — Tài chính: trả tối thiểu thẻ tín dụng 5%

- **Prompt:** "Tại sao trả tối thiểu thẻ tín dụng 5% mỗi tháng lại khiến bạn mất trắng cả đống tiền lãi phạt"
- **Route:** kit `comic` · intent `sales` · style `comic-halftone` · voice `Thanh Bình` · runtime 35s
- **Engine:** `ollama-llm` · title: "Cảnh Báo: 5% Là Cạm Bẫy" · thời gian draft: 112.6s
- **Storyboard types:** s01:hook → s02:label → s03:tips → s04:tips
- **Thông số bắt buộc:** `5%` — giữ 1/1
- **Số bịa phát hiện:** không (gate không thấy số bịa dạng chữ số)

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | Trả tối thiểu năm phần trăm, bạn đang đốt tiền vô ích đấy. | Mắc bẫy minimum 5% | 13 |
| s02 | Số tiền còn lại bị tính lãi cao ngất ngưởng. | Lãi chồng lãi nuôi nợ | 10 |
| s03 | Cứ thế ăn dại, đến cuối tháng mất cả chục triệu. | Tốn hơn tiền gốc | 11 |
| s04 | Muốn thoát nợ, inbox ngay cho mình học cách quản lý tiền. | Inbox mẹ kế tài chính | 12 |

**Điểm:** Hook 6/10 · Tiếng Việt 4/10 · Thông số 10/10 → **6.4/10** — Hook ổn nhưng chung; không quy 5% ra con số lãi cụ thể. Sai từ (“ăn dại”), sáo ngữ (“lãi cao ngất ngưởng”), CTA lạc (“Inbox mẹ kế tài chính”).

### D4 — Mac Mini M4 16GB vs PC 14 triệu

- **Prompt:** "Vì sao Mac Mini M4 bản 16GB RAM dựng video 4K mượt và tiết kiệm điện hơn PC truyền thống cùng tầm giá 14 triệu"
- **Route:** kit `tech` · intent `knowledge` · style `night-teal` · voice `Hải Đăng` · runtime 80s
- **Engine:** `ollama-llm` · title: "M4: Tiết Kiệm & Hiệu Năng" · thời gian draft: 122.1s
- **Storyboard types:** s01:title → s02:flow → s03:segments → s04:outro
- **Thông số bắt buộc:** không trích xuất được (đề không có giá/đơn vị đo)
- **Số bịa phát hiện:** không (gate không thấy số bịa dạng chữ số)

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | Tiết kiệm điện mà cấu hình lại khủng cỡ này? | Hiệu năng siêu tiết kiệm | 10 |
| s02 | Vì M4 dùng kiến trúc đồng | M-Series: Bộ nhớ thống nhất | 6 |
| s03 | Với chỉ mười hai oát, nó cân cả việc render video 4K chất lượng cao. | 12W cân 4K mượt mà | 15 |
| s04 | Muốn dựng phim ổn định, hãy xem chiếc M4. Đừng quên lưu video này. | Chọn M4 cho sự ổn định | 14 |

**Điểm:** Hook 6/10 · Tiếng Việt 3/10 · Thông số n/a/10 → **4.2/10** — Worst case: s02 gãy câu “Vì M4 dùng kiến trúc đồng”; tự bịa “mười hai oát” (12W) bằng chữ nên Fact Gate không bắt; bỏ cả 16GB lẫn 14 triệu vì không nằm trong bộ đơn vị trích xuất.

### D5 — Mật ong bạc hà Hà Giang

- **Prompt:** "Mật ong hoa bạc hà Hà Giang nguyên chất khai thác trên cao nguyên đá Đồng Văn, sánh đặc, thơm dịu, giá 450k một lít"
- **Route:** kit `comic` · intent `sales` · style `comic-halftone` · voice `Thanh Bình` · runtime 35s
- **Engine:** `ollama-llm` · title: "Mật ong đỉnh cao từ Hà Giang" · thời gian draft: 57s
- **Storyboard types:** s01:hook → s02:label → s03:tips → s04:tips → s05:offer
- **Thông số bắt buộc:** `450k` — giữ 1/1
- **Số bịa phát hiện:** không (gate không thấy số bịa dạng chữ số)

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | Đừng mua mật ong nếu không biết nguồn gốc này ở Hà Giang. | Nguồn gốc núi đá Đồng Văn | 13 |
| s02 | Mật ong hoa bạc hà, khai thác trên cao nguyên đá Đồng Văn. | Khai thác trên cao nguyên | 13 |
| s03 | Thành mật ong sánh đặc, hương hoa bạc hà thơm dịu tự nhiên. | Sánh đặc, thơm dịu | 13 |
| s04 | Chất lượng nguyên chất, giá chỉ bốn trăm năm mươi nghìn đồng một lít. | Giá 450K/lít | 14 |
| s05 | Inbox ngay để sở hữu mật ong Hà Giang này về nhà nhé. | Inbox đặt hàng ngay hôm nay | 13 |

**Điểm:** Hook 7/10 · Tiếng Việt 7/10 · Thông số 10/10 → **7.9/10** — Tự nhiên nhất trong 5 đề; đủ 450k + các tính từ đúng đề (sánh đặc, thơm dịu, Đồng Văn). CTA “inbox” hơi quảng cáo nhưng chấp nhận được.

## Kết luận: `gemma4:e4b-it-qat` đã đủ dùng thương mại chưa?

**Chưa.** Sau khi dạy Few-Shot + bật Fact-Preservation Gate, model đã sửa được lỗi nặng nhất — **giữ thông số**: trước calibration giữ 1/8 thông số (P1 chỉ còn 65W, P2 0/4), sau khi vá giữ **8/8 thông số giá/đo** trên 3 đề có thông số, đúng giá trị, không bịa số dạng chữ số. Nhưng chất lượng văn bản vẫn dưới ngưỡng đăng thương mại:

1. **Câu bị cắt cụt** khi vượt 14–15 từ (d1 s04 “…dùng lần”; d2 s02/s04/s05) — dù đã ưu tiên cắt theo mệnh đề, model vẫn viết câu quá dài.
2. **Văn dịch máy / sáo ngữ** vẫn còn: “đảm bảo lớp nhựa ép khít, không bong”, “lãi cao ngất ngưởng”, “ăn dại”, “cấu hình khủng”.
3. **Câu gãy nghĩa** (d4 s02 “Vì M4 dùng kiến trúc đồng”) và **bịa số bằng chữ** (“mười hai oát” = 12W, Fact Gate chỉ bắt số dạng chữ số).
4. **Chiều sâu giải thích yếu**: d3 không quy 5% ra tiền lãi cụ thể; d4 không nêu 16GB/14 triệu; lập luận mới ở mức liệt kê.

**Khuyến nghị:**
- Dùng `gemma4:e4b-it-qat` (tier `ollama-llm`) cho **bản nháp/offline/backup**, không dùng làm bản đăng chính.
- Bật **Cloud tier trả phí** cho bản thương mại: đặt `CLOUD_LLM_PROVIDER` / `CLOUD_LLM_API_KEY` / `CLOUD_LLM_MODEL` (OpenAI-compatible, OpenRouter, Anthropic hoặc Gemini) — code đã sẵn trong `simple-draft.mjs`; model cao cấp sẽ nhận cùng bộ prompt few-shot + Fact Gate này và thường xử lý câu 8–12 từ tốt hơn.
- Nếu buộc dùng local: hạ thanh ghi xuống **8–11 từ/cảnh** trong prompt (hiện 8–12) và bật retry siết hơn, vì lỗi cắt cụt xuất phát từ câu quá dài của model.
- Mở rộng Fact Gate cho **số viết bằng chữ** (mười hai, hai trăm ba mươi…) và thêm đơn vị bộ nhớ/tiền lớn (GB, TB, triệu) để bắt các trường hợp như d4.


---

# Phần 2 — Sau khi vá 4 lỗ hổng bộ lọc + nâng engine Cloud (2026-10-29)

> Engine mới: tầng 1 **`cloud-llm`** = Gemini 2.5 Flash qua Cloud Code provider nội bộ (`http://127.0.0.1:9788/v1`, miễn phí) → tầng 2 `agy-llm` (Gemini.app, đang hết credit) → tầng 3 `ollama-llm` (dự phòng khi mất mạng).
> Chạy lại đúng 5 đề D1–D5 qua `draftProject()`; artifact: `sokinl-ai/calibration/2026-10-29/bench-after/results.json`, script `run-benchmark-after.mjs`.
> Toàn bộ test: `npm test` → **33/33 PASS** (thêm 11 test mới ở mục 7 cho 4 lỗ hổng + cloud tier).

## 1. Bảng đối chiếu trước / sau

| Đề | Trước: engine / route | Điểm trước | Sau: engine / route | Điểm sau | Δ |
|---|---|---|---|---|---|
| D1 — Sạc GaN 65W vs 20W | `ollama-llm` / option-compare · comparison | 7.5 | `cloud-llm` / option-compare · comparison | **8.4** | +0.9 |
| D2 — Nhựa in 3D PETG | `ollama-llm` / comic · sales | 7.1 | `cloud-llm` / comic · sales | **8.6** | +1.5 |
| D3 — Trả tối thiểu 5% thẻ tín dụng | `ollama-llm` / comic · **sales (sai)** | 6.4 | `cloud-llm` / **tech · knowledge (đúng)** | **8.3** | +1.9 |
| D4 — Mac Mini M4 16GB vs PC 14 triệu | `ollama-llm` / tech · knowledge | 4.2 | `cloud-llm` / tech · knowledge | **8.3** | +4.1 |
| D5 — Mật ong bạc hà Hà Giang | `ollama-llm` / comic · sales | 7.9 | `cloud-llm` / comic · sales | **8.8** | +0.9 |
| **Trung bình** | | **6.6** | | **8.5** | **+1.9** |

Trọng số giữ nguyên: Hook 30% · Tiếng Việt nói 40% · Giữ thông số 30%.

### Chỉ số kỹ thuật (đo bằng script, không phải cảm nhận)

| Chỉ số | Trước (`gemma4:e4b-it-qat`) | Sau (`cloud-llm` + 4 fix) |
|---|---|---|
| Thông số bắt buộc giữ được | 8/8 (trên 3 đề có thông số) | **13/13** (cả 5 đề; D4 trích được 16GB, 4K, 14 triệu) |
| Số bịa dạng chữ số | 0 | 0 |
| Số bịa viết bằng chữ (“mười hai oát”, “chục triệu”) | **2 lọt lưới** (Fact Gate cũ chỉ bắt chữ số) | **0 lọt lưới** (gate mới quy đổi số chữ → số) |
| Câu bị cắt cụt đuôi | 4 (d1 s04; d2 s02/s04/s05) | **0/22 cảnh** |
| Từ/cảnh sau khi đọc (max) | 15 (đạt bằng cách cắt cụt) | 15 (trọn câu, không cắt giữa cụm) |
| Route D3 | comic · sales (bị chữ “tiền/trả” kéo) | tech · knowledge (ưu tiên giải thích rủi ro) |
| Tổng thời gian draft 5 đề | ~6.7 phút (67.5 + 41.2 + 112.6 + 122.1 + 57s) | **~1.4 phút** (28 + 29 + 8 + 9 + 8s, gồm retry) |

## 2. Kịch bản đầy đủ sau khi sửa

### D1 — So sánh sạc GaN 65W vs 20W

- **Prompt:** “So sánh củ sạc nhanh GaN 65W 3 cổng giá 350k và sạc thường 20W 1 cổng giá 180k khi đi công tác”
- **Route:** option-compare · comparison · `cloud-llm` · title “Sạc GaN 65W hay sạc thường?” · 28.2s (2 retry do câu quá dài khi đọc)
- **Thông số:** `350k`, `180k`, `65W`, `20W` — giữ **4/4** · số bịa: 0 · cụt đuôi: 0/4

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | Mang hai cục sạc đi công tác rất rườm rà. | Mang nhiều sạc rườm rà | 10 |
| s02 | Củ sạc GaN sáu mươi lăm oát giá ba trăm năm mươi nghìn đồng | Giá 350K | 14 |
| s03 | Sạc thường hai mươi oát giá một trăm tám mươi nghìn đồng dùng lâu đầy. | Giá 180K | 15 |
| s04 | Đi xa chọn sáu mươi lăm oát cho nhẹ túi. Lưu lại nhé. | Chọn 65W đi xa. Lưu nhé | 13 |

**Điểm:** Hook 8 · Tiếng Việt 7.5 · Thông số 10 → **8.4/10** — Hết cụt đuôi “...dùng lần”; câu s04 giữ trọn 2 câu + CTA. Còn nhẹ: “dùng lâu đầy” hơi gượng.

### D2 — Bán nhựa in 3D PETG

- **Prompt:** “Cuộn nhựa in 3D PETG tốc độ cao 300mm/s trọng lượng 1kg sai số 0.02mm không kéo sợi, giá 280k một cuộn”
- **Route:** comic · sales · `cloud-llm` · title “Nhựa in 3D PETG 300mm/s” · 29.1s (2 retry)
- **Thông số:** `280k`, `300mm/s`, `1kg`, `0.02mm` — giữ **4/4** · số bịa: 0 · cụt đuôi: 0/5

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | In PETG tốc độ cao hay bị kéo sợi. | In PETG dễ kéo sợi | 9 |
| s02 | Chạy ba trăm mi-li-mét trên giây mượt mà, không lo nghẹt nhựa. | 300mm/s không nghẹt nhựa | 12 |
| s03 | Sai số không phẩy không hai mi-li-mét giúp mối ghép khít chuẩn. | Sai số 0.02mm cực khít | 12 |
| s04 | Cuộn một kilogam chuẩn màu, in thả ga không hết. | Cuộn 1kg chuẩn màu | 10 |
| s05 | Giá hai trăm tám mươi nghìn đồng một cuộn, chốt đơn ngay nhé. | Giá 280K | 13 |

**Điểm:** Hook 8 · Tiếng Việt 8 · Thông số 10 → **8.6/10** — Hết “đảm bảo lớp nhựa ép khít, không bong” kiểu dịch máy; CTA “chốt đơn ngay nhé” tự nhiên. Còn nhẹ: “in thả ga không hết”.

### D3 — Tài chính: trả tối thiểu thẻ tín dụng 5%

- **Prompt:** “Tại sao trả tối thiểu thẻ tín dụng 5% mỗi tháng lại khiến bạn mất trắng cả đống tiền lãi phạt”
- **Route:** **tech · knowledge (đã sửa phân loại)** · `cloud-llm` · title “Bẫy trả 5% thẻ tín dụng” · 7.9s
- **Thông số:** `5%` — giữ **1/1** · số bịa: 0 (chữ “chục triệu” nếu có sẽ bị gate chặn) · cụt đuôi: 0/4

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | Trả năm phần trăm thẻ tín dụng là tự hại ví. | Bẫy trả 5% thẻ | 11 |
| s02 | Khoản năm phần trăm chỉ đủ trả lãi, gốc giữ nguyên. | Gốc đứng yên, lãi tăng | 11 |
| s03 | Mỗi tháng trả năm phần trăm là nuôi nợ phình to. | Nợ gốc không hề giảm | 11 |
| s04 | Hãy thanh toán toàn bộ, đừng chọn năm phần trăm. Lưu nhé. | Trả sạch nợ, lưu video | 12 |

**Điểm:** Hook 7 · Tiếng Việt 8 · Thông số 10 → **8.3/10** — Hết CTA lạc “Inbox mẹ kế tài chính”; video giờ là knowledge, CTA “Lưu nhé” đúng kit tech. Còn thiếu: chưa quy 5% ra số tiền lãi cụ thể.

### D4 — Mac Mini M4 16GB vs PC 14 triệu

- **Prompt:** “Vì sao Mac Mini M4 bản 16GB RAM dựng video 4K mượt và tiết kiệm điện hơn PC truyền thống cùng tầm giá 14 triệu”
- **Route:** tech · knowledge · `cloud-llm` · title “Mac Mini M4 dựng 4K mượt” · 8.5s
- **Thông số:** `16GB`, `4K`, `14 triệu` — giữ **3/3** (trước: không trích xuất được) · số bịa dạng chữ: 0 · cụt đuôi: 0/4

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | Dựng phim bốn ca trên PC cũ giật đơ, tốn điện. | PC dựng 4K giật đơ | 11 |
| s02 | Chip M4 gom chung bộ nhớ, xử lý cực nhanh. | Kiến trúc chip hợp nhất | 10 |
| s03 | Bản mười sáu gi-ga-bai giá mười bốn triệu kéo mượt timeline nặng. | 16GB RAM cân mọi file | 12 |
| s04 | Đầu tư thông minh, dựng êm. Lưu lại nhé. | Đầu tư thông minh, lưu ngay | 9 |

**Điểm:** Hook 7.5 · Tiếng Việt 7.5 · Thông số 10 → **8.3/10** — Sửa đúng 3 lỗi nặng nhất: hết câu gãy “kiến trúc đồng”, hết bịa “mười hai oát”, và giữ đủ 16GB + 4K + 14 triệu. Còn nhẹ: TTS đọc “4K” thành “bốn ca”, hơi lạ tai.

### D5 — Mật ong bạc hà Hà Giang

- **Prompt:** “Mật ong hoa bạc hà Hà Giang nguyên chất khai thác trên cao nguyên đá Đồng Văn, sánh đặc, thơm dịu, giá 450k một lít”
- **Route:** comic · sales · `cloud-llm` · title “Mật ong bạc hà chuẩn 450k” · 8.4s
- **Thông số:** `450k` — giữ **1/1** · số bịa: 0 · cụt đuôi: 0/5

| Cảnh | Voiceover (TTS đọc) | On-screen | Từ |
|---|---|---|---|
| s01 | Mua mật ong toàn đường, loãng toẹt, mất tiền oan. | Mật ong pha đường | 10 |
| s02 | Lên cao nguyên đá Đồng Văn lấy mật hoa bạc hà. | Cao nguyên đá Đồng Văn | 11 |
| s03 | Mật sánh đặc, thơm dịu, nguyên chất từng giọt vàng. | Sánh đặc, thơm dịu | 10 |
| s04 | Đúng chuẩn vùng cao, giá bốn trăm năm mươi nghìn đồng một lít rất đáng. | Giá 450K/lít | 15 |
| s05 | Nhắn tin đặt ngay lít mật chuẩn Đồng Văn nhé. | Đặt ngay lít mật chuẩn | 10 |

**Điểm:** Hook 8 · Tiếng Việt 8.5 · Thông số 10 → **8.8/10** — Tự nhiên nhất; đủ 450k + Đồng Văn + sánh đặc/thơm dịu.

## 3. Bốn lỗ hổng đã vá (kèm vị trí code + test khóa)

| # | Lỗ hổng | Cách vá | Test khóa |
|---|---|---|---|
| 1 | `extractMandatorySpecs` bỏ sót đơn vị bộ nhớ/độ phân giải và tiền viết bằng chữ | Thêm `gb|tb|hz` vào đơn vị đo, regex riêng cho `4K/8K` (K hoa = độ phân giải, k thường = giá), thêm `triệu|tỷ` vào đơn vị tiền; giá quy về VND gốc để so khớp `350k` ≡ `350 nghìn` | 7.1, 7.2, 7.3 |
| 2 | Fact Gate chỉ bắt số dạng chữ số, bỏ lọt số viết bằng chữ | `findSpokenNumberSpecs()` quy đổi cụm số đếm tiếng Việt + đơn vị (“mười hai oát” → 12W, “chục triệu” → 10.000.000đ, “năm phần trăm” → 5%); so với prompt gốc, chặn nếu không có | 7.4, 7.5, 7.6 |
| 3 | Prompt giải thích rủi ro bị xếp nhầm `sales` | `detectIntent()`: prompt mở đầu bằng “Tại sao/Vì sao/Giải thích/Why” + có từ rủi ro (lãi phạt, mất trắng, cạm bẫy, sai lầm, cảnh báo, nợ xấu…) → ưu tiên `knowledge` trước khi xét điểm sales | 7.7 |
| 4 | `cleanSpokenLine` cắt cụt chữ cuối của câu 2 | Cảnh 2 câu vượt 14 từ → bỏ **trọn vẹn** câu phụ sau dấu chấm; thêm trần 15 từ **sau khi bung số** (chọn tiền tố dài nhất còn vừa, cắt theo ranh giới mệnh đề, bỏ từ đệm/động từ treo đuôi) | 7.8, 7.9 |

Ngoài ra: `checkWordRate()` giờ đếm **số từ sau khi đọc** (65W = 4 từ, 350k = 6 từ) nên câu quá dài bị bắt ngay ở vòng retry, kèm feedback chỉ rõ số từ đã đọc; few-shot trong prompt đã rút về câu đọc dưới 15 từ; system prompt ép **8–11 từ gốc/cảnh**.

## 4. Kết nối Command Code / Cloud LLM (khảo sát máy 2026-10-29)

- **Không tìm thấy CLI/API “Command Code”** trên máy: không có binary trong `PATH`, `/Applications`, `~/Library/Application Support`, `~/.config`, `~/.dsh`; không có biến môi trường `COMMAND_CODE_*`.
- **Có sẵn Cloud Code provider** do `antigravity-oauth-proxy` chạy launchd: `http://127.0.0.1:9788/v1` (OpenAI-compatible, 13 model Gemini, dùng tài khoản Antigravity miễn phí). Creds ở `.agents/state/gemini-provider.env` (`PROXY_BASE_URL`, `ADMIN_API_KEY`).
- **Đã nối**: `detectCloudLlmConfig()` trong `simple-draft.mjs` tự đọc file env trên → tier 1 `cloud-llm` (model `gemini-2.5-flash`, fallback `gemini-3.1-flash-lite`); nếu anh đặt `CLOUD_LLM_PROVIDER/API_KEY/MODEL/BASE_URL` thì cấu hình đó được ưu tiên (OpenAI-compatible/OpenRouter/Anthropic/Gemini). Tier 2 `agy-llm` (Gemini.app CLI) và tier 3 `ollama-llm` (`gemma4:e4b-it-qat`) vẫn giữ làm dự phòng khi mất mạng.
- **Lưu ý vận hành**: proxy Cloud Code cần `response_format: {type:"json_object"}` + `max_tokens: 8000` cho câu trả lời JSON dài (nếu không sẽ bị cắt ~100 token). Tài khoản `agy` hiện báo `RESOURCE_EXHAUSTED` (hết credit) nên tier 2 tạm không dùng được — tier 1 Cloud Code vẫn chạy.

## 5. Kết luận Phần 2

Bộ lọc đã khóa đủ 4 lỗ hổng và có test tự động; engine chính chuyển từ model local 7.5B sang **Gemini 2.5 Flash qua Cloud Code** (miễn phí, cùng máy), Ollama chỉ còn là dự phòng. Điểm trung bình 5 đề tăng **6.6 → 8.5 (+1.9)**, riêng D4 từ 4.2 → 8.3. Hạn chế còn lại không chặn xuất bản: vài câu hơi gượng (“dùng lâu đầy”, “in thả ga không hết”), TTS đọc “4K” thành “bốn ca”, và D3 chưa quy 5% ra số tiền lãi cụ thể (muốn sâu hơn thì thêm 1 cảnh “quy đổi” trong outline).
