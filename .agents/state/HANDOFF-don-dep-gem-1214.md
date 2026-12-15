# HANDOFF — Đề xuất dọn dẹp thư mục của Gem (14/12/2026 ~11:20)

Chat cũ: session_01PeAP35WvpH6LrFQxuDnGcg (chuyển vì CTX WARN). Anh Long đã duyệt mọi việc dưới đây; không hỏi lại.

## Đã xong
- Commit `0b3a3f6`: gỡ tools/dsh-connect, 8 phiếu đêm fail sang .failed, phiếu trực ca, GEM-30.
- Phiếu `don-tmp-7-ngay-1214` DONE: xoá 665 file, tmp/ 498M → 170M. `tmp/chrome-userloop` không có trong deleted.txt và vốn không tồn tại.
- Phiếu `day-drive-minimal-0112-1214` FAIL đúng luật: token tools/gdrive `invalid_grant`, không xoá gì.

## Đang chạy (DSH, detached) — kiểm `.agents/runs/<id>/RESULT.md` + `verify-status`
1. `day-drive-mount-0112-1214`: chép 2 thư mục work/2026-12-01-minimal-{long-ghep,nang-cao} (17,6G) dạng tar.part vào ổ Drive gắn sẵn `~/Library/CloudStorage/GoogleDrive-long.luongthanhvan@gmail.com/My Drive/SoKinL-backup/work-0112-1214/`, ghi `_DRIVE-MANIFEST.json`. KHÔNG xoá.
   → Bước sau: xác nhận DriveFS đã tải lên xong (không còn trong hàng đợi; thử kiểm qua connector Google Drive nếu đúng tài khoản), rồi mới giao phiếu xoá media > 1MB trừ file chữ (mẫu ở `.agents/tasks/day-drive-minimal-0112-1214.md` bước 6-8), sửa `map/du-lieu/o-dia-va-don-dep.md`.
2. `don-agents-luu-tru-1214`: chuyển HANDOFF-* trước 01/12, TU-* inbox/claude trước 13/12, .agents/qoder → .agents/_archive/. Không đụng runs/ tasks/ backup(s)/.
3. `goc-tool-md-root-allow-1214`: TOOL.md → _archive/docs/, bỏ tên không còn ở gốc khỏi tools/root-allow.txt. Nếu AGENTS*.md còn trỏ TOOL.md: chỉ huy xử lý (cần anh duyệt sửa AGENTS.md).

## Còn treo
- GEM-30 (tiến trình nền): `work/2026-12-14-gem/BAO-CAO-GEM-30.md` + `va30/*.diff` — chưa soi, chưa áp (đổi cấu hình máy, soi rồi trình anh).
- Báo cáo Gem `TU-GEM-2026-12-14-bao-cao-don-ws.md`: bước 1 danh sách B (`work/2026-12-13-chi-huy-don-work/DANH-SACH-XOA-B.txt`, 83 mục) chưa làm; bước 3b rà `kits/kit-samples-1103` (1,1G, node_modules 381M) chưa làm.
- Nghiệm thu xong thì commit file của 3 phiếu trên.

## Cập nhật 11:05 (chat mới)
- don-agents-luu-tru-1214 PASS, goc-tool-md-root-allow-1214 PASS (chỉ huy chạy lại qc độc lập, 9/9 xanh) → commit `ebd1398`.
- day-drive-mount-0112-1214 BLOCKED thật: máy không có Google Drive.app/DriveFS, ổ CloudStorage chỉ đọc (bản cũ tới 25/11); token tools/gdrive invalid_grant. KHÔNG giao phiếu xoá media cho tới khi anh cài lại Drive for desktop hoặc chạy lại `node tools/gdrive/auth.mjs`.

