# PROTOCOL v2 — Công ty một người: anh Long → Claude → DSH → script

**Hiệu lực:** 2026-11-13 (lệnh anh Long đêm 13/11) · **Thay cho:** PROTOCOL v1 (DSH ↔ Gemini `agy`, cầu đã chết 09/11; bản cũ ở `.agents/_archive/2026-11-13/`).
**Một câu:** anh ra mục tiêu và giữ các quyết định không lùi được; Claude biến mục tiêu thành việc có thước đo và nghiệm thu độc lập; DSH thi công; script làm mọi thứ máy làm được.

## 1. Bốn tầng, mỗi tầng một việc

| Tầng | Ai | Làm | Không làm |
|---|---|---|---|
| Chủ | Anh Long | Ra mục tiêu, duyệt việc R3, xem báo cáo sáng | Không phải nhìn log, không phải nhắc quy trình |
| Quản lý | Claude PC điều phối; Claude Mac làm tại chỗ khi PC giao. Một thời điểm chỉ một bản giao việc cho DSH | Viết spec + bộ kiểm TRƯỚC khi giao; duyệt R1–R2; đọc RESULT; soi ảnh/diff; quyết lên live; báo cáo | Không tự thi công việc khối lượng lớn; không duyệt thay anh việc R3 |
| Thi công | DSH headless (Mac) | Đọc task, sửa mã, chạy QC, ghi RESULT | Không tự mở rộng `write_scope`; không lên live; không tự duyệt; không sửa bộ kiểm |
| Máy | Script (`tools/**`, launchd) | Render, QC, CI, sao lưu, phát hành, báo cáo | — |

Claude giao DSH qua `~/claude-bridge/run-task.sh <id>` (detached) rồi `verify-task.sh <id>`.
Wrapper tự ghi RESULT dự phòng (`fallback-result.mjs`), sổ run (`ledger-sync.mjs` → `run-ledger.csv`), sổ token (`token-log.mjs` → `token-usage.csv`); `verify-task` từ chối khi bộ kiểm bị sửa (`gate-lock`). Mỗi lần chạy là session mới, không ký ức → mọi ngữ cảnh nằm trong file.

## 2. Bậc rủi ro và ai duyệt

| Bậc | Ví dụ | Ai duyệt | Điều kiện |
|---|---|---|---|
| R0 | Đọc, đo, kiểm kê, viết báo cáo | Tự động | Chỉ ghi vào `.agents/reports/**`, `.agents/runs/**`, `tmp/**` |
| R1 | Sửa mã/tài liệu trong workspace, lùi được, chưa lộ ra người dùng (đường dẫn riêng, cờ tắt) | Claude | Có `write_scope`, có `qc=`, có điểm lùi |
| R2 | Đổi thứ người dùng thấy trên live nhưng lùi được bằng MỘT lệnh | Claude, **chỉ khi** anh đã có lệnh đứng cho sản phẩm đó (ghi ở `.agents/inbox/claude/LENH-*.md`) | CI xanh + bộ kiểm độc lập xanh + ảnh bằng chứng + `release.sh` (tự lùi khi kiểm sau phát hành đỏ) |
| R3 | Đăng bài, chi tiền/credit, xoá dữ liệu, đổi bảo mật/domain/tunnel/plist, gửi tin cho người ngoài | **Chỉ anh**, từng lần | Claude chuẩn bị sẵn, anh bấm |

Không chắc bậc nào → lấy bậc cao hơn. Meta cũ quy đổi: `risk=normal|low` = R1, `risk=high` = R3.

## 3. Vòng đời một việc

1. **Mục tiêu** — anh nói (chat) hoặc Claude đề xuất trong báo cáo sáng.
2. **Spec** — Claude viết `.agents/tasks/<id>.md` theo `task-template.md`: mục tiêu, việc phải làm, `write_scope` hẹp, `qc=` chạy được bằng máy, acceptance, ràng buộc, `timeout_min`, bậc rủi ro.
3. **Bộ kiểm trước, mã sau** — với việc đụng giao diện/API: Claude viết bộ kiểm độc lập (ví dụ `tools/studio-ci/checks/*.mjs`) TRƯỚC khi giao. Worker không được sửa bộ kiểm. Tác giả ≠ người nghiệm thu.
4. **Thi công** — DSH chạy task (ban ngày: `run-task.sh <id>`; ban đêm: hàng đợi `.agents/night-queue/`, xem §6).
5. **Kiểm độc lập** — wrapper chạy lại mọi `qc=` (`verify-task`), không tin lời worker. Kết quả ghi `QC.json`.
6. **Nghiệm thu** — Claude đọc `RESULT.md` (≤ 40 dòng) + `QC.json`, soi 1–3 ảnh, đọc `git diff --stat` (diff đầy đủ khi là mã chạy live).
7. **Phát hành** (nếu R2) — `tools/studio-ci/release.sh`: sao lưu → CI trên bản thử → đổi → kiểm sau phát hành → tự lùi nếu đỏ → ghi CHANGELOG + tag.
8. **Đóng** — ghi sổ `run-ledger.csv`; fail 2 vòng thì dừng, báo anh kèm phương án (không vòng 3).

## 4. Định nghĩa "xong" (áp cho mọi tầng)

