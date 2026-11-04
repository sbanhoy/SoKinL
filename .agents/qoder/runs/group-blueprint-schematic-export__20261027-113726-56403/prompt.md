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

# Task: Tích hợp Module Isometric Schematic Generator từ anatomy vào Studio

<!-- meta
mode=accept-edits
effort=high
timeout_min=45
risk=normal
approved_by=lead
resource=normal
depends_on=
subagents=no
approved_at=2026-10-27T11:00+07:00
write_scope=video-lib/blueprint/**
write_scope=tools/generate-schematic.mjs
qc=test -f tools/generate-schematic.mjs
qc=node --check tools/generate-schematic.mjs
qc=test -f video-lib/blueprint/IsometricWrapper.tsx
qc=grep -q "IsometricWrapper" video-lib/blueprint/README.md
-->

## Mục tiêu
Xây dựng công cụ CLI tự động hóa `tools/generate-schematic.mjs` dựa trên kiến trúc của `studio-groups/blueprint/anatomy` để sinh các file sơ đồ bóc tách linh kiện SVG chuẩn 4-tone từ dữ liệu JSON đầu vào, sẵn sàng nhúng trực tiếp vào kit `sokinl-kit-tech-brief` và `explainer`.

## Input
- Repo nguồn: `studio-groups/blueprint/anatomy/`
- Component hiện có: `video-lib/blueprint/IsometricWrapper.tsx` và mẫu SVG `video-lib/blueprint/samples/EngineSchematic.svg`.

## Việc phải làm
1. Phân tích engine tạo isometric SVG trong `anatomy/packages/core/`.
2. Viết công cụ Node.js độc lập `tools/generate-schematic.mjs` có khả năng:
   - Đọc file JSON đặc tả danh sách linh kiện (`parts: [{ id, name, layer, x, y, z, dimensions }]`).
   - Kết xuất file SVG đạt chuẩn XML với các thẻ nhóm `<g id="...">` và class quy định độ sâu phối cảnh isometric (góc nghiêng 30 độ).
   - Áp dụng chuẩn 4-tone màu kỹ thuật: `#79C0FF` (highlight), `#1F6FEB` (mid-tone), `#0D419D` (shadow), `#051D4D` (deep base).
3. Đảm bảo file SVG sinh ra có viewBox cố định `0 0 1080 1920` tương thích hoàn hảo với `video-lib/blueprint/IsometricWrapper.tsx`.
4. Cập nhật `video-lib/blueprint/README.md` hướng dẫn sử dụng công cụ CLI và cách cấu hình JSON mẫu.

## Acceptance (đo được)
- [ ] File script `tools/generate-schematic.mjs` vượt qua kiểm tra cú pháp `node --check`.
- [ ] Chạy thử nghiệm sinh được 1 file SVG mẫu tại `video-lib/blueprint/samples/TestSchematic.svg` hợp lệ XML.
- [ ] Tất cả các lệnh `qc=` đều PASS.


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
