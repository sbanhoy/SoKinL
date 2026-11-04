# 6 skill hiệu ứng video (bóc từ TikTok @maikimquy.topexpert, video 7703480723654626581)

Ngày: 2026-11-02 · Trạng thái: chờ anh duyệt · Người đề xuất: DSH

## 1. Ý định và lý do

Anh gửi 1 video TikTok 32 giây quảng cáo 6 hiệu ứng dựng phim bằng Claude Code, yêu cầu
"lấy ra đúng đủ 6 cái skill này". Yêu cầu cứng duy nhất: **kết quả phải đẹp giống video mẫu**.

Video không có thoại. Toàn bộ thông tin nằm trên màn hình. Em đã bóc bằng cách cắt 65 frame
(2 fps) rồi OCR từng frame bằng model vision `gemini-3.8-flash-high` qua proxy Antigravity
(0đ), sau đó mổ xẻ 6 frame đại diện để lấy bố cục, màu, chữ, chất liệu.

## 2. Sáu hiệu ứng đã xác định (đúng số, không thêm không bớt)

| # | Lệnh | Hiệu ứng | Dữ liệu cần | Cần tách người |
|---|---|---|---|---|
| 1 | `/over-the-shoulder` | 2 thẻ số liệu nằm **sau lưng** người nói, mỗi thẻ: bullet, nhãn VIDEO 1/2, số lớn, đơn vị | 2 thẻ (nhãn, số, đơn vị) | có |
| 2 | `/glass-graph` | Thẻ kính mờ: số lớn chạy đếm + 5 thanh bar mọc so le + hàng icon tương tác | số tổng, 5 giá trị bar | không |
| 3 | `/freeze-frame` | Dừng hình, cắt người thành sticker viền trắng, gắn 2 thẻ tên (tên + chức danh) lệch góc | tên, chức danh, mốc giây | có |
| 4 | `/tier-list` | Pill "Đang xếp hạng..." rồi thẻ tier S/A/B/C/D, chip công cụ rơi vào từng hàng | nhãn tier, item từng tier | không |
| 5 | `/text-behind` | Chữ khổng lồ (vd `98K`) nằm **sau đầu**, người che phần giữa chữ | chuỗi chữ lớn | có |
| 6 | `/color-grade` | Grade màu phim, chia đôi SAU/TRƯỚC | preset màu | không |

Bằng chứng: `tmp/ref/frm/` (65 frame gốc), spec từng frame ở `tmp/ref/dna/*.md`,
frame đại diện `e1b`(f0007), `e2`(f0016), `e3`(f0026), `e4c`(f0034), `e5`(f0043), `e6`(f0053).

## 3. Mục tiêu / phi mục tiêu

**Mục tiêu**
- 6 skill chạy được trên footage thật của anh, mỗi skill 1 lệnh, ra MP4 1080×1920 30fps.
- Nhìn giống video mẫu: cùng hệ hình khối (thẻ bo lớn, kính mờ, chip), cùng hệ chữ, cùng nhịp xuất hiện.
- Có bằng chứng đối chiếu: ảnh A/B (frame mẫu | frame render) cho từng skill, kèm điểm đo.

**Phi mục tiêu**
- Không dựng lại phần UI chat Claude Code, thanh trạng thái 9:41, bàn phím ảo trong video mẫu.
  Đó là vỏ quay màn hình, không phải hiệu ứng.
- Không làm giọng đọc, nhạc, phụ đề tự động. Đó là việc của `ds-tao-video`/`auto-edit`.
- Không đụng `sokinl-ai/**` và tầng kit đóng băng.

**Chống mục tiêu (làm ra cũng tính là fail)**
- Hiệu ứng "na ná" nhưng lệch hệ chữ/bo góc/màu tới mức nhìn 2 giây là thấy khác.
- Skill chỉ là file mô tả, không render ra được MP4.

## 4. Ràng buộc

