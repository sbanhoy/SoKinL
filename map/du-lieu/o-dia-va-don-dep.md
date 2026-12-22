---
loai: du-lieu
cap_nhat: 2026-12-22
nguon: kế hoạch SoKinL v3 §7, ~/cleanup-2026-11-25.log, ~/claude-bridge/don-o-2511.sh, báo cáo đo ổ 24/11, df 25/11; đối chiếu 08/12: tools/disk-clean/disk-clean.sh + apply.mjs vẫn chặn vùng cấm skills/minimal-talking-head (cấm xoá)
chu_so_huu: claude-chi-huy
---

# Ổ đĩa Mac và dọn dẹp

Ổ: `/System/Volumes/Data`, 228 GiB. Mac chạy 24/7, ổ đầy là mọi ca chết cùng lúc. Xem [[sao-luu]] cho bản sao lưu.

## Hiện trạng
| Mốc | Trống | Ghi chú |
|---|---|---|
| 24/11 | ~12 GiB (94%) | Trước khi dọn |
| 25/11 07:06 | 36,76 GB | Sau lô A + xoá `~/ComfyUI`. Log `~/cleanup-2026-11-25.log` |
| 25/11 chiều | ~32 GiB (84%) | `df -h /System/Volumes/Data`. Giảm do ghi mới (render, run). Phải kiểm lại mỗi lần |
| 26/11 16:40 | 21 GiB | Tụt 11 GiB trong 1 ngày (render/run). disk-clean v0 dry-run chỉ thấy 0,10 GB |
| 26/11 16:48 | 31 GiB | Xoá `ace-step-local` 10,5 GB (anh duyệt). Cache Brave/Zalo/CamScanner/Gemini bỏ vì app đang mở. Log `~/cleanup-2026-11-26.log` |
| 26/11 19:30 | 22 GiB | Tụt ~8 GiB trong 1h, không có render. Nghi vấn mạnh (chưa chứng minh): macOS tự tải bản cập nhật (`AutomaticDownload=1`, quét nền 19:26, thành công 19:52; có sẵn 26.7.3 ~3 GB và 27.2.1 ~11 GB; Preboot 15 GB, `/System/Volumes/Update/mnt1` đổi 18:25). Thêm snapshot TM cục bộ 17:24 giữ dữ liệu bị ghi đè |
| 26/11 19:53 | 23 GiB | Đã đứng, không tụt tiếp. `$WS` 34 GB (kits 6,3 · skills 6,1 · .agents 5,3 · work 3,2), `~/Library/Application Support` 23 GB, `~/Library/Caches` 4,2 GB |
| 22/12 07:34 | 19,4 GiB (91%) | Từ 3,5 GiB. Xoá 4 mục anh duyệt, xem mục 22/12 cuối trang. Log `~/cleanup-2026-12-22.log` |

Mục tiêu ≥40 GB trống. Chưa đạt. Lô B và lô C (xem dưới) chưa làm xong.

## Đã dọn 25/11 (anh duyệt Đợt 0)
- Bản trung gian `work/`: chatgpt-wallet `f1/` (giữ `input/`, `out/v4.mp4`), f0 v2–v5, `f1-rerun-f0/f1`.
- `frames/` ở `out/map-video/metro-2a` và `out/property`.
- Cache: `~/.npm/_cacache`, `~/.cache/{uv,chroma,whisper/*.pt}`, `~/Library/Caches/pip`, `~/tools/html-video/node_modules`.
- `~/ComfyUI` (10,6 GB). Bản tar đối chiếu nằm ở PC `E:\luu-tru-mac\ComfyUI.tar`.

