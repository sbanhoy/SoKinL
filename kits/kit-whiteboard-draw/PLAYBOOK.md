# PLAYBOOK — kit-whiteboard-draw (Video vẽ tay bảng trắng)

Slot #40 · 9:16 1080×1920 · 25–35 giây/cảnh, tổng 2–6 phút · bảng trắng + nét bút + chữ viết tay · TTS Việt + phụ đề bắt buộc.
Research G1: `sokinl-ai/docs/research/KIT-WHITEBOARD-DRAW.md`. Luật 1 video = 1 kit, không trộn kit.

## 1. Khi nào dùng / khi nào không

**Dùng khi:**
- Nội dung **khô** (quy trình, luật, công thức quản trị, cách tính) mà vẫn cần người xem theo được.
- Muốn người xem **chụp lại màn hình**: cuối mỗi cảnh hình đã hoàn chỉnh và giữ 2–3 giây.
- Có script hoặc SRT sẵn; mỗi cảnh một ý.

**Không dùng — sang kit khác:**
- Có nhân vật, bối cảnh, câu chuyện → `animated-lecture`.
- Công thức toán cần bóc từng ký hiệu trên nền tối → `math-formula`.
- Có mascot, widget số liệu → `niche-explainer`.
- Meme người que 8 giây → `stickman-meme`.
- Cần sơ đồ khối chuyển động, mô phỏng chạy → `system-decode` (whiteboard vẽ **tĩnh dần**, không mô phỏng chuyển động).

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `scenes[].lines[]` | Có | Lời đọc từng cảnh; 1 cảnh = 1 ý, 25–35 giây |
| `scenes[].draw[]` | Có | Danh sách nét vẽ: `kind` (rect/circle/cross/arrow/check/brace/note), toạ độ trong khung 960×980, `when: [chỉ số dòng, giây chờ]`, `dur` |
| `scenes[].title` | Có | ≤ 12 từ viết tay, không viết lại y nguyên lời thoại |
| `brand` | Không | Mặc định brand SoKinL AI |
| `music` | Không | Mặc định **không nhạc** ở cảnh giải thích; nếu có thì −20 dB |

## 3. Bốn nhịp dựng

1. **Mở cảnh — 0–2s:** kicker nhỏ + tiêu đề viết tay, gạch chân kéo ra như nét bút. Không đọc lại tiêu đề.
2. **Vẽ theo lời — 2–25s:** mỗi nét bắt đầu đúng lúc giọng đọc nói tới ý đó (`when` trỏ vào chỉ số dòng, không phải giây tuyệt đối). Nét dài vẽ chậm, nét ngắn vẽ nhanh; giữa các cụm hình có khoảng dừng.
3. **Chốt cảnh — 25–33s:** nét cuối là câu trả lời (dấu bằng, dấu tích, khoanh đỏ), rồi **giữ hình 2–3 giây** cho người xem chụp.
4. **Sang cảnh sau:** bảng **không xoá** — hình của cảnh trước ở lại, cảnh sau vẽ thêm vào chỗ trống. Chỉ xoá khi sang chương mới.

## 4. Ba lỗi hay gặp + cách tránh

1. **Vẽ đều tay một tốc độ** → trông như máy chạy. Đặt `dur` theo độ dài nét: 0,8s cho dấu tích, 1,5–1,8s cho khung lớn; easing `power1.inOut`, không linear.
2. **Vẽ xong trước rồi mới nói** → mất tác dụng dẫn dắt. Mọi nét phải neo vào `when: [dòng, chờ]`, không dùng giây tuyệt đối (đổi giọng đọc là lệch hết).
3. **Nhồi 8 ý vào một cảnh 30 giây** → mắt không theo kịp. Trần: 5 đối tượng vẽ/cảnh, ≤ 12 từ viết tay/cảnh, ≤ 2 màu (than `#1f2328` + đỏ gạch `#d4543c`).

## 5. Gate kiểm

**QC máy (script, bắt buộc PASS trước khi giao):**
- MP4, 9:16, đúng **1080×1920**, **30fps**, **0 khung đen**, **0 freeze > 1,2s** (nền bảng phải có vệt lau trôi rất chậm).
- Loudness **−14 LUFS ±1**, true peak ≤ −1 dBTP.
- Mỗi cảnh 25–35s; tổng 2–6 phút (mẫu 2 cảnh 51s là bản demo renderer).
- Phụ đề có và khớp audio; phụ đề **không che** vùng đang vẽ.

**Gate nội dung (người duyệt):**
- Nét vẽ chạy theo lời, không vẽ xong trước; khung cuối cảnh giữ ≥ 2s.
- Chỉ hai màu; nét 8–10px; ≤ 5 đối tượng/cảnh.
- Không viết lại lời thoại thành chữ trên bảng; không vẽ biểu đồ có số mà không có số thật.
- Không bỏ phụ đề (người xem thường tắt tiếng).

## 6. Lệnh dựng

```bash
node scripts/generate-voiceover.mjs
node scripts/align-voiceover.mjs
node scripts/build-timeline.mjs          # sửa storyboard xong PHẢI chạy lại (storyboard được bơm vào index.html)
node scripts/render-and-verify.mjs --out=renders/master-9x16.mp4 --low-memory
```

Bẫy: `data/storyboard.json` không được đọc trực tiếp lúc render — nó được **inject** vào `index.html` bởi
`build-timeline`. Sửa hình mà không chạy lại bước đó thì snapshot/render vẫn ra hình cũ.
