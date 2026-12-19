# Báo cáo từ GEM — Sửa `content-review` + nhánh viết lại & Test E2E `system-decode`

- **Thời điểm**: 2026-12-16 12:32 (+07)
- **Người gửi**: GEM
- **Tham chiếu handoff**: `.agents/handoff/HO-20261216-sokinl-studio-e2e.md`

## 1. Các bản sửa đã hoàn tất trong `sokinl-ai`
1. **Không nuốt lỗi & đủ timeout cho nhánh viết lại (`sokinl-ai/app/server.mjs`)**:
   - `execFileAsync`: trả về thêm `signal`, `killed`, và `error` (`err.message`).
   - Nhánh `validate-draft` (`viết lại nháp lỗi:`) và `content-review` (`viết lại kịch bản lỗi:`): tăng `timeout` lên `10 * 60 * 1000` (10 phút) để đủ cho `board-fill.mjs` (tối đa 3 lượt × 180s), đồng thời log `errDetail` với fallback `stderr || stdout || error || killed/signal || mã thoát` thay vì chuỗi rỗng.
2. **Phân biệt cấu trúc/cơ chế phổ thông với bịa dữ kiện (`sokinl-ai/app/tools/content-review.mjs`)**:
   - Thêm `EXPLAINER_KITS` (`system-decode`, `explainer`, `whiteboard-draw`, `animated-lecture`, `learning-path`, `niche-explainer`, `math-formula`, `big-canvas`, `tech`) và `EXPLAINER_RULE` vào cả 2 lượt (`buildMessages` và `buildStrictMessages`).
   - Không báo lỗi `them-that` / thiếu nguồn cho nhãn cấu trúc trình bày (vd `"Trạm 1"`, `"Chặng bốn"`, `"Đầu ra:"`) hoặc giải thích cơ chế phổ thông đúng chủ đề khi không bịa số liệu/năm/tên riêng/sự kiện hoặc từ phóng đại.
3. **Unit test (`sokinl-ai/app/tools/content-review.test.mjs`)**:
   - Bổ sung test kiểm tra `EXPLAINER_RULE` được chèn vào cả 2 lượt cho `system-decode` và không chèn cho `comic`.

## 2. Kết quả kiểm tra & dọn dẹp
- `node --check app/server.mjs`: **OK**.
- `node --test app/tools/content-review.test.mjs`: **23/23 PASS**.
- `cd sokinl-ai && npm test`: **PASS 100%** (`test-safe-filename`, `test-quickstart-rollback`, `self-test-kits: 25/25`, `test-pipeline-upgrade: 42/42`, `test-project-location`).
- **Test E2E `system-decode`** (prompt 1 dòng về đồng hồ cơ tự động, `e2e-watch-1797397598492`):
  - Chạy `quickstart` + `Duyệt nội dung trước khi dựng (AI)` trên server tạm cổng `4318` (code mới): `content-review` **`verdict: "pass"`** ngay lần 1 (`attempt: 1`, `blocking: []`, `50.8s`).
  - Render & đóng gói qua Studio `4317`: hoàn tất `validate-draft → vo → align → timeline → render → deliver`.
  - Đầu ra `out/master-9x16.mp4`: `1080×1920`, H.264/AAC, `30 fps`, `56.8s`, `27.9 MB`, `-14.2 LUFS`, `-2.4 dBTP`, `blackdetect: none`, kèm `poster.jpg`, `captions.srt`, `qc-report.txt`.
- **Dọn dẹp**: Đã xóa 3 thư mục test (`work/studio/test-e2e-atomic-habits`, `work/studio/test-e2e-dong-ho-co-tu`, `work/studio/e2e-watch-1797397598492`) theo xác nhận của anh Long.

## 3. Việc còn lại cho Chỉ huy / anh Long
- Chạy `launchctl kickstart -k "gui/$(id -u)/com.sokinl.studio"` trên Terminal của Mac mini (do sandbox không có quyền `launchctl kickstart`) để tiến trình live trên cổng `4317` nạp `server.mjs` và `content-review.mjs` mới vào RAM.
