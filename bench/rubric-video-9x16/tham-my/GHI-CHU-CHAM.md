# GHI CHÚ TRONG LÚC CHẤM

Ghi điểm bất thường khi anh chấm từng cặp. Không sửa điểm của anh, chỉ ghi nhận.
Dùng cho bước phân tích sau khi đủ cặp.

## Kết quả tới giờ

| # | chủ đề | SSIM | chọn |
|---|---|---|---|
| 01 | look-test-3 | 0,425 | B |
| 02 | ds-ong-tho-20s | 0,616 | B |
| 03 | ds-ong-tho-20s | 0,687 | A |
| 04 | ds-ong-tho-20s | 0,717 | HÒA |
| 05 | look-test-3 | 0,902 | B |
| 06 | ong-tho-ad | 0,953 | B |
| 09 | look-test-3 | 0,426 | B |
| 10 | look-test-3 | 0,855 | A |
| 31 | ds-ong-tho-20s | 0,689 | A |
| 33 | ds-ong-tho-20s | 0,719 | HÒA |

## Bất thường 1b — bộ `ong-tho` thành vòng tròn (10/11)

Chấm thêm cặp 31 và 33 thì thứ tự sụp:

```
cap-31: gốc > v2      (chọn A)
cap-33: v2  = v4      (chọn HÒA)
cap-02: v4  > gốc     (chọn B)
```

Ba phát biểu trên không cùng tồn tại được. Cộng với cặp 03/04 ở trên, toàn bộ quan hệ
trong bộ 4 bản dựng `ong-tho`:

| cặp | kết quả | SSIM |
|---|---|---|
| gốc vs v2 | gốc > v2 | 0,689 |
| gốc vs v3 | gốc > v3 | 0,687 |
| gốc vs v4 | v4 > gốc | 0,616 |
| v2 vs v4 | HÒA | 0,719 |
| v4 vs v3 | HÒA | 0,717 |

Không dựng được thứ tự nào. **Đây không phải lỗi anh chấm.** Nó là bằng chứng định lượng
rằng gu của anh trên bộ này không phải một thứ tự tuyến tính — anh đang chấm theo tiêu chí
khác nhau tuỳ cặp (có lúc xét nhịp, có lúc xét chữ, có lúc xét hình), nên quan hệ sinh ra vòng.

Hệ quả cho rubric: **một thang điểm tuyến tính sẽ không tái tạo được gu này.** Nếu rubric ra
điểm số rồi xếp hạng, nó sẽ luôn lệch ở nhóm SSIM 0,6–0,72. Hai đường phải chọn:
hoặc rubric chấm theo *thuộc tính* (nhịp, chữ, hình, âm) thay vì một điểm tổng, hoặc chấp
nhận ngưỡng trùng thấp ở nhóm này và chỉ đòi trùng cao ở nhóm SSIM < 0,6.

## Bất thường 1 — bắc cầu lệch ở bộ `ong-tho`

Ba cặp 02/03/04 lập thành tam giác trên cùng 3 bản dựng:

```
cap-02: v4  >  gốc      (chọn B)
cap-03: gốc >  v3       (chọn A)
cap-04: v4  ?  v3       (chọn HÒA)   ← đáng lẽ A nếu bắc cầu đúng
```

Thứ tự vẫn dựng được (v4 > gốc > v3), không phải mâu thuẫn logic. Nhưng khoảng v4–v3
bị nén dưới ngưỡng phân biệt của mắt. Suy ra: **thang chỉ tách được cặp có SSIM dưới ~0,7**;
trên mức đó anh bắt đầu trả HÒA hoặc chọn theo tiêu chí khác.

## Bất thường 2 — danh sách cặp ban đầu bị gộp nhầm (sửa 2026-11-10)

Bộ cặp dựng lúc đầu gom theo **2 tầng thư mục** (`kits/kit-samples-1103/`), coi mọi thứ
nằm trong cùng thư mục là cùng chủ đề. Hậu quả: 5 cặp không phải hai bản dựng của cùng
một video, và 4 cặp là bản sao so sánh của nhau.

**Nhóm A — gộp nhầm, hai bên là hai video khác nhau (đã chuyển sang dự phòng):**

| # | A | B | vấn đề |
|---|---|---|---|
| 07 | kinetic-type | app-teardown | hai kit khác nhau |
| 08 | kinetic-type | app-teardown v5b | hai kit khác nhau |
| 11 | farm | comic | hai kit khác nhau |
| 12 | product-promo | comic | hai kit khác nhau |
| 13 | stock/coffee-pour | stock/milk-pour | hai đoạn footage kho, không phải bản dựng |

Cặp 13 đã lỡ gửi anh sáng 10/11, bỏ qua.

**Nhóm B — so sánh trùng, chấm thêm không tăng thông tin (tách mục riêng):**

| # | trùng với | bằng chứng |
|---|---|---|
| 32 | 03 | `v3-category-archive` vs `ong-tho-20s-v3` = **SSIM 0,988**, cùng một bản render hai tên |
| 34 | 04 | cùng lý do |
| 37 | 35 | intro v8 vs v9 = **SSIM 0,990**, gần như một bản |
| 38 | 36 | cùng lý do |

## Con số thật

| | trước rà | sau rà |
|---|---|---|
| Cặp thật độc lập | 21 | **12** |
| Cặp trùng | 0 | 4 |
| Cặp dự phòng | 17 | 22 |

Cần 30 cặp thật độc lập, đang có 12. Còn thiếu 18, tức khoảng **4–5 tuần** ca dựng ở nhịp
hiện tại (2 ca/ngày), không phải 2 tuần như handoff trước ghi.

## Việc phải làm khi phân tích

1. Tính tỷ lệ trùng anh vs thang trên **12 cặp thật độc lập** (ngưỡng dùng được ≥ 70%).
2. Tách nhóm theo SSIM: dưới 0,7 (dễ) và từ 0,7 trở lên (khó). Nếu thang chỉ trùng ở nhóm dễ
   thì thang chưa dùng được để so A/B tinh.
3. Đếm số lần HÒA. HÒA nhiều ở nhóm SSIM cao là bằng chứng thang bị nén, không phải lỗi anh chấm.
4. Trước khi dựng thêm cặp: sửa `thu-hoach-cap.mjs` để gom tới tầng kit (đã đúng) **và** loại file
   nằm trong `public/`, `assets/`, `stock/` — hiện chỉ lọc theo kích thước và hướng khung.
