# Định dạng bản kế hoạch cảnh (P2) — để `check-mth-p2.py` đọc được

Viết 17/11/2026 (Opus 5.5). Người dựng theo đúng định dạng này; bộ kiểm không đọc được thì coi như FAIL.

## `work/planning_document.md`

Phần đầu viết tự do (tóm tắt, tỉ lệ dự kiến, mô-típ, câu phân vân). Hai dòng khai được máy đọc, mỗi dòng nằm riêng, ngoài bảng (anh Long duyệt 02/01/2027):

- `Nhân vật: <là gì> = <nghĩa>` (L10): K8 hạ sàn từ 26 xuống 18 cảnh mỗi 60 s, trần giữ 38.
- `Thẻ tên: không có tên người nói (lý do: <lý do>)`: K7 không đòi thẻ tên. Thiếu lý do thì không tính; đã khai mà vẫn có thẻ tên thì K7 trượt.

Bảng cảnh là **bảng markdown đầu tiên có cột `Mã` và `Duyệt`**, đủ 13 cột, theo đúng thứ tự sau:

| # | t0 | t1 | Người | Lời | Mã | Chữ | Bố cục | Chuyển động | Asset | Lý do | Mẫu | Duyệt |
|---|---|---|---|---|---|---|---|---|---|---|---|---|

- `t0`, `t1`: giây trên trục của `preprocessed_9x16.mp4`, 2 số lẻ (dấu chấm hoặc phẩy). Dòng 1 bắt đầu 0; dòng sau nối liền dòng trước (±0,02 s); dòng cuối (thẻ CTA) kết thúc sau hết lời 2,0–3,0 s.
- `Người`: id người nói trong `transcript_ms.json` (`chris`, `huberman`…), hoặc `–` khi không có lời (thẻ CTA).
- `Lời`: nguyên văn các từ của transcript nằm trong `[t0, t1)` (bộ kiểm so từng dòng, ≥ 80 % mỗi dòng, ≥ 95 % tổng).
- `Mã`: 1 trong 14 mã `HOOK BODY BR1 BR2 BR3 BR4 IMG1 IMG2 FS1 FS2 FS3 FS4 SPK TRANS`.
  - Nhóm tỉ lệ: A-roll = `HOOK BODY SPK`; B-roll + ảnh = `BR1–BR4 IMG1 IMG2`; toàn màn hình = `FS1–FS4`; `TRANS` = khác.
- `Chữ`: chữ sẽ lên hình. Nhiều khối thay tại chỗ trong cùng cảnh: ngăn bằng ` // `. Ngắt dòng: ` / ` (có dấu cách hai bên). Cụm nhấn: `**…**` (tối đa 1 cụm mỗi khối). Không có chữ: `–` (chỉ được khi cảnh ≤ 1 s hoặc không có lời).
- `Bố cục` — các **từ khoá máy đọc** (viết thường hay hoa đều được):
  - Mọi dòng A-roll (`HOOK BODY SPK`): `khung 100%` / `khung 110%` / `khung 120%` (một cỡ mỗi dòng; muốn đổi cỡ thì tách dòng).
  - Mọi dòng `FS1–FS4`: `nền tối` hoặc `nền sáng` (nền tối là mặc định; nền sáng ≤ 2 cảnh).
  - Chữ đặt sau người: `sau chủ thể` (≤ 2 lần).
  - Thẻ tên: dòng mã `SPK`, hoặc từ khoá `thẻ tên` trong dòng có người đó nói (mỗi người đúng 1 lần).
  - Mô-típ lặp: `mô-típ:M1` (hoặc `M2`), đặt ở `Bố cục` hoặc `Chuyển động` của mỗi cảnh có mô-típ.
  - Thẻ kết: `CTA` — chỉ ở dòng cuối, mã `TRANS`, dài 2,0–3,0 s.
  - Khép vòng (N09): cảnh `BODY` ngay trước thẻ CTA lặp ≥ 1 từ khoá (≥ 4 chữ cái) của chữ hook; lời cuối không có từ nào của hook thì lặp bố cục + kiểu chữ của hook và ghi `khép vòng` trong `Bố cục` (P3 kiểm bằng manifest).
- `Chuyển động`: theo bảng Rule Book 4.1, có thời lượng `ms`. Chuyển cảnh có hiệu ứng ghi `chuyển cảnh: <kiểu>` (≤ 2 cái); cắt thường không cần ghi, hoặc ghi `chuyển cảnh: cắt`.
- `Asset`: `A01 · mô tả 1 dòng · nguồn dự kiến` hoặc `–`.
- `Lý do`: bắt buộc với mọi mã khác `BODY`; phải trích trong ngoặc kép ít nhất 1 từ có trong `Lời` của dòng đó, ví dụ `có số "45" → số là chữ lớn nhất cảnh`.
- `Mẫu`: id trong `gu\minimal\Inspiration Guide\index.json` (dạng `P06-A06`), cùng loại (`cat`) với `Mã`. `–` chỉ khi loại đó không có mẫu nào (hiện chỉ `BR4`).
- `Duyệt`: `[ ]` khi đưa duyệt; `[x]` sau D2.
- Ký tự `|` trong ô phải viết `\|`.

Số trên màn hình (`Chữ`) phải có trong transcript (chữ số hoặc số viết bằng chữ) hoặc trong `SOURCES.md` của lượt. Nhóm nghìn đọc trọn số: `50,000` và `50.000` đều là 50000, khớp với lời «50,000», «50 nghìn», «fifty thousand»; không khớp với 50.

Ca thử bộ kiểm: `python3 checks/test_check_mth_p2.py`.

## `work/look.md`

Ít nhất 4 mã hex dạng `#RRGGBB` (4 token màu) và ít nhất 2 dòng bắt đầu bằng `- Font …: <tên font>` (chữ dẫn, chữ nhấn). Ghi kèm: phương án đã chọn, ai chọn, giờ, lý do, số đo tương phản.

## Lệnh

```
python check-mth-p2.py --job <thư mục lượt>            # K1–K12 trước D2
python check-mth-p2.py --job <thư mục lượt> --sau-d2   # thêm K13 sau D2
```