## Còn chờ
- Cache Brave, Zalo ShipIt, CamScanner ShipIt (~3 GB): anh giữ nguyên (lệnh 26/11). Gemini ĐÃ DỌN 26/11 19:2x (Updates 171 MB + PerformanceLogs/WebKit/fsCachedData, còn 34 MB; sổ `.agents/runs/gemini-cache-2611/da-xoa*.txt`).
- Tự tải bản cập nhật macOS (`AutomaticDownload=1`) ăn chỗ không báo trước. Tắt tự tải hay cài bản đang chờ: anh quyết (R3), máy khởi động lại khi cài.
- Đo `du` thư mục `~/Library/Containers`: treo >10 phút (quyền TCC), đừng đo cả thư mục này; đo từng app con.
- Zalo media: chỉ dọn trong app Zalo, mục Cài đặt > Lưu trữ. Không `rm` tay. Không đụng `Database`. Dung lượng ghi trước đây ~10,6 GB: chưa xác minh; kế hoạch §7.2 đặt mục tiêu dọn khoảng 3 GB.
- Adobe CC/Photoshop (~3,5 GB): anh gỡ bằng Adobe Uninstaller.
- macOS 26.7.3 đã tải sẵn: cài xong thu 0–3 GB, có thể hơn (kế hoạch §7.2), máy khởi động lại. Anh bấm, em kiểm `launchctl list` và cổng 4317 sau đó.
- `ace-step-local`: ĐÃ XOÁ 26/11, cài lại 15/12 (FAIL weights), XOÁ LẠI 22/12 (anh duyệt). Cần lại thì `tools/hf-fetch-ace-step.sh` (~8 GB).
- Lô B (R2): model faster-whisper trùng, `pnpm store prune`, review framejam đã đóng, history hyperframes cũ hơn 7 ngày, brew trùng. Chưa làm.
- Hypit WhisperX (cổng 8765), python 3.9 và 3.11 site-packages: chưa xác minh ai dùng, giữ.

## Luật an toàn khi xoá (§7.1, bắt buộc)
1. Chỉ chạy khi không có render. `pgrep` gồm ffmpeg, remotion, hyperframes, chrome-headless, Google Chrome, Brave, node render. Tránh 21:15–21:50 (giờ backup).
2. Đường dẫn tuyệt đối, viết cứng, kiểm `[ -d ]`. Không dùng biến có thể rỗng. Không glob kiểu `find -name frames`, vì có thể trúng `skills/minimal-talking-head/skill_knowledge/frames`.
3. Chỉ xoá khi `lsof +D <path>` rỗng.
4. Ghi `du` trước khi xoá, `df` sau mỗi bước vào `~/cleanup-2026-11-2x.log`. `df` lệch quá 20% so với dự kiến thì dừng.
5. Không đụng: `skills/minimal-talking-head`, dữ liệu RM, Zalo `Database`, phiên Claude/DSH đang chạy, cache Claude/DSH.
6. Xoá là R3: anh duyệt danh sách trong chat. Ưu tiên `mv _archive` hơn `rm` với thứ không tái tạo được.

## Sàn và ngưỡng
- Sàn render = max(25 GB, 8 × dung lượng footage gốc). Bản trung gian có thể gấp 9–10 lần footage. Ví dụ job chatgpt-wallet (footage 181 s theo kế hoạch; ghi chú cũ ghi 131 s: chưa xác minh) đã tốn 7,6 GB.
- Cảnh báo khi trống <40 GB. Dừng nhận render mới khi dưới sàn. Dưới 15 GB: job dọn khẩn chỉ xoá bản thử và cache.
- Prep video dài nên tính chỗ trước. `matte/` và frames xoá ngay sau khi render xong.

## Thời hạn giữ
| Thứ | Giữ bao lâu |
|---|---|
| Footage gốc | 14 ngày sau khi bản giao được duyệt. Chỉ xoá khi đã có trên Drive và kiểm sha256 |
| Bản trung gian | Xoá khi giao |
| Master | 2–3 bản gần nhất trên Mac |
| Backup nội bộ | 2 bản |

## Job tự dọn (`tools/disk-clean/`, đã có `--apply`, plist CHƯA cài)
- Script: `disk-clean.sh` dry-run mặc định (quét thư mục tên `tmp|.cache|render-cache`, bỏ vùng cấm và tên chứa `master`, không theo symlink); `--apply` gọi helper `apply.mjs`, helper tự kiểm lại từng dòng report trước khi xoá (không tin report).
- **Allowlist** `tools/disk-clean/allowlist.txt`: đúng 3 mẫu `*/tmp/*`, `*/.cache/*`, `*/render-cache/*`. Mẫu glob bash so với `/<đường-tương-đối>`; file không khớp → dòng `OUTSIDE`, không bao giờ bị xoá. Vùng cấm luôn thắng allowlist.
- **Dry-run sạch** (`CLEAN=1`): 0 đường ngoài allowlist **và** tổng không tăng quá `max(20%, 100 MiB)` so lần dry gần nhất cùng khoá (chỉ tính tăng; giảm do đã dọn là bình thường). Khoá = root + min_age + sha256 allowlist.
- **Lịch sử**: `<thư mục report>/history.tsv` 9 cột TAB (epoch · mode dry|apply · root · min_age · allowlist_sha · count · total_bytes · outside_count · clean) và `deleted.tsv` (ISO · bytes · rel). Không có `--report` thì cả hai ở `.agents/state/disk-clean/`.
- **Cổng `--apply`** theo thứ tự: root không thuộc vùng cấm (`/`, hệ thống, `$HOME`, `$HOME/Library`) → 3 dòng dry cùng khoá gần nhất đều sạch, lần mới nhất ≤ 24h → không có tiến trình render (`pgrep -f`, khớp thì `BUSY` + **exit 3**) → quét mới: 0 ngoài allowlist, tổng không tăng quá ngưỡng, tổng ≤ **5 GiB**. Từ chối in `REFUSED: …` + **exit 2**, không xoá gì.
- Lịch dự kiến 03:30 (trùng giờ cũ `backup-drive` đang tạm dừng; xếp lại khi bật), chạy dry rồi `--apply`, trần 5 GiB/lần; 3 ngày đầu chỉ dry. **Plist `com.sokinl.disk-clean` CHƯA cài** (quản lý làm, R3); task P0.5 chỉ dựng script + bộ kiểm.
- Không bao giờ tự xoá: bản master, footage chưa có trên Drive, RM, kỹ năng, Database, và mọi vùng cấm.

