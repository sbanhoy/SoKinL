---
name: sokinl-kit-app-teardown
description: "Playbook làm video bung máy thiết bị / sản phẩm công nghệ 20–30 s bằng kit app-teardown (engine sokinl-motion-app-teardown-9x16): video 9:16 dọc, 1080x1920 @30fps, music-only — không voice; bán cảm giác kỹ thuật – cao cấp của MỘT thiết bị (bung lớp Z-axis, macro quét chi tiết, HUD đo thông số, đóng gói logo); 3 style lab-steel / studio-warm / neon-teardown; tự động tách nền packshot qua scripts/cutout-packshot.mjs (rembg/PIL/ffmpeg); kiểm tra gate A/B/C, render proof và đóng gói out/. Dùng cho smartphone, linh kiện máy tính, bàn phím cơ, đồ gear, tai nghe, chip bán dẫn."
metadata:
  version: 0.2.0
  created: 2026-11-01
  kitId: app-teardown
  engine: sokinl-motion-app-teardown-9x16
  brandDefault: "SoKinL AI"
  output: "1080x1920 @30fps · 20–30 s · music only"
  tags: app-teardown, hardware, teardown, exploded-view, tech, 9x16, music-only, reels, tiktok
---

# App Teardown — Bung Máy Thiết Bị 9:16 (Music-Only)

> 1 video = 1 thiết bị = 1 style = 1 kit.
> `SK="$HOME/.claude/skills/sokinl-motion-app-teardown-9x16"`.
> Khác với `product-promo` (bán 1–6 sản phẩm theo lookbook), kit này bán **cảm giác kỹ thuật cao cấp, cơ khí chính xác và vi kiến trúc bên trong** của DUY NHẤT MỘT thiết bị.


> **Từ 22/12/2026, Studio và bản HyperFrames (`kits/kit-app-teardown/`) dùng hình 3D mới, anh Long duyệt hướng hình.** Dựng bằng kit này thì
> theo `kits/kit-app-teardown/PLAYBOOK.md`: dữ liệu ở `data/storyboard.json`, máy 3D tự chọn khối theo tên bộ phận, ảnh packshot là tuỳ chọn,
> không cần tách nền, nền studio sáng. Các mục 2, 3, 4 dưới đây chỉ còn đúng cho engine Remotion cũ (`$SK`); số trong ví dụ JSON là số giả, đừng chép.

---

## 1. Khi Nào Dùng / Khi Nào KHÔNG Dùng

- **NÊN DÙNG KHI:**
  - Sản phẩm là thiết bị phần cứng, đồ công nghệ, gear, phụ kiện cao cấp có **≥ 3 chi tiết kỹ thuật đáng khoe** (vi xử lý, buồng hơi tản nhiệt, bo mạch chủ, giáp kim loại, cổng kết nối mạ vàng, màn hình OLED).
  - Có sẵn ảnh chụp packshot rõ ràng trên nền đơn sắc (trắng/xám/đen) hoặc các ảnh chụp từng lớp linh kiện bóc tách.
  - Cần video phô diễn chiều sâu cơ khí, cấu trúc nhiều lớp (Exploded View Z-axis) kết hợp giao diện ngắm kỹ thuật FUI/HUD và thước đo thông số vi mô.
  - Định dạng hiển thị dọc 9:16 (1080x1920) chuẩn TikTok, Instagram Reels, YouTube Shorts.

- **TUYỆT ĐỐI KHÔNG DÙNG KHI:**
  - **Đồ ăn, thực phẩm, mỹ phẩm, thời trang mềm:** Những mặt hàng này không có cấu trúc cơ khí để "bung máy" hay đo đạc vi kiến trúc (→ Chuyển sang `product-promo` hoặc `farm-market`).
  - **Hàng hóa chỉ có 1 ảnh duy nhất, chất lượng thấp hoặc ảnh phối cảnh phức tạp (lifestyle room photo):** Tách nền sẽ bị rách nát và không có lớp để bung (→ Chuyển sang `product-promo` hoặc `comic-hype`).
  - **Sản phẩm phần mềm SaaS thuần túy không có thiết bị vật lý:** Chỉ có màn hình web/app (→ Chuyển sang `tech-brief` hoặc `explainer`).
  - **Video cần người thuyết minh nói dài:** (→ Chuyển sang `explainer` có voiceover).

---

## 2. Ảnh Đầu Vào Tối Thiểu & Quy Trình Tách Nền

Để có một video Teardown chuẩn mực:
1. **Ảnh packshot tối thiểu:** 1 ảnh chụp chính diện sản phẩm có độ phân giải tối thiểu ≥ 1200x1200px (tốt nhất là 2000px+ theo luật Q2 để khi macro zoom không bị vỡ hạt).
2. **Tách nền tự động (Background Cutout):**
   Chạy script tách nền nội bộ không dùng API đám mây trả phí:
   ```bash
   node "$SK/scripts/cutout-packshot.mjs" <đường-dẫn-ảnh> --id=<mã-sản-phẩm>
   ```
   Script sẽ tự động:
   - Ưu tiên công cụ mã nguồn mở `rembg` (u2net) nếu máy có sẵn.
   - Tự động fallback sang Pillow (PIL) phân tích màu 4 góc viền ngoài và tạo mặt nạ alpha trong suốt.
   - Xuất file PNG trong suốt tại `public/packshot/<id>.png` (`hasAlpha: true`) và ghi manifest vào `data/packshot.json`.

