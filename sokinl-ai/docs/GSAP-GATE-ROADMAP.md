# Lộ trình: gate GSAP từ "cảnh báo" → "chặn" (không phá render đang chạy)

Chốt 2026-11-01 theo lệnh anh Long: *"mức nhẹ nhưng phải có lộ trình tiến đến mức chặt mà không gây ảnh hưởng đến việc render khác"*.

## Nguyên tắc bất di bất dịch

1. **Không bao giờ chặn job đang chạy dở.** Gate chỉ đọc, chạy trước bước render; lỗi thì báo, không kill.
2. **Nợ cũ không bị tính là lỗi mới.** Đã chốt baseline (`tools/gsap-gate/baseline.json`): 11 error / 334 warn.
   Có baseline thì `--strict` chỉ chặn **vi phạm mới** — engine cũ render bình thường.
3. **Mỗi lần nâng mức chặn phải kèm 1 lần render thử + so sánh** với bản trước (cùng project, cùng thời lượng).
4. **Rollback 1 dòng**: xoá bước `gsapGate` khỏi `kits.mjs` hoặc chạy với `GSAP_GATE=off`.

## 4 giai đoạn

| # | Mức | Làm gì | Điều kiện sang giai đoạn sau | Ảnh hưởng render |
|---|---|---|---|---|
| **0** (đang ở đây) | tắt | Gate là CLI rời, chạy tay. Baseline đã chốt. | Anh đồng ý bật giai đoạn 1 | Không có |
| **1** | cảnh báo | App tự chạy gate trước bước render, in `GSAP: N mới / M đã biết`, **luôn cho qua** | 2 tuần không có false-positive; log đọc được | Không, chỉ chậm ~0,3s/job |
| **2** | chặn có kiểm soát | Chỉ chặn khi **vi phạm mới** so với baseline (`--strict --baseline`), và chỉ với project tạo sau ngày bật | 10 project liên tiếp 0 vi phạm mới | Chặn đúng project vi phạm, kit cũ không bị đụng |
| **3** | chặt | Engine mới bắt buộc 0 error (không cần baseline); baseline chỉ còn để theo dõi nợ | — | Chặn mọi engine mới vi phạm; nợ cũ vẫn đi qua baseline |

## Việc cụ thể của giai đoạn 1 (khi anh bật)

1. Đăng ký handler `gsapGate` trong `sokinl-ai/app/server.mjs` (giống `gateB`, `deliver`).
2. Thêm 1 bước `{ id: "gsapGate", label: "Kiểm GSAP (cảnh báo)", custom: "gsapGate", optional: true }`
   vào **1 kit làm thử** (`explainer`) trước, không sửa cả 11.
3. Chạy 1 job thật, đọc log: phải thấy dòng `GSAP: ...` và video ra **y hệt** bản không có bước này (so `qc.json`).
4. Đạt thì nhân ra các kit còn lại, mỗi lần 3 kit + 1 render so sánh.

## Đo cái gì để biết đang tiến bộ

- `errors` toàn cục (hiện 11) phải **giảm**, không tăng — nếu tăng là do engine mới viết ẩu.
- Tỉ lệ project mới có 0 vi phạm mới: mục tiêu 100% ở giai đoạn 3.
- Không đo bằng "warn": 334 warn hiện tại là nợ `fromTo` thiếu `immediateRender`, dọn dần khi có dịp sửa engine đó.

## Cách chạy tay (dùng ngay, không cần chờ)

```bash
node tools/gsap-gate/check.mjs --path <project>                                  # xem
node tools/gsap-gate/check.mjs --path . --write-baseline tools/gsap-gate/baseline.json   # chốt nợ
node tools/gsap-gate/check.mjs --path <project> --baseline tools/gsap-gate/baseline.json --strict  # chỉ chặn cái mới
```
