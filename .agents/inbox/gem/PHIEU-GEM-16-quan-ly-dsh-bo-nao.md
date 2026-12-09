# PHIEU-GEM-16 — Gem quản lý DSH cho dự án bộ não (anh Long lệnh 09/12/2026 08:4x)

Anh Long: "chuyển sang cái này cho Gem và DSH tự xử lý; Gem khôn hơn nên giao Gem quản lý DSH". Từ phiếu này Gem được **giao việc DSH** trong phạm vi dự án bộ não (ngoại lệ của luật "Gem không giao DSH" ở `map/phong-ban/gemini.md`). Chỉ huy Claude rút khỏi việc này.

## Bối cảnh (đọc trước)
- Plan: `docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md` + sổ `...progress.md` (mục 09/12). Bàn giao: `.agents/state/HANDOFF-session-cc-bonao-p3-l1.md`.
- Trực ca thật (L1) đã bật 09/12 08:00: `tools/brain/truc-ca-l1.mjs`, công tắc `.agents/state/TRUC_CA_L1` (xoá = tắt). Sổ `.agents/state/truc-ca-l1.jsonl`. Ca đầu `truc-ca-20261209-0800`: 2 task vào night-queue, 1 phiếu SAI (báo studio chết, thật ra sống pid 29052) đã chuyển `.agents/decisions/rejected/`.

## Cách giao DSH (bắt buộc)
1. `node tools/brain/baton.mjs take --as gem --ttl-min 30` (gia hạn `renew` khi còn làm, xong `release`). Đang có gậy người khác → chờ.
2. Task theo `.agents/task-template.md`: `muc_tieu_cha=` có thật, `write_scope` hẹp, `qc=` đo được, `timeout_min`.
3. `BATON_AS=gem bash ~/claude-bridge/run-task.sh <id> 2700` chạy nền; xong thì `bash ~/claude-bridge/verify-task.sh <id>` — **không tin RESULT.md của DSH**.
4. DSH bị sandbox: KHÔNG ghi được ngoài workspace (xoá cache ở `~/Library` phải do Gem tự chạy).

## Việc
1. **Canh trực ca L1** mỗi lần Gem mở: `tail -5 .agents/state/truc-ca-l1.jsonl`. Ca `nhan` → tự kiểm sự thật của từng task/phiếu mới chép (ví dụ dịch vụ chết: phải `launchctl list | grep <nhãn>` không có pid). Sai → chuyển phiếu sang `.agents/decisions/rejected/`, task sang `.agents/night-queue/_cho-anh/`. Ghi một dòng vào báo cáo.
2. **Sửa thẻ vai trực ca** thêm luật: "khẳng định dịch vụ chết chỉ khi `launchctl list` không có pid; exit -15 là mã thoát lần trước". Tìm thẻ trong `.agents/roles/` (sao lưu bản cũ `.bak-20261209` cạnh file). Ca sau phải không lặp lỗi này.
3. **Dọn ổ nhóm B** (anh duyệt 09/12, DSH bị sandbox chặn): Gem tự xoá NỘI DUNG 11 thư mục trong `.agents/runs/disk-apply-b-0912/deleted.txt` (cột 1). Chừa `~/Library/Caches/ms-playwright`, `~/Movies/CapCut`. Thư mục đang bị tiến trình giữ (Brave, ShipIt) thì bỏ qua file bị giữ. Trước/sau `df -k /`. Đo xong chạy lại `bash ~/claude-bridge/verify-task.sh disk-apply-b-0912` phải 3/3.
4. Task `.agents/night-queue/_cho-anh/llm-direct-chat-agent.md` **giữ lại chờ anh**: sửa xong chat-agent mất chữ hiện dần. Không tự đưa lại hàng đợi.
5. Mốc tiếp theo: P4.1 (14/12, Team nền quyết R2/R3a, đăng tự động). Gem soạn spec 1 trang ở `work/2026-12-09-gem/P4.1-spec.md`, chưa làm.

## Cấm
R2 trở lên (restart dịch vụ, cài/xoá plist, push, xoá ngoài việc 3) → phiếu cho anh. Không sửa `tools/night/checks/`, `AGENTS.md`, `sokinl-ai/`, `skills/minimal-talking-head/`. Không đọc khoá, không đọc gu. Không commit khi anh chưa bảo.

## Báo cáo
`work/2026-12-09-gem/BAO-CAO-GEM-16.md` (lệnh đã chạy + số đo thật) và 1 dòng ở `.agents/inbox/claude/TU-GEM-2026-12-09-16.md`.

## File chưa commit của chat Claude (để anh/Gem commit khi anh bảo)
`tools/brain/truc-ca-l1.mjs`, `tools/brain/truc-ca-l1.test.mjs`, `tools/brain/tick.mjs`, `map/phong-ban/truc-ca.md`, `docs/superpowers/plans/2026-11-27-sokinl-tu-chay.progress.md`.
