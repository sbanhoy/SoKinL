# Task: Soát nguyên nhân CI đỏ phần links (thiếu studio-next.html:/studio.html)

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
superpowers=off
constitution=
approved_at=2026-12-22T12:05:00+07:00
map_note=khong-doi: bao cao chan doan CI, khong doi he thong
muc_tieu_cha=M-NEN
write_scope=.agents/reports/soat-ci-do-links-1222/**
qc=test -s .agents/reports/soat-ci-do-links-1222/BAO-CAO.md
qc=grep -q "studio-next.html" .agents/reports/soat-ci-do-links-1222/BAO-CAO.md
qc=grep -q "^## Kết luận" .agents/reports/soat-ci-do-links-1222/BAO-CAO.md
-->

## Mục tiêu
Xác định vì sao bước kiểm links trong CI đỏ (thiếu `studio-next.html:/studio.html`) và ghi báo cáo ngắn có bằng chứng, kèm đề xuất hướng sửa. Chỉ đọc và ghi báo cáo, không sửa code.

## Input
- `NOW.md` mục 6 (CI gần nhất 2026-12-19T08:42:27.325Z: ĐỎ, pass 6 warn 2 fail 13, đỏ links `studio-next.html:/studio.html`).
- Log/artifact CI đã lưu trong workspace (tìm bằng `ls`/`glob` trong `.agents/`, `tmp/`, `work/`; không gọi mạng).
- File/tham chiếu `studio-next.html`, `studio.html` trong repo để đối chiếu đường dẫn.

## Việc phải làm
1. Tìm log/artifact CI của lần chạy đỏ 19/12 đã lưu trong workspace; nếu không có thì ghi rõ "chưa đủ dữ liệu" và dừng ở mức độ suy từ mục 6 NOW.md.
2. Với phần links: ghi lại lệnh/script kiểm links, danh sách link thiếu, và nguyên nhân nhiều khả năng nhất (đối chiếu file thật trong repo).
3. Ghi `.agents/reports/soat-ci-do-links-1222/BAO-CAO.md`: bảng các tiêu chí trượt kèm bằng chứng (file/dòng nếu có), mục `## Kết luận` nêu nguyên nhân và đề xuất 1 task R1 hẹp nếu cần sửa.

## Acceptance (đo được)
- [ ] Artifact: `.agents/reports/soat-ci-do-links-1222/BAO-CAO.md` tồn tại, có bảng và mục `## Kết luận`.
- [ ] Tất cả `qc=` pass.
- [ ] Không đụng file ngoài `write_scope`.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Không gọi mạng, không chạy CI thật, không sửa code/AGENTS.md/bộ kiểm.
- Không chạy lệnh xoá, push, launchctl, không đọc file khoá.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
