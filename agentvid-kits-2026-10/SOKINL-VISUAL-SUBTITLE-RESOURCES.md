# SoKinL AI Visual & Subtitle Suite — Icon, Bảng Vẽ Tay & Phụ Đề Cho Video Bài Giảng

Bộ tài nguyên **Ngày 4** (hình ảnh · hiệu ứng · phụ đề) — chốt đúng điểm yếu của video dọc: học viên lướt
trên điện thoại, thường **tắt âm thanh**, nên nếu thiếu hình minh hoạ rõ và **phụ đề từng câu** thì bài giảng
không truyền tải được. Tài liệu này là bản lưu chuẩn hoá + cách áp vào pipeline của công ty.

> Nguồn: chuỗi chia sẻ tài nguyên AgentVid (Ngày 4), tiếp nối `SOKINL-AUDIO-RESOURCES.md` (Ngày âm thanh).
> Lưu ngày 2026-10-29.

## 1. Iconify — kho icon vector nền trong suốt (dùng cho skill "Which One")

- **Link**: https://icon-sets.iconify.design/ · API: `https://api.iconify.design`
- **Là gì**: kho tổng hợp **200.000+ icon / 250+ bộ** (Material, Tabler, Phosphor, Simple Icons, SVG Logos…).
  Xuất SVG **nền trong suốt**, đổi màu bằng tham số `color`, tải lẻ hoặc hàng loạt, miễn phí, không cần đăng nhập.
- **License (đã kiểm bằng API `collection?prefix=…&info=true`)**: **mỗi bộ giữ license riêng**, không phải cả kho một license.

  | Bộ (prefix) | Tên | License | Tác giả |
  |---|---|---|---|
  | `mdi` | Material Design Icons | Apache-2.0 | Pictogrammers |
  | `tabler` | Tabler Icons | MIT | Paweł Kuna |
  | `simple-icons` | Simple Icons | CC0-1.0 | Simple Icons Collaborators |
  | `logos` | SVG Logos | CC0-1.0 | Gil Barbara |

  → Vì vậy **luôn ghi manifest license** khi tải (script bên dưới tự làm) và credit ở mô tả video / credit cuối clip.
- **Áp vào công ty — skill "Which One" (kit option-compare)**: mỗi lựa chọn gắn **1 icon** đúng chủ đề
  (app, tính năng, mức giá…) để học viên phân biệt bằng mắt, không cần đọc hết chữ. Icon đi theo cặp
  **icon + nhãn ngắn**, cùng kích thước, cùng màu accent brand.
- **Đã đóng gói thành tool**: `tools/agentvid-icons.sh` (curl + jq, ghi luôn `LICENSE-MANIFEST.txt`)

  ```bash
  # tìm icon
  bash tools/agentvid-icons.sh search "online learning" --limit 8
  # xem license trước khi dùng
  bash tools/agentvid-icons.sh license simple-icons tabler logos
  # tải SVG + PNG nền trong suốt vào project, màu theo brand
  bash tools/agentvid-icons.sh get simple-icons:duolingo simple-icons:khanacademy \
      --out option-compare-music-sources-9x16/assets/icons --color '#FFD166' --height 512 --png
  ```

  PNG cần `rsvg-convert` (`brew install librsvg`) — đã cài trên máy này. Không có PNG thì dùng thẳng **SVG**
  trong Remotion/HyperFrames (nhúng `<img src>` hoặc inline SVG), alpha vẫn chuẩn.
- **Lưu ý pháp lý**: license CC0 là của **file vẽ**, còn **logo vẫn là nhãn hiệu của chủ sở hữu** → chỉ dùng để
  so sánh/nhận diện đúng, **không** ngụ ý tài trợ, không chỉnh sửa logo, không dùng làm nền trang trí.

## 2. Excalidraw — bảng vẽ tay trực tuyến (sơ đồ tư duy, công thức)

- **Link**: https://excalidraw.com — miễn phí, **không cần đăng nhập**, mã nguồn mở (MIT), chạy ngay trên trình duyệt.
- **Là gì**: vẽ tay tự do như phấn trên bảng, có shape/mũi tên/text; xuất **PNG (nền trong suốt, scale 2–3x)** hoặc **SVG**.
- **Áp vào công ty**:
  - Kit **explainer / tech-brief**: phác sơ đồ tư duy, luồng quy trình, công thức → export PNG → đưa vào
    `assets/sketch/` → dùng làm scene nền hoặc overlay (nét vẽ tay tạo cảm giác đang được giảng trực tiếp).
  - Kit **option-compare**: vẽ bảng so sánh 2–3 cột bằng tay thay cho bảng CSS cứng → dễ sửa, không cần code.
  - Gửi ảnh sketch cho AI dựng video (image-to-video) khi cần chuyển động nét vẽ.
