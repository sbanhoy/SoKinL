# Tích hợp 6 hiệu ứng vào kit "Video tự quay" (footage-bum)  -  nghiên cứu

Ngày 2026-11-02 · trạng thái: đề xuất, chưa code

> **Giới hạn:** tài liệu này chỉ đúng cho clip 45-60 giây. Với video 30+ phút, kiến trúc phải đổi
> (chỉ chạy hiệu ứng trong cửa sổ, không chụp từng frame cả timeline). Số đo và cách sửa:
> `docs/superpowers/specs/2026-11-03-long-form-30-phut.md`.

## 1. Kit hiện có gì

`footage-bum` (id trong `sokinl-ai/app/kits.mjs:603`, skill `~/.claude/skills/sokinl-kit-footage-bum`),
engine nằm ở `video-kit-vn/studio/`:

| Bước | File | Việc |
|---|---|---|
| transcribe | `studio/transcribe.py` | Whisper word-timestamps → `words.json` |
| gate A | `content_plan.py` | nội dung, cắt đoạn thừa |
| gate B | `bumps.py` | bố cục thẻ bum, không che mặt |
| render | `studio/run.py` → `compose.py` | `overlay.py` sinh HTML → Playwright chụp PNG trong suốt → ffmpeg composite |
| qc | `selftest-src.sh` | kiểm thử |

Điểm quan trọng: kit **đã dùng đúng kiến trúc** của 6 hiệu ứng (HTML + Playwright + PNG alpha + ffmpeg).
Nên tích hợp là thêm lớp, không phải viết lại engine.

## 2. Sáu hiệu ứng chia 2 nhóm

| Nhóm | Hiệu ứng | Cần gì thêm |
|---|---|---|
| A. Không cần tách người | glass-graph, tier-list, color-grade | chỉ thêm template HTML + dữ liệu |
| B. Cần người che graphic | over-the-shoulder, text-behind, freeze-frame | thêm tầng mask theo frame |

Nhóm A cắm thẳng vào `overlay.py` như một loại "bump" mới.
Nhóm B cần đổi thứ tự composite trong `compose.py`: hiện là `footage → overlay`,
phải thành `footage → overlay_sau → người → overlay_truoc`.

## 3. Điểm nối cụ thể

- `overlay.py`: thêm `bump_kind` mới (`glass-graph`, `tier-list`) + `effect_window` (start/end) lấy từ `words.json`.
- `compose.py::render_overlay`: thêm tham số `layers=("back",)` và một lượt render nữa cho lớp trước.
- `compose.py` (ffmpeg): thêm `-filter_complex` 3 đầu vào khi dùng nhóm B.
- `studio/mask.py` (mới): Apple Vision person segmentation theo frame, cache `work/mask/%05d.png`. 150 frame ≈ 20 giây.
- `color-grade`: không cần overlay, chỉ thêm `-vf lut3d=tools/vfx/presets/leica-classic.cube` hoặc áp cho nửa khung khi mở bài.

## 4. Xung đột với luật kit, phải sửa

| Luật hiện tại | Vấn đề | Sửa |
|---|---|---|
| Cấm overlay ở giữa khung ~830px (che mặt) | over-the-shoulder và text-behind nằm đúng dải đó | Gate B cho phép nếu phần tử thuộc lớp **sau** người, cấm nếu thuộc lớp trước |
| Phụ đề đặt ≥1590px | caption của hiệu ứng đang ở 1400px | Hạ caption hiệu ứng xuống 1590px hoặc tắt caption kit khi bật hiệu ứng |
| 4 style màu cố định (bang-kem, studio-toi…) | hiệu ứng dùng palette tối riêng | Đưa màu hiệu ứng thành token theo style, không hard-code |
| 45-60s, 1 footage = 1 kit | 6 hiệu ứng × 5s nếu bật hết sẽ chiếm 30s | Chốt trần: tối đa 2 hiệu ứng/clip, mỗi cái 3-5s |

## 5. Dữ liệu cần bổ sung vào `script.json`

```json
"effects": [
  {"kind": "over-the-shoulder", "at": 12.4, "dur": 4.0,
   "data": {"cards": [{"label": "VIDEO 1", "value": "71,8K", "unit": "lượt xem"}]}},
  {"kind": "color-grade", "at": 0, "dur": 3.0, "data": {"preset": "leica-classic", "split": true}}
]
```
`at` lấy từ mốc từ trong `words.json` (khớp lúc người nói tới con số), không bắt người dựng canh tay.

## 6. Lộ trình 3 giai đoạn

1. **POC (1 ngày):** cắm glass-graph + color-grade vào một dự án footage-bum thật, đo thời gian render tăng bao nhiêu.
2. **Mask engine (1-2 ngày):** thêm `studio/mask.py` + composite 3 tầng + gate B mới. Làm 1 hiệu ứng (text-behind) trước.
3. **Đóng gói:** 3 hiệu ứng còn lại, style token theo 4 style kit, cập nhật `kits.mjs` (steps + notes) và playbook.

## 7. Rủi ro

- Render chậm: mỗi frame phải chụp 2 lớp + mask → ước tính gấp 2.5 lần thời gian hiện tại.
- Máy không có Vision (macOS cũ) thì chỉ dùng nhóm A, cần fallback rõ.
- Nếu footage là talking-head sát mặt (như clip demo), graphic sau lưng gần như không có chỗ. Khuyến nghị quay rộng hơn 15-20% hoặc dùng extend.
