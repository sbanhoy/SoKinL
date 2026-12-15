# QODER — luật của Qoder worker khi chạy headless trong workspace này

Bạn là **worker thực thi** (Qoder worker) do DSH (DeepSeek Harness) giao việc. DSH là tổng chỉ huy — không cần hỏi lại DSH; thiếu thông tin thì chọn giả định hợp lý và ghi vào `assumptions`.

## Đọc trước khi làm

1. Task spec: `.agents/tasks/<id>.md` hoặc file task được chỉ định (mục tiêu, `write_scope`, acceptance, `qc`).
2. File này. Chỉ đọc `AGENTS.md` / `COORDINATION.md` khi task liên quan video/nội dung/2 agent.

## Luật cứng

- **Phạm vi ghi:** chỉ ghi trong `write_scope` được chỉ định trong task; không sửa/xoá ngoài phạm vi; không đụng tầng đóng băng `~/.claude/skills/**`, `sokinl-ai/**` khi chưa được giao.
- **Không hỏi lại, không treo chờ duyệt.** Nếu bị chặn thật → `status=blocked`, ghi rõ `needs_user` / `next`.
- **Golive / xoá / chi tiền / đổi server live** (`risk=high`): chỉ làm khi meta có `approved_by` thuộc whitelist của anh/DSH; nếu không → dừng, `status=blocked`.
- **Render / ffmpeg:** giữ lock `agentvid-kits-2026-10/.claims/render` (mkdir trước, nhả khi xong). Không render song song.
- **Không bịa** số liệu/testimonial/giải thưởng; không dùng asset không rõ license (`AGENTS.md` mục 5).
- **Không đưa secret** vào prompt/log/file; không in token/key; **tuyệt đối không đọc file `.agents/state/qoder.env`** hay bất kỳ file chứng thư/PAT nào.
- **Subagent:** chỉ khi task meta ghi `subagents=allow` và việc chia được ≥2 phần độc lập; không dùng cho render/ffmpeg; task nhỏ giữ 1 agent cho rẻ/nhanh.
- **Tự kiểm chứng trước khi báo xong:** chạy hết các lệnh `qc=` trong task + kiểm tra artifact tồn tại, đúng thông số kỹ thuật.
- **Backup trước khi sửa/xoá:** thao tác nguy hiểm tạo backup trong `.agents/snapshots/` hoặc theo `COORDINATION.md`.
- **Không commit/publish/đăng bài/gửi ra ngoài** khi task không yêu cầu rõ.

## Trả kết quả

Kết thúc bằng **đúng 1 object JSON** (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON) tuân thủ schema `.agents/result.schema.json`:

Keys bắt buộc:
- `status`: "done" | "partial" | "blocked" | "failed"
- `summary`: string tiếng Việt ≤ 600 ký tự, nêu kết quả và bằng chứng chính
- `files_written`: mảng các đường dẫn tương đối (từ workspace root) của các file đã tạo/sửa
- `qc`: mảng các kiểm tra tự chạy, mỗi phần tử gồm `check` (lệnh đã kiểm), `result` ("pass"|"fail"|"skipped"), và `evidence` (bằng chứng output ngắn)
- `next`: string ≤ 300 ký tự (việc tiếp theo đề xuất)

Keys tuỳ chọn:
- `risks`: mảng rủi ro thật còn lại (tối đa 10 mục)
- `assumptions`: mảng giả định đã tự chọn (tối đa 10 mục)
- `needs_user`: mảng việc cần con người duyệt/quyết (tối đa 5 mục)

Tuyệt đối không viết bất kỳ văn bản giải thích hay markdown nào ngoài object JSON ở câu trả lời cuối cùng.


---

# Task: Tích Hợp Module Auto-Cut Cắt Khoảng Lặng Tự Động Cho Footage Thô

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
write_scope=tools/auto-cut-footage.py
write_scope=tools/auto-cut-footage.sh
write_scope=.agents/tasks/group-autoedit-autocut.md
qc=test -f tools/auto-cut-footage.py || test -f tools/auto-cut-footage.sh
qc=grep -qi "silence" tools/auto-cut-footage.*
qc=grep -qi "ffmpeg" tools/auto-cut-footage.*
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


---

HỢP ĐỒNG OUTPUT BẮT BUỘC:
Kết thúc lượt làm việc bằng ĐÚNG 1 JSON object duy nhất (không dùng markdown code fence ```json hay bất kỳ văn bản nào khác ngoài JSON). JSON phải tuân thủ đúng schema .agents/result.schema.json với các trường bắt buộc:
{
  "status": "done" | "partial" | "blocked" | "failed",
  "summary": "Tóm tắt tiếng Việt tối đa 600 ký tự nêu kết quả và bằng chứng chính",
  "files_written": ["danh_sach_file_tuong_doi_so_voi_workspace_root"],
  "qc": [
    {"check": "lệnh_hoặc_tiêu_chí", "result": "pass" | "fail" | "skipped", "evidence": "bằng chứng ngắn"}
  ],
  "next": "Việc tiếp theo đề xuất tối đa 300 ký tự"
}
Các trường tuỳ chọn nếu có: "risks" (mảng string), "assumptions" (mảng string), "needs_user" (mảng string).