---

## 3. Lựa Chọn Phong Cách Thiết Kế (Styles)

Chọn 1 trong 3 style kỹ thuật trong `theme.json`:
1. **`lab-steel`** (Mặc định phòng Lab):
   - Nền than thép (`#0e1318`), ánh sáng xanh băng lạnh (`#38bdf8`), lưới tọa độ kỹ thuật chuẩn xác.
   - Thích hợp: Chip bán dẫn, máy chủ AI, bo mạch chủ, module tản nhiệt buồng hơi, linh kiện công nghiệp.
2. **`studio-warm`** (Apple-warm Sang Trọng):
   - Nền kem ấm (`#f6f3ed`), bóng đổ vật lý mềm mại, ánh sáng studio tôn vinh vật liệu nhôm anodized và kính.
   - Thích hợp: Smartphone flagship, tai nghe cao cấp, máy ảnh mirrorless, đồng hồ thông minh.
3. **`neon-teardown`** (Cyber Gaming Gear):
   - Nền tối sâu (`#09090d`), viền phát quang cyan (`#00f5d4`) và magenta (`#f72585`), giao diện HUD rực rỡ.
   - Thích hợp: Card đồ họa gaming, tay cầm console, chuột eSports, phụ kiện game thủ.

---

## 4. Quy Trình Sản Xuất 4 Bước

### Bước 1: Chuẩn bị Dữ liệu (`data/product.json`)
Tạo file cấu hình thiết bị:
```json
{
  "name": "Tên Thiết Bị",
  "category": "DANH MỤC THIẾT BỊ",
  "style": "lab-steel",
  "packshot": "packshot/<id>.png",
  "music": "audio/music/raw-minimal.mp3",
  "specs": [
    { "label": "Tiến trình", "value": "4nm FinFET" },
    { "label": "Hiệu năng NPU", "value": "850 TOPS" },
    { "label": "Băng thông", "value": "1.2 TB/s" },
    { "label": "Tản nhiệt", "value": "Buồng hơi kép" }
  ],
  "layers": [
    { "id": "shield", "label": "01. Giáp bảo vệ EMI Graphene", "z": 480 },
    { "id": "cooling", "label": "02. Buồng hơi tản nhiệt đồng kép", "z": 360 },
    { "id": "chipset", "label": "03. Vi xử lý NeuralCore X1 SoC", "z": 240 },
    { "id": "pcb", "label": "04. Bo mạch chủ HDI 12 lớp", "z": 120 },
    { "id": "casing", "label": "05. Vỏ đáy nhôm nguyên khối CNC", "z": 0 }
  ]
}
```

### Bước 2: Kiểm Tra Review Gates (A / B / C)
- **Gate A (Content & Asset Preflight):**
  - Ảnh packshot đã qua tách nền có kênh alpha thật (`hasAlpha: true`).
  - Thiết bị có tối thiểu 3 thông số đo lường (`specs`) và 3–5 lớp bóc tách (`layers`).
  - Text tiếng Việt đúng dấu chính tả, không bịa thông số sai thực tế.
- **Gate B (Motion & Aesthetic Rules):**
  - **Luật R1**: Cảnh bung lớp hold ≥ 0.8s; màn outro logo hold ≥ 1.0s.
  - **Luật R4**: Tổng số hiệu ứng chấn động toàn màn hình ≤ 3 lần/video. Không giật rung theo từng beat kick.
  - **Luật Q2 & Q3**: Ảnh không bị vỡ hạt khi zoom macro; không dùng hiệu ứng rung lắc cầm tay giả lập.
- **Ngưỡng Thị Giác (Vision Quality Gate):**
  - **Tỉ lệ bao phủ (BBox cao)**: ≥ 42% cho mọi frame, riêng frame mở màn (hook 01-hero-macro) ≥ 55%.
  - **Độ giàu tương phản (Std độ sáng)**: std trung bình toàn video ≥ 26.0 (riêng cảnh HUD specs ≥ 20.0). Text thông số phải dùng trắng/cyan sáng trên nền tối, có 2 lớp glow (`text-shadow`), không dùng chữ xám chìm trên nền đen. Khối chip có chiều sâu (đế BGA, vi mạch path SVG, LGA pins, highlight cạnh).
  - **Vùng an toàn (Safe Box 9:16)**: Toàn bộ nội dung chữ, HUD, packshot và nút bấm phải nằm trọn vẹn trong `y: 300–1620, x: 60–1020` để không bị giao diện TikTok/Reels/Shorts che khuất. Phân cảnh Outro: logo, wordmark và domain gom trong `y: 700–1500`.
- **Gate C (Render & Verification):**
  - Chạy script render có khóa render claim:
    ```bash
    node "$SK/scripts/render-and-verify.mjs"
    ```
  - Kiểm định tự động: Độ phân giải 1080x1920 @ 30fps, thời lượng 13–32s (chuẩn 15s/450 frames), không frame đen đầu/cuối.
  - Tự động trích xuất ≥ 6 ảnh QA vào `out/qa/`.

### Bước 3: Đóng Gói Xuất Bản
Sau khi Gate C pass, toàn bộ sản phẩm hoàn chỉnh nằm tại `out/`:
- `out/proof-15s.mp4` (Video master 9:16)
- `out/qa/*.jpg` (Bộ ảnh kiểm định chi tiết từng phân cảnh)
