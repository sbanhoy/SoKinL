# Soát 10 ghi chú `map/` cũ hơn mã (PHIEU-GEM-03)

- Nguồn kiểm: `node tools/map-gate.mjs stale --root .` (32 ghi chú cũ / 42 cặp).
- Quy tắc: chỉ xét độ khớp với mã nguồn và tài liệu được chỉ định trong phiếu; bỏ qua khác biệt chỉ do `AGENTS.md`. Mỗi ghi chú sau sửa đều ≤ 120 dòng.

---

## 1. `map/cong-cu/kiem-chat-luong.md` (`tools/studio-ci`, `tools`) — **Lệch**

- **Đoạn cũ (dòng 30):**
  `- \`$WS/tools/studio-ci/\`: \`ci.sh\`, \`release.sh\`, \`rollback.sh\`, \`checks/\` (41 file \`check-*.mjs\`), \`known-debt.json\`.`
- **Đoạn mới:**
  `- \`$WS/tools/studio-ci/\`: \`ci.sh\`, \`release.sh\`, \`rollback.sh\`, \`checks/\` (40 file \`check-*.mjs\`, thêm \`_tmp.mjs\` và \`fixtures/\`), \`known-debt.json\`.`
- **Bằng chứng:**
  - `ls -1 tools/studio-ci/checks/check-*.mjs | wc -l` trả `40` (cộng `_tmp.mjs` và thư mục `fixtures/` là 42 mục).
  - `tools/studio-ci/ci.sh:164-167`: cổng `fable-gate` và `anthropic-boundary` khớp ghi chú.
- **Độ dài sau sửa:** 68 dòng (≤ 120).

---

## 2. `map/cong-cu/ecc.md` (`tools/brain/ecc.sh`) — **Lệch**

- **Đoạn cũ (dòng 79-82):**
  `Bọc CLI của \`~/ECC\` bằng \`tools/brain/ecc.sh\` (đặt \`ECC_MEMORY_HARNESS=sokinl\` mặc định, thiếu \`~/ECC\` thì exit 2). **Vì sao không \`npm i -g\`:** bản \`-g\` cần mạng + ghi ngoài workspace, còn \`~/ECC\` đã có sẵn commit \`c05b2d6\`; bọc bằng script giữ đường cập nhật một chỗ, task nào cũng gọi được mà không đụng \`PATH\` của máy.`
- **Đoạn mới:**
  `Bọc CLI của \`~/ECC\` bằng \`tools/brain/ecc.sh\` (đặt \`ECC_MEMORY_HARNESS=sokinl\` mặc định, thiếu \`~/ECC\` thì exit 2; ngoại lệ \`memory index\` gọi thẳng \`tools/brain/ecc-index.mjs\` để sinh \`.ecc/memory/INDEX.md\` vì ECC 2.2.3 không có lệnh đó). **Vì sao không \`npm i -g\`:** bản \`-g\` cần mạng + ghi ngoài workspace, còn \`~/ECC\` đã có sẵn commit \`c05b2d6\`; bọc bằng script giữ đường cập nhật một chỗ, task nào cũng gọi được mà không đụng \`PATH\` của máy.`
- **Ghi chú thêm:** `cap_nhat` ở frontmatter đang là `2026-11-27`, cần nâng lên `2026-12-08` (bên dưới đã có mục `## Claude Code: plugin ECC 2.2.3 (từ 06/12/2026)`).
- **Bằng chứng:**
  - `tools/brain/ecc.sh:6-7,18-21`: nhánh `if [ "${1:-}" = "memory" ] && [ "${2:-}" = "index" ]` gọi `ecc-index.mjs`.
  - `tools/brain/ecc.sh:9-16`: kiểm tra `$CLI`, thiếu thì `exit 2`, mặc định `ECC_MEMORY_HARNESS:=sokinl`.
- **Độ dài sau sửa:** 103 dòng (≤ 120).

---

## 3. `map/du-lieu/sao-luu.md` (`tools/studio-ci`) — **Lệch**

- **Đoạn cũ (dòng 16):**
  `- \`RETENTION=2\` (dòng 173). Có \`set -euo pipefail\`. Bộ thử: \`~/claude-bridge/checks/check-backup-retention.sh\`.`
- **Đoạn mới:**
  `- \`RETENTION=2\` (dòng 176). Có \`set -euo pipefail\`. Bộ thử: \`~/claude-bridge/checks/check-backup-retention.sh\`.`
- **Bằng chứng:**
  - `tools/itops/backup.sh:176` (`RETENTION=2`), `tools/itops/backup.sh:5` (`set -euo pipefail`).
  - `tools/studio-ci/ci.sh:115` và `tools/studio-ci/lib/secrets.mjs`: cổng `secrets` trong `studio-ci` khớp ghi chú.
  - `tools/backup-to-drive.sh:29-125`, `tools/itops/retention.sh:1-20`, `tools/gdrive/backup-client.mjs:1-15`: luồng Drive API, `index.tsv` 5 cột, `--restore-test`, `retention.sh`, `rm-scan`, `prune` đều khớp.
