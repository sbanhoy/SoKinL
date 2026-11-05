# Ba kit tiếp theo: myth-busting, product-launch, english-listening

Ngày 2026-11-04 · người làm: DSH (deepseek-v4.1-flash) · nguồn việc: `.agents/state/kit-queue.md` #24–26

## Ý định

Ba slot đã qua G0 (slot 24/26/39), G1 (research ≥3 nguồn), G2 (mục "Luật tách").
Còn thiếu đúng G3: video mẫu + `qc.json` pass + thumb 720×1280 + block + golive. Việc của phiên này là
đóng G3 cho cả ba, để `theme-gate --strict` không còn nợ ba dòng này.

## Ràng buộc

- 1 video = 1 kit, 9:16 1080×1920, 30fps, −14 LUFS, 0 khung đen, 0 khung đứng > 2s.
- Khung tái dùng: `kits/kit-learning-path` (kit chữ, đã pass QC). Sao chép frame (scripts/lib, assets, fonts),
  viết mới `index.html` + css + scene builder + data cho từng kit.
- TTS: tiếng Việt bằng vieneu (local, offline); tiếng Anh bằng `say` của macOS (thêm engine `macsay` trong
  bản sao của kit english-listening, không sửa kit khác).
- Dữ liệu mẫu, không phải dữ liệu thật của khách: ghi rõ trong `data/facts.md` + `storyboard.meta.note`.

## Cách dựng (đã chọn)

Một frame chung, ba bộ data + css + scene builder riêng. Không viết engine mới: kit chữ đã đủ cho cả ba
(myth-busting cần thẻ đối chiếu, product-launch cần nhịp 15s, english-listening cần phụ đề song ngữ).

Phương án bị loại: (a) nhân bản `kit-travel-spot` (cần ảnh có phép, ba kit này không cần ảnh);
(b) viết engine render riêng cho từng kit (đắt gấp 3, không thêm năng lực gì).

## Ba kit

| kit | slot | dài | nhịp | dữ liệu mẫu |
|---|---|---|---|---|
| myth-busting | 26 | 25–35s | hook sự thật → thẻ lời đồn (1 lần, tem SAI) → 2 bằng chứng có nguồn → chốt + nguồn | sạc qua đêm và chai pin; nguồn Apple + Battery University BU-808 (đã mở, đã đối chiếu câu chữ) |
| product-launch | 24 | 15s ±1 | pain → friction → reveal + 3 lợi ích → giá → 1 CTA | nồi chiên không dầu 5L, giá mẫu, ghi rõ demo |
| english-listening | 39 | 30–45s | bìa → 5 câu A2 (Anh đọc, Việt hiện sau) → 1 câu hỏi 4 lựa chọn → đáp án | truyện chợ thứ bảy, thì hiện tại đơn |

## Việc còn lại cho người thi công

- Câu tiếng Anh phải đúng ngữ pháp, chỉ ngắn; nghĩa Việt dịch theo câu, không dịch từng từ.
- Myth chỉ xuất hiện đúng 1 lần, chữ nhỏ hơn chữ sự thật; mọi bằng chứng viết khẳng định thuận.
- Giá/offer trong product-launch là dữ liệu mẫu: không hạn khuyến mãi giả, không đếm ngược.
