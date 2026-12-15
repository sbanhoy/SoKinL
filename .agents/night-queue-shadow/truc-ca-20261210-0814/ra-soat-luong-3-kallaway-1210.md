# Task: Rà hiện trạng luồng 3 Kallaway (L1–L7) trước hạn bàn giao 15/12

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T08:20+07:00
map_note=khong-doi: chỉ ghi trong .agents/runs/, không sửa skill hay map/
muc_tieu_cha=M1208-KALLAWAY
write_scope=.agents/runs/ra-soat-luong-3-kallaway-1210/**
qc=test -s .agents/runs/ra-soat-luong-3-kallaway-1210/HIEN-TRANG.md
qc=grep -c "^| L[1-7] " .agents/runs/ra-soat-luong-3-kallaway-1210/HIEN-TRANG.md
-->

## Mục tiêu
Mốc `M1208-KALLAWAY` (08/12) đã trễ: luồng 3 training Kallaway cần bản lồng ghép anh duyệt, luật L1–L7 anh duyệt và vào skill `minimal-talking-head`, hạn bàn giao 15/12. Ca này chỉ **tổng hợp hiện trạng**: cái gì đã có, cái gì còn thiếu, thiếu ở đâu. Không sửa skill, không sửa luật.

## Input (chỉ đọc)
- `map/kenh/lo-trinh.md` dòng mốc `M1208-KALLAWAY` (cột trạng thái).
- `skills/minimal-talking-head/` (chỉ đọc `SKILL.md`, `HANDOFF.md`, `checks/` — **không ghi** vào thư mục này).
- Phiếu/ghi chú liên quan trong `.agents/decisions/pending/` và `.agents/inbox/claude/` nếu có tên chứa `kallaway`.
- Không đọc `.agents/config/*.yml`, `.env*`, `**/secrets*`.

## Việc phải làm
1. Bảng 7 dòng `| L<n> | luật (1 câu) | có trong SKILL.md? (dòng nào) | có trong checks/? (file nào) | trạng thái: đã vào / mới đề xuất / thiếu |`.
2. Với bản lồng ghép: file nào là bản mới nhất, đã được anh duyệt chưa (bằng chứng: đường dẫn + ngày), nếu chưa thì nêu rõ đang chờ ai.
3. Danh sách việc còn thiếu để đóng mốc, mỗi việc 1 dòng, kèm người quyết (Workflow: anh / Team nền) và ước lượng ≤1 ngày hay >1 ngày.
4. Ghi rõ phần nào **cấm tự sửa** (skill `minimal-talking-head` chỉ Claude Team được sửa) và vì sao.

## Acceptance (đo được)
- [ ] `.agents/runs/ra-soat-luong-3-kallaway-1210/HIEN-TRANG.md` tồn tại, có đúng 7 dòng bắt đầu bằng `| L1 ` … `| L7 `.
- [ ] Mỗi dòng L có ít nhất 1 tham chiếu file cụ thể (đường dẫn, không ghi "chưa rõ" mà không nêu đã tìm ở đâu).
- [ ] Không ghi vào `skills/minimal-talking-head/`, không sửa `map/`.

## Ràng buộc
- Chỉ đọc. Không `rm`, không `mv`, không mạng, không push, không restart dịch vụ.
- Không sửa `skills/minimal-talking-head/**` (chỉ Claude Team được sửa), không sửa `AGENTS.md`.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