## Cập nhật 20:50 (CTX WARN)
- Drive: 19 phần lên Drive OK (md5/sha256 + tải lại), media >1MB + 74 771 khung hình nhỏ đã xoá; 2 thư mục còn 100M + 143M. Commit 43033d5, 413a8fc.
- Báo cáo Gem toi-uu-load-token-agent: anh duyệt 4 việc.
  1. AGENTS.local.md 7,4→2,4 KB (bản đủ: .agents/backup/agents-local-gon-20261214/); bảng skill chuyển vào map/cong-cu/kho-skill.md. (gitignored)
  2. WORKER.md thêm "Luật an toàn tóm tắt", PROTOCOL chỉ tra khi task trỏ; AGENTS.md dòng Headless sửa; map/00-bat-dau.md 12,2→10,7 KB (rút §1, §3; mục lục giữ).
  3. tools/dsh-superpowers: DSH_SUPERPOWERS=0 thì không bơm (test 10/10); ~/claude-bridge/run-task.sh đặt =0 trừ meta superpowers=on|mode=plan (bak /tmp/run-task.sh.bak-1214); template thêm superpowers=off. CHƯA kiểm thật: phiếu DSH kế tiếp xem ~/.dsh/logs có "DSH_SUPERPOWERS=0".
  4. Phiếu DSH cuon-chieu-tasks-runs-1214 đang chạy → verify qc độc lập, rồi commit (chưa commit việc 2-4).

## Cập nhật 21:00 — 4 việc báo cáo Gem token XONG, commit ff71e11
- Phiếu cuon-chieu-tasks-runs-1214: chuyển 518 phiếu + 441 run (giữ 34+36 còn bị trỏ); chỉ huy chạy lại 5 qc xanh. DSH báo ledger-sync sẽ mất 441 dòng: SAI, chạy thử giữ đủ 682 (mã có nhánh "giữ"). Bản sao sổ: .agents/backup/agents-local-gon-20261214/run-ledger.csv.bak.
- Việc tiếp chat mới: (a) phiếu DSH kế tiếp: kiểm ~/.dsh/logs có "DSH_SUPERPOWERS=0" (env có tới plugin không); (b) danh sách xoá B 83 mục (work/2026-12-13-chi-huy-don-work/DANH-SACH-XOA-B.txt); (c) rà kits/kit-samples-1103; (d) soi GEM-30 (work/2026-12-14-gem/BAO-CAO-GEM-30.md) rồi trình anh.

## Cập nhật 22:45 — chat «Nhận nhiệm vụ chỉ huy» rà việc dở
- (b) Danh sách xoá B: 0/83 còn tồn tại, đã xong từ đợt xoá media Drive.
- (d) GEM-30: diff 01-03 đã nằm trong cây làm việc, chỉ huy chạy lại test (brain 270/270, canh-tick+tick-rotate 17/17) → commit ea353af. Phần máy đã áp sẵn: còn 13 job com.sokinl.*, shift/user-shift/health/itops-backup không còn nạp, postgres 16/17 dừng; claude-gw không chạy, không có plist. Dòng «anh duyệt sẵn mục TẮT» trong 02-phan-loai.md là chữ của Gem, không coi là duyệt.
- (c) kit-samples-1103: phiếu DSH ra-kit-samples-1103-1214 PASS (4 qc chạy lại xanh). Còn dùng (g3-render.sh trỏ 10/14). Chỉ kinetic-type/node_modules 381M xoá được (gitignored, lockfile v3, npm ci tạo lại). Chờ anh duyệt xoá.
- (a) DSH_SUPERPOWERS=0: out/err phiếu trên không có chữ using-superpowers, nhưng dòng log "bootstrap skipped" không ghi ra run → chưa chứng minh dứt khoát.
- Nhánh feat/ds-tao-anh đi trước origin 6 commit, chưa push (chờ anh; 13/12 keychain/gh hỏng).
- 23:05: xoá kinetic-type/node_modules XONG (phiếu DSH 5/5 qc, chỉ huy chạy lại xanh), commit 1ba350f; kit-samples-1103 còn 720M.
- Đã báo chỉ huy chỗ lệch sau dọn: .agents/inbox/claude/TU-CC-2026-12-14-lech-sau-don.md (5 check studio-ci trỏ hypit-lab đã lưu trữ). Anh dặn chat này KHÔNG sửa.
- Còn treo: push 8 commit (chờ anh), chứng minh DSH_SUPERPOWERS=0.
