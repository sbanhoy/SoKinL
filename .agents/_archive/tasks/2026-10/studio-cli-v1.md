# Task: studio-cli v1 — installer + doctor + kênh góp ý

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-31T16:05+07:00
write_scope=studio-cli/**
qc=node --test studio-cli/tests/
qc=node studio-cli/bin/studio.mjs doctor --json > /tmp/studio-doctor.json
qc=node -e "const d=require('/tmp/studio-doctor.json'); if(!d.schema||!Array.isArray(d.checks)||d.checks.length<15) process.exit(1)"
qc=node studio-cli/bin/studio.mjs setup --json > /tmp/studio-setup.json
qc=node -e "const d=require('/tmp/studio-setup.json'); if(!d.groups||!Array.isArray(d.nextSteps)) process.exit(1)"
qc=bash studio-cli/install.sh --dry-run | grep -q studio
qc=node studio-cli/bin/studio.mjs report --dry-run > /tmp/studio-report.json
qc=node -e "const r=require('/tmp/studio-report.json'); if(r.schema!=='studio.report/1') process.exit(1)"
-->

## Mục tiêu

Dựng CLI `studio` (Node.js thuần, **không dependency ngoài**) trong thư mục `studio-cli/` gồm: kiểm tra môi trường (`doctor`), trạng thái setup máy (`setup --json`), quản lý key ẩn (`keys`), thu góp ý + gói log lỗi (`feedback`, `report`), và installer 1 lệnh (`install.sh`). Mục đích: người nhận bản free cài được bằng **một lệnh** và gửi góp ý về mà không phải mở chat.

## Input

- `tools/env-doctor.sh` (81 dòng) — tham khảo danh sách check và cách dò phiên bản. **Không sửa file này.**
- Máy đích: macOS (Apple Silicon), có node ≥ 18, python3, ffmpeg.
- Không có server nào cả. Mọi thứ chạy local; gửi mạng chỉ khi người dùng bật rõ ràng.

## Việc phải làm

1. `studio-cli/bin/studio.mjs` — entry duy nhất, ESM, shebang `#!/usr/bin/env node`, không import package ngoài.
2. `studio-cli/bin/studio` — launcher bash: `exec node "$(dirname "$0")/studio.mjs" "$@"`.
3. Lệnh `studio doctor [--json] [--brief]`:
   - 18 check, chia group: `runtime`, `media`, `render`, `audio`, `storage`, `workspace`.
   - Mỗi check: `{id, group, label, status, detail, fix}`; `status ∈ ok|warn|fail|skip`.
   - Danh sách check bắt buộc (id): `node`, `python`, `git`, `jq`, `ffmpeg`, `ffprobe`, `loudnorm`, `chrome`, `vn_fonts`, `tts_vieneu`, `whisper`, `ram`, `disk`, `studio_home`, `keys`, `workspace_kits`, `render_lock`, `network`.
   - `network`: mặc định `skip`, chỉ chạy khi có `--network`.
   - Output `--json`: `{schema:"studio.doctor/1", generatedAt, platform:{os,arch,node}, summary:{ok,warn,fail,skip,total}, checks:[...]}`.
   - **Chế độ `--json` luôn exit 0** (trừ lỗi nội bộ); chế độ người đọc exit 1 nếu có `fail`.
   - Output người đọc: bảng nhóm, ký hiệu ✓ ! ✗ –, cuối cùng in "Còn thiếu N mục" + các lệnh `fix` (chỉ lệnh của mục fail/warn).
4. `studio setup --json`: `{schema:"studio.setup/1", ready:boolean, groups:{...đếm ok/fail...}, checks:[...], nextSteps:[{id,label,command}]}`; cũng ghi `~/.studio/setup.json`. Không `--json` thì in gọn 1 màn hình.
5. `studio keys set <name>`: nhập **ẩn** (không echo ra terminal, không nhận qua argv), ghi `~/.studio/keys/<name>` mode `600`. `studio keys list` chỉ in tên + "đã có", **không bao giờ in giá trị**. `studio keys rm <name>`.
6. `studio feedback "<nội dung>"`: append JSONL vào `~/.studio/feedback/inbox.jsonl` (`{ts, text, studioVersion, platform}`). Có `--send` thì gửi; không có `--send` thì in đường dẫn file.
7. `studio report [--dry-run] [--send]`: gói `{schema:"studio.report/1", createdAt, studioVersion, platform, doctor:{summary,checks}, feedbackCount}`. Không cờ: ghi `~/.studio/reports/<ts>.json` và in đường dẫn. `--dry-run`: in JSON ra stdout, không ghi file.
8. Gửi mạng (chỉ trong `--send`): đọc endpoint từ env `STUDIO_REPORT_URL` hoặc `~/.studio/config.json` khoá `reportUrl`; POST JSON bằng `fetch` có timeout 8s. **Không cấu hình thì không gọi mạng**, in hướng dẫn đặt biến môi trường và thoát 0.
9. `studio-cli/install.sh`: `--dry-run` chỉ in việc sẽ làm, không ghi gì; chạy thật thì copy `bin/*` sang `~/.studio/bin`, symlink `studio`, thêm block PATH vào `~/.zshrc` **idempotent** (có marker `# studio-cli`), không đụng file khác; hỗ trợ `--uninstall`.
10. `studio-cli/tests/` — ít nhất 6 test `node --test` cho hàm thuần: parse version, xếp hạng status, dựng bundle report, render bảng người đọc, đọc/ghi inbox JSONL, mask key.
11. `studio-cli/README.md`: cài 1 lệnh, 6 lệnh con, cách bật gửi góp ý.

## Acceptance (đo được)

- [ ] `studio-cli/bin/studio.mjs`, `studio-cli/bin/studio`, `studio-cli/install.sh`, `studio-cli/README.md`, `studio-cli/tests/*.test.mjs` tồn tại.
- [ ] `node studio-cli/bin/studio.mjs doctor --json` in JSON đúng schema, `checks.length === 18`.
- [ ] Mọi `qc=` pass.
- [ ] Không file nào ngoài `studio-cli/**` bị sửa (kể cả `tools/env-doctor.sh`).
- [ ] `grep -c "require(\|from 'pg'\|axios" studio-cli/bin/studio.mjs` → 0 dependency ngoài.
- [ ] Chạy `doctor` không phát sinh request mạng khi không có `--network`.

## Ràng buộc

- Node ESM thuần, 0 dependency, không `npm install`.
- Không in giá trị key ra bất kỳ đâu (kể cả log, lỗi, test).
- Mọi đường dẫn ghi phải nằm trong `studio-cli/**` hoặc `~/.studio/**`.
- Tiếng Việt có dấu trong mọi thông điệp người dùng; mã/JSON key thì tiếng Anh.
- macOS là chính, nhưng check phải `skip` gọn trên Linux thay vì crash.
- `install.sh` phải chạy được cả khi `~/.studio` chưa tồn tại.
- Thời gian tối đa 45 phút.

## Gợi ý kỹ thuật

- Dò phiên bản: `child_process.execFileSync` với `stdio:'pipe'`, bọc try/catch, timeout 3s mỗi lệnh.
- RAM: macOS `sysctl -n hw.memsize`; Linux đọc `/proc/meminfo`.
- Disk: `df -k "$HOME"` lấy cột available.
- Chrome: thử `/Applications/Google Chrome.app`, `Chromium.app`, `Microsoft Edge.app`, `Brave Browser.app`, rồi `command -v`.
- Font tiếng Việt: nếu có `fc-list` thì `fc-list :lang=vi`; không thì liệt kê `/System/Library/Fonts` + `/Library/Fonts` và kiểm tên file chứa `Arial Unicode`, `Helvetica`, `SFNS`, `Inter`, `Be Vietnam`.
- `loudnorm`: `ffmpeg -hide_banner -filters` rồi grep.
- Nhập key ẩn: `readline` + tạm tắt echo (`process.stdin.setRawMode`), nhớ bật lại trong `finally`.
- Test không được chạm `~/.studio` thật: cho hàm nhận `homeDir` tham số, test trỏ vào `mkdtemp`.

## Báo cáo cần có

- Tóm tắt; file đã ghi; kết quả từng `qc=` (lệnh + exit code); rủi ro; việc tiếp theo.
