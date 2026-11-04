# F7 — Render mẫu + qc.json cho 11 kit thiếu G3

> Kế hoạch thi công, lập 2026-11-03 17:20 +0700. Theo `docs/TONG-HOP-DANH-GIA-2026-11-03.md` Lượt 10 và `docs/DSH PHAN HOI.md` mục F7.
> Đồng bộ hồ sơ sau mỗi đợt: cùng file TONG-HOP, mục "Lượt 11".

## Giai đoạn A — nền bằng chứng (script local, 0đ LLM)

- [x] A1 Đo loudness 2 kit: ffmpeg không chuẩn hoá được (limiter mạnh → LUFS tụt; gain mạnh → true peak dương) → chuyển thành 2 task render lại ở đợt B0
- [x] A2 Sinh `qc.json` chuẩn schema (có `checks` + `verdict`) cho 5 kit đã có bằng chứng
- [x] A3 Mỗi kit đúng 1 mp4 + 1 qc.json ở gốc thư mục bằng chứng, bản thừa vào `archive/`
- [x] A4 Siết `theme-gate`: G3 phải `verdict: pass`, bỏ qua `archive/` + `history/`
- [x] A5 Chạy lại gate, kỳ vọng FAIL đúng 11 kit, 5 kit còn lại là G3 pass thật

## Giai đoạn B — 11 video mẫu, 6 đợt, worker Gemini (render tuần tự)

- [x] B1 `tech`, `property`
- [x] B2 `farm`, `comic`
- [x] B3a `option-compare` xong · [x] B3b `explainer` xong 04/11 10:37 (88,6s, music-only)
- [x] B4b `profile-intro` (16:9) xong · [x] B4a `product-promo` xong 04/11 09:25 (cắt 1,83s đen, QC 9/9)
- [x] B5 `english-learning` xong 10:01 (20,0s) · [x] `big-canvas` xong 10:22 (50,0s, dây chuyền local)
- [x] B6 `kinetic-type` xong 10:30 (15,1s, Remotion + camera drift)

## Giai đoạn C — đồng bộ hồ sơ (sau mỗi đợt)

- [x] C1 Bảng tiến độ "Lượt 11" trong `docs/TONG-HOP-DANH-GIA-2026-11-03.md`, điền số thật từng đợt
- [x] C2 Log verify + `docs/verify/INDEX.md`; `verify-log.sh check` PASS trên file TONG-HOP
- [x] C3 `.progress.md` cập nhật; plan đóng bằng `> Đóng:`
- [x] C4 Commit local hồ sơ/tools theo đợt (không commit `out/`)

## Nghiệm thu

- [x] `node tools/kit-gate/theme-gate.mjs --strict` exit 0 (16/16 PASS)
- [x] `node tools/plan-gate.mjs` exit 0
- [x] `bash tools/verify-log.sh check docs/TONG-HOP-DANH-GIA-2026-11-03.md` PASS

> Đóng: 2026-11-04 10:40 +0700 — 16/16 kit có G3 pass, `theme-gate --strict` PASS. Hai kit cuối làm bằng script local 0đ (kinetic-type Remotion, explainer music-only) vì mọi cầu worker free đã cạn quota/credit.
