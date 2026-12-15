# PHIEU-GEM-25: dọn 8 tiêu chí P1/P2 còn trượt của QC-1000 (một lô)

- Bậc R1. Mốc cha `M-NEN`. Anh Long giao 12/12: "còn việc gì thì giao Gem làm hết, rồi chỉ huy kiểm".
- Nền: QC-1000 lượt 12/12 22:11 (commit `bc3fcd6`) = 992/1000, 0 P0, ĐẠT. Nguồn: `tmp/qc-1000/run.json` → `failIds`; định nghĩa: `sokinl-ai/data/qc-signoff.json`, `sokinl-ai/QC.md`.
- Báo cáo: `work/2026-12-12-gem/BAO-CAO-GEM-25.md` (mỗi tiêu chí 1 mục: nguyên nhân gốc kèm `file:dòng` đã tự `sed -n` soi, đã sửa gì, bằng chứng), rồi 1 dòng `.agents/inbox/claude/TU-GEM-2026-12-12-25.md`.
- Cấm: sửa bộ kiểm, ngưỡng, `qc-criteria`/`qc-signoff.json`, brand, `.agents/config`, AGENTS. Không xoá file. Không `launchctl`. Không ghi thẳng `sokinl-ai/` (một agent ghi): bản vá để ở `work/2026-12-12-gem/va/*.diff` + test, chỉ huy áp.
- Cần Chrome/HTTP/đo contrast/pixel/qc-runner: viết phiếu DSH `.agents/tasks/gem-*.md` + tệp `.agents/inbox/gem-run/gem-*.req` theo `README.md`. Chỉ huy bật lại lịch trực relay cho lô này.

## 8 tiêu chí
| # | TC | Prio | Trượt vì | Việc |
|---|---|---|---|---|
| 1 | 0137 | P1 | `studio_create_project` exit 1 | Commit `19d030c` (22:17, SAU lượt đo) đã sửa 3 ca MCP. **Chỉ chạy lại lệnh kiểm của 3 TC** (lấy lệnh trong `qc-signoff.json`/runner) và dán output. Còn đỏ mới điều tra. |
| 2 | 0176 | P1 | export_vault lộ đường dẫn tuyệt đối | như #1 |
| 3 | 0178 | P1 | lỗi open_framejam lộ đường dẫn | như #1 |
| 4 | 0308 | P2 | project thật đã render MP4 thiếu lịch sử version (`truyen-so-canh-cua-duoi-goc-oi-p2/data/versions.json`) | Tìm project nào thiếu và vì sao (luồng render không ghi version?). Sửa gốc ở luồng ghi version (vá trong `work/`), và đề xuất cách bù `versions.json` cho project cũ từ MP4 có sẵn (không bịa ngày: lấy mtime file). |
| 5 | 0875 | P1 | `KIT-STYLE-CONTRAST.json`: vanished 1, unmeasured 4 | Liệt kê đúng 5 cặp kit/style đó (đọc JSON). Mỗi cặp: vì sao biến mất / không đo được (kit đổi tên? surface kẹt? lỗi tải?). Sửa ở kit (CSS/JS kit được phép như GEM-23), không sửa bộ đo. Xin đo lại bằng `.req`. |
| 6 | 0883 | P1 | `KIT-STYLE-PIXELS.json` quá 24 giờ | Viết phiếu DSH chạy lại bộ đo pixel (lệnh có sẵn, xem cách GEM-17/21 đã làm) → `.req`. Đề xuất (không tự cài) cách giữ báo cáo tươi, vd gộp vào lịch đêm sẵn có. |
| 7 | 0985 | P1 | Trạng thái SRE cũ quá 30 phút | Hệ quả của #8. Đọc `tools/itops/health.mjs` + `tools/itops/sre-daemon.mjs`: chạy `node tools/itops/sre-daemon.mjs` một lượt (không `--daemon`) xem có lỗi không, dán output. |
| 8 | 0986 | P1 | `~/Library/LaunchAgents/com.sokinl.sre-daemon.plist` có nhưng **chưa nạp** (`launchctl list` không thấy) | Kiểm plist: `WorkingDirectory`, đường `node`, log path, `KeepAlive`/`StartInterval` có đúng/an toàn không. Nếu daemon chạy tay ổn ở #7 → ghi đúng 1 lệnh nạp để chỉ huy xin anh duyệt (R2). Nếu plist sai → bản sửa trong `work/`. |

## Điều kiện đạt (Gem tự kiểm trong sandbox, dán vào báo cáo)
- #1–3: output lệnh kiểm có `PASS`.
- #4, #5: bản vá + test `node --test work/2026-12-12-gem/va/*.test.mjs` xanh (dán output); danh sách project/cặp kit cụ thể.
- #6, #5: `.req` đã tạo; khi có `.done` thì đọc `RESULT.md` và ghi số mới.
- #7–8: output chạy tay daemon + nhận định plist + lệnh nạp đề xuất.
- Mọi `file:dòng` dẫn ra đều đã `sed -n` soi; không đoán test xanh mà không chạy. Việc nào không làm được thì ghi rõ "chưa làm, vì …", không gọi là xong.
- Phán quyết cuối: chỉ huy chạy lại QC-1000 toàn bộ.
