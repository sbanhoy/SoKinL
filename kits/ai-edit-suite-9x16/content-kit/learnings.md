# Learnings — AI Edit Suite 9x16 (2026-11-01)

1. Trang SPA (Vite) phải render bằng Playwright mới đọc được nội dung; curl chỉ ra 941 byte vỏ.
2. Font viết tay Caveat **không có subset vietnamese** → chữ có dấu bị fallback, kerning vỡ. Dùng Dancing Script (có subset vietnamese) hoặc chỉ dùng chữ tay cho cụm ASCII.
3. Render HTML→frame bằng Playwright đạt ~7,7 fps ở 1080×1920 (1088 frame ≈ 141s) — nhanh hơn Remotion cho video dạng card/typography.
4. JPEG frame → h264 ra `yuvj420p`; phải thêm `scale=in_range=full:out_range=tv,format=yuv420p` + tag bt709 mới qua QC.
5. Review bằng `tools/review-proxy.mjs` bắt được lỗi thật (chữ tràn safe-zone dưới, số liệu tự mâu thuẫn 29+29 vs 58) — nên chạy trước khi render full, mỗi vòng ~20–40s.
6. Footer đặt ở y=1692 bị UI TikTok che; mọi thứ dưới y≈1600 phải coi là vùng chết.
