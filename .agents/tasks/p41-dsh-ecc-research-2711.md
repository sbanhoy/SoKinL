# Task: nghiên cứu (chỉ đọc) cách DSH 0.2.2 nạp hook + khối `insert:` để gắn 4 hook ECC (P3.2 bước 1)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=R0
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-11-27T14:05+07:00
map_note=map/cong-cu/ecc.md
muc_tieu_cha=M2412-NIGHT10
write_scope=docs/research/dsh-ecc-hooks-0.2.2.md
write_scope=.agents/runs/p41-dsh-ecc-research-2711/**
qc=test -s docs/research/dsh-ecc-hooks-0.2.2.md
qc=bash -c 'f=docs/research/dsh-ecc-hooks-0.2.2.md; for h in "## Phiên bản DSH" "## Cách DSH nạp hook" "## Khối insert" "## Ánh xạ 4 hook ECC" "## Kế hoạch canary" "## Rủi ro"; do grep -qF "$h" "$f" || { echo "thieu: $h"; exit 1; }; done'
qc=bash -c '! grep -nE "(sk-[A-Za-z0-9]{12,}|Bearer [A-Za-z0-9._-]{12,}|Authorization: *[A-Za-z0-9])" docs/research/dsh-ecc-hooks-0.2.2.md'
qc=bash -c 'test ! "$HOME/.dsh/profiles/headless/cordis.patch.yml" -nt .agents/tasks/p41-dsh-ecc-research-2711.md'
-->

## Mục tiêu
Plan P3.2: gắn 4 hook ECC v2.2.3 (`~/ECC`, commit c05b2d6) vào DSH headless: `pre:bash:dispatcher`, `pre:config-protection`, `session:start`, `stop:session-end`. ECC không có hướng dẫn cho DSH, và DSH máy này là bản 0.2.2-rc. Trước khi sửa cấu hình thật, cần biết **chính xác** DSH nạp hook từ đâu, định dạng ra sao, và khối `- insert:` trong `cordis.patch.yml` hoạt động thế nào. Task này chỉ đọc và viết báo cáo.

## Cấm (đọc trước)
- **Không sửa gì ngoài `write_scope`.** Không ghi `~/.dsh/**`, `~/ECC/**`, `.agents/config/**`, app DSH. Không chạy `dsh headless`/`dsh` phiên có LLM, không `npm i`, không mạng.
- `~/.dsh/profiles/**/*.yml` và `.agents/config/*.yml` **có thể chứa khoá**: chỉ được in **tên khoá/cấu trúc** (vd `grep -nE '^\s*[A-Za-z_-]+:' file | cut -d: -f1-2`, hoặc `sed` thay mọi giá trị sau `:` bằng `***`). Không bao giờ in giá trị của dòng có `Authorization`, `key`, `token`, `secret`. Báo cáo không chứa giá trị khoá.
- Được chạy lệnh chỉ đọc của CLI nếu có (`dsh --help`, `dsh <lệnh> --help`, `--dump-config` nếu tồn tại) miễn không mở phiên LLM; ghi rõ lệnh nào đã thử và kết quả.

## Nguồn để đọc
- Runtime CLI: `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/` (`package.json`, `bin/`, bundle JS). Tìm bằng `grep -rn` các chuỗi `hooks`, `insert`, `patch`, `PreToolUse`, `preToolUse`, `SessionStart`, `onStop`, `cordis`.
- Hồ sơ: `~/.dsh/profiles/headless/` (`cordis.yml` do DSH tự sinh lại mỗi lần chạy; `cordis.patch.yml` là bản vá của ta), patch của workspace `.agents/config/dsh-headless-cc.yml` (cách `run-task`/`night-run` gọi `--patch`).
- ECC: `~/ECC/hooks/hooks.json`, `~/ECC/hooks/hooks.metadata.json`, `~/ECC/hooks/codex-hooks.json` (mẫu chuyển sang harness khác), script hook được tham chiếu.

## Báo cáo `docs/research/dsh-ecc-hooks-0.2.2.md` (≤ 200 dòng, tiếng Việt, mỗi khẳng định kèm `đường/dẫn:dòng` hoặc lệnh đã chạy)
- `## Phiên bản DSH`: phiên bản thật đọc được, đường dẫn.
- `## Cách DSH nạp hook`: DSH có cơ chế hook không; đọc từ file/khoá nào; tên sự kiện; dữ liệu vào (stdin JSON?) và cách hook chặn (exit code/JSON). Nếu **không có** cơ chế hook thì nói thẳng và đề xuất đường thay (vd bọc lệnh, `check-write-scope.mjs` ở bridge).
- `## Khối insert`: cú pháp `- insert:` trong patch, gộp vào `cordis.yml` lúc nào, thứ tự ưu tiên với `--patch` của workspace; một ví dụ tối thiểu (không chứa khoá).
- `## Ánh xạ 4 hook ECC`: bảng 4 dòng: hook ECC → script ECC → sự kiện DSH tương ứng → cần bộ chuyển đổi gì (định dạng vào/ra khác nhau ở đâu).
- `## Kế hoạch canary`: hook canary nhỏ nhất (vd ghi một dòng vào file tạm khi `session:start`) + lệnh kiểm nó chạy **mà không mở phiên LLM** nếu được; nếu buộc phải mở phiên thì nói rõ, kèm cách gỡ (rollback) từng bước.
- `## Rủi ro`: hook làm chậm/khoá mọi run DSH đêm, xung đột với patch workspace, rc-build đổi định dạng.

## Hoàn thành khi
- Mọi `qc=` xanh khi chạy lại độc lập. RESULT.md ≤ 40 dòng: 3 kết luận chính + mục **Lệch spec**.
