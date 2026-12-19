# PHIẾU GEM-58: CHÉP VIDEO G3 THẬT CỦA PRO VÀO 3 KIT ĐỢT 1 (19/12/2026)

**Người giao:** Pro, theo lựa chọn của anh Long 19/12 («Giao Gem chép»). Phạm vi phiếu chỉ gồm đúng việc dưới đây.
**Lý do:** video `out/master-9x16.mp4` hiện tại của `seecode-diagram`, `machine-sim-3d`, `machine-teardown-3d` là bảng 2D minh hoạ, không quay từ engine của skill (xem `.agents/inbox/claude/TU-PRO-20261219-bigupdate-dot1.md` §2, lưới `work/2026-12-19-pro/review/gem-dot1.png`). Pro đã quay bản thật từ SeeCode / machine-skill / teardown.

## Việc (làm theo thứ tự, không thêm việc)

1. `bash tools/scope-claim.sh claim sokinl-ai "PHIEU-GEM-58 chep G3 that"`. Nếu báo `BỊ GIỮ` thì dừng, ghi blocker.
2. Chạy khối lệnh này nguyên văn (bản cũ được cất vào `archive/`, không xoá):
```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"; P=work/2026-12-19-pro
for k in seecode-diagram machine-sim-3d machine-teardown-3d; do
  O=sokinl-ai/kits/$k/out; mkdir -p $O/archive
  mv $O/master-9x16.mp4 $O/archive/master-9x16.v0-gem-2d.mp4
  mv $O/qc.json $O/archive/qc.v0-gem-2d.json
  cp sokinl-ai/web/thumbs/$k.jpg $O/archive/thumb.v0-gem-2d.jpg
  cp $P/$k/out/$k/$k.v1-mau.mp4 $O/master-9x16.mp4
  cp $P/thumbs/$k.jpg sokinl-ai/web/thumbs/$k.jpg
done
node tools/kit-gate/qc-kit.mjs sokinl-ai/kits/seecode-diagram/out/master-9x16.mp4 --kit seecode-diagram --expect-sec 16
node tools/kit-gate/qc-kit.mjs sokinl-ai/kits/machine-sim-3d/out/master-9x16.mp4 --kit machine-sim-3d --expect-sec 28
node tools/kit-gate/qc-kit.mjs sokinl-ai/kits/machine-teardown-3d/out/master-9x16.mp4 --kit machine-teardown-3d --expect-sec 26
```
3. Sửa đúng 3 dòng trong `sokinl-ai/app/kits.mjs` (sửa tại chỗ, không viết lại file): ở dòng `qc-kit.mjs ... --kit <id> --expect-sec 12`, đổi `12` thành `16` cho `seecode-diagram`, `28` cho `machine-sim-3d`, `26` cho `machine-teardown-3d`. Hiện ở các dòng 2470, 2532, 2594; tự `sed -n` soi lại trước khi sửa. Sau đó chạy `node --check sokinl-ai/app/kits.mjs`.
4. `node tools/kit-gate/theme-gate.mjs --strict`, rồi trả claim: `bash tools/scope-claim.sh release sokinl-ai`.

## Không làm trong phiếu này
Không sửa bước render `html-skill-render.mjs --html scene.html` trong `kits.mjs` (hiện vẫn trỏ vào cảnh 2D; cần phiếu riêng). Không đụng research, đợt 2, `tinycharts`. Không `git checkout/reset/stash`, không push, không `release.sh`, không xoá file.

## Nghiệm thu (Pro/chỉ huy tự chạy lại, không tin báo cáo)
- 3 lệnh `qc-kit` ở bước 2 in `PASS`; `theme-gate --strict` in `KẾT LUẬN: PASS`.
- `shasum` của `sokinl-ai/kits/<id>/out/master-9x16.mp4` trùng với file nguồn trong `work/2026-12-19-pro/<id>/out/<id>/`.
- `grep -n -E "kit (seecode-diagram|machine-sim-3d|machine-teardown-3d) --expect-sec" sokinl-ai/app/kits.mjs` in đúng 3 dòng với số 16, 28, 26; các dòng `expect-sec` của kit khác giữ nguyên.
- `ls sokinl-ai/kits/*/out/archive/` có đủ bản `v0-gem-2d` của 3 kit.

## Báo
`.agents/inbox/claude/TU-GEM-20261219-58.md`: dán output thật của bước 2 tới 4, kèm `git diff --stat -- sokinl-ai`. Lệnh nào đỏ thì dừng, dán log, không sửa bộ kiểm.
