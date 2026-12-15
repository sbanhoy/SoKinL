# Task: qc1000-mcp-p1 — 3 lỗi MCP còn đỏ của QC-1000 (TC-0137, 0176, 0178)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=lead
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-11T05:10+07:00
map_note=khong-doi: sửa lỗi MCP trong sokinl-ai/app
muc_tieu_cha=M-NEN
write_scope=sokinl-ai/app/mcp-server.mjs
write_scope=sokinl-ai/app/tools/framejam-bridge.mjs
write_scope=sokinl-ai/app/tools/ephemeral-vault.mjs
write_scope=sokinl-ai/app/mcp-server.test.mjs
write_scope=sokinl-ai/app/tools/framejam-bridge.test.mjs
qc=node --check sokinl-ai/app/mcp-server.mjs
qc=node --check sokinl-ai/app/tools/framejam-bridge.mjs
qc=bash -c 'cd sokinl-ai && node app/tools/qc-runner-1000.mjs --group B --json /tmp/qcB-dsh.json >/dev/null 2>&1; node -e "const r=require(\"/tmp/qcB-dsh.json\");const f=r.results.filter(x=>!x.ok&&!x.skipped).map(x=>x.id);console.log(f.join(\" \"));process.exit(f.some(i=>[\"TC-0137\",\"TC-0176\",\"TC-0178\"].includes(i))?1:0)"'
-->

## Mục tiêu
3 tiêu chí MCP nhóm B của QC-1000 về PASS bằng **sửa mã sản phẩm**, không sửa `qc-criteria`:
- **TC-0137** `studio_create_project` (`app/mcp-server.mjs` ~dòng 401): project mới chưa có `snapshots/` nên `openStoryboardInFramejam()` (`framejam-bridge.mjs:482`) ném lỗi → cả lệnh tạo hỏng, để lại thư mục mồ côi. Sửa: storyboard/video review chưa có dữ liệu thì bỏ qua có kiểm soát (ghi `storyboardPending`), vẫn trả `reviewId` hợp lệ đúng như nhánh dự phòng đã có, không ném.
- **TC-0176** `studio_export_user_vault` không được lộ đường dẫn tuyệt đối (`/Users/...`) trong kết quả (đã có `stripServerPaths` ở `ephemeral-vault.mjs`, kiểm mọi trường).
- **TC-0178** lỗi của `studio_open_framejam` không kèm đường dẫn tuyệt đối của project.

## Việc
1. Đọc định nghĩa 3 tiêu chí trong `sokinl-ai/app/tools/qc-criteria/b-mcp.mjs` (tìm theo title), chạy probe tương ứng để thấy lỗi thật.
2. Probe HTTP gọi server đang chạy (127.0.0.1:4317, mã cũ). Để kiểm mã mới KHÔNG restart Studio: chạy bản thứ hai `PORT=4318 node sokinl-ai/app/server.mjs` nền, chạy runner với `--base-url http://127.0.0.1:4318`, xong tắt đúng PID đó. Không đụng launchd `com.sokinl.studio`.
3. Thêm test đơn vị cho 3 hành vi (không mạng).
4. KHÔNG sửa `qc-criteria/**`, `tools/studio-ci/**`, không restart Studio, không xoá file.

## Báo cáo
`RESULT.md` ≤ 30 dòng: nguyên nhân từng tiêu chí (file:dòng), diff tóm tắt, output qc= (cả bản 4318).
