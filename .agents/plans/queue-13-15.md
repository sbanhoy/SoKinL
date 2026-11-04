# Plan — chạy hàng #13–#15 (Kể chuyện thiếu nhi · Món ăn 30 giây · Tóm tắt sách)

- Ngày: 2026-11-01 · người viết: DSH · trạng thái: research 2/3 xong, chờ `kids-story` rồi giao thi công.
- Luật áp dụng: `sokinl-ai/docs/KIT-FORMATION-RULE.md` (G0 slot → G1 research → G2 khác biệt → G3 video mẫu + `qc.json`).
- **Không** đụng `sokinl-ai/app/kits.mjs` hay router `sokinl-video` cho tới khi có G3 + anh duyệt.

## Trạng thái 3 slot

| Slot | Kit id | Research (G1) | Engine dự kiến | Input bắt buộc | Dài |
|---|---|---|---|---|---|
| 13 | `kids-story` | `research/KIT-KIDS-STORY.md` (đang viết) | clone `agentvid-motion-comic-hype-9x16` → `agentvid-kids-story-9x16` | 5–8 dòng truyện + bài học (+ ảnh minh hoạ tuỳ chọn) | 60–180s, có voice |
| 14 | `food-recipe` | `research/KIT-FOOD-RECIPE.md` ✅ | clone `agentvid-motion-product-promo-9x16` → `agentvid-food-recipe-9x16` | **ảnh món thành phẩm (bắt buộc)** + 3 bước có định lượng + thời gian | 20–40s, voice + text |
| 15 | `book-summary` | `research/KIT-BOOK-SUMMARY.md` ✅ | clone `agentvid-motion-tech-brief-9x16` → `agentvid-book-summary-9x16` | tên sách + tác giả + 3 ý + 1 trích ≤25 từ | 60–90s, voice + text |

## Khuôn cảnh (chốt từ research, worker không được tự bịa thêm)

**#14 food-recipe — 7 cảnh:** hero món full-bleed (frame 0, ảnh món) → chip "N bước · X phút · Y người" → bước 1 → bước 2 → bước 3 (mỗi bước: định lượng + thời gian hiện trên hình) → món hoàn thiện góc khác → CTA "lưu để nấu". Cắt 1,2–2,0s ở đoạn bước.

**#15 book-summary — 4 nhịp:** hook 0–2s bằng **một câu trích** (không mở bằng câu hỏi) → stakes 2–6s (nỗi đau) → payoff 6–45s (**3 ý là trần**, mỗi ý = khái niệm + ví dụ + việc làm) → action 3–10s (1 việc làm trong 24h + CTA lưu). 140–160 từ/60s.

**#13 kids-story:** chờ dossier; dự kiến hook = câu hỏi/điều bất thường trong 3s, 5–7 cảnh, mỗi cảnh 1 câu thoại ngắn, kết = bài học 1 câu.

## Gate A (chặn từ gốc, không chỉ cảnh báo)

- food: cấm chữa bệnh/giảm cân/thải độc/bổ máu/kcal không nguồn/hình bác sỹ–bệnh viện; **định lượng "một ít"/"vừa đủ" bị chặn**.
- book: ≤25 từ/trích, ≤2 trích/video, luôn kèm bình luận, ghi tên tác giả + nguồn; không đọc nguyên chương; không hứa "đổi đời".
- kids: không dùng ảnh trẻ em thật khi chưa có consent; truyện phải public-domain hoặc tự viết; không quảng cáo chen trong nội dung hướng trẻ em.

## Thi công

1. Mỗi kit = 1 task spec `.agents/tasks/kit1{3,4,5}-<id>-engine.md`, giao `gem-task` (Gemini free), `write_scope` = đúng thư mục engine mới + `out/`.
2. Worker phải: clone engine nguồn, viết playbook `0.1.0`, render **1 video mẫu 9:16** + xuất `qc.json`; **không** sửa kit nguồn (gate checksum như kit10b).
3. DSH verify: `node tools/kit-gate/theme-gate.mjs`, `python3 tools/kit-gate/qc-frames.py`, soi vision 2–3 frame (gemini proxy).
4. Thứ tự: **14 → 15 → 13** (14/15 research đã xong, 13 chờ dossier; 14 là kit thương mại rõ nhất).
5. Sau G3: xin anh duyệt mới thêm block vào `kits.mjs` (risk=high, mặt tiền công khai).

## Không làm

- Không nhét 3 theme vào 1 engine chung ("mega kit") — mỗi kit 1 thư mục, xoá không di chứng.
- Không tái dùng ảnh trôi nổi làm mẫu; ảnh AI phải có disclosure.
- Không kéo dài video cho đủ giây (research: độ dài gần như không quyết định view).
