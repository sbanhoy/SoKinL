# PLAYBOOK — kit-science-paper (Giải thích bài báo khoa học)

Slot #29 · 9:16 1080×1920 · **180–300 giây**, một video một bài báo · nền tối, biểu đồ SVG hiện dần theo lời đọc, TTS Việt + phụ đề bắt buộc.
Research G1: `sokinl-ai/docs/research/KIT-SCIENCE-PAPER.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có **một** bài báo có DOI, có số liệu công khai, có 2–4 biểu đồ.
- Người xem cần hiểu câu hỏi nghiên cứu, cách làm, kết quả và giới hạn.
- Muốn phổ biến kết quả mà không cần quay mặt người.

**Không dùng — sang kit khác:**
- Một công thức, một chứng minh → `math-formula`.
- Dạy cả một chương giáo trình 3–4 phút → `animated-lecture`.
- Nét vẽ tay trên nền trắng, giọng giảng → `whiteboard-draw`.
- Kể chuỗi sự kiện lịch sử → `documentary`.
- Giải thích một hiện tượng trong 30 giây, không dẫn nguồn → `cinematic-explain`.
- Bản đồ nhiều nhánh để tự khám phá → `big-canvas-mindmap`.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `scenes[].lines[]` | Có | Lời đọc 6 cảnh; mỗi dòng ≤ 10 từ |
| `storyboard.charts[]` | Có | 2–4 biểu đồ: `id`, `type`, `title`, `unit`, `data`, `when: [dòng, chờ]` |
| `storyboard.charts[].data[]` | Có | `label`, `value`; ≤ 8 điểm mỗi biểu đồ |
| `data/facts.md` | Có | DOI + nguồn từng con số; không bịa số |
| `brand` | Không | Mặc định brand SoKinL AI |

## 3. Sáu nhịp dựng

1. **Câu hỏi nghiên cứu — 0–15s:** một câu đời thường, chưa có số.
2. **Bối cảnh — 15–50s:** trước nghiên cứu này người ta biết gì.
3. **Cách làm — 50s–1m40:** mẫu bao nhiêu, đo cái gì, trong bao lâu.
4. **Kết quả — 1m40–3m:** mỗi con số một biểu đồ hiện dần: trục trước, cột/đường sau, nhãn số cuối.
5. **Giới hạn — 3–4m:** 1 câu giới hạn, không được bỏ.
6. **Ý nghĩa + DOI — 4–5m:** ý nghĩa thực tế và DOI bài gốc.

## 4. Ba lỗi hay gặp + cách tránh

1. **Đọc abstract rồi làm video, không đọc phương pháp** → nói sai cỡ mẫu. Luôn ghi n vào facts.md.
2. **Biểu đồ hiện trước khi giọng đọc tới con số** → mọi biểu đồ neo `when: [dòng, chờ]`.
3. **Bỏ phần giới hạn** → cấm; luôn có 1 câu giới hạn.

## 5. Gate kiểm

**QC máy (bắt buộc PASS trước khi giao):**
- MP4 1080×1920, 30fps, 0 khung đen, 0 freeze ≥ 2s, motion energy đạt.
- Loudness −14 LUFS ±1, true peak ≤ −1 dBTP.
- `hyperframes check`: 0 lỗi.

**Gate nội dung (người duyệt):**
- Biểu đồ là SVG, không phải ảnh.
- Mỗi biểu đồ ≤ 8 điểm dữ liệu, có nhãn đơn vị.
- Cỡ mẫu và giới hạn được nói rõ; không dùng "chứng minh" cho tương quan.

## 6. Lệnh dựng

```bash
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs
node scripts/build-timeline.mjs          # sửa storyboard xong PHẢI chạy lại
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory
```

Bẫy môi trường: `npx` cần `NPM_CONFIG_CACHE=/tmp/npmcache`. KaTeX nằm trong `assets/vendor/katex/`.

## 7. Luật tách

- Với **math-formula**: math-formula là một công thức, một chứng minh, hình vẽ quanh ký hiệu. Science-paper là một nghiên cứu thực nghiệm có mẫu, có biểu đồ dữ liệu. Khác ở **đối tượng**: dữ liệu đo vs ký hiệu toán.
- Với **explainer**: explainer giải thích một khái niệm chung. Science-paper bắt buộc dẫn bài gốc và nói giới hạn.
- Với **whiteboard-draw**: whiteboard-draw là nét vẽ tay trên nền trắng. Science-paper là biểu đồ SVG dữ liệu.
- Với **animated-lecture**: lecture dạy khái niệm theo giáo trình 3–4 phút. Science-paper chỉ nói về **một kết quả mới**.
- Với **documentary**: documentary kể chuỗi sự kiện. Science-paper giải thích một bài báo đang có, có DOI, có phương pháp.