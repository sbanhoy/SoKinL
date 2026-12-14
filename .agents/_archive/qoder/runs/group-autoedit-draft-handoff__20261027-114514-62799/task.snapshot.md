# Task: Xây Dựng Adapter Xuất Draft JSON Cho CapCut Và JianYing Desktop

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=normal
approved_by=lead
# resource: normal | render (render = độc quyền 1/lúc; tự bật nếu write_scope chứa .claims/render)
resource=normal
# depends_on: tên task phải xong trước; để trống nếu độc lập
depends_on=
# subagents: allow = cho worker chia subagent song song khi task lớn; no = 1 agent
subagents=no
approved_at=2026-10-27T11:00+07:00
write_scope=tools/export-capcut-draft.py
write_scope=tools/export-capcut-draft.sh
write_scope=.agents/tasks/group-autoedit-draft-handoff.md
qc=test -f tools/export-capcut-draft.py || test -f tools/export-capcut-draft.sh
qc=grep -qi "draft\|jianying\|capcut" tools/export-capcut-draft.*
qoder_model=DeepSeek-Flash
qoder_max_turns=160
-->

## Mục tiêu

Xây dựng tiện ích CLI `tools/export-capcut-draft.py` chuyển đổi danh sách phân đoạn (cut segments), phụ đề SRT và âm thanh từ hệ thống SoKinL AI Studio thành cấu trúc thư mục draft chuẩn của CapCut / JianYing Pro (`draft_content.json` và `draft_meta_info.json`). Giúp biên tập viên có thể mở ngay timeline trên ứng dụng CapCut desktop (macOS/Windows) để chỉnh sửa thủ công mà không bị phụ thuộc vào việc render toàn bộ bằng Remotion.

## Input

- Tham khảo cấu trúc draft schema: `studio-groups/autoedit/jianying-headless/` (`engine/`, `skills/yichen-jianying-edit/`)
- Mẫu JSON draft của CapCut/JianYing: `studio-groups/autoedit/seecut/jianying/`
- Catalog kỹ thuật: `.agents/catalog/GROUP-AUTOEDIT.md`

## Việc phải làm

1. Khảo sát cấu trúc schema của `draft_content.json` trong `studio-groups/autoedit/jianying-headless`.
2. Xây dựng script Python `tools/export-capcut-draft.py`:
   - Nhận đầu vào: danh sách video clip, file âm thanh thuyết minh (voiceover/BGM), và file phụ đề (`.srt`).
   - Tạo cấu trúc folder draft chuẩn với UUID duy nhất.
   - Sinh file `draft_content.json` chứa các track: Video Track, Audio Track, và Subtitle Track với timestamp chuẩn microsecond.
   - Sinh file `draft_meta_info.json` với tỷ lệ khung hình 9:16 (1080×1920) và fps 30.
   - Hỗ trợ cờ `--auto-register` để tự động copy draft vào thư mục project mặc định của JianYing Pro trên macOS (`~/Movies/JianyingPro/User Data/Projects/com.lveditor.draft/`).
3. Tạo shell wrapper `tools/export-capcut-draft.sh` để dễ dàng tích hợp vào Studio UI.

## Acceptance (đo được)

- [ ] File `tools/export-capcut-draft.py` và/hoặc `tools/export-capcut-draft.sh` tồn tại và có quyền thực thi.
- [ ] Chạy lệnh thử nghiệm sinh ra thư mục draft chứa `draft_content.json` hợp lệ.
- [ ] Tất cả các kiểm tra `qc=` đều vượt qua.
- [ ] Không sửa đổi file ngoài `write_scope`.
- [ ] Báo cáo kết quả bằng JSON đúng schema.

## Ràng buộc

- Hoạt động bằng Python 3 chuẩn, không yêu cầu cài thêm package độc quyền.
- Tương thích tốt với CapCut/JianYing Pro macOS phiên bản 11.x trở lên.

## Báo cáo cần có

- Tóm tắt; file đã ghi; kết quả tạo draft mẫu; việc tiếp theo.
