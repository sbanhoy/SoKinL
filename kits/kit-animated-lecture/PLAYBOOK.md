# PLAYBOOK — kit `animated-lecture` (Bài giảng hoạt hình, slot #28)

9:16, vẽ tay hoạt hình + TTS + phụ đề cháy máy, 3–4 phút. Câu hứa: "Bài giảng 3–4 phút vẽ tay hoạt hình, có phụ đề."
Research gốc: `sokinl-ai/docs/research/KIT-ANIMATED-LECTURE.md`.

## Khi nào dùng / khi nào không

**Dùng khi:** đề bài là một chủ đề kiến thức cần giảng có hệ thống (khái niệm, cơ chế, quy trình) trong 3–4 phút: câu hỏi mở → 3–5 phần → tóm tắt → CTA. Kênh giáo dục, đào tạo nội bộ, brand giải thích chủ đề dài.

**Không dùng khi (chỉ sang kit khác):**
- Một tin/chủ đề công nghệ, kiểu bản tin 60–240s → `tech`.
- Sơ đồ hoá cả lĩnh vực trong MỘT bản đồ tư duy vẽ liên tục → `big-canvas`.
- Clip 60–90s "việc làm tay → AI làm thay", không lời thoại → `explainer`.
- Bài dạy tiếng Anh (lỗi hay gặp, IPA, quiz) → `english-learning`.
- Quảng cáo sản phẩm 15–25s → `product-promo`.
- Đề bài dưới 2 phút hoặc trên 5 phút, hoặc không có cấu trúc bài giảng → không phải kit này.

## Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `topic` | Có | Một chủ đề duy nhất. "Vì sao phải ngủ đủ" — không phải "sức khoẻ tổng quát" |
| `audience` | Có | Người xem là ai, 1 dòng. Quyết định từ vựng của bài |
| `hook` | Có | Câu hỏi mở hoặc nỗi đau, ≤ 15 từ. Cấm mở bằng chào hỏi |
| `sections[]` | Có | 3–5 phần. Mỗi phần: `title`, `idea` (1 ý duy nhất), `sketch` (phác tả hình vẽ), `keywords` (1–3 từ khoá lên bảng) |
| `proof_point` | Không | Tối đa 1 con số, phải kèm nguồn kiểm được. Không nguồn → bỏ |
| `recap_line` | Có | Câu chốt gói toàn bài, ≤ 20 từ |
| `cta` | Có | Đúng 1 hành động cụ thể, ≤ 8 từ |
| `brand` | Không | Logo, màu, font; thiếu thì dùng mặc định SoKinL AI |
| `style` | Không | `pencil` / `ink` / `chalk`; mặc định `ink` trên giấy ấm |
| `disclaimer` | Không | Dòng miễn trừ khi chủ đề nhạy cảm |

## 4 nhịp dựng (180–240 giây, 10–16 cảnh)

1. **Mở (0–8s):** câu hỏi hook hiện cùng nét vẽ đầu tiên — chữ hoặc hình được vẽ ra theo lời đọc. Không chào hỏi, không intro logo.
2. **Thân (8s–~3 phút):** 3–5 section, mỗi section 30–50 giây: dòng chữ tên section vẽ ra → một ý, một hình vẽ, nét hiện theo lời thoại → nghỉ ~0,5 giây trước section kế. Mỗi section là một móc giữ chân mới; không để khung hình đứng yên quá 3 giây.
3. **Chốt (~30–40s cuối):** recap — các hình chính thu nhỏ hiện lại trong 1 khung, giọng đọc đọc `recap_line`. Một thông điệp duy nhất.
4. **CTA/kết (8–12s cuối):** đúng 1 CTA + brand endcard. Kết cứng, không cảnh thừa sau CTA.

Lời thoại tổng: ~390–600 từ cho 3–4 phút (chuẩn 130–150 từ/phút), calibrate lại bằng timing TTS thật ở bước align — không tin con đếm từ.

## 3 lỗi hay gặp + cách tránh

1. **Nét vẽ lệch lời thoại** (vẽ xong mới đọc, hoặc đọc xong mới vẽ) → mất giá trị cốt lõi của format "vẽ theo lời". Tránh: build timeline theo word-timings của TTS trước, gắn stroke với từng cụm từ, rồi mới render.
2. **Bài dài rớt nhịp giữa chừng** — ≥3 phút là độ dài thiểu số, chỉ 4% marketer coi là hiệu quả nhất (Wyzowl 2026). Tránh: chia section rõ, mỗi 30–50 giây một móc mới (câu hỏi nhỏ, nét vẽ bất ngờ, đổi màu), có dòng chữ báo tên section.
3. **Chữ viết tay và phụ đề không đọc được trên điện thoại** — chữ nhỏ, phụ đề bị UI TikTok đè. Tránh: chữ vẽ tay cao ≥ 48px trên khung 1080×1920; phụ đề 2–5 từ/cụm, chừa 120px trên và 220px dưới; kiểm bằng snapshot từng cảnh.

## Gate kiểm

**QC máy (bắt buộc, chạy trước khi giao):**
- `qc=bash ~/.claude/skills/ds-tao-video/scripts/qc-video.sh out/master-9x16.mp4`
- 9:16, đúng **1080×1920**, **30fps**, âm lượng **−14 LUFS**, nhạc nền thấp hơn giọng 12–18 dB, **0 khung đen / khung đứng**.
- Phụ đề khớp lời thoại (`srt-qc.py`), không trễ quá 0,3 giây.
- Chữ không lọt safe-zone: chừa 120px trên, 220px dưới.

**Gate nội dung (người duyệt soi):**
- Câu mở là câu hỏi/nỗi đau, không phải chào hỏi hay tên brand? Sai → FAIL.
- Mỗi section đúng **một ý — một hình vẽ**? Section nào nhồi 2 ý → FAIL.
- Không khung hình đứng yên >3 giây trong phần thân? Có → FAIL.
- Con số lên hình duy nhất (`proof_point`) có nguồn ghi kèm? Không nguồn → FAIL, cắt số.
- Có khung recap đủ các hình chính + câu chốt? Thiếu → FAIL.
- Quét claim cấm: không "chắc chắn hiểu / thành thạo sau X phút / bao nhớ", không số liệu bịa, không chứng thực giả, không tên tổ chức bịa. Dính → FAIL.
- Đúng 1 CTA, kết cứng.

FAIL bất kỳ dòng nào → không giao, sửa rồi chạy lại cả hai gate.