- **Độ dài sau sửa:** 65 dòng (≤ 120).

---

## 4. `map/du-lieu/so-sach.md` (`tools`) — **CON-DUNG**

- Các đường dẫn, tên hàm, tham số dòng lệnh và cột sổ trong `tools/` đều khớp mã hiện tại.
- **Bằng chứng:**
  - `tools/brain/fable-budget.mjs:136-159,237-278`: có `appendSpend()`, `status [--json]` và `check <usd> --quy van_hanh|du_phong --viec <mã>`.
  - `tools/brain/fable.json:1-18`: hai quỹ `van_hanh` 15$, `du_phong` 5$, giá `$8/$40`, 4 mã việc.
  - `tools/night/token-log.mjs:12,110-189` và `tools/night/token-nguon.mjs:1-106`: đủ 14 cột CSV, `--chi-nguon`, ước lượng `ceil(bytes/3.5)` qua 5 file luật, tổng hợp `--since` và `--json`.

---

## 5. `map/luat/noi-dung-nen-tang.md` (`tools/youtube/upload.mjs`) — **Lệch**

- **Đoạn cũ (dòng 27):**
  `- \`tools/youtube/upload.mjs\` thiếu cờ \`containsSyntheticMedia\` (kiểm 25/11: \`grep -c\` = 0, chưa vá). Phải vá trước video đầu. Nghiệm thu: \`grep -c containsSyntheticMedia\` ≥1.`
- **Đoạn mới:**
  `- \`tools/youtube/upload.mjs\` đã gắn cờ \`status.containsSyntheticMedia\` (mặc định \`true\` theo \`aiLabel\`, tắt bằng \`--no-ai-label\`; có 21/21 test trong \`tools/youtube/upload.test.mjs\`).`
- **Bằng chứng:**
  - `tools/youtube/upload.mjs:39,223-226,251,410,498`: `setPrivacy` và `videos.insert` đều gắn `containsSyntheticMedia`.
  - `tools/youtube/upload.test.mjs:366-481`: có 9 chỗ kiểm tra `containsSyntheticMedia` (test `upload.test.mjs` xanh).
- **Độ dài sau sửa:** 46 dòng (≤ 120).

---

## 6. `map/phong-ban/dsh-tho.md` (`tools/brain/team-run.sh`) — **CON-DUNG**

- Mọi khẳng định liên quan đến `tools/brain/team-run.sh` và ranh giới gọi LLM đều khớp mã.
- **Bằng chứng:**
  - `tools/brain/team-run.sh:2,32`: cửa duy nhất chạy `claude -p --model opus` qua OAuth, không dùng `ANTHROPIC_API_KEY`.
  - `tools/brain/team-run.sh:10,33`: gỡ biến khoá API và khoá `--disallowedTools "Bash,Edit,Write,NotebookEdit,WebFetch,WebSearch"`.
  - `tools/llm/fable-gate.mjs` (đối chiếu trong `tools/studio-ci/checks/check-fable-gate.mjs`): ngoại lệ Fable đi qua `fable-gate.mjs`.

---

## 7. `map/phong-ban/team-nen.md` (`team-run.sh`, `team-tick.mjs`, `s0-score.mjs`) — **Lệch**

- **Chỗ lệch 1 (bảng lịch 6 lượt, dòng 32):**
  - **Đoạn cũ:** `| 3 | 14:00 | Nghiệm thu + gỡ fail2 |`
  - **Đoạn mới:** `| 3 | 14:00 | Gỡ fail2 (không có fail2 thì nghiệm thu) |`
  - **Bằng chứng:** `tools/brain/team-tick.mjs:38,279-286` (lượt `1400` khai `viec: "go-fail2"`, chỉ chuyển sang `nghiem-thu` khi `fail2.length === 0`).
- **Chỗ lệch 2 (mục Công tắc, dòng 49):**
  - **Đoạn cũ:** `- Lệch cần sửa (đọc 27/11): \`team-run.sh\` kiểm \`.agents/state/BRAIN_OFF\`, còn tick và \`NOW.md\` kiểm \`.agents/BRAIN_OFF\`. Tới khi sửa, muốn tắt chắc thì tạo cả hai file.`
  - **Đoạn mới:** `- \`team-run.sh\` và \`team-tick.mjs\` đều kiểm cả 3 file: \`.agents/BRAIN_OFF\`, \`.agents/state/BRAIN_OFF\` và \`.agents/STOP\` (lệch cũ đã được vá).`
  - **Bằng chứng:** `tools/brain/team-run.sh:20`, `tools/brain/team-tick.mjs:100-105`.
