# Task: Rà file khoá/bí mật đang bị git theo dõi (chỉ đọc, không in giá trị)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=10
risk=R0
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-12T03:10:00+07:00
map_note=khong-doi: đề xuất shadow, chỉ đọc chỉ mục git
muc_tieu_cha=M-NEN
write_scope=tmp/m-nen-khoa-git-1212/**
qc=test -f tmp/m-nen-khoa-git-1212/KHOA.md
qc=grep -q "## Kết luận" tmp/m-nen-khoa-git-1212/KHOA.md
-->

## Mục tiêu
Danh sách đường dẫn file khoá/bí mật (`.env*`, `*.pem`, `*.key`, `secrets*`, `.agents/config/*.yml`) đang được
git theo dõi hoặc đang staged, kèm mức rủi ro. Chỉ in **đường dẫn**, tuyệt đối không in giá trị khoá.

## Input
- `git ls-files` và `git status --porcelain` (chỉ đọc, không commit/push).
- `.gitignore` hiện tại.
- Danh mục cấm: `map/luat/bi-mat.md`, `AGENTS.local.md` mục 0.

## Việc phải làm
1. `git ls-files` lọc theo mẫu khoá ở Mục tiêu; tách 2 nhóm: đang tracked / đang staged.
2. Đối chiếu `.gitignore`: mẫu nào còn thiếu để chặn nhóm trên.
3. Ghi bảng: đường dẫn, nhóm, mẫu `.gitignore` đã che hay chưa.
4. Kết luận: có/không có file khoá bị tracked; nếu có, việc cần làm là thêm mẫu ignore và `git rm --cached`
   (ghi đề xuất, KHÔNG chạy).

## Acceptance (đo được)
- [ ] `tmp/m-nen-khoa-git-1212/KHOA.md` tồn tại, có bảng đường dẫn và mục `## Kết luận`.
- [ ] Không có giá trị khoá nào trong file (chỉ đường dẫn); ghi rõ "không in giá trị".
- [ ] Không ghi ngoài `write_scope`; không chạy lệnh làm đổi chỉ mục git.

## Ràng buộc
- Chỉ đọc git. Cấm `git add`, `git rm`, `commit`, `push`, `rm`, mạng.
- Thời gian tối đa 10 phút. Nếu `git ls-files` lỗi (không phải repo), ghi lỗi và dừng.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
