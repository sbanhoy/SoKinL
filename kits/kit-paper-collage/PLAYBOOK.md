# PLAYBOOK — kit-paper-collage (Tư liệu cắt dán giấy)

Slot #32 · 9:16 1080×1920 · 60–90 giây · ảnh bán sắc + giấy kraft + dây đỏ + con dấu.

## 1. Khi nào dùng / khi nào không
**Dùng khi:**
- Giải thích một chuỗi nhân quả bằng ngôn ngữ cắt dán giấy.
- Có 8–12 ảnh vật thể/quy trình có nguồn.
**Không dùng — sang kit khác:**
- woodcut-film: woodcut một màu, chậm, luận văn hoá.
- system-decode: sơ đồ khối kỹ thuật.
- documentary: kể chuyện dài 8–10 phút.
- cinematic-explain: 30 giây, hình điện ảnh.
- niche-explainer: mascot + widget số.

## 2. Input tối thiểu
| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| topic | Có | 1 dòng |
| facts[] | Có | chuỗi bước + ≥2 URL |
| photos[] | Có | 8–12 ảnh, có credit |
| vo_text | Không | 140–200 từ |
| brand | Không | mặc định SoKinL AI |

## 3. Bốn nhịp dựng (60–90s)
1. 0–5s: câu hỏi + 1 mảnh ảnh to.
2. 5–25s: bối cảnh bằng 3–5 mảnh ghép.
3. 25–75s: dây đỏ nối nhân → quả, mỗi mắt xích một mảnh, ≤3 con dấu ở chỗ ngoặt.
4. 75–90s: hệ quả + câu hỏi mở.

## 4. Ba lỗi hay gặp
1. Mảnh nào cũng xoay, khung nào cũng nghiêng.
2. Dây đỏ nối lung tung, không theo nhân quả.
3. Quá nhiều chữ cắt giấy, không đọc kịp.

## 5. Gate kiểm
- MP4 1080×1920, 30fps, 60–90s, có tiếng.
- Loudness −14 LUFS ±1 (qc-kit ±2), true peak ≤ −1 dBTP.
- 0 khung đen, 0 freeze >2s, motionEnergy true.
- Thoại 140–200 từ, câu ≤14 từ, 5s đầu là câu hỏi.
- Mỗi ảnh có credit; facts ≥2 URL.
- Không claim cấm, không số liệu không nguồn.

## 6. Luật tách
- woodcut-film: woodcut một màu, chậm.
- system-decode: sơ đồ khối kỹ thuật.
- documentary: 8–10 phút.
- cinematic-explain: 30 giây.
- niche-explainer: mascot + widget.