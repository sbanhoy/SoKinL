# Task: Lớp phủ bố cục vòng 2 (Claude đã soi ảnh vòng 1) + công cụ "nhìn" ảnh cho DSH

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=60
risk=normal
approved_by=anh Long ("Làm Đợt 2" — 14/11/2026)
approved_at=2026-11-14T17:00+07:00
resource=light
subagents=no
write_scope=sokinl-core/engines/**
write_scope=tools/core/overlay-geometry.mjs
write_scope=tools/core/overlay-geometry.test.mjs
write_scope=tools/core/overlay-compare.sh
write_scope=tools/llm/look.mjs
write_scope=.agents/runs/c17-overlays2/**
qc=node --check tools/core/overlay-geometry.mjs && node --check tools/llm/look.mjs
qc=node tools/studio-ci/checks/check-overlays.mjs
qc=node tools/studio-ci/checks/check-overlays2.mjs
qc=node tools/studio-ci/checks/check-llm-direct.mjs --stage c
-->

## Claude soi ảnh vòng 1 (khung 0,5 s + giữa cảnh, trước/sau) — chưa đạt
- **comic:** đọc được tiêu đề ở 0,5 s (tốt) nhưng **ô nổ vàng bị cắt mất ở mép phải panel**, nửa dưới panel cover trống trơn.
- **tech:** dòng/thẻ chỉ giãn khoảng cách, **cỡ chữ không đổi**; **khung 0,5 s trống** (chỉ có quầng sáng + wordmark góc).
- **option-compare:** gần như không đổi: thẻ chỉ dài thêm ~40 px (đáy ~y1368), còn khoảng trống lớn giữa thẻ và phụ đề; nội dung bắt đầu ~y452.

## Công cụ nhìn ảnh cho DSH (làm TRƯỚC)
`tools/llm/look.mjs <ảnh.jpg|png> "<câu hỏi>"`: gửi ảnh (thu ≤ 2000 px cạnh dài nếu cần, base64 `image_url`) + câu hỏi qua `chat()` của `tools/llm/gateway.mjs` (caller `look`), in câu trả lời. Claude đã thử: DeepSeek 4.1 Flash qua cổng đọc ĐÚNG ảnh so sánh comic (tiêu đề, ô nổ bị cắt, logo cũ). Phiên DSH headless tự `read_image` thì báo lỗi (hồ sơ DSH chưa khai báo ảnh) — **dùng `look.mjs`**, đừng dùng `read_image`.
`tools/core/overlay-compare.sh <kit>`: chép project mẫu (`overlays/SAMPLES.json`) ra 2 thư mục tạm (gốc / đã phủ), `npx --yes hyperframes@0.8.75 snapshot --at "<0.5 + giữa vài cảnh>" --no-end` cả hai, ghép ảnh (hàng trên gốc, hàng dưới đã phủ) ra `/tmp/overlay-compare/<kit>.jpg`. Dùng nó + `look.mjs` để TỰ SOI sau mỗi lần sửa.

## Việc phải làm
1. `overlay-geometry.mjs`: thêm `fontSize` (computed, px) cho mỗi phần tử; `roles.json` của comic thêm `logo` (ô nổ/logo cover) và `panel` (khung panel cover).
2. Lớp phủ:
   - **tech:** to chữ/thẻ nội dung ≥ 1,15× (không chỉ giãn khoảng); vùng nội dung ~y300–y1440; phụ đề y1420–1560; **khung 0,5 s phải có câu/tiêu đề cảnh đầu hiện rõ** (vào ≤ 0,3 s).
   - **option-compare:** cột/thẻ dùng ~y320–y1440, thẻ rộng/cao hơn, chữ to ≥ 1,15×; phụ đề y1420–1560; khung 0,5 s có chữ đọc được.
   - **comic:** ô nổ/logo nằm GỌN trong panel (nhỏ lại, đặt góc trên trong panel hoặc vào sau), không che tiêu đề; tiêu đề y350–950; nửa dưới panel không trống (ví dụ phụ đề/kicker của cover lên sớm, hoặc tiêu đề + phụ đề cân giữa panel).
3. Sau mỗi vòng: chạy `overlay-compare.sh` + hỏi `look.mjs` (bị cắt mép? khung đầu đọc được? còn khoảng trống lớn?) — ghi câu trả lời vào RESULT. Tối đa 4 vòng sửa.
4. Cập nhật `OVERLAYS.md` (trước → sau, số đo + câu trả lời look).

## Cấm
- Chỉ ghi trong `write_scope`. Không sửa template kit, project mẫu, `sokinl-ai/**`, `sokinl-core/pipeline/**`. Không render video đầy đủ (chỉ snapshot). Không restart. Gọi LLM thật (look + bộ kiểm) ≤ 60 lần.
- Ghi file từng phần nhỏ; phiên dài dễ bị ngắt.

## Acceptance
- [ ] 4 lệnh `qc=` pass (bộ kiểm vòng 2 có số đo chặt hơn + DeepSeek nhìn ảnh CÓ/KHÔNG). Claude vẫn tự soi ảnh cuối và render thật trước khi bật.