Một việc chỉ được gọi là xong khi có đủ 5 thứ:
1. Artifact tồn tại (file, URL, MP4).
2. Mọi `qc=` xanh ở lần chạy lại độc lập.
3. Bằng chứng nhìn được: ảnh `tmp/eyes/**` cho giao diện, khung hình + số đo cho video (AGENTS.md §15).
4. `RESULT.json` theo `.agents/result.schema.json`: `status` ∈ `done|failed|blocked`, `files`, `qc[{cmd,status}]`, `lech_spec`.
5. Một dòng trong CHANGELOG (nếu người dùng thấy được thay đổi).

Thiếu một thứ → trạng thái là "chưa nghiệm thu", không phải "xong". Run không có `RESULT.json` hợp lệ bị wrapper đánh `failed`.

## 5. Ba môi trường của studio

| Môi trường | Ở đâu | Dùng để |
|---|---|---|
| Bản nháp | file mới/đường dẫn riêng trong `sokinl-ai/web/` (không link từ trang chủ) | DSH sửa, tự kiểm với `?dry=1`, `?demo=` |
| Bản thử | `tools/studio-ci/staging-proxy.mjs` cổng 4399 (trang chủ = trang mới, dữ liệu = live) | CI, ca tự động chạy thử `--url http://127.0.0.1:4399 --dry-write` |
| Live | cổng 4317, `studio.kimminso.com` | Chỉ đổi qua `release.sh`; lùi bằng `rollback.sh` |

Một lệnh trước khi lên live: `bash tools/studio-ci/ci.sh`. Cổng nào đỏ thì không lên. Nợ cũ ghi trong `known-debt.json` kèm lý do — không nới cổng, không thêm ngoại lệ ngầm.

## 6. Ca đêm

- Tối: Claude xếp task vào `.agents/night-queue/` (tên file có số thứ tự), mỗi task có `timeout_min`.
- Đêm: `tools/night/night-run.sh` chạy lần lượt, một task một lần; trần: số task, phút/task, tổng phút; có file `.agents/STOP` thì dừng; lỗi → ghi lý do, chuyển task kế, không thử lại quá 2 lần; không bao giờ làm việc R3; không gọi `gflow` ngoài cổng ngân sách.
- Sáng: `tools/night/brief.mjs` sinh `.agents/reports/brief-<ngày>.md`: việc xong/lỗi, QC, thời gian, sức khoẻ dịch vụ, đĩa, việc chờ anh duyệt. Claude đọc, kiểm lại bằng chứng, rồi mới báo anh.

## 7. Đo lường (để biết mình có tiến bộ không)

| Chỉ số | Nguồn | Mục tiêu đầu |
|---|---|---|
| Tỉ lệ job dựng video thành công | `.studio/jobs` | ≥ 90% (đo 13/11: 68%) |
| Thời gian dựng p50 / p90 | `/api/eta` | công bố đúng trên trang |
| Số cú bấm từ ý tưởng tới MP4 | `check-next.mjs` | 1 (trước: 4 + gõ lại) |
| Run có RESULT hợp lệ | `run-ledger.csv` | 100% (trước: 73%) |
| CI trước mỗi lần lên live | `tmp/ci/ci-report.json` | 100% |
| Chi phí DSH/ngày | sổ chạy + hoá đơn Command Code | có số mỗi sáng (trước: mù từ 09/11) |
| Điểm chất lượng video theo kit | `kit-baseline-rubric.json` + chấm lại định kỳ | kit mặc định ≥ 65 |

## 8. Sự cố

- Mức: **S1** live chết/không dựng được video · **S2** tính năng chính hỏng, có đường vòng · **S3** lỗi nhỏ.
- S1: lùi trước (`rollback.sh`), tìm nguyên nhân sau. SRE daemon tự chữa cổng/lock; quá 2 lần/10 phút thì dừng và báo.
- Sau mỗi S1/S2: 5 dòng trong `.agents/reports/incidents.md` (chuyện gì, ảnh hưởng, nguyên nhân gốc, đã sửa gì, chặn tái diễn bằng kiểm tra nào).
- Lộ bí mật (token in ra log/chat): coi là S2 — xoay khoá, ghi sự cố, thêm mẫu vào cổng `secrets`.

## 9. Bí mật và dữ liệu

- Không đưa khoá/token vào task, prompt, RESULT, log, git. Chỉ nêu TÊN file chứa. Không `cat` file cấu hình có khoá (kể cả kèm lệnh che).
- Cổng `secrets` trong CI chạy trước mọi commit phát hành và mọi lần push. GitHub: chỉ text, repo Private.
- Không xoá: cần bỏ thì chuyển `_archive/` và ghi lại. Trước thao tác lớn: tag git + snapshot working tree + tarball.

## 10. Tài liệu nào là thật

- `AGENTS.md` = hiến pháp workspace (sửa cần anh duyệt). `AGENTS.local.md` = dữ kiện riêng máy + con trỏ tới file này.
- `CLAUDE.md` (PC) = luật của Claude. `map/` = bản đồ công ty (cửa vào `map/00-bat-dau.md`, anh duyệt 25/11); đổi hệ thống thì sửa ghi chú tương ứng và chạy `python3 tools/map-lint.py map`. `~/BAN_DO/` cũ thôi làm bản đồ hệ thống; riêng `~/BAN_DO/graph/` (đồ thị code) vẫn dùng.
- Tài liệu chết nằm trong `.agents/_archive/` kèm `INDEX.md` nói vì sao chết. Không để hai tài liệu cùng mô tả một thứ.
- Khi chạy headless: `WORKER.md` > `PROTOCOL.md` > `AGENTS.md` cho phần quy trình (AGENTS.md đầu file).
- Luật cấm đụng `skills/minimal-talking-head/` tới 15/12: `AGENTS.md` §16.
