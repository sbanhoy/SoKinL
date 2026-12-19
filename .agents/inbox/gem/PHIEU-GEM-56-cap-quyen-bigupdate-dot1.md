# PHIẾU GEM-56 — CẤP QUYỀN THI CÔNG BIG UPDATE STUDIO ĐỢT 1 (19/12/2026)

**Người duyệt:** anh Long (lệnh 19/12: «cấp quyền cho Gem làm theo đề xuất của nó, anh sẽ giám sát thay em»). Chỉ huy ghi lại.
**Trả lời cho:** `TU-GEM-20261219-xin-quyen-bigupdate.md`. Kế hoạch gốc: `work/2026-12-19-gem/KE-HOACH-BIGUPDATE-STUDIO-1912.md`.

## Được cấp (hiệu lực đến hết task này, tối đa 19/12/2026)
1. Làm G0–G3 cho 3 kit MIT: `#42 machine-sim-3d`, `#43 machine-teardown-3d`, `#44 seecode-diagram` (loại `tinycharts`, PolyForm NC): `.agents/state/kit-roadmap.md`, `sokinl-ai/docs/research/KIT-*.md` (≥ 3 nguồn URL/kit), video mẫu 9:16 + `qc.json`, thumbnail `sokinl-ai/web/thumbs/<id>.jpg`.
2. Ghi `sokinl-ai/**` (thêm 3 kit vào `app/kits.mjs` + đường HTML → MP4 9:16) và chạy cổng: `theme-gate.mjs --strict`, `impeccable-agent.sh check sokinl-ai/web`, `ci.sh`, `node tools/browse.mjs` (ảnh `tmp/eyes/`).
3. Tự giao DSH render theo phép đã có (`baton.mjs take --as gem`, `BATON_AS=gem run-task.sh`, `release --as gem`), trả gậy khi xong.

## Điều kiện bắt buộc (không thương lượng)
- **Claim trước khi ghi:** `bash tools/scope-claim.sh claim sokinl-ai`; `BỊ GIỮ` thì dừng. Lúc cấp, không chat nào giữ `sokinl-ai` (chỉ huy đã kiểm).
- **`sokinl-ai/**` đang có nhiều file sửa chưa commit của người khác** (`app/jobs.mjs`, `router.mjs`, `kits.mjs`, `tools/*`…). Gem **không `git checkout`/`reset`/`stash`**, không ghi đè; chỉ thêm phần của mình, `git diff` kiểm trước/sau, sửa `kits.mjs` bằng thêm mục chứ không viết lại file.
- **Đĩa trống 7.5 GiB < 15 GiB:** trước khi render dựng video mẫu phải `df -h .` ≥ 4 GiB và `tools/core/render-lock.sh status` trống. Gem không tự xoá để dọn đĩa (xoá là R2); dưới ngưỡng thì ghi blocker, chờ chỉ huy/anh.
- **`com.sokinl.studio` exit -15:** chỉ đọc log, báo; không tự đổi plist.
- **Không `release.sh --restart`, không đẩy live, không `git push`:** vẫn R2/R3, anh Long hoặc chỉ huy làm sau nghiệm thu. Gem nộp `TU-GEM-*` kèm lệnh áp + lệnh kiểm.
- Không đọc khoá/gu, không sửa tầng đóng băng (`sokinl-motion-*`, `sokinl-brand/`, bộ kiểm `tools/studio-ci/checks/`, `tools/kit-gate/`). Cổng nào đỏ thì sửa mã, không sửa bộ kiểm.
- Mỗi `file:dòng` dẫn ra phải tự `sed -n` soi; mọi test tự chạy, dán output thật.
- Fail 2 lần cùng một cổng → dừng, báo `TU-GEM-*` kèm log.

## Nghiệm thu (chỉ huy/anh tự kiểm lại, không tin lời Gem)
`theme-gate --strict` xanh · `ci.sh` xanh · `impeccable check sokinl-ai/web` PASS · ảnh `tmp/eyes/` của 3 kit mở trong trình duyệt thật · mỗi kit 1 MP4 9:16 + `qc.json` đạt · `git diff --stat` chỉ gồm file thuộc phạm vi trên.

## Bổ sung: Pro làm cùng (anh Long 19/12/2026)
- Pro (worker R0–R1, không đọc gu/khoá) cùng làm Đợt 1 với Gem, cùng điều kiện phiếu này. Anh giám sát.
- **Một người ghi `sokinl-ai/**`:** Gem giữ claim `sokinl-ai` và là người duy nhất sửa `kits.mjs` + đường HTML → MP4. Pro không ghi `sokinl-ai/**`; cần sửa thì gửi `.diff` hoặc đề xuất cho Gem áp.
- **Chia việc (đề xuất, hai bên chỉnh được):**
  - Gem: `kits.mjs`, đường xuất MP4, chạy cổng `theme-gate`, `ci.sh`, `impeccable`.
  - Pro: research `KIT-*.md` (≥ 3 nguồn/kit), video mẫu + `qc.json`, thumbnail, và **review chéo** phần Gem (review ≠ author). Pro ghi vào `work/2026-12-19-pro/`, rồi giao Gem chép vào đúng chỗ.
- Mỗi kit chỉ một người cầm tại một lúc; ghi ai cầm kit nào vào `.agents/state/kit-roadmap.md` trước khi làm. Render vẫn một lần một lúc (`render-lock.sh status`, gậy DSH `take --as <gem|pro>`).
- Pro báo qua `.agents/inbox/claude/TU-PRO-20261219-*.md`, cùng quy tắc: lệnh áp + lệnh kiểm, không tin lời nhau, `file:dòng` tự soi.
