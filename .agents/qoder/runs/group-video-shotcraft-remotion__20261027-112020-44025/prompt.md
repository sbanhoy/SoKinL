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

# Task: Tích hợp Bộ Cinematic Shot Cards từ video-shotcraft vào video-lib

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
write_scope=video-lib/shots/**
qc=test -f video-lib/shots/HUDTargetLock.tsx
qc=test -f video-lib/shots/GridWireframe.tsx
qc=test -f video-lib/shots/MacroSensorReveal.tsx
qc=grep -q "HUDTargetLock" video-lib/shots/index.ts
-->

## Mục tiêu
Porting bổ sung 3 shot card điện ảnh chuyên sâu từ kho 124 shot cards của `studio-groups/video/video-shotcraft` vào thư viện `video-lib/shots/`: HUDTargetLock (khoanh vùng mục tiêu radar), GridWireframe (lưới không gian công nghệ) và MacroSensorReveal (zoom cận cảnh cảm biến quang học) chuẩn video dọc 9:16 (1080×1920) 30fps.

## Input
- Repo nguồn: `studio-groups/video/video-shotcraft/`
- Thư viện hiện có: `video-lib/shots/` (`FeatureCallout.tsx`, `CameraPushZoom.tsx`, `ProductShowcaseFrame.tsx`, `index.ts`)

## Việc phải làm
1. Phân tích mã nguồn shot card trong `video-shotcraft/src/components/shots/`.
2. Chuyển đổi và chuẩn hóa 3 component sang chuẩn TypeScript + Remotion:
   - `video-lib/shots/HUDTargetLock.tsx`: Hiệu ứng vòng xoay quét radar, 4 góc ngắm HUD và nhãn thông số động.
   - `video-lib/shots/GridWireframe.tsx`: Mặt sàn lưới 3D phối cảnh chuyển động tiến về phía trước.
   - `video-lib/shots/MacroSensorReveal.tsx`: Chuyển động lướt ống kính quang học với vệt sáng lóa ngang (anamorphic flare).
3. Đảm bảo toàn bộ animation dùng `spring()` hoặc `interpolate()` của Remotion từ `useCurrentFrame()`.
4. Cập nhật `video-lib/shots/index.ts` để export toàn bộ component mới và types tương ứng.
5. Cập nhật `video-lib/shots/README.md` với bảng thông số props và ví dụ minh họa.

## Acceptance (đo được)
- [ ] 3 file component `.tsx` mới được tạo tại `video-lib/shots/` không có lỗi cú pháp TypeScript.
- [ ] File `video-lib/shots/index.ts` export đầy đủ 6 shot card (3 cũ + 3 mới).
- [ ] Màu sắc mặc định tương thích hoàn hảo với nhận diện SoKinL AI (Mint `#52d6a4`, Amber `#ffc21a`).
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
