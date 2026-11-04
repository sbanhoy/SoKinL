# 3 việc tiếp theo của cụm 6 hiệu ứng — thiết kế ngắn

Ngày 2026-11-03 · loại: small change · nguồn: HANDOFF `session-ee13c64a`

## Ý định

Đóng nốt 3 việc treo trong handoff, theo đúng thứ tự anh chốt:

1. Gate `check_overlay.py` báo sai ô S/A của e4.
2. Cắm `segments.py` + `pipeline.py` vào kit `footage-bum` thành bước `plan` sau `transcribe`.
3. Tự chọn cửa sổ hiệu ứng từ `words.json` thay vì nhập tay.

## Chẩn đoán việc 1 (đã kiểm bằng lệnh, không đoán)

Chạy lại gate trên `out/vfx-anim/e4.mp4` → **cả 5 ô S/A/B/C/D đều FAIL** (1.0:1), không phải 2 ô.

- Bbox DOM lấy đúng: `.tiers` đã co `scale(.88)`, `getBoundingClientRect()` trả `sq` tại (140, 944, 69×69).
- Chụp lại trang ở t=2.5s: đúng chỗ đó **có** ô đỏ `#EE5A44`.
- Cắt frame t=2.5s từ mp4: chỗ đó là nền tối (9,18,22) → **clip e4 cũ, lệch so với demo.html hiện tại**.

Nguyên nhân thật: mp4 render lúc 06:42 trong khi `demo.html` sửa 06:40, nhưng trang chỉ `goto` một lần lúc đầu → clip giữ layout cũ. Gate không sai số học, nó chấm vào vùng trống nên ra 1.0:1.

Hai lỗi thiết kế phụ của gate:

- Chấm một vùng phẳng vẫn in điểm thay vì nói "không thấy phần tử ở toạ độ này" → báo FAIL giả.
- e4 còn fail thật: `.cap b` 2.80:1, `.cap i` 1.85:1 (chữ trắng trên nền sáng, ngưỡng 3.0).

## Thiết kế

### Việc 1 — gate + render lại

- `check_overlay.py`: thêm kiểm tra căn khung. Nếu patch gần như một màu (`std < 0.12`) mà phần tử có màu nền khai báo → in `LỆCH KHUNG` và tính là FAIL cứng, kèm gợi ý render lại. Không chấm điểm vô nghĩa.
- `check_overlay.py`: thêm `--dump` ghi PNG vùng đang chấm để soi bằng mắt.
- `demo.html` e4: caption hạ xuống vùng tối hơn + scrim nhẹ sau chữ để đạt ≥ 3.0:1.
- Render lại **cả 6 clip** (e1–e6) để đồng bộ với html hiện tại, giữ bản cũ vào `out/vfx-anim/history/` theo AGENTS.local §8.

### Việc 2 — bước `plan` trong `footage-bum`

- `run.py` thêm `--effects <json|auto>`; sau bước transcribe gọi `tools/vfx/segments.py` bằng subprocess (không import, để `tools/vfx` vẫn độc lập) sinh `plan.segments.json`.
- Ranh giới talk/effect lấy từ `words.json`; `plan.json` thêm khoá `effects` + `segments_file`, không đổi schema cũ.
- `pipeline.py` chỉ dùng khi `--long-form`: cắt + chuẩn hoá + concat. Clip 45–60s vẫn đi đường `compose.py` như hiện tại — tránh đổi engine đang chạy được.
- Không đụng `compose.py`/`overlay.py` ở bước này (nhóm B cần mask, để giai đoạn sau như spec cũ).

### Việc 3 — `tools/vfx/auto_effects.py`

- Đọc `words.json`, quét chuỗi từ để tìm mốc số liệu: chữ số (`71,8K`, `92728`), đơn vị (`K`, `triệu`, `tỷ`, `%`), số viết chữ (`ba triệu`).
- Gom cụm trong cửa sổ ±1.2s, chọn tối đa 2 cửa sổ/clip, mỗi cửa sổ 3–5s, ưu tiên mốc có số to nhất.
- Chọn `kind` theo ngữ cảnh: có ≥2 số so sánh → `over-the-shoulder`; 1 số lớn → `glass-graph`; có "xếp hạng/chọn" → `tier-list`; không có số → bỏ, không bịa hiệu ứng.
- Xuất JSON đúng định dạng `segments.py` nhận: `[{"kind","at","dur","why"}]`; `--dry-run` in bảng để anh duyệt trước khi cắm.

## Không làm

- Không làm mask engine / composite 3 tầng (nhóm B) — việc riêng, đã có lộ trình trong spec 2026-11-02.
- Không đổi engine render của kit.
- Không thêm kit mới (§5 AGENTS.local).

## Kiểm

| Việc | Lệnh | Đạt khi |
|---|---|---|
| 1 | `check_overlay.py ... --e 4` và 5 clip còn lại | PASS, không còn dòng `LỆCH KHUNG` |
| 2 | `run.py --src footage-in --effects plan.json` trên dự án mẫu | có `plan.segments.json`, video ra đúng thứ tự, tổng thời lượng lệch < 0.15s |
| 3 | `auto_effects.py --words footage-in/words.json --dry-run` | in ≥1 cửa sổ có `why`, không cửa sổ nào không có số |