- **Quy ước brand (giữ nhất quán cả series)**: nét `#1e1e1e` trên nền trong suốt, 1 kiểu nét cho cả bộ,
  chữ tay dùng font mặc định của Excalidraw, nét dày ~2px, **lưu file `.excalidraw` gốc** vào
  `assets/sketch/source/` để sửa lại mà không vẽ lại từ đầu.

## 3. Subtitle Edit — tạo & căn chỉnh phụ đề (Whisper offline)

- **Link**: https://github.com/SubtitleEdit/subtitleedit — mã nguồn mở **GPL-3.0**, bản chính cho **Windows**
  (macOS/Linux chạy qua Wine hoặc dùng bản CLI/whisper trực tiếp).
- **Là gì**: trình soạn/sửa phụ đề mạnh: nhận diện giọng nói bằng **Whisper chạy offline trên máy** (tích hợp sẵn,
  tải model riêng), sync lại timing, **dịch + căn chỉnh phụ đề song ngữ**, sửa lỗi chính tả, xuất SRT/VTT/ASS.
- **Áp vào công ty**:
  - **Video đã xuất**: tạo phụ đề tiếng Việt từ audio, rồi **căn chỉnh song ngữ** (Việt + Anh) cho video bài giảng
    phát cho học viên quốc tế hoặc lớp song ngữ.
  - **QC phụ đề thủ công**: nghe lại từng câu, sửa tên riêng/thuật ngữ (Whisper hay sai tên sản phẩm, thương hiệu).
  - **Pipeline tự động của mình đã có sẵn**: `whisper` CLI (`/opt/homebrew/bin/whisper`) + `ffmpeg` sinh
    `<project>/out/captions.srt`; Subtitle Edit là **bước người sửa** sau đó, hoặc phương án khi cần GUI.
- **Đã đóng gói QC**: `tools/srt-qc.py` — kiểm tra SRT trước khi giao (cue quá dài, cue chồng nhau,
  thiếu dấu tiếng Việt, độ phủ phụ đề so với video):

  ```bash
  python3 tools/srt-qc.py <project>/out/captions.srt --video <project>/out/master-9x16.mp4
  # → PASS / PASS (có WARN) / FAIL + danh sách cue cần sửa; thêm --json để máy đọc
  ```

  Chuẩn đang dùng cho 9:16: **≤ 2 dòng/cue**, khuyến nghị **≤ 26 ký tự/dòng**, **≤ 42 ký tự/cue**,
  mỗi cue **0,8–6s**, không chồng thời gian, cue đầu xuất hiện **≤ 3s**, độ phủ chữ **≥ 55%** thời lượng.

## 4. Bảng áp dụng theo kit (1 video = 1 kit)

| Kit | Iconify | Excalidraw | Subtitle Edit / srt-qc |
|---|---|---|---|
| `option-compare` (Which One) | icon cho từng lựa chọn — **bắt buộc** | bảng so sánh vẽ tay (tuỳ chọn) | phụ đề câu hỏi–đáp, nhấn từ khoá |
| `explainer` | icon cho 3–5 mục lục | sơ đồ tư duy / công thức — **chính** | phụ đề song ngữ |
| `tech-brief` | icon thông số, badge | mũi tên/khung nhấn ý | phụ đề + sửa thuật ngữ |
| `farm-market` | icon nông sản, quy trình | sơ đồ quy trình sơ chế | phụ đề thoại người bán |
| `comic-hype` | icon nhãn "SALE/SỐC" | — (nét comic tự vẽ) | phụ đề punch-line |
| `product-promo` | icon tính năng | sketch callout sản phẩm | phụ đề CTA |

## 5. Checklist giao video (thêm 5 dòng so với chuẩn cũ)

1. Icon: có `assets/icons/*.svg` + `LICENSE-MANIFEST.txt`, không có icon "?" license.
2. Hình sketch: có bản PNG nền trong suốt + file nguồn `.excalidraw` nếu dùng Excalidraw.
3. Phụ đề: `out/captions.srt` tồn tại và `srt-qc.py` trả **PASS** (WARN thì ghi lý do chấp nhận).
4. Phụ đề **không che mặt/sản phẩm**, nằm trong safe area dưới (tránh 15% đáy cho UI TikTok/Reels).
5. Icon/sketch/logo đều có credit trong mô tả hoặc credit cuối clip.

## 6. Ghi chú sự kiện (theo bài chia sẻ)

- **Webinar tối thứ 5, 29/10**: anh Cường chia sẻ cách làm video bằng AI; link Zoom gửi trong group Zalo
  cộng đồng AgentVid. → Sau buổi, cập nhật lại mục 4 (bảng kit) bằng những gì học được.

## 7. File đi kèm trong repo

- `tools/agentvid-icons.sh` — tải icon Iconify + manifest license.
- `tools/srt-qc.py` — QC phụ đề 9:16.
- `agentvid-kits-2026-10/icon-packs/which-one/` — pack icon khởi điểm cho skill "Which One".
