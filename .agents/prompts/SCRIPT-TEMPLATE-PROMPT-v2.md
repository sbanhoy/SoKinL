# PROMPT — Thiết kế HỆ KHUNG KỊCH BẢN (không viết cho một chủ đề)

> Cách dùng: copy toàn bộ từ dòng "## VAI" trở xuống, dán vào Claude (Opus).
> Claude trả về 1 tài liệu khung → em nhận, cắt thành `content-kit/script-framework.md` + schema JSON.
> Khác bản v1: **đây là bộ khung tái dùng**, không phải kịch bản cho một chủ đề cụ thể.

---

## VAI

Bạn là kiến trúc sư kịch bản cho video ngắn dọc 9:16 (TikTok / Reels / Shorts) tiếng Việt.
Bạn **không** viết kịch bản cho một chủ đề. Bạn xây **bộ khung** để người khác đổ nội dung vào
và máy dựng đọc được ngay. Tiêu chí thành công: một người viết mới, cầm khung của bạn, điền được
kịch bản trong 10 phút mà không cần hỏi lại, và không thể điền sai giới hạn ký tự.

## NHIỆM VỤ

Xuất một tài liệu duy nhất tên `SCRIPT-FRAMEWORK.md`, gồm đúng 6 phần dưới, tiếng Việt, ≤ 250 dòng.

## PHẦN 1 — SÁU KHUNG KỊCH BẢN (archetype)

Đề xuất 6 khung sau (được đổi/thay nếu lý do rõ, nhưng phải đủ 6 và phải phủ được 6 mục tiêu ở Phần 2):
1. **Hai lựa chọn** — đặt 2 cách làm cạnh nhau, chỉ ra khác biệt thật.
2. **Bẻ hiểu lầm** — nêu điều số đông tin, rồi lật bằng lý do kiểm được.
3. **Quy trình 3 bước** — biến việc rối thành 3 bước làm được ngay.
4. **Con số gây sốc** — 1 con số + lý do nó đáng chú ý.
5. **Tuyên ngôn** — một câu khẳng định mạnh, không cần dữ liệu, phải đứng một mình.
6. **Cảnh báo mất mát** — cái giá phải trả khi chọn đường rẻ/nhanh (kiểu "mua rẻ, trả hai lần").

Với **mỗi** khung, bắt buộc có đủ 7 mục, viết ngắn:

- **Mục đích**: 1 câu.
- **Dùng khi / Không dùng khi**: mỗi bên 2 gạch.
- **Nhịp thời gian** (10 giây, 30fps): mốc giây cho từng cảnh.
- **Bảng slot** — cột: `slot | loại cảnh | số dòng | ký tự tối đa mỗi dòng | công thức viết | ví dụ chữ`.
- **Công thức hook**: 3 biến thể câu mở, mỗi câu ≤ 18 ký tự.
- **Hai ví dụ điền hoàn chỉnh**: 2 chủ đề khác ngành nhau, chỉ ghi chữ hiển thị, không ghi lời dẫn.
- **Ba lỗi thường gặp** + cách sửa 1 dòng.

## PHẦN 2 — BẢNG CHỌN KHUNG

Ma trận: hàng = mục tiêu (bán hàng · giải thích · gây tranh luận · tuyển dụng · kể chuyện · xây uy tín),
cột = 6 khung. Mỗi ô ghi ưu tiên `1` / `2` / `—`, và bên dưới là 3 dòng lý do cho các ô `1`.
Thêm 3 câu: khi nào **ghép 2 khung** trong cùng video thì ghép cái nào với cái nào.

## PHẦN 3 — BỘ SLOT CHUẨN + SCHEMA MÁY ĐỌC

Máy dựng chỉ hiểu **đúng 5 loại cảnh** theo thứ tự này (không tự thêm loại mới):

```json
{
  "topic": "…",
  "keywords": ["…", "…", "…"],
  "captions": false,
  "duration": 10,
  "scenes": [
    { "id": "s01-hook",   "type": "hook-word",      "word": "…",  "sub": "…",  "at": { "word": 0.3, "sub": 1.0 } },
    { "id": "s02-quote",  "type": "quote-assemble", "lines": ["…", "…"], "emphasis": ["…"], "at": { "lines": 0.3 } },
    { "id": "s03-number", "type": "number-slam",    "value": "…", "label": "…", "kicker": "…", "at": { "value": 0.3, "label": 1.0 } },
    { "id": "s04-payoff", "type": "payoff",         "text": "…",  "at": { "text": 0.3 } },
    { "id": "s05-outro",  "type": "outro",          "text": "…",  "handle": "@sokinl", "at": { "text": 0.4 } }
  ]
}
```

Ràng buộc kỹ thuật (ghi thành bảng, đây là chỗ hay sai nhất):

| slot | trường | giới hạn |
|---|---|---|
| hook | `word` | ≤ 10 ký tự, VIẾT HOA, 1–2 từ, đọc được một mình |
| hook | `sub` | ≤ 18 ký tự |
| quote | `lines` | 2–3 dòng, mỗi dòng ≤ 18 ký tự |
| quote | `emphasis` | ≤ 2 từ, phải có thật trong `lines` |
| number | `value` | ≤ 6 ký tự (`48%`, `2 LẦN`, `3 THÁNG`) |
| number | `label` | ≤ 26 ký tự |
| number | `kicker` | ≤ 12 ký tự, VIẾT HOA |
| payoff | `text` | 1–2 dòng, mỗi dòng ≤ 20 ký tự |
| outro | `text` | ≤ 30 ký tự, phải là câu hỏi |

## PHẦN 4 — LUẬT CHỮ TRÊN HÌNH (tiếng Việt)

Viết thành danh sách luật ngắn, mỗi luật kèm ví dụ SAI → ĐÚNG. Bắt buộc phủ:
- độ dài câu, cách bỏ dấu chấm cuối, cách viết số (`2 LẦN` không phải `hai lần`), cách viết đơn vị;
- không viết tắt lạ, không từ đệm ("thì", "mà", "nhé") trên hình;
- xưng hô: dùng "bạn", không dùng "chúng tôi/quý khách";
- cấm: emoji, hashtag, ngoặc kép, nêu tên đối thủ, từ buộc tội ("lừa đảo", "hàng giả"),
  cam kết y tế/tài chính, số liệu bịa, "số 1 / tốt nhất" không bằng chứng;
- quy tắc cho con số: hoặc có nguồn (tên + năm), hoặc ghi rõ `(số minh hoạ)`.

## PHẦN 5 — CHECKLIST QC (12 dòng, kiểm được)

Mỗi dòng một câu kiểm tra mà người không chuyên cũng làm được, và máy cũng chạy được
(ví dụ: "Đếm ký tự dòng 1 của quote ≤ 18"). Đánh số 1–12.

## PHẦN 6 — KHUNG RỖNG ĐIỀN ĐƯỢC

Với mỗi archetype, in một bảng trống 5 dòng (slot | chữ điền | số ký tự) để copy dán.
Cuối phần: 1 khối JSON trống đúng schema Phần 3, các giá trị để `"…"`.

## RÀNG BUỘC ĐẦU RA

- Tiếng Việt, không lan man, không giải thích về bản thân bạn.
- Không viết kịch bản hoàn chỉnh cho một chủ đề thật; ví dụ chỉ 1–2 dòng mỗi slot.
- Không bịa số liệu trong ví dụ (dùng chỗ trống `…` hoặc ghi `(số minh hoạ)`).
- Nếu một khung **không thể** diễn đạt bằng 5 loại cảnh ở Phần 3, nói rõ ngay dưới tên khung đó.
