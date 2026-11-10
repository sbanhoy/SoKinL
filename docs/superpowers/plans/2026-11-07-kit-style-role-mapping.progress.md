# Progress — kit-style role mapping (A + B)

- Trạng thái: **hoàn thành cả 5 task**, commit `4683388` trên `main`.
- Người thi công: teammate `role-mapper` (task-1, task-3), `pixel-gate` (task-2), `pixel-sweeper` (task-4, task-5). Lead verify độc lập từng bước.

## Kết quả đo (Style `midnight-launch`, 52 kit)

| Kết luận | Số kit |
|---|---|
| PASS | 45 |
| PASS-SWAPPED | 0 (bridge đã hoán đổi trước khi đo) |
| NO-EFFECT | 7 (có lý do từng kit) |
| INVERTED | 0 |

- 6 kit từng lật màu nay đúng: hiring, learning-path, myth-busting, product-launch, english-listening, travel-spot.
- Test: 15/15 pass. `kit-css-vars --report` = 0/298. `/api/health` ok.

## Lệch plan (có lý do, đã ghi trong PROOF.md)

1. **Task 1/2 lệch Review Focus:** plan đòi "ưu tiên stylesheet nạp sau cùng", test hoà phiếu lại bắt `tie → null`. Kết quả: kit-hiring/learning-path không đảo. Đã sửa ở vòng 2 bằng luật đúng hơn: chỉ đếm stylesheet được `index.html` nạp (bỏ rác scaffold không link). 2 test mới, tổng 11/11.
2. **Số kit là 52 chứ không phải 41:** 41 là số kit trong `TYPES`, thư mục `kits/` có 52 kit có `index.html`/`hyperframes.json`.
3. **Luật quyết định của cổng pixel** thêm cửa phụ "kit vốn cùng cực": ngưỡng delta tuyệt đối báo NO-EFFECT oan cho kit nền tối sẵn. Midpoint suy từ palette Style, không hardcode.
4. **Commit** không làm trong từng task như plan mà Lead commit một lần với `git add` đúng 15 đường dẫn (working tree có ~368 tệp bẩn của chat khác).

## Việc còn lại (chưa làm, ghi để chat sau)

1. `kit-woodcut-film`: qua cổng pixel nhưng dải caption đáy vẫn kem trên kem — lỗi tương phản thật, có ảnh `sokinl-ai/docs/kit-woodcut-film-footer-contrast.jpg`.
2. 7 kit UNSUPPORTED: 1 kit palette khai ở container (`website-build-reel`), 2 kit renderer không đọc palette (`news-reel`, `test6-product-promo-9x16`), 4 kit scene bị media phủ.
3. Cổng pixel mới đo độ sáng, chưa đo tương phản chữ/nền → chưa bắt được lỗi kiểu woodcut.
4. Style sáng chưa quét toàn bộ (mới có luật đối xứng).
5. `--all` chạy lại sẽ xoá `classification` trong JSON (merge dựng lại object) — cần sidecar riêng.