## Script mẫu: `~/claude-bridge/don-o-2511.sh` (89 dòng)
- Hàm `del()` chặn đường ngoài home, chặn vùng cấm (`minimal-talking-head`, `rm-bridge`, `rm-snapshot`, `data/company`, `labs/vay`), kiểm `lsof`, ghi `du`.
- `appcache()` bỏ qua cache nếu app đang mở.
- Claim `scope-claim.sh` trước khi xoá, release khi xong. Đặt `DSH_SESSION_ID` cùng giá trị cho cả hai.
- Ghi log `~/cleanup-2026-11-25.log` và `.status`. Chép làm khuôn cho lần dọn sau, đừng chạy lại nguyên bản.

Xem [[cau-truc-ws]] để biết mục nào xoá được.

## 08–09/12: dọn nhóm A + chặn log RC phình
- Anh duyệt nhóm A (`.agents/runs/disk-dryrun-0812/de-xuat.md`): DSH `disk-apply-a-0812` xoá 4 `remotion/node_modules` cũ + tmp, ~4,4 GB, verify 3/3.
- `~/Library/Logs/sokinl/claude-rc.log` (cầu Remote Control, launchd ghi O_APPEND) phình ~1 GB/ngày; cắt tay 09/12. Job `com.sokinl.rc-log-trim` (`~/claude-bridge/rc/rc-log-trim.sh`) mỗi giờ cắt khi > 50 MB, giữ 2 MB cuối; sổ `~/Library/Logs/sokinl/rc-log-trim.log`.
- 14/12/2026: đã đẩy 2 thư mục minimal 01/12 (`long-ghep`, `nang-cao`, 19,5 GB) lên Drive tài khoản longkin93, thư mục backup của `tools/gdrive/backup-client.mjs`, tên `work-0112-1214__*.tar.part-*` (19 phần, đã đối md5/sha256 và tải lại kiểm). Media > 1 MB ở máy đã gỡ (long-ghep 10,5 → 0,1 GB; nang-cao 7,6 → 0,14 GB; 74 771 khung hình jpg/png ≤ 1 MB xoá thêm theo lệnh anh 14/12). Khôi phục theo `_DRIVE-MANIFEST.json` trong từng thư mục: `cat` các phần theo thứ tự `| tar -xf - -C work`.

## 22/12/2026: dọn 4 mục (anh Long duyệt trong chat)
- Đã xoá: `ace-step-local` (11 GB, cài 15/12 FAIL weights) · `out/frames` của 3 video Studio đã có master (1,8 GB) · `/private/tmp/dot2-tach` (1,4 GB) · 137 bản sao Chrome cũ (thu thật ~1,6 GB).
- `du /private/var/folders` báo 200+ GB là số ảo: `X/com.google.Chrome.code_sign_clone` chứa bản clone APFS dùng chung dữ liệu. Chỉ xoá bản khác phiên bản Chrome đang cài và không có file mở.
- Dò render bằng tên chương trình (`pgrep -x ffmpeg`, `pgrep -x chrome-headless-shell`, args của `node`); lọc chữ trong toàn bộ `ps` sẽ khớp nhầm chính lệnh dò.
- Còn chờ: `tmp/seek2mp4-thu` (4 GB, khi chat seek2mp4 xong) · footage trùng `remotion/public/luot1` ở 3 việc 30/11-01/12 (~1,6 GB, mới đối md5 2/6 file) · `~/.framejam/reviews` (3,8 GB, lọc review đã đóng).
