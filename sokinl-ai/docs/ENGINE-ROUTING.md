# Remotion ⇄ HyperFrames — 2 engine tồn tại song song

Luật anh Long chốt 2026-11-01: **bắt buộc 2 option cùng sống**, không deprecate cái nào.
Lý do anh nêu (đúng với trải nghiệm thật): Remotion mượt ở cảnh chuyển động, nhưng vài lần
*render cảnh đơn giản nhất* lại kém; HyperFrames làm cảnh đó tốt hơn.

## 1. Hiện trạng (đo bằng grep, 2026-11-01)

| Engine | Số kit | Kit |
|---|---|---|
| **HyperFrames** (`hyperframes@0.8.75`) | 9 | farm-market · tech-brief · tech-type · comic-hype · big-canvas-mindmap · option-compare-basic/pro · product-promo · profile-intro |
| **Remotion** (`remotion 4.0.242`) | 3 | kinetic-type · saas-demo · app-teardown |

→ Toàn bộ hệ kit đang chạy là **HyperFrames**; 3 kit mới thử nghiệm là **Remotion**.
Đây là lý do gốc của cảm giác "3 kit mới nhìn khác / chưa bằng" — khác engine, không chỉ khác theme.

## 2. Vì sao cảnh "đơn giản" lại dễ tệ hơn ở Remotion (3 nghi phạm, cần đo)

Bằng chứng cấu hình trong repo:

1. **Khung hình trung gian là JPEG** — `agentvid-motion-kinetic-type-9x16/template/remotion.config.ts`
   đặt `Config.setVideoImageFormat('jpeg')`. JPEG 4:2:0 làm **mép chữ màu** (cam trên kem, xanh trên teal)
   bị nhoè/viền bẩn, và nền phẳng bị ringing — đúng những cảnh "chữ to, ít chuyển động" là thấy rõ nhất.
   HyperFrames render bằng `hyperframes render -q high` (`scripts/render-and-verify.mjs`).
2. **Raster bằng GPU** — `setChromiumOpenGlRenderer('angle')` + ép `browserExecutable` sang Chrome hệ thống:
   khử răng cưa (antialias) phụ thuộc máy/phiên bản Chrome → chữ mảnh có thể mất nét.
3. **Concurrency 4, React dựng lại DOM mỗi frame** — cảnh tĩnh vẫn re-render; các phép biến đổi ở toạ độ lẻ
   gây rung 1px giữa 2 frame liền nhau (shimmer). CSS animation của HyperFrames giữ transform ổn định hơn.

**Chưa đo → chưa kết luận.** Phép thử rẻ (1 buổi, script local, 0đ):
render cùng một cảnh 10s tĩnh (1 dòng chữ + logo, không chuyển động) bằng cả 2 engine, rồi
(a) SSIM giữa 2 frame liền nhau (cảnh tĩnh phải ≈ 1.000), (b) crop 1:1 vùng mép chữ để soi viền màu,
(c) thử lại Remotion với `setVideoImageFormat('png')` + `setChromiumOpenGlRenderer('swangle')` để xác định
thủ phạm nào trong 3. Kết quả ghi `sokinl-ai/docs/engine-ab-2026-11.md`.

## 3. Luật chọn engine (đề xuất — áp sau khi có số A/B)

Mỗi kit khai `engine` trong `sokinl-ai/app/kits.mjs`; router đọc trường đó, không đoán theo id kit.

| Việc | Engine |
|---|---|
| Nhiều chữ/số, lưới layout, UI thật, screenshot, cảnh tĩnh dài, ít chuyển động | **HyperFrames** (mặc định) |
| Transform 3D, spring, camera quét, SVG morph, xếp lớp sâu, timeline nhiều nhánh | **Remotion** |
| Cần chụp trang web ngoài (saas-demo) | Capture bằng Playwright ở Node, **độc lập engine**; phần dựng video vẫn chọn theo 2 dòng trên |
| Kit mới chưa đo | HyperFrames mặc định, trừ khi có lý do ghi rõ |

Nguyên tắc: **engine là cái máy, look nằm ở theme tokens**. Đừng đổi engine để đổi look —
đổi theme rẻ hơn 10 lần. Đừng mặc định Remotion cho kit mới khi chưa có số A/B.

## 4. Hệ quả cho quyết định "kinetic look" (đang chờ anh)

- **tech-type-9x16 (HyperFrames)** đã có 6 động tác chữ + 3 style → muốn áp look này cho 9 kit còn lại
  chỉ cần port CSS/token, **cùng engine**, không phải migrate.
- **kinetic-type-9x16 (Remotion, 22 card shotcraft)** đẹp/giàu động tác hơn, nhưng áp cho toàn bộ
  = **port 9 kit HyperFrames sang Remotion** (rủi ro cao, phá gate hiện có).

## 5. Việc cần làm

- [ ] Chạy phép thử A/B ở §2 → `sokinl-ai/docs/engine-ab-2026-11.md`
- [ ] `kits.mjs` thêm trường `engine` (thay đổi sản phẩm → cần anh duyệt)
- [ ] Cấm mặc định Remotion cho kit mới khi chưa có số

## 6. Quyết định engine — **CHỐT 2026-11-01 19:55** (anh Long)

Anh chấm 3 video cùng script (10s, `.agents/plans/fair-look-test-3-engine.md`):
**trình bày: B thắng · chuyển động: C thắng · nội dung 10s quá ngắn để chấm**.

**Chốt: C — Remotion là engine chính**, vì video dài (30–60s+) cần chuyển động liền mạch.
Nhưng **không bỏ B**: phần "trình bày" của B (safe box 88px, thang cỡ chữ, khoảng trắng, 1 điểm nhấn)
phải **port vào theme Remotion** — nếu không, ta đổi lấy chuyển động và mất trình bày.

| Việc | Engine |
|---|---|
| Video mới, ≥15s, có chuyển động/chuyển cảnh nhiều | **Remotion** (mặc định mới) |
| Video rất ngắn (<15s) chỉ toàn chữ tĩnh, hoặc cảnh chữ cần pixel sắc tuyệt đối | HyperFrames |
| Kit đang chạy HyperFrames (9 kit) | **giữ nguyên**, không migrate hàng loạt; chỉ chuyển khi có lý do và đo lại |
| Kit mới phát sinh | Remotion, dùng theme đã port từ B |

## 7. Việc bắt buộc tiếp theo (nếu không làm thì quyết định này là tự hại)
1. Port luật trình bày B → theme Remotion: `.agents/tasks/remotion-port-presentation.md`.
2. Chặn khung trống (C đang có 1 frame trống ở 8.0s của bản test).
3. Test lại vòng 2 bằng script **30s** từ khung của Claude — 10s không đủ để chấm nội dung.
