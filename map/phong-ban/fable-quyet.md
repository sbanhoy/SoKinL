---
loai: phong-ban
cap_nhat: 2026-11-27
nguon: plan docs/superpowers/plans/2026-11-27-sokinl-tu-chay.md mục 1, 4, 5 + progress P2.0, P2.3b (anh duyệt 26/11); đọc tools/llm/fable-gate.mjs, tools/brain/fable.json, tools/brain/s0-score.mjs 27/11; $WS/.agents/roles/fable/CARD.md
chu_so_huu: chi-huy
---
# Fable 5.2 quyết (bậc 3)

Người quyết đắt nhất, đứng cuối thang trước anh. Fable luôn nghĩ, phần nghĩ tính như output, nên chỉ được gọi cho 4 việc. Thẻ vai `$WS/.agents/roles/fable/CARD.md`.

## Trạng thái (27/11)
- Cổng `tools/llm/fable-gate.mjs` xong (P2.3b, DSH verify 3/3). Sổ chi đã ghi bù 2 lần QC plan (1,026$, tính vào quỹ dự phòng).
- Chưa gọi vận hành thật. S0: thử 1 lần duyệt đăng trên video test private để đo chi phí thật.

## Là gì
- Model `claude-fable-5-2` qua khoá API (tính tiền). Model ghi cứng trong cổng; không tự thử lại; không stream.
- Cửa duy nhất là `fable-gate.mjs`: gọi API Anthropic chỉ được nằm trong file này. Bộ kiểm `tools/studio-ci/checks/check-fable-gate.mjs` hiện chỉ kiểm cổng, chưa quét cả repo (đọc 27/11).
- Tick gọi cổng (chế độ thật từ P4). DSH thợ không gọi: không có khoá.

## 4 mã việc

| Mã | Khi nào | effort | `max_tokens` | Xấu nhất/lần |
|---|---|---|---|---|
| `duyet-dang` | Từng video, trước khi đăng | medium | 10k | khoảng 0,50$ |
| `ke-hoach-tuan` | Chủ nhật | medium | 12k | khoảng 0,63$ |
| `leo-thang` | Team `tu_tin: thap` hoặc chọn leo thang; Team và DSH chọn khác nhau ở phiếu R3a; fail2 Team gỡ rồi vẫn fail | low | 5k | khoảng 0,25$ |
| `kiem-toan-thang` | Ngày 1 hằng tháng, soát 10 quyết định ngẫu nhiên | medium | 16k | khoảng 0,90$ |

- Mã khác: cổng chặn trước khi đụng client.
- Gọi: `node tools/llm/fable-gate.mjs --viec <mã> ...`. Mã thoát: 0 xong · 3 chuyển anh · 4 chặn · 1 lỗi.

## Ngân sách (`tools/brain/fable.json`)
- Quỹ vận hành 15$/tháng + dự phòng 5$. Trần ngày 1,5$ (chỉ quỹ vận hành). Leo thang tối đa 10 lần/tháng.
- Trước khi gọi, cổng cộng tiền đã chi với mức xấu nhất của lần gọi. Vượt trần thì không gọi.
- Dự phòng chỉ mở khi anh lệnh rõ: `--quy du_phong --du-phong`.
- Sổ `.agents/state/fable-spend.jsonl`, reset ngày 1 (giờ VN). Xem nhanh: `node tools/brain/fable-budget.mjs status`.
- Giá đang dùng: 8$ vào, 40$ ra mỗi triệu token (skill claude-api, bản 03/11). Sổ lệch Console quá 10% thì báo.

## Chạm 80% vận hành (12$): chuyển anh
- Thôi gọi Fable. Duyệt đăng và phiếu leo thang chuyển anh, gom 1 tin Telegram mỗi ngày.
- Kế hoạch tuần chuyển sang [[team-nen]].
- Chạm 15$: chặn cứng. Không tự xin thêm.

## Khi Fable vắng (chạm 80%, chạm trần ngày, từ chối)
- Duyệt đăng mặc định hoãn tới khi anh bấm. Im lặng không phải đồng ý.
- Leo thang dời sang ngày sau hoặc gom cho anh. Kiểm toán tháng hoãn sang ngày 1 tháng sau.
- `stop_reason` là `refusal`, `max_tokens` hoặc lạ, JSON hỏng: chuyển anh, không làm lại.

## Công tắc
- `.agents/BRAIN_OFF` hoặc `.agents/STOP`: tick không gọi Fable.
- `enabled` trong `tools/brain/fable.json`: cổng đọc NGAY sau bước kiểm mã việc. `enabled:false` → trả `{trang_thai:"chan", ly_do:"fable-tat"}` trước mọi bước sổ chi/client, tức tắt hẳn Fable mà không cần đụng mã. Hiện `enabled: true`. Thiếu file, thiếu khoá hoặc file hỏng thì cổng coi như đang bật (hành vi cũ), nên muốn tắt thì phải ghi đúng `false`.

## Lần chi S0 (anh duyệt 27/11)
- S0 gọi Fable đúng MỘT lần cho `kiem-toan-thang`: kiểm toán 10 phiếu thường Team đã quyết, chọn cố định theo SHA-1 của `"<bat_dau>:<id>"`.
- Quỹ **dự phòng** (`--quy du_phong --du-phong`), không trừ quỹ vận hành 15$.
- Mức xấu nhất một lần ước ~0,67$ (prompt ≤ 12 000 byte + 16k token ra), dưới trần 1$. Vượt 1$ thì `s0-score.mjs` tự bỏ, không gọi.
- Chỉ gọi khi có cờ `--that` và đã qua 07:00 sáng sau đêm cuối. Mặc định dry-run: dựng prompt + schema, tính tiền, không gọi cổng.
- Báo cáo thật (dù cổng chặn hay lỗi) chặn lần gọi lại; báo cáo dry-run thì không.

Liên quan: [[r0-r3]], [[bi-mat]], [[anh-long]], [[dang-bai-youtube]], [[chi-huy]].
