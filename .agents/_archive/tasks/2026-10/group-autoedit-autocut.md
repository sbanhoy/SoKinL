# Task: Tích Hợp Module Auto-Cut Cắt Khoảng Lặng Tự Động Cho Footage Thô

<!-- meta
mode=accept-edits
effort=high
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
write_scope=tools/auto-cut-footage.py
write_scope=tools/auto-cut-footage.sh
write_scope=.agents/tasks/group-autoedit-autocut.md
qc=test -f tools/auto-cut-footage.py || test -f tools/auto-cut-footage.sh
qc=grep -qi "silence" tools/auto-cut-footage.*
qc=grep -qi "ffmpeg" tools/auto-cut-footage.*
model=gemini-3.8-flash-high
-->

## Mục tiêu

Xây dựng công cụ CLI độc lập `tools/auto-cut-footage.py` (hoặc `.sh`) kế thừa giải thuật phát hiện khoảng lặng âm thanh từ `studio-groups/autoedit/seecut` và bộ lọc `silencedetect` của FFmpeg. Công cụ cho phép nhận video footage thô (người nói/talking-head), tự động phát hiện các đoạn im lặng hoặc ậm ừ kéo dài vượt ngưỡng (mặc định >0.4s, <-30dB), thực hiện jump-cut chính xác và xuất ra video đã tinh gọn kèm danh sách timestamp phân đoạn để nạp vào Remotion timeline.

## Input

- Tham khảo mã nguồn & kỹ thuật: `studio-groups/autoedit/seecut/` (`skill/seecut/SKILL.md`, `scripts/`)
- Tài liệu quy chuẩn cắt dựng: `.agents/catalog/GROUP-AUTOEDIT.md` và `studio-groups/autoedit/MANIFEST.md`
- Công cụ hệ thống: `ffmpeg`, `ffprobe`, `python3`

## Việc phải làm

1. Khảo sát giải thuật xử lý khoảng lặng trong `studio-groups/autoedit/seecut` và các công thức `silencedetect` của FFmpeg.
2. Xây dựng script `tools/auto-cut-footage.py` hỗ trợ các tham số:
   - `--input <path>`: Đường dẫn file video footage đầu vào.
   - `--output <path>`: Đường dẫn file video đã cắt khoảng lặng đầu ra.
   - `--silence-threshold <dB>`: Ngưỡng âm lượng coi là im lặng (mặc định: -30dB).
   - `--min-silence <sec>`: Thời lượng im lặng tối thiểu để cắt (mặc định: 0.4s).
   - `--margin <sec>`: Khoảng đệm an toàn trước/sau mỗi từ để không bị cụt âm (mặc định: 0.08s).
   - `--export-timestamps <json_path>`: Tùy chọn xuất mảng timestamp các đoạn giữ lại `[{"start": 0.5, "end": 3.2}, ...]`.
3. Tạo wrapper script tiện ích `tools/auto-cut-footage.sh` để dễ dàng gọi từ terminal hoặc tích hợp vào Studio editor workflow.
4. Chạy smoke test với cờ `--help` hoặc file mẫu để xác nhận script thực thi không có lỗi cú pháp.

## Acceptance (đo được)

- [ ] Artifact `tools/auto-cut-footage.py` và/hoặc `tools/auto-cut-footage.sh` tồn tại và có quyền thực thi (`chmod +x`).
- [ ] Script hỗ trợ đầy đủ các cờ cấu hình `--input`, `--output`, `--silence-threshold`, `--min-silence`.
- [ ] Xuất được file JSON timestamps phân đoạn phục vụ handoff cho Remotion hoặc CapCut draft.
- [ ] Tất cả các kiểm tra `qc=` đều vượt qua.
- [ ] Không sửa đổi file ngoài `write_scope`.
- [ ] Báo cáo kết quả đúng định dạng JSON chuẩn.

## Ràng buộc

- Hoạt động thuần túy bằng thư viện chuẩn của Python 3 và binary `ffmpeg`/`ffprobe` có sẵn trên máy macOS, không bắt buộc cài đặt thêm package nặng ngoài môi trường.
- Thời gian thực thi tối đa: 45 phút.
- Giữ vững quy tắc nhịp điệu SoKinL AI: câu thoại 2–5 từ, không ngắt lẹm từ cuối.

## Báo cáo cần có

- Tóm tắt; file đã ghi; kết quả chạy kiểm tra cú pháp và tham số; việc tiếp theo.
