# PHIEU-GEM-39: Dựng video «Giải mã hệ thống» luôn có lỗi 500 ở `/schematic` (script sơ đồ không tự thoát)

- Bậc R1, mốc cha `M-NEN`. Sửa lỗi phát hiện khi chỉ huy nghiệm thu E2E 16/12 (nằm trong việc nghiệm thu Studio anh giao).
- Bằng chứng (chỉ huy, 16/12): E2E lượt 2 log `/tmp/e2e-decode-1216e.log`: `08:29:26 HTTP_ERR 500 POST /api/projects/giai-thich-ben-trong-chiec-dong-2/schematic`. File `work/studio/giai-thich-ben-trong-chiec-dong-2/assets/media/schematic.svg` đã ghi lúc 15:28:57, tức 29 s **trước** khi có 500. Chạy tay `node tools/generate-schematic.mjs data/schematic.json /tmp/sch-test.svg` trong thư mục dự án: SVG ra ngay, tiến trình **treo > 120 s** không thoát.
- Gốc: `sokinl-ai/app/server.mjs:2532` gọi script với `timeout: 30000`; `tools/generate-schematic.mjs:268-319` có `import(framejam-bridge.mjs)` (dòng 278-280) làm event loop không rỗng, `main()` xong nhưng node không thoát → hết 30 s → server ném 500.

## Ghi được
`tools/generate-schematic.mjs` (chỉ dòng 316-319), file test mới `tools/test-generate-schematic-exit.mjs`, `work/2026-12-16-gem/`, `.agents/inbox/claude/TU-GEM-2026-12-16-39.md`. Cấm chỗ khác (không sửa `server.mjs`, `framejam-bridge.mjs`).
Trước khi ghi: `bash tools/scope-claim.sh claim tools/generate-schematic.mjs PHIEU-GEM-39`; `BỊ GIỮ` thì dừng.

## Việc
1. Test trước: `test-generate-schematic-exit.mjs` tạo thư mục tạm có `data/intake.json` (`{"prompt":"thử","kit":"kids-story"}`) + `data/schematic.json` (chép từ dự án trên), chạy script bằng `spawnSync` với `timeout: 15000`, kiểm: thoát mã 0, không bị kill vì hết giờ, file SVG tồn tại và bắt đầu bằng `<svg`. Chạy thấy đỏ.
2. Sửa: cuối file thành `main().then(() => process.exit(process.exitCode ?? 0)).catch((e) => { process.stderr.write(\`${e.message}\n\`); process.exit(1); });`. Không đổi gì khác.
3. Ghi vào báo cáo (chỉ đọc, không sửa): module nào trong chuỗi import của `framejam-bridge.mjs` giữ tiến trình sống (timer, socket…), 1-2 dòng.

## Điều kiện đạt (chỉ huy tự chạy lại)
- `node --check tools/generate-schematic.mjs && node tools/test-generate-schematic-exit.mjs` xanh, chạy < 15 s.
- `git diff tools/generate-schematic.mjs` chỉ đổi các dòng cuối.
- Không restart 4317, không commit. Chỉ huy nghiệm thu bằng E2E trình duyệt: không còn `HTTP_ERR 500 .../schematic`.
- Báo cáo `work/2026-12-16-gem/BAO-CAO-GEM-39.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-16-39.md`, ≤ 15 dòng.
- Xong: `bash tools/scope-claim.sh release tools/generate-schematic.mjs`.
