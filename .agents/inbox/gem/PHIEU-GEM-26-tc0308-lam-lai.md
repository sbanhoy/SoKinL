# PHIEU-GEM-26: làm lại TC-0308 (mục #4 của GEM-25 bị trả)

- Bậc R1, mốc cha `M-NEN`. Báo cáo `work/2026-12-13-gem/BAO-CAO-GEM-26.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-13-26.md`.
- Cấm: sửa bộ kiểm (`sokinl-ai/app/tools/qc-criteria/**`), xoá file. Không ghi `sokinl-ai/`.

## Vì sao bản GEM-25 bị trả
1. Sai chỗ: `ensureVersionsJson(outDir, …)` ghi `out/<kit>/data/versions.json` ở gốc workspace. Bộ kiểm (`d-framejam.mjs:632-642`) đòi **`<project>/data/versions.json`** với mọi `<project>` cấp 1–2 có `<project>/out/*.mp4`. Vá cũ không làm giảm con số 29.
2. `git apply --check` báo `corrupt patch at line 37` (hunk header sai số dòng).
3. Test chép lại hàm vào file test, không `import` mã thật → xanh không chứng minh gì.

## Việc
1. Đọc `sokinl-ai/app/tools/framejam-bridge.mjs:606-637` để lấy **đúng định dạng** `versions.json` mà studio dùng (khoá, kiểu). Không tự đặt định dạng mới.
2. Viết script bù một lần `work/2026-12-13-gem/va/backfill-versions.mjs <root> [--write]`: mặc định chạy thử (in danh sách project + nội dung sẽ ghi), `--write` mới ghi. Mỗi `out/*.mp4` một mục, `createdAt` = mtime thật của file. Bỏ qua `qc1000-*`, project đã có `versions.json`.
3. Test `work/2026-12-13-gem/va/backfill-versions.test.mjs` phải `import` script thật, chạy trên thư mục tạm.
4. Tìm (đọc mã, dẫn `file:dòng` đã `sed -n`) công cụ nào ghi mp4 vào `<project>/out/` mà không qua `deliver`; đề xuất vá đúng chỗ đó, diff phải qua `git apply --check`.

## Điều kiện đạt (dán output)
- `node --test work/2026-12-13-gem/va/*.test.mjs` xanh.
- Chạy thử `node work/2026-12-13-gem/va/backfill-versions.mjs "$PWD"` (không `--write`): in ≥ 29 project và đúng định dạng.
- `git apply --check <diff>` exit 0.
- Chỉ huy chạy `--write` và đo lại TC-0308.
