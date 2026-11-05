# PLAYBOOK — kit-math-formula (Giải thích công thức toán)

Slot #30 · 9:16 1080×1920 · **45–120 giây**, một video một công thức · nền tối, công thức KaTeX, hình mọc quanh ký hiệu · TTS Việt + phụ đề bắt buộc.
Research G1: `sokinl-ai/docs/research/KIT-MATH-FORMULA.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Có **một** công thức, hằng đẳng thức, hoặc một bước chứng minh ngắn cần bóc từng ký hiệu.
- Người xem cần hiểu *ký hiệu này nghĩa là gì* trước khi hiểu cả dòng.
- Có 3–7 ký hiệu và ít nhất một ví dụ số để thay vào.

**Không dùng — sang kit khác:**
- Dạy cả một chương giáo trình 3–4 phút → `animated-lecture`.
- Nét vẽ tay trên nền trắng, giọng giảng, mọi môn → `whiteboard-draw`.
- Mổ một hệ thống vật lý (băng chuyền, cỗ máy) → `system-decode`.
- Giải thích một bài báo thực nghiệm có mẫu và biểu đồ → `science-paper`.
- Bản đồ nhiều nhánh để tự khám phá → `big-canvas-mindmap`.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `scenes[].lines[]` | Có | Lời đọc 6 cảnh; mỗi dòng ≤ 10 từ |
| `formula.blocks[]` | Có | Mỗi block một ký hiệu: `id`, `tex` (KaTeX), `operator`, `sup`, `when: [dòng, chờ]`, `ring: [dòng, chờ]` hoặc `null` |
| `formula.blocks[].name/value` | Có với block có `ring` | Tên gọi + một con số/ý nghĩa ngắn hiện trong thẻ |
| `circle.draws[]` | Không | Hình mọc ra: `axis`, `circle`, `arc`, `point1`, `pointm1`, `plus`, `zero` |
| `numbers[]` | Không | Các dòng thay số, mỗi dòng một `latex` + `when` |
| `brand` | Không | Mặc định brand SoKinL AI |

## 3. Năm nhịp dựng

1. **Câu hỏi — 0–8s:** một dòng chữ lớn, chưa có công thức. Đừng đọc lại tiêu đề.
2. **Công thức hiện — 8–20s:** từng ký hiệu sáng dần theo lời đọc, ký hiệu chưa nói để xám 16%.
3. **Bóc ký hiệu — 20–55s:** mỗi ký hiệu một vòng khoanh + một thẻ tên/giá trị; thẻ cũ tắt trước thẻ mới 0,25s.
4. **Hình mọc ra — 55–75s:** công thức thu nhỏ lên trên, đường tròn/đồ thị vẽ từ gốc; hình dựng từ cùng tham số với công thức.
5. **Thay số + chốt — 75–120s:** 2–3 dòng ví dụ số, dòng cuối là đáp án; chốt bằng "dùng khi nào / đừng dùng khi nào".

## 4. Ba lỗi hay gặp + cách tránh

1. **Hiện cả công thức ngay giây đầu** → mất tác dụng dẫn dắt. Mọi block phải neo `when: [dòng, chờ]`, ký hiệu chưa nói để opacity 0,16.
2. **Sửa `data/storyboard.json` mà không chạy lại `build-timeline`** → render vẫn ra hình cũ (storyboard được **inject** vào `index.html`). Đây là bẫy đã mất một vòng render.
3. **Vẽ hình bằng mắt** → góc và tỉ lệ sai. `circle.draws` chỉ có toạ độ dựng từ bán kính; đổi bán kính là mọi điểm đổi theo.

## 5. Gate kiểm

**QC máy (bắt buộc PASS trước khi giao):**
- MP4 1080×1920, 30fps, 0 khung đen, 0 freeze ≥ 2s, motion energy đạt.
- Loudness −14 LUFS ±1, true peak ≤ −1 dBTP.
- `hyperframes check`: 0 lỗi (contrast ≥ 3:1, không chồng chữ, không tràn khung).

**Gate nội dung (người duyệt):**
- Công thức là vectơ KaTeX, không phải ảnh.
- Mỗi ký hiệu được bóc có tên + một ví dụ số; không bỏ điều kiện của công thức.
- Chỉ một màu nhấn; hình không bị UI TikTok che (công thức ở nửa trên khung).

## 6. Lệnh dựng

```bash
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs
node scripts/build-timeline.mjs          # sửa storyboard xong PHẢI chạy lại
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory
```

Bẫy môi trường: `npx` cần `NPM_CONFIG_CACHE=/tmp/npmcache` (cache `~/.npm` trên máy này root-owned).
KaTeX nằm trong `assets/vendor/katex/` (MIT), không gọi CDN lúc render.
