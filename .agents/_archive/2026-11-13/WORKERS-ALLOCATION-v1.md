# PHÂN CÔNG WORKER — chốt 2026-10-27 13:55 (anh Long: qoder DeepSeek-Flash HẾT CREDIT → XOÁ; chỉ còn Gemini + command-code free)

| Worker | Slot | Chi phí của anh | Nhận việc | KHÔNG nhận |
|---|---|---|---|---|
| **Gemini 3.8 Flash High** (2 account) | 2 chạy song song | 0đ (free quota) | build code, R&D repo, viết nội dung tiếng Việt, review chéo, task 10–25 phút, render/video | quyết định chiến lược; 2 task cùng ghi 1 file |
| **command-code free** (`reflection/beam:free`) | 1 | 0đ, cloud, không chiếm RAM | IT helpdesk, phân loại/summary/routing, hỏi đáp môi trường, draft ngắn | code, render, quyết định; KHÔNG load khi đang render |
| ~~Qoder / DeepSeek-Flash~~ | — | **ĐÃ XOÁ 2026-10-27 — hết credit** | — | mọi thứ: cấm dùng lại, kể cả fallback |

## Luật phân công (bắt buộc)
1. Mọi task spec ghi model tường minh: `model=gemini-3.8-flash-high`. Cấm qoder / DeepSeek-Flash / để trống model.
2. Tối đa 2 worker song song (2 Gemini). Render giữ lock độc quyền (command-code là cloud, không tranh RAM).
3. Việc không cần LLM (render, ffmpeg, concat, mux, QC, verify) → chạy **script detached local** (0đ), không giao worker.
4. DSH = spec + giao + verify ngắn + báo cáo; **không** tự làm nặng, **không** bật goal dài, **không** spawn team DSH giám sát render (AGENTS.md §0.2).
5. Fail 2 lần → báo anh, không retry mù.
6. **Cấm kill task render/task đã giao** khi chưa có lệnh anh; **cấm tự tắt app DSH** khi task đang chạy.

## Ánh xạ công việc → worker
- build module, port repo, script CLI → Gemini (slot A)
- R&D/chọn repo/đọc tài liệu, viết content/brief, review chéo → Gemini
- render video, golive UI, sửa studio/flow → Gemini (slot B, render lock)
- IT helpdesk, kiểm tra môi trường, summary file hàng loạt → command-code free (`reflection/beam:free`)
- Việc dài hơi cần giám sát → script detached + log file; không agent-hoá

## Đang chạy (2026-10-27)
- Video 10 phút "TỪ VƯỢN ĐẾN NGƯỜI": `human-evolution-10min` đang render detached (log `/tmp/finish-video-1027.log`), pipeline tự chạy render → verify → concat → mux → QC. Không được kill.
