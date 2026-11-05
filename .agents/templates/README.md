# Template quy trình (port từ spec-kit)

Ba khuôn này port từ `github/spec-kit` v1.3.0 (MIT), đã Việt hoá và đổi sang việc video.
Không cài CLI, không cần Python, không thêm token catalog mỗi turn.

| File | Dùng khi | Đổ ra |
|---|---|---|
| `CONSTITUTION-template.md` | mở dự án/chiến dịch mới | `.agents/state/CONSTITUTION-<project>.md` |
| `VIDEO-SPEC-template.md` | trước khi dựng, sau khi có ý tưởng | `<project>/spec.md` |
| `VIDEO-TASKS-template.md` | sau khi spec được duyệt | `<project>/tasks.md` |
| `example-footage-bum.md` | xem mẫu điền thật + bảng so với `brief.md` | chỉ để đọc |

Luật dùng:

- `brief.md` giữ nguyên vai trò cũ: nguồn, footage, quyết định thô, điều không làm.
- `spec.md` thêm phần đo được: beat có P1/P2/P3, yêu cầu đánh số, tiêu chí đạt.
- `tasks.md` là thứ giao worker: mỗi task có ID, đường dẫn file, chỗ chạy song song.
- Task spec trong `.agents/tasks/` phải ghi meta `constitution=` và trỏ về task ID tương ứng.

Nguồn gốc: `github/spec-kit` (MIT), file `templates/commands/*.md`, `spec-template.md`,
`tasks-template.md`, `plan-template.md`. Bản gốc dùng cho code; bản này bỏ branch/PR/test framework,
giữ lại cấu trúc beat, yêu cầu đánh số, tiêu chí đo được, phase và dependency.
