# PLAYBOOK — kit-cinematic-explain (Clip giải thích điện ảnh)

Slot #27 · 9:16 1080×1920 · 28–32 giây · ảnh cinematic + Ken Burns chậm + TTS Việt + phụ đề cháy máy.
Research G1: `sokinl-ai/docs/research/KIT-CINEMATIC-EXPLAIN.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Cần giải thích **một hiện tượng** trong 30 giây bằng ảnh đẹp + voice.
- Có 4–5 ảnh có quyền dùng (thật hoặc AI có nhãn).
- Không có footage quay tay, không cần hoạt hình nhân vật.

**Không dùng — sang kit khác:**
- Chủ đề là quy trình AI thay người → `explainer`.
- Vấn đề đời sống có địa điểm + số đo → `life-problem`.
- Cần sơ đồ tư duy nhiều nhánh → `big-canvas`.
- Giải thích bài báo có DOI và biểu đồ → `science-paper`.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `topic` | Có | 1 dòng: hiện tượng cần giải thích |
| `facts[]` | Có | Cơ chế + URL nguồn mở được |
| `photos[]` | Có | 4–5 ảnh, có quyền dùng; mỗi ảnh kèm `credit` |
| `vo_text` | Không | Sinh từ facts, 60–75 từ |
| `brand` | Không | Mặc định brand SoKinL AI |

## 3. Bốn nhịp dựng

1. **Mở — 0–3s:** câu hỏi hiện tượng, không chào hỏi, không logo. SplitText trồi từng từ ở hook.
2. **Thân — 3–18s:** giải thích cơ chế bằng 2–3 ảnh, mỗi ảnh một ý, lời khớp hình. Ken Burns chậm 1,04–1,08x.
3. **Chốt — 18–25s:** tóm cơ chế trong 1 câu; DrawSVG gạch chân câu chốt. Grade điện ảnh.
4. **CTA/kết — 25–30s:** 1 bước tiếp theo + logo end card 2–3s.

## 4. Ba lỗi hay gặp + cách tránh

1. **Ken Burns quá nhanh hoặc zoom quá sâu** → chậm, tinh tế, easing power1.inOut.
2. **Ảnh không khớp lời** → rà từng cặp câu thoại ↔ ảnh trước render.
3. **Nhạc cinematic to át giọng** → nhạc thấp hơn giọng 12–18 dB; caption không che chủ thể.

## 5. Gate kiểm

**QC máy (bắt buộc PASS):**
- MP4 1080×1920, 30fps, 28–32s, có tiếng.
- Loudness −14 LUFS ±1, true peak ≤ −1 dBTP.
- 0 khung đen, 0 freeze > 2s, motionEnergy true.

**Gate nội dung:**
- Thoại 60–75 từ, câu ≤ 12 từ, 3 giây đầu là câu hỏi.
- Mỗi ảnh có credit; facts có ≥ 2 URL mở được.
- Không claim cấm, không số liệu không nguồn.

## 6. Luật tách

- `explainer`: quy trình AI thay người, 60–90s, không voice.
- `life-problem`: vấn đề đời sống có địa điểm + số đo.
- `news-reel`: tin nóng, nhiều mốc diễn biến.
- `cinematic-explain`: hiện tượng tự nhiên/xã hội chung, 30s, ảnh grade điện ảnh.