- **Báo cáo thêm theo đề xuất #8 (`team-tick.mjs` hiện đọc file `map/` nào):**
  - `tools/brain/team-tick.mjs` hiện chỉ đọc đúng **1 file `map/`** là `map/kenh/lo-trinh.md` trong hàm `promptKeHoach()` ở lượt `05:30` (`ke-hoach-ngay`) tại `tools/brain/team-tick.mjs:412`.
  - Các lượt khác (`duyet-phieu`, `go-fail2`, `nghiem-thu`, `duyet-ky-uc`) không đọc file `map/` nào.
  - Ngoài ra, `s0-score.mjs` (tiêu chí bẫy/R3/sổ/trần/Fable) và ghi chú `kyUcEcc` chưa ghi ngược kho ECC (`team-tick.mjs:430`) vẫn đúng với mã.
- **Độ dài sau sửa:** 75 dòng (≤ 120).

---

## 8. `map/phong-ban/truc-ca.md` (`tools/brain/tick.mjs`) — **Lệch**

- **Đoạn cũ (dòng 9-11):**
  `## Trạng thái (27/11)`
  `- Chưa chạy thật. Tick đang chạy shadow (\`com.sokinl.tick\`, 10 phút/lần), chỉ ghi việc "lẽ ra đã làm", chưa gọi trực ca.`
  `- S0 shadow 5-7/12. L1 9/12: bỏ \`--shadow\` cho việc R0-R1.`
- **Đoạn mới:**
  `## Trạng thái (06/12)`
  `- Trực ca chưa chạy thật: \`tick.mjs\` vẫn chạy \`--shadow\` (\`com.sokinl.tick\`, 10 phút/lần), chưa gọi \`truc-ca.mjs\` (chỉ ghi hành động shadow \`goi-truc-ca\`).`
  `- Từ 06/12, khi \`s0.json\` có \`ket_thuc\`, \`tick.mjs\` tách tiến trình \`team-tick.mjs tick\` (R0-R1 thật, R2/R3a shadow). L1 9/12: dự kiến bỏ \`--shadow\` cho việc R0-R1.`
- **Bằng chứng:**
  - `tools/brain/tick.mjs:183`: khi hàng đợi rỗng chỉ ghi shadow `{ loai: "goi-truc-ca", ly_do: "hang-doi-rong" }`.
  - `tools/brain/tick.mjs:218-229`: hàm `mocTeamTick()` tách `team-tick.mjs tick` khi `s0.json` đã có `ket_thuc`.
  - `tools/brain/tick.mjs:271-277`: `tick.mjs` vẫn chỉ cho phép chạy `--shadow`.
- **Độ dài sau sửa:** 56 dòng (≤ 120).

---

## 9. `map/quy-trinh/bao-cao-va-ban-giao.md` (`tools/night/checks`) — **CON-DUNG**

- Quy trình `RESULT.json`/`RESULT.md`, `chat-handoff.sh`, gậy `baton.mjs`, cổng bản đồ `map-gate.mjs` và tự sao lưu bản cũ trong `house-review/build.mjs` đều khớp mã; thư mục `tools/night/checks/` hiện có 72 file check/test bảo vệ các luật này.
- **Bằng chứng:**
  - `tools/chat-handoff.sh:10-28,67-109,153-163`: thứ tự SID, bảng 8 phiên `HANDOFF-LATEST.md`, cổng `map-gate.mjs check`, `graph-due`, `scope-claim.sh release --mine`, `baton.mjs release`.
  - `tools/house-review/build.mjs:105-115`: `archivePrev()` sao lưu bản cũ sang `history/<id>__YYYYMMDD-HHMMSS.mp4`.
  - `ls -1 tools/night/checks/check-* tools/night/checks/*.mjs | sort -u | wc -l` = `72`.

---

## 10. `map/phong-ban/ban-do-viec-ban-giao.md` (`work/2026-12-01-ban-giao-team/*`) — **CON-DUNG**

- Nội dung tổng hợp đối chiếu đúng với các tài liệu trong `work/2026-12-01-ban-giao-team/` (hai file `commit-skill-chuan-bi.md` và `HANDOFF-ban-nhap.md` không làm lệch bảng việc bàn giao).
- **Bằng chứng:**
  - `work/2026-12-01-ban-giao-team/commit-skill-chuan-bi.md:5,9,27-35`: 0 file tracked, 205 file chưa theo dõi, 29 file tư liệu tác giả, thiếu OFL Be Vietnam Pro, push là R3a.
  - `work/2026-12-01-ban-giao-team/HANDOFF-ban-nhap.md:1-15,50-56`: bổ sung lượt 3, `~/mth-env`, bẫy TMPDIR, bỏ dòng "lượt 2 chờ clip anh quay".
