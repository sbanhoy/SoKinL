# Design — cảnh nhánh big-canvas: khung không còn trống nửa dưới (04/11/2026)

- Người chốt: anh Long, chọn phương án A trong chat 04/11 15:2x.
- Kit: `big-canvas` (dự án `demo/qd-1104/bc-demo`, bản giao `out/big-canvas/`).

## Vấn đề

Camera mỗi cảnh nhánh đứng yên canh giữa **cả cụm** (node + mọi part), trong khi pen vẽ từ trên xuống.
3–4 giây đầu mới có vòng tròn + part đầu, phần dưới của cụm còn trắng.

Đo trên `big-canvas.v2-cauke.mp4` (khung 1080×1920, safe box 360..1620):

| mốc | mực trên/dưới | safe box trống |
|---|---|---|
| 47,0 s | 44..656 | 76% |
| 49,5 s | 192..1190 | 38% |
| 51,0 s | 44..1356 | 21% |
| 53,2 s | 0..1416 | 16% |

## Mục tiêu

- Trong suốt cảnh nhánh, mực chiếm ≥ 70% chiều cao safe box.
- Cuối cảnh vẫn thấy trọn cụm (không cắt node/part).
- Không đổi kịch bản, không đổi thời lượng, không đổi nội dung chữ.

## Không làm

- Không thêm sticky/thẻ chữ (phương án C) — thêm lời kịch bản không nói.
- Không xếp lại nội dung từng cảnh bằng tay (phương án B) — chỉ đỡ một phần, 8 cảnh phải sửa riêng.
- Không hậu kỳ ffmpeg, không đổi nhịp nhạc.

## Cách làm (A — camera lùi dần)

1. `scenes/canvas-world.js`: tách `groupX(info, W, padX)` khỏi `framing()` và thêm `frameBand(info, vis, screenCy, view, y0, y1, cap)`
   — canh một **dải y** của cụm với đúng bề ngang của cụm, hệ số phóng tối đa `cap`.
2. `scenes/canvas-scenes.js`, nhánh `fr.mode === "fit"`:
   - key 1 tại `arrive`: dải `[info.top - 36, part đầu + 24]`, `cap = 1,55`;
   - key 2 (nếu có ≥3 part) tại part thứ hai + 0,7 s: dải tới part đó, `cap = 1,35`;
   - key cuối tại part cuối + 0,8 s: **cả cụm** ở `fr.s` (1,22) — giữ nguyên hành vi cũ;
   - giữ drift 2% sau khi vẽ xong.
3. `MIN_S` vẫn là sàn: nếu dải cần lùi quá sàn thì bỏ key đó, dùng `fr`.

## Ràng buộc đã đo

- Bề ngang cụm s07 = 630 world px (cột 560 + badge/lane) → ở 1080 px, `s` tối đa ≈ 1,53 với padX 56;
  đây là trần thật, không phải 1,9.
- Vì vậy mục tiêu 70% đạt được bằng zoom 1,5–1,6 **và** canh giữa dải đang vẽ, không cần crop dọc.

## Rủi ro

- Chữ đổi cỡ giữa cảnh → chấp nhận 1–2 lần lùi, ease `power2.inOut`, không lùi trong lúc pen đang viết một part.
- Lane/badge có thể bị cắt mép ở key đầu → kiểm bằng snapshot, nếu cắt thì hạ `cap`.

## Nghiệm thu

- `node tools/kit-gate/qc-kit.mjs out/big-canvas/big-canvas.v3-*.mp4 --kit big-canvas` → pass 9/9.
- Đo mực ở 47 / 49,5 / 51 s: safe box trống ≤ 30% mỗi mốc (script đo trong `tmp/`, không giao).
- Soi 3 khung bằng vision (`gemini-3-flash` qua proxy 9788).
