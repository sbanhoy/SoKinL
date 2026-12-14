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
