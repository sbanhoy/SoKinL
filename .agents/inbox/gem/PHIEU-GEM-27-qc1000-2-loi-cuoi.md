# PHIEU-GEM-27: QC-1000 còn 2 FAIL (998/1000, KHÔNG ĐẠT vì 1 P0)

- Bậc R1, mốc cha `M-NEN`. Báo cáo `work/2026-12-13-gem/BAO-CAO-GEM-27.md` + 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-13-27.md`.
- Cấm: sửa bộ kiểm (`sokinl-ai/app/tools/qc-criteria/**`), sửa `tools/kit-style-contrast.mjs`, xoá file ngoài thư mục tạm của chính test. Đề xuất vá dạng diff ở `work/2026-12-13-gem/va27/`, chỉ huy áp.
- Kết quả gốc: `tmp/qc-1000/run.json` (09:22 13/12).

## Lỗi 1: TC-0083 (P1) gói zip sót trong /tmp
- Bằng chứng: `/tmp/qc1000-unit-export.sokinl-project.zip` (12/12 22:14) do test `sokinl-ai/app/mcp-server.test.mjs:51` (TC-0176, `studio_export_user_vault`) để lại, không dọn.
- Việc: diff thêm dọn zip trong `finally`/`t.after` của test đó (tìm đúng đường dẫn zip mà `executeStudioMcpTool` trả về, không đoán). Chứng minh: chạy test, sau đó `ls /tmp/qc1000-unit-export*` rỗng.

## Lỗi 2: TC-0853 (P0) contrast báo 1 STYLE-BROKEN
- `sokinl-ai/docs/KIT-STYLE-CONTRAST.json`: `kit-documentary` × `mono-changelog` = STYLE-BROKEN, `textIntroduced 1` nhưng `introduced: []`; vi phạm sau Style: div "TÀU" 2.03, "BÊN" 2.92, "LAN" 2.82 (ngưỡng 3.0, nền `pixel-plate`); gốc chỉ có 2 vi phạm.
- Chỉ huy chạy lại riêng kit này 10:28 (`--only kit-documentary --style mono-changelog`): ra **ALREADY-BROKEN**, 2 vi phạm → nghi đo dao động quanh ngưỡng, kit không đổi file trong 25 giờ.
- Việc: (a) chạy lại kit đó ≥ 5 lần, ghi bảng verdict/ratio từng lần để xác nhận dao động; (b) tìm gốc chữ "BÊN"/"LAN" gần ngưỡng trong `kits/kit-documentary` (selector, màu chữ, nền ảnh/overlay), đề xuất vá **trong kit** cho chữ đạt ≥ 3.0 ổn định ở cả 2 style (không hạ ngưỡng, không sửa bộ đo).

## Điều kiện đạt (dán output)
- Bảng ≥ 5 lần chạy trước vá và ≥ 3 lần sau vá (sau vá: không lần nào STYLE-BROKEN, "BÊN"/"LAN"/"TÀU" ≥ 3.0 hoặc ghi rõ lý do).
- `git apply --check` mọi diff exit 0.
- Chỉ huy áp vá rồi chạy lại QC-1000 toàn bộ.
