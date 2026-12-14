# Task: Bộ chọn kiểu — bỏ kit thử nghiệm khỏi chọn tự động + bỏ việc gán process.env

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=15
risk=normal
approved_by=anh Long (lệnh 13/11/2026 về chọn sai kit; Claude duyệt R1 khi nghiệm thu c14-route-fix)
approved_at=2026-11-14T00:25+07:00
resource=light
subagents=no
depends_on=c14-route-fix
write_scope=sokinl-ai/app/route-llm.mjs
write_scope=sokinl-ai/app/route-llm.test.mjs
write_scope=sokinl-ai/app/server.mjs
write_scope=.agents/runs/c14-route-fix2/**
qc=node --check sokinl-ai/app/route-llm.mjs && node --check sokinl-ai/app/server.mjs
qc=node tools/studio-ci/checks/check-route-lab.mjs
qc=node --test sokinl-ai/app/route-llm.test.mjs
qc=bash tools/studio-ci/server-smoke.sh
qc=node tools/studio-ci/evals/route-eval.mjs --cases tools/studio-ci/evals/route-cases-vague.json --min 6 --max-null 0 --p95-ms 20000
-->

## Bối cảnh (Claude nghiệm thu `c14-route-fix`: đạt, còn 2 chỗ phải sửa)
1. `HIDDEN_KITS` trong `kits.mjs` rỗng; 2 kit khu "Thử nghiệm" của trang chủ (`web/kit-groups.js`: `footage-bum` cần clip tự quay, `stickman-meme` meme 1:1 8 giây chưa đạt G3) vẫn nằm trong danh sách đưa cho LLM. Ca "con mèo nhà tôi" đang ra `stickman-meme`. Luật 10 trong prompt còn nêu `stickman-meme` làm ví dụ.
2. `route-llm.mjs` gán `process.env.SOKINL_ROUTE_LLM_TIMEOUT_MS` lúc import để máy chủ đọc 20 s. Đây là đường vòng; phải sửa gốc ở `server.mjs`.

## Việc phải làm (sửa đúng các chỗ này, không tái cấu trúc)
1. `route-llm.mjs`: thêm hằng `ROUTE_EXCLUDE = new Set(["footage-bum", "stickman-meme"])` (chú thích: khớp khu Thử nghiệm ở `web/kit-groups.js`). Kit trong tập này: không xuất hiện trong prompt hệ thống, và `parseRouteAnswer`/`routeWithLlm` không nhận chúng (trả `null` như kit lạ). Bỏ `stickman-meme` khỏi chữ của luật 10 và các ví dụ. `alt` cũng không được là kit trong tập này.
2. `route-llm.mjs`: xoá khối gán `process.env.SOKINL_ROUTE_LLM_TIMEOUT_MS`.
3. `server.mjs`: dòng import từ `./route-llm.mjs` thêm `ROUTE_TIMEOUT_MS`; trong `routeLlmTimeoutMs()` thay số `6000` bằng `ROUTE_TIMEOUT_MS`, sửa chú thích "mặc định 6 giây" cho đúng. Không sửa gì khác trong `server.mjs`.
4. `route-llm.test.mjs`: thêm test cho 2 điểm trên; test cũ phải còn pass.

## Cấm
- Không sửa `tools/studio-ci/**` (bộ kiểm + bộ ca của Claude), `kits.mjs`, `web/**`. Không restart dịch vụ. Không in/ghi khoá. Gọi LLM thật ≤ 20 lần.

## Acceptance
- [ ] 5 lệnh `qc=` pass. RESULT.md ghi trước → sau và bảng 7 ca mơ hồ mới (kit · confidence · ms).
