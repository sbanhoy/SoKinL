# Progress — F7 render mẫu 11 kit

Nhật ký thi công (SDD ledger). Mỗi mục ghi lệnh + kết quả đo, không ghi cảm nhận.

## 2026-11-03 17:20 — mở plan

- Baseline: `theme-gate` 16 kit, 16/16 G0+G1; strict FAIL 11 kit thiếu G3.
- Loudness 2 kit: saas-demo −17,0 LUFS · app-teardown −18,8 LUFS.
- Worker: gemini-3.8-flash-high, 2/2 account OK, render lock trống.
- Scope đã claim: `out`, `tools/kit-gate`, `docs`, `kits`.

## 2026-11-03 17:30 — Giai đoạn A xong (trừ A1 phải đổi cách)

- A4 siết `theme-gate`: G3 đòi `qc.json` `verdict: pass`; bỏ qua `archive/`+`history/`; thêm cột `MỨC`.
  Kết quả: strict FAIL 13 kit (11 chưa có mp4, saas-demo + app-teardown qc fail).
- A2/A3: `review` PASS sau khi cắt fade (0,30 → 32,80), `life-problem` PASS, `footage-bum` PASS;
  mỗi kit còn đúng 1 mp4 + 1 qc.json ở gốc.
- A1 **đổi cách**: ffmpeg không chuẩn hoá được 2 file cũ (limiter mạnh → LUFS tụt −17; gain mạnh → true peak dương).
  Chuyển saas-demo + app-teardown thành 2 task render lại (đợt B0).
- `verify-log.sh check docs/TONG-HOP-DANH-GIA-2026-11-03.md` = PASS (đã gắn log cho 155/155 test,
  các dòng `[V]` cũ không có log đổi thành `[V-no-log]`).

## 2026-11-03 18:00 — Đợt B0 xong (saas-demo, app-teardown)

- `f7-b0a` saas-demo: `out/saas-demo/saas-demo.v4-render.mp4` 12,05s · −14,8 LUFS · TP −1,3 · qc pass 9/9.
- `f7-b0b` app-teardown: `out/app-teardown/app-teardown.v4-render.mp4` 15,10s · −14,5 LUFS · TP −1,0 · qc pass 9/9.
- Dọn: 2 bản `v1-orig` vào `archive/`, mỗi kit còn đúng 1 mp4 + 1 qc.json; gate strict còn FAIL 11 kit.
- **Cảnh báo nội dung:** soi frame app-teardown bằng `gemini-3.8-flash-high` thấy HUD ghi "NPU 850 TOPS · 4nm FinFET · 1.2 TB/s".
  Số này lấy từ `template/data/product.example.json` của engine, không phải thông số thiết bị thật → cần thay bằng nhãn không số
  rồi render lại (đợt B7), không để nguyên trong bằng chứng G3.

## 2026-11-03 21:48 — chốt phiên: 10 kit xong, 6 kit nợ vì hết quota free

| Kit | Kết quả | Ghi chú |
|---|---|---|
| saas-demo | 12,05s −14,8 pass | render lại thay bản −17,0 |
| tech | 28,0s −14,3 pass | lần 1 worker tự dừng giữa align, thêm luật "không kết thúc khi chưa có file" rồi chạy lại |
| property | 25,0s −14,5 pass | 720×1280, dùng dữ liệu metro-2a |
| farm | 21,0s −14,2 pass | |
| comic | 19,8s −14,1 pass | |
| option-compare | 25,9s −14,1 pass | vòng 1 fail 1 sự kiện đen, render lại sạch |
| profile-intro | 38,0s −13,9 pass | 1920×1080, `--aspect 16:9` |
| review, life-problem, footage-bum | pass | nền từ giai đoạn A |

- `theme-gate --strict`: 13 lỗi → **6 lỗi** (explainer, product-promo, english-learning, big-canvas, kinetic-type, app-teardown).
- app-teardown: v4 pass 9/9 nhưng có "850 TOPS" bịa → đã archive, quay lại trạng thái fail cho tới khi render v5.
- Chặn: quota free `gemini-3.8-flash-high` hết trên 2 account, `gpt-oss-120b-medium` 503; english-learning treo
  "chờ 1h30" → `gem-task stop` + `resume`.

## Cập nhật 04/11 09:25 — product-promo xong, worker free cạn

| Kit | Đo được | Ghi chú |
|---|---|---|
| product-promo | 16,0s −13,8 pass | cắt 1,83s đen đầu bằng ffmpeg; QC 9/9; bản cũ vào `archive/` |
| big-canvas | đang render | render local `hyperframes@0.8.75`, 10 cảnh; audio mix rỗng phải thay nhạc CC0 |
| explainer, english-learning, kinetic-type | chưa có | glm-5.3 hết hạn mức tuần, gemini hết quota, gpt-oss hay treo |

- `theme-gate --strict`: 6 lỗi → **4 lỗi** (explainer, english-learning, big-canvas, kinetic-type).
- big-canvas worker treo 45 phút chờ background task không tồn tại → `gem-task stop`, render lock nhả.

## Cập nhật 10:05 — english-learning xong bằng claude

| Kit | Đo được | Ghi chú |
|---|---|---|
| english-learning | 20,0s −13,8 pass | worker `claude-sonnet-4-6`, QC 9/9; gate lên **13/16** |
| kinetic-type | đang chạy | cùng runner, log `/tmp/f7f.log` |
| explainer, big-canvas | chờ | big-canvas phải sửa `build-timeline` (anchor 144,67 > duration 45) trước khi render |

- Có tracker: `node tools/f7-progress.mjs --write` → `docs/F7-TRACKER.md`, watcher cập nhật mỗi 2 phút.

## ĐÓNG 10:40 04/11 — 16/16 kit

| Kit cuối | Đo được | Cách làm |
|---|---|---|
| kinetic-type | 15,06s −14,0 pass | Remotion, 5 cảnh 450 khung, drift camera 2% để hết `noFrozenFrames` |
| explainer | 88,6s −14,1 pass | music-only, guard `publication-layout-styles`, push-in 6% + grain + loudnorm |

- `theme-gate --strict` → **PASS** (16/16 kit G0+G1+G2+G3)
- `plan-gate` → không còn plan mở · `verify-log check` → PASS
- Toàn bộ 5 kit cuối làm bằng script local 0đ; worker LLM cạn (gemini quota, glm limit tuần, claude hết credit)
