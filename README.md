# SoKinL

> Xưởng sản xuất nội dung video ngắn **9:16** tự động hóa theo mô hình **Local-first** trên macOS — biến mọi đầu vào thành video hoàn chỉnh, đạt kiểm định chất lượng và sẵn sàng đăng.
>
> 🎬 **Dùng thử ngay trên web: [SoKinL Studio — studio.kimminso.com](https://studio.kimminso.com/)** (dựng video từ một câu mô tả, miễn phí) · Trang giới thiệu: [sbanhoy.github.io/SoKinL](https://sbanhoy.github.io/SoKinL/)
>
> *A one-person, local-first studio on macOS that turns briefs and talking-head footage into QC-checked vertical (9:16) short videos in Vietnamese, run by a team of AI agents.*

---

## Tổng quan

**SoKinL** là hệ thống sản xuất video ngắn (1080×1920, 15–30s, tiếng Việt chuẩn dấu) vận hành trực tiếp trên máy Mac. Toàn bộ pipeline từ lên kịch bản, dựng cảnh bằng Remotion/FFmpeg, tạo nhạc nền, kiểm tra pixel/âm thanh cho tới giao file qua Telegram chạy tại chỗ: render, kiểm định và lưu trữ nằm trên máy; mô hình ngôn ngữ (DeepSeek, Claude) và sinh clip AI được gọi qua API khi cần.

### Nguyên tắc cốt lõi

- **Thẩm mỹ do Chỉ huy, cơ khí do Worker**: Chỉ huy thiết kế cảnh, chuẩn chuyển động, gu hình ảnh và bộ tiêu chí `QC.md`; worker (DSH) đảm nhận cắt ghép, render hàng loạt, chạy bộ kiểm và tự sửa theo ngưỡng đo được.
- **1 video = 1 kit**: Mỗi video chọn đúng một bộ kit thiết kế ngay từ đầu để giữ nhịp, bảng màu và kiểu chữ nhất quán.
- **Kiểm định thực tế**: Video chỉ tính là hoàn tất khi đã qua kiểm tra tự động (thời lượng, LUFS, khung hình, đồng bộ) và nghiệm thu hiển thị thực tế.
- **Tái dùng trước khi sinh mới**: Tài nguyên đã nghiệm thu được chuẩn hóa vào `assets/reusable/` và lập chỉ mục tại `assets/INDEX.md`.

---

## Cấu trúc dự án

| Thư mục / Tệp | Vai trò |
|---|---|
| `sokinl-core/`, `sokinl-ai/`, `sokinl-brand/` | Lõi render, hệ thống kit đồ họa và chuẩn nhận diện thương hiệu |
| `skills/` | Thư viện quy trình dựng theo từng dòng nội dung (ví dụ `minimal-talking-head`, `ds-tao-video`) |
| `sokinl-house/` | Văn phòng ảo điều phối cục bộ (HUD cổng `7787`) và bot Telegram |
| `tools/` | Bộ công cụ điều phối (`brain/`), kiểm định (`qc/`, `root-lint.sh`, `map-lint.py`) và trình duyệt kiểm tra (`browse.mjs`) |
| `map/` | Bản đồ hệ thống, quy trình và quy ước vận hành (`map/00-bat-dau.md`) |
| `assets/`, `music-lib/`, `video-lib/` | Kho tài nguyên hình ảnh, font, âm thanh và clip tái dùng |
| `kits/`, `video-kit-vn/` | Bộ kit mẫu và thành phần dựng tiếng Việt |
| `work/` | Không gian sản xuất theo từng dự án/ngày (`work/<ngày>-<việc>/`) |
| `tests/`, `bench/` | Bộ kiểm thử tự động và đo chuẩn hiệu năng |
| `AGENTS.md`, `NOW.md` | Hợp đồng vận hành cho agent và trạng thái công việc hiện hành |

---

## Quy trình sản xuất

```text
Đầu vào (Brief / Footage)
   │
   ▼
1. Chọn Kit & Shotlist ──▶ Chốt nhịp, font, bảng màu theo loại video
   │
   ▼
2. Dựng bản nháp (5–10s) ──▶ Kiểm tra bố cục, chữ, chuyển động sớm
   │
   ▼
3. Render & Hậu kỳ      ──▶ Remotion + FFmpeg + Âm thanh / Nhạc nền (-14 LUFS)
   │
   ▼
4. QC & Nghiệm thu      ──▶ Chạy bộ kiểm số + soi khung hình thật ──▶ Giao file
```

---

## Kiểm tra nhanh hệ thống

```bash
# Kiểm tra cấu trúc thư mục gốc hợp lệ
bash tools/root-lint.sh

# Kiểm tra tính nhất quán của bản đồ hệ thống
python3 tools/map-lint.py map
```

## Tài liệu liên quan

- Điểm bắt đầu cho thành viên / agent mới: [`map/00-bat-dau.md`](map/00-bat-dau.md)
- Quy ước vận hành chung: [`AGENTS.md`](AGENTS.md)
- Nhịp việc hiện tại: [`NOW.md`](NOW.md)

---

## Giấy phép

Mã nguồn và tài liệu trong repo phát hành theo **[CC BY-NC 4.0](LICENSE)**: được xem, chia sẻ, chỉnh sửa khi **ghi tên SoKinL** và **không dùng vào mục đích thương mại**. Font, nhạc, ảnh, clip của bên thứ ba giữ giấy phép riêng của chúng.

Muốn dùng thương mại: liên hệ chủ repo qua GitHub [@sbanhoy](https://github.com/sbanhoy).
