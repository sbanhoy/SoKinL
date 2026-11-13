# Task: Vì sao 32% job dựng video lỗi — gom nhóm nguyên nhân + đề xuất sửa (chỉ đọc)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=30
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T06:30+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/reports/claude-2026-11-13/**
write_scope=.agents/runs/c13-fail-analysis/**
qc=test -s .agents/reports/claude-2026-11-13/fail-analysis.md
qc=node -e "const j=JSON.parse(require('fs').readFileSync('.agents/reports/claude-2026-11-13/fail-analysis.json','utf8'));if(!Array.isArray(j.clusters)||!j.clusters.length)process.exit(1);console.log('clusters',j.clusters.length)"
-->

## Mục tiêu
`ux-audit.md` đo được 21/65 job dựng lỗi trong 7 ngày (32%; toàn thời gian 53/132). Người dùng bấm dựng mà 1/3 lần không ra video thì mọi cải tiến giao diện đều vô nghĩa. Task này tìm NGUYÊN NHÂN GỐC theo nhóm và đề xuất cách sửa cụ thể, để task sau thi công. Việc đọc + đo, không sửa mã, không cần brainstorming.

## Input (đọc)
- `.studio/jobs/*.json` + `.studio/jobs/*.log` (14 ngày gần nhất; job state `failed`/`interrupted`/`canceled` và cả `done` để so sánh)
- `tmp/logs/user-shift-06h.log`, `tmp/logs/user-shift-17h.log`, `tmp/logs/shift-*.log` (ca tự động hôm nay 13/11 06:00 báo `ok:false action:error projectId:ngay-5-chu-de-ba-dung` — tìm lỗi thật của lần này)
- `.agents/logs/studio.log` (đuôi), `.agents/state/sre-status.json`, `.agents/inbox/sre/sre-to-dsh.md`
- Mã để định vị chỗ sửa: `sokinl-ai/app/jobs.mjs`, `scheduler.mjs`, `resource-guard.mjs`, `auto-rescue.mjs`, `rescue.mjs`, `error-map.mjs`, phần `auto-build` trong `server.mjs`; script pipeline của kit (`scripts/build-timeline.mjs`, `render-and-verify.mjs`, `align-voiceover.mjs`, `generate-voiceover.mjs`) — ghi rõ script nằm ở đâu (trong project, trong `kits/`, hay tầng đóng băng `~/.claude/skills/**`).

## Việc phải làm
1. Lập bảng mọi job dựng lỗi 14 ngày: thời điểm, kit, project, bước lỗi, chữ ký lỗi (dòng lỗi rút gọn, bỏ đường dẫn/ID riêng), thời gian chạy tới lúc lỗi, có được auto-rescue cứu không, cuối cùng project có ra MP4 không.
2. Gom nhóm theo chữ ký lỗi. Với TỪNG nhóm (xếp theo số lần giảm dần): số lần, kit bị, bằng chứng (≤ 3 dòng log nguyên văn + đường dẫn file log), nguyên nhân gốc (đã chứng minh / giả thuyết — ghi rõ loại nào), có tái hiện được không.
3. Tách riêng: (a) lỗi do tài nguyên máy (SIGKILL, hết RAM, đĩa đầy, 2 job nặng cùng lúc — đối chiếu `budget.heavy=2` trong `/api/queue` với RAM 16 GB và `freememMB` lúc lỗi); (b) lỗi do dữ liệu đầu vào/kịch bản AI sinh ra sai khuôn; (c) lỗi do mã pipeline; (d) lỗi do hạ tầng ngoài (LLM, TTS, mạng); (e) job bị ngắt do restart server.
4. Với mỗi nhóm đề xuất cách sửa NHỎ NHẤT có hiệu quả: sửa file nào (đường dẫn + hàm), sửa gì, rủi ro, có đụng tầng đóng băng không, ước tính giảm được bao nhiêu % lỗi. Ưu tiên cách sửa ở tầng studio (`sokinl-ai/app/**`) như: kiểm đầu vào trước khi dựng, tự thử lại đúng bước, hạ `heavy` còn 1, thông báo lỗi dễ hiểu kèm nút thử lại.
5. Đo thêm: tỉ lệ thành công theo kit (kit nào lỗi nhiều nhất/ít nhất, n ≥ 3), thời gian dựng p50/p90 theo kit, tỉ lệ auto-rescue cứu được.
6. Kết luận 5 việc nên sửa trước, xếp theo (số lỗi giảm được) ÷ (rủi ro + công sức).

## Output
- `.agents/reports/claude-2026-11-13/fail-analysis.md` (≤ 130 dòng).
- `.agents/reports/claude-2026-11-13/fail-analysis.json`: `{ "window":{"from","to","jobs","failed"}, "clusters":[{"key","count","kits":[],"step","signature","evidence":[],"rootCause","proven":bool,"fix":{"file","what","risk","frozenLayer":bool,"estReductionPct"}}], "byKit":[{"kit","n","ok","failPct","p50Sec","p90Sec"}], "top5":[...] }`

## Ràng buộc
- Không sửa mã, không chạy lại job, không dựng video, không xoá log. Không suy đoán: không chứng minh được thì ghi "giả thuyết".
- Thời gian tối đa 30 phút.
