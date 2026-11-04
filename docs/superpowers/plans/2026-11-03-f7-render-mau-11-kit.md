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
- [x] B3a `option-compare` xong · [ ] B3b `explainer` nợ quota
- [x] B4b `profile-intro` (16:9) xong · [x] B4a `product-promo` xong 04/11 09:25 (cắt 1,83s đen, QC 9/9)
- [ ] B5 `english-learning`, `big-canvas` (big-canvas đang render local; english-learning nợ)
- [ ] B6 `kinetic-type` (nợ)

## Giai đoạn C — đồng bộ hồ sơ (sau mỗi đợt)

- [x] C1 Bảng tiến độ "Lượt 11" trong `docs/TONG-HOP-DANH-GIA-2026-11-03.md`, điền số thật từng đợt
- [x] C2 Log verify + `docs/verify/INDEX.md`; `verify-log.sh check` PASS trên file TONG-HOP
- [ ] C3 `.progress.md` (còn, plan chưa đóng) cập nhật; đóng plan bằng `> Đóng:` khi xong để `plan-gate` PASS
- [ ] C4 Commit local hồ sơ/tools theo đợt (không commit `out/`)

## Nghiệm thu

- [ ] `node tools/kit-gate/theme-gate.mjs --strict` exit 0
- [ ] `node tools/plan-gate.mjs` exit 0
- [ ] `bash tools/verify-log.sh check docs/TONG-HOP-DANH-GIA-2026-11-03.md` PASS
