# Task: Kiểm kê 41 kit + đề xuất gộp (chỉ đọc mã, ghi báo cáo)

<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=25
risk=normal
approved_by=anh Long (qua Claude, lệnh 13/11/2026)
approved_at=2026-11-13T00:40+07:00
resource=normal
depends_on=
subagents=no
write_scope=.agents/reports/claude-2026-11-13/**
write_scope=.agents/runs/c13-kit-audit/**
qc=test -s .agents/reports/claude-2026-11-13/kit-audit.md
qc=node -e "const j=JSON.parse(require('fs').readFileSync('.agents/reports/claude-2026-11-13/kit-audit.json','utf8'));if(!Array.isArray(j.kits)||j.kits.length!==41){console.error('can 41 kit, co',j.kits&&j.kits.length);process.exit(1)}console.log('OK 41 kit')"
-->

## Mục tiêu
Một bảng sự thật về 41 kit của studio (kit nào THẬT SỰ ra được video tốt, kit nào mới là khung) và một đề xuất gộp kit ở tầng trình bày, để Claude quyết định trang chủ mới hiện những gì. Đây là việc đọc + đo, không sáng tạo: không cần brainstorming, không sửa mã.

## Input (đọc)
- `sokinl-ai/app/kits.mjs` (registry), `.agents/state/kit-roadmap.md` (G0–G3), `sokinl-ai/data/kit-videos.json`, `sokinl-ai/data/kit-baseline-rubric.json`
- `kits/kit-*/`, `out/`, `sokinl-ai/web/kit-videos.js`, `sokinl-ai/web/studio-3d-live.js` (mảng `TYPES`)
- `docs/F7-QUALITY-DEBT.md`, `tmp/logs/shift-*.log`, `tmp/logs/user-shift-*.log` (kit nào từng render lỗi)
- Được chạy lệnh chỉ đọc: `node tools/kit-gate/theme-gate.mjs` (không `--strict` cũng được), `ffprobe`, `ls`, `find`, `wc`.

## Việc phải làm
1. Với từng kit trong 41 kit, xác định bằng chứng thật: có video mẫu không (đường dẫn mp4, thời lượng, độ phân giải bằng ffprobe), có `qc.json` cạnh video không và pass/fail, lần render thành công gần nhất (từ log/mtime), G0–G3.
2. Xếp hạng trạng thái: `ready` (có mp4 mẫu đúng tỉ lệ + qc pass) · `partial` (có mp4 nhưng thiếu qc hoặc có nợ chất lượng đã ghi) · `scaffold` (chưa có video mẫu thật).
3. Đề xuất gộp ở tầng TRÌNH BÀY (một thẻ cho người dùng, bên trong chọn phong cách/biến thể; code kit giữ nguyên). Tiêu chí gộp: cùng nhu cầu người dùng + cùng loại đầu vào + khung nội dung gần nhau. Mỗi nhóm nêu: tên thẻ tiếng Việt (≤ 4 từ), các kit thành viên, kit mặc định (kit tốt nhất của nhóm), lý do 1 dòng. Mục tiêu 8–12 thẻ cho người dùng phổ thông.
4. Chỉ ra kit nào nên ẨN khỏi trang chủ cho tới khi đủ G3 (hiện ở khu "Thử nghiệm").

## Output
- `.agents/reports/claude-2026-11-13/kit-audit.md` (≤ 130 dòng): bảng 41 dòng (id · tên · trạng thái · bằng chứng mp4/qc · tiếng · cần ảnh? · nhóm gộp) + bảng nhóm gộp + danh sách ẩn + 5 phát hiện quan trọng nhất.
- `.agents/reports/claude-2026-11-13/kit-audit.json`: `{ "kits":[{ "id","name","status","aspect","audio","needsAssets","g0","g1","g2","g3","sampleVideo","sampleDurationSec","sampleQc","evidence","group","isGroupDefault","hideFromHome" }], "groups":[{ "key","label","members":[],"default","reason" }] }`

## Ràng buộc
- Không sửa `kits.mjs`, không sửa web, không render, không tạo project.
- Không suy đoán: không có bằng chứng thì ghi `null` và nói rõ "chưa kiểm được".
- Thời gian tối đa 25 phút.
