# Task: kit25 — app-teardown phải có cắt lớp 3D thật

- `risk=medium` · `model=gemini-3.8-flash-high` · ngày 2026-11-01 · người giao: DSH
- Lý do: G2 fail vì engine khai "bung máy CSS 3D axonometric 3–5 lớp" nhưng
  grep `translateZ|rotateX|rotateY|matrix3d|perspective` trong `~/.claude/skills/agentvid-motion-app-teardown-9x16`
  ra **0 hit**; `template/src` chỉ có `Root.tsx`, `index.ts`, `theme.ts`.

## Việc phải làm
1. Cài lớp 3D thật trong `template/src`: stage `perspective`, mỗi linh kiện là 1 layer `translateZ`
   cách nhau ≥ 60px, 3–5 layer; camera quét (orbit nhẹ hoặc dolly) bằng biến đổi CSS, **không dùng `useFrame`**.
2. Mỗi layer có animation tách khỏi khối (explode) rồi ráp lại; nhịp khớp beat.
3. HUD thông số (FUI): đường dóng + nhãn spec neo đúng layer, không nhấp nháy.
4. `cutout-packshot.mjs` giữ nguyên (đã có, dùng để tách nền ảnh packshot).
5. Cập nhật `SKILL.md` mô tả đúng những gì đã cài; xoá claim không có mã.

## write_scope
`~/.claude/skills/agentvid-motion-app-teardown-9x16/template/src/**`, `template/data/**`,
`scripts/cutout-packshot.mjs` (chỉ sửa nếu cần), `SKILL.md`.
Không sửa kit khác, không sửa `sokinl-ai/app/kits.mjs`, không chạm router.

## Acceptance (đo được, DSH verify tay)
1. `grep -rn "translateZ\|perspective" template/src | wc -l` ≥ 3 và có ≥ 3 layer khai báo.
2. Render mẫu 1080×1920 @30fps, 8–12s, ≥ 3 layer, từ 1 ảnh packshot có sẵn.
3. `python3 tools/kit-gate/qc-frames.py --dir <frames> --min-bbox 0.40 --min-std 26 --safe-top 300 --safe-bottom 1620 --min-bottom 1450 --max-bbox-width 0.92` → PASS.
4. Vision ≥ 8/10 (DSH tự soi bằng model vision, không tin worker tự chấm) và ghi vào `qc.json`
   (`dimensions, fps, duration, gate, vision_score, ngày, người soi`).
5. `qc.json` nằm cạnh mp4 mẫu.

## Dừng khi
- Đã render được nhưng vision < 8/10 sau **2 vòng** → dừng, ghi `RESULT.md` lý do, không tự hạ chuẩn.
- Không có ảnh packshot phù hợp → dừng, xin DSH asset, không bịa thiết bị.