- Máy: macOS arm64, không mạng khi chạy (trừ lần cài). ffmpeg, node v26, Playwright 1.60 + chromium-1248, Swift 6.2 đã có.
- 0đ: không gọi API trả tiền trong pipeline. QC bằng vision free qua proxy local.
- Tách người: `VNGeneratePersonSegmentationRequest` (Apple Vision, chạy Neural Engine, không tải model).
- Nguồn clip: 1 file MP4 dọc, hoặc 16:9 (engine tự crop giữa về 9:16 + scale 1080×1920).

## 5. Cách dựng: đã cân nhắc 3 đường

| Đường | Ưu | Nhược | Kết luận |
|---|---|---|---|
| A. Python + ffmpeg + HTML/CSS render từng frame bằng Playwright | Chữ/kính/bo góc khớp pixel vì cùng Chromium; không cần model; nhanh (~20s cho 5s clip) | Phải tự viết timeline bằng JS thuần | **Chọn** |
| B. Remotion (React) | Có sẵn hệ animation, dễ viết | Nặng node_modules, render chậm 5–10×, thừa cho 6 hiệu ứng ngắn | Loại |
| C. Thuần ffmpeg filter | Rẻ nhất | Không mask được người, drawtext không khớp typography | Loại |

Đường A ghép 4 tầng: `video gốc` → `graphic sau (HTML)` → `người đã tách (alpha)` → `graphic trước (HTML)` → `grade + encode`.

## 6. Hợp đồng dữ liệu (data.json)

```json
{
  "over-the-shoulder": {"cards":[{"label":"VIDEO 1","value":"71,8K","unit":"lượt xem"},{"label":"VIDEO 2","value":"71,6K","unit":"lượt xem"}]},
  "glass-graph": {"title":"Lượt xem · một reel","total":"92,728","bars":[86,72,64,58,41]},
  "freeze-frame": {"at":2.4,"name":"Mai Kim Quý","role":"FOUNDER"},
  "tier-list": {"pending":"Đang xếp hạng AI...","tiers":["S","A","B","C","D"],"items":{"A":["ChatGPT","Sora"],"B":["Canva","Gemini"],"C":["Runway"],"D":["Grok"]}},
  "text-behind": {"bigText":"98K"},
  "color-grade": {"preset":"teal-orange","split":true}
}
```
Thiếu field thì engine dùng mặc định lấy từ video mẫu, để chạy thử không cần chuẩn bị gì.

## 7. Cách đo "giống"

Mỗi skill có 1 frame mẫu. Sau khi render, script `ab.py` xuất ảnh ghép ngang (mẫu | render)
và đo:
- ΔE trung bình trên 5 màu chủ đạo của vùng graphic, ngưỡng ≤ 6.
- Tỉ lệ khớp bố cục: so bounding box từng phần tử với spec, lệch ≤ 3% khung.
- SSIM vùng graphic, ngưỡng ≥ 0.75 (chữ nền trong suốt nên không đòi cao hơn).

Em tự soi cặp A/B bằng vision và ghi điểm giống theo thang 10, kèm chỗ còn lệch.

## 8. Bàn giao

```
tools/vfx/                      # engine dùng chung
  cli.py  matte.swift  render_frames.mjs  composite.py  ab.py
tools/vfx/templates/<skill>.html
tools/vfx/presets/*.json
~/.agents/skills/<skill>/SKILL.md   # 6 thư mục, mỗi cái 1 lệnh + data mẫu
out/vfx-demo/<skill>.mp4            # render thử trên clip mẫu
out/vfx-demo/ab-<skill>.png         # ảnh đối chiếu
```

Lệnh chạy: `python3 tools/vfx/cli.py <skill> --in clip.mp4 --out out.mp4 --data data.json`

## 9. Việc còn để builder tự quyết

- Đường cong easing, thời lượng từng beat (mẫu chỉ có ~4–5 giây mỗi hiệu ứng, không đo được chính xác).
- Font: dùng SF Pro trên macOS là gần nhất; nếu thiếu bản quyền hiển thị thì fallback Helvetica Neue.
- Cách xử lý khi footage không có người (skill 1/3/5): báo lỗi rõ thay vì render sai.
