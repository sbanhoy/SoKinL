# P2 Kinh Doanh & CRM — Ma Trận Chấm Điểm Lead B2B & Quy Trình Báo Giá Tự Động In 3D

> **Phòng chủ trì:** P2 — Kinh doanh, CRM & Dịch vụ Khách hàng  
> **Trưởng phòng:** Thu Hà | **Chuyên viên phụ trách:** Minh Tuấn, Lan Chi  
> **Phiên bản:** v1.0.0 | **Ngày ban hành:** 2026-10-28 | **Mã tài liệu:** SOP-P2-SALES-001  
> **Phân loại:** Quy trình Vận hành Chuẩn (SOP) B2B & Báo Giá Nhanh  
> **Phạm vi áp dụng:** Toàn bộ nhân viên kinh doanh, tư vấn viên CRM, kỹ thuật viên tiếp nhận đơn hàng SoKinL AI  

---

## Bối cảnh & Mục tiêu Chiến lược

Khi các chiến dịch của **Phòng 1 (Marketing & Tăng trưởng)** thu hút khách hàng tiềm năng đến Web Studio để trải nghiệm 3D Showcase (với 4 dòng sản phẩm chủ lực: *Vali Chống Sốc, Thiết Bị IoT, Chai Mỹ Phẩm, Khối Tinh Thể*), **Phòng 2 (Kinh doanh & CRM)** giữ vai trò chốt chặn chuyển đổi, hiện thực hóa doanh thu và thiết lập mối quan hệ hợp tác lâu dài.

Hệ thống tài liệu này chuẩn hóa 4 trụ cột vận hành:
1. **Sàng lọc & Chấm điểm Lead trong 3 phút:** Tự động phân loại độ nóng của khách hàng qua ma trận chấm điểm 100 điểm, tối ưu nguồn lực tư vấn viên.
2. **Báo giá tự động & minh bạch trong 5 phút:** Công thức chuẩn hóa giúp tư vấn viên hoặc hệ thống tính ngay giá bán lẻ và giá B2B dựa trên khối lượng (gram), thời gian in (giờ) và vật liệu.
3. **Kịch bản phản hồi đa kênh (Omnichannel):** Chuẩn hóa ngôn ngữ tư vấn trên Zalo OA, Telegram và Email B2B; khai thác tối đa tính năng "Xuất Blueprint SVG" từ 3D Showcase để xác nhận thông số kỹ thuật.
4. **Quy trình bảo hành & in lại (Reprint SOP):** Cam kết 100% in lại miễn phí nếu lỗi do kỹ thuật, xử lý trong 4 giờ và bàn giao hỏa tốc trong 24 giờ.

---

## Phần 1: Ma Trận Chấm Điểm Lead (Lead Scoring Matrix)

Hệ thống áp dụng thang điểm 100 theo mô hình BANT (Budget - Authority/Asset - Need - Timeline) được tinh chỉnh riêng cho ngành in 3D công nghiệp và tạo mẫu nhanh (Rapid Prototyping).

### 1.1 Thang điểm Tiêu chuẩn (Tổng 100 điểm)

| Nhóm Tiêu chí | Phân loại Chi tiết | Điểm số | Ý nghĩa & Dấu hiệu Nhận biết |
| :--- | :--- | :---: | :--- |
| **1. Ngân sách (Budget)**<br>*(Tối đa 50đ)* | **Dưới 500.000đ** | **10đ** | Khách cá nhân, học sinh sinh viên làm bài tập, in thử đồ chơi nhỏ. |
| | **500.000đ - 2.000.000đ** | **25đ** | In mẫu thử nghiệm đơn lẻ, phụ kiện custom, khách hàng cá nhân cao cấp. |
| | **2.000.000đ - 10.000.000đ** | **40đ** | Doanh nghiệp SME, startup phần cứng, agency làm prototype sản phẩm mới. |
| | **> 10.000.000đ** | **50đ** | Đơn đặt hàng sản xuất lô nhỏ (10-100 mẫu), đối tác OEM/ODM định kỳ. |
| **2. Tình trạng File Thiết kế (Authority / Asset)**<br>*(Tối đa 30đ)* | **Chỉ có ý tưởng / Ảnh vẽ tay** | **10đ** | Chưa có kích thước chính xác, cần khâu dựng 3D CAD từ đầu (chu kỳ tư vấn dài). |
| | **Có file phác thảo 2D kỹ thuật** | **20đ** | Có bản vẽ kỹ thuật DWG/DXF/PDF hoặc ảnh chụp kèm kích thước thước kẹp mm. |
| | **Có file 3D sẵn sàng in (STEP/STL/OBJ)** | **30đ** | File đã hoàn thiện, sẵn sàng đưa vào slicer (Bambu Studio/OrcaSlicer/ChituBox) in ngay. |
| **3. Nhu cầu Thời gian (Need / Timeline)**<br>*(Tối đa 20đ)* | **Chỉ tham khảo giá / Chưa ấn định ngày** | **5đ** | Khách hỏi dạo thị trường, lập dự toán sơ bộ chưa có ngân sách cấp duyệt. |
| | **Cần hoàn thành trong vòng 1 tuần** | **15đ** | Tiến độ tiêu chuẩn của các dự án R&D, có kế hoạch nghiệm thu cụ thể. |
| | **Cần gấp hỏa tốc trong 24h - 48h** | **20đ** | Sự kiện ra mắt gấp, mẫu thử nghiệm gửi đối tác phê duyệt khẩn, tính cam kết cao. |

---

### 1.2 Phân luồng Xử lý Lead & SLA Phản hồi (Routing & SLA)

```
[Khách để lại thông tin / File mẫu]
                 │
      ┌──────────┴──────────┐
      ▼                     ▼
[Chấm điểm < 50đ]    [Chấm điểm 50-74đ]    [Chấm điểm >= 75đ]
   (Lead Cold)          (Lead Warm)           (Lead Hot)
      │                     │                     │
      ▼                     ▼                     ▼
Bot / Drip Email      Zalo OA / Telegram   Cuộc gọi trực tiếp
Gửi Ebook & Mẫu       Tư vấn & 3D Showcase Chốt giá & Blueprint
(SLA: 5 phút tự động) (SLA: <= 30 phút)    (SLA: <= 15 phút)
```

#### A. Lead Hot (Tổng điểm >= 75 điểm) — Ưu tiên Hạng A
- **Hồ sơ điển hình:** Doanh nghiệp/Kỹ sư R&D có sẵn file CAD 3D, ngân sách từ 2 triệu trở lên hoặc cần mẫu gấp trong 24h - 48h.
- **SLA Phản hồi:** **Gọi điện trực tiếp trong vòng 15 phút** kể từ thời điểm nhận lead.
- **Nhân sự phụ trách:** Trưởng phòng Thu Hà hoặc Chuyên viên cao cấp Minh Tuấn.
- **Quy trình xử lý:**
  1. Kiểm tra nhanh file 3D trên slicer để quét lỗi lưới (mesh errors) và thời gian in thực tế.
  2. Gọi điện thoại xác nhận công năng sử dụng (chịu lực, chịu nhiệt hay yêu cầu thẩm mỹ bề mặt cao).
  3. Gửi Báo giá chính thức kèm bản vẽ kỹ thuật Blueprint SVG qua Email/Zalo.
  4. Hướng dẫn khách thanh toán đặt cọc 50% để đưa vào hàng đợi in ngay lập tức.

#### B. Lead Warm (Tổng điểm 50 - 74 điểm) — Ưu tiên Hạng B
- **Hồ sơ điển hình:** Startup hoặc cá nhân có ngân sách vừa phải, có bản vẽ 2D hoặc ý tưởng rõ ràng, thời gian hoàn thành trong 1 tuần.
- **SLA Phản hồi:** **Nhắn tin Zalo OA / Telegram trong vòng 30 phút**.
- **Nhân sự phụ trách:** Chuyên viên Lan Chi.
- **Quy trình xử lý:**
  1. Gửi tin nhắn chào mừng kèm đường link trải nghiệm **Web Studio 3D Showcase**.
  2. Tư vấn khách chọn mẫu tương đồng (Vali chống sốc, Vỏ IoT, Chai mỹ phẩm, Khối tinh thể).
  3. Đề xuất gói dịch vụ Dựng hình 3D CAD nếu khách chưa có file 3D hoàn chỉnh.
  4. Lên báo giá ước tính (ước lượng theo khoảng) và hẹn thời gian chốt file thiết kế.

#### C. Lead Cold (Tổng điểm < 50 điểm) — Phân luồng Tự động Hạng C
- **Hồ sơ điển hình:** Khách chỉ có mô tả miệng sơ sài, ngân sách dưới 500k hoặc chỉ khảo sát giá cho tương lai.
- **SLA Phản hồi:** **Kích hoạt kịch bản tự động trong vòng 5 phút**.
- **Nhân sự phụ trách:** Hệ thống CRM & Chatbot tự động.
- **Quy trình xử lý:**
  1. Gửi Email/Zalo tự động tài liệu *"Cẩm nang Chuẩn bị File in 3D Chuẩn Kỹ Thuật"*.
  2. Cung cấp bảng tính giá tham khảo theo kích thước mẫu.
  3. Đưa vào chuỗi Email nuôi dưỡng (Drip Campaign) giới thiệu các dự án mẫu của SoKinL AI định kỳ 3 ngày/lần.

---

## Phần 2: Bảng Tính Báo Giá Nhanh (Quick Quote Formula & Table)

Nhằm đảm bảo tính minh bạch, nhất quán và tránh việc báo giá tùy tiện giữa các nhân viên kinh doanh, SoKinL AI áp dụng công thức định giá chuẩn hóa toàn hệ thống.

### 2.1 Công thức Tính Giá Bán lẻ & B2B

$$\text{Giá Bán (VND)} = \Big[ (\text{Khối lượng } g \times \text{Đơn giá nhựa}) + (\text{Thời gian in } h \times \text{Phí máy}) + \text{Phí hoàn thiện} \Big] \times (1 + \text{Biên lợi nhuận})$$

#### Chi tiết các thông số đầu vào:

1. **Đơn giá vật liệu in (Đơn vị: VNĐ/gram):**
   - **Nhựa PLA Tough:** $350 \text{ đ/g}$ (Nhựa sinh học gia cường độ dẻo, dễ in, bề mặt mịn màng).
   - **Nhựa PETG Chống Va Đập:** $450 \text{ đ/g}$ (Kháng tia UV, chịu nhiệt đến $75^\circ\text{C}$, bền cơ học cao).
   - **Nhựa ABS Công Nghiệp:** $450 \text{ đ/g}$ (Chịu nhiệt đến $95^\circ\text{C}$, dễ xử lý acetone làm bóng).
   - **Nhựa Resin SLA Cao Cấp:** $800 \text{ đ/g}$ (In lỏng quang hóa mSLA, độ phân giải 8K cực mịn, không lộ vân in).
   - **Nhựa Resin Trong Suốt / Chịu Nhiệt:** $900 \text{ đ/g}$ (Khúc xạ quang học tốt, bề mặt trong vắt như pha lê).

2. **Phí vận hành máy in & khấu hao (Đơn vị: VNĐ/giờ in):**
   - Định mức chuẩn: **$20.000 \text{ đ/giờ}$**.
   - Bao gồm: Điện năng tiêu thụ công nghiệp, khấu hao máy in FDM CoreXY tốc độ cao / máy in Resin SLA công nghiệp, chi phí hao mòn đầu phun (nozzle) và bảo trì bàn in định kỳ.

3. **Phí xử lý hoàn thiện sau in (Post-processing):**
   - Công nghệ FDM (Gỡ cấu trúc support, khò nhiệt làm sạch sợi tơ nhựa, kiểm tra ren cơ khí): **$20.000 \text{ đ} - 30.000 \text{ đ/mẫu}$**.
   - Công nghệ SLA (Rửa cồn siêu âm IPA $99\%$, chiếu sấy buồng đóng rắn UV $405\text{nm}$, đánh bóng trong suốt): **$40.000 \text{ đ} - 60.000 \text{ đ/mẫu}$**.

4. **Biên lợi nhuận mục tiêu (Markup / Gross Margin):**
   - Đơn hàng tiêu chuẩn (đã có file 3D chuẩn): **$35\%$** ($\times 1.35$).
   - Đơn hàng yêu cầu kỹ thuật đặc biệt hoặc hỗ trợ sửa file 3D: **$50\%$** ($\times 1.50$).

---

### 2.2 Bảng Đơn Giá Chuẩn cho 4 Preset Tiêu Biểu

Dưới đây là bảng giá chuẩn áp dụng cho 4 sản phẩm mẫu trên hệ thống 3D Showcase Web Studio:

| Mã Preset | Tên Dòng Sản Phẩm | Vật liệu Khuyến nghị | Trọng lượng (g) | Thời gian in (h) | Chi phí Gốc (COGS) | Khoảng Giá Báo Khách (VND) | Ghi chú Kỹ thuật & Ứng dụng |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| `hard-case` | **Vali Chống Sốc** | PETG / ABS Chịu lực | $450\text{g}$ | $12.0\text{h}$ | $272.500\text{ đ}$ | **$380.000\text{ đ} - 450.000\text{ đ}$** | Chống va đập IP67, khóa ngàm cơ khí, khay chứa mút định hình linh kiện. |
| `tech-gadget` | **Vỏ Thiết Bị IoT** | PLA Tough Gia cường | $120\text{g}$ | $4.0\text{h}$ | $82.000\text{ đ}$ | **$110.000\text{ đ} - 140.000\text{ đ}$** | Khe tản nhiệt đối lưu chuẩn mm, khoang gắn board mạch ESP32/Raspberry Pi. |
| `cosmetic-bottle`| **Chai Mỹ Phẩm Mẫu** | Resin SLA Độ nét cao | $85\text{g}$ | $6.0\text{h}$ | $118.000\text{ đ}$ | **$160.000\text{ đ} - 210.000\text{ đ}$** | Bề mặt láng bóng chuẩn đúc khuôn, nắp vặn ren kín nước không rò rỉ. |
| `parametric-crystal`| **Khối Tinh Thể** | Resin Trong Suốt | $95\text{g}$ | $7.0\text{h}$ | $135.500\text{ đ}$ | **$180.000\text{ đ} - 240.000\text{ đ}$** | Hình học tham số phức tạp, độ trong quang học cao, làm quà tặng công nghệ. |

---

### 2.3 Chính sách Chiết khấu Số lượng & Phụ thu Đơn hàng

Nhằm khuyến khích các đối tác B2B và khách hàng sản xuất theo lô nhỏ, SoKinL AI áp dụng biểu phí chiết khấu bậc thang lũy tiến:

| Số lượng (Sản phẩm) | Tỷ lệ Chiết khấu | Quyền lợi Đi kèm |
| :---: | :---: | :--- |
| **1 - 4 cái** | **$0\%$ (Giá chuẩn)** | Tặng kèm file bản vẽ kỹ thuật Blueprint SVG 1080x1920 tiêu chuẩn. |
| **5 - 10 cái** | **$-10\%$** | Miễn phí in mẫu phối màu thử nghiệm trước khi chạy toàn bộ lô. |
| **11 - 50 cái** | **$-20\%$** | Hỗ trợ 01 mẫu in thử nghiệm miễn phí + Miễn phí vận chuyển nội thành. |
| **> 50 cái** | **$-30\%$** | Áp dụng hợp đồng cung ứng B2B, xuất hóa đơn VAT, khắc chìm logo doanh nghiệp miễn phí. |

- **Phụ thu Đơn hàng Hỏa tốc (Rush Order Fee):**
  * Yêu cầu hoàn thiện và bàn giao trong $24\text{h} - 36\text{h}$: **$+20\%$** trên tổng giá trị đơn hàng.
  * Yêu cầu hoàn thiện và bàn giao siêu tốc dưới $24\text{h}$ (xếp máy ưu tiên ngắt hàng đợi): **$+30\%$** trên tổng giá trị đơn hàng.

---

## Phần 3: Kịch Bản Phản Hồi 5 Phút (Omnichannel Outreach Script)

Quy tắc vàng của P2: *"Tốc độ tạo ra lòng tin"*. Khách hàng nhận được phản hồi chính xác, mạch lạc và có bằng chứng kỹ thuật trong 5 phút đầu tiên có tỷ lệ chốt đơn cao gấp 3.2 lần.

### 3.1 Mẫu Tin Nhắn Phản Hồi Tức Thì (Zalo OA / Telegram)

#### Trường hợp 1: Khách hàng đã gửi kèm File 3D (Hot Lead)
```text
Chào [Tên khách hàng], em là [Tên tư vấn viên] từ Bộ phận Giải pháp In 3D SoKinL AI.

Em đã nhận được file thiết kế [Tên file / Chi tiết] của anh/chị. Kỹ thuật viên bên em đang đưa file vào phần mềm cắt lớp (Slicer) để kiểm tra độ kín thể tích, cấu trúc chịu lực và thời gian in tối ưu.

📌 Báo giá sơ bộ cho vật liệu [PETG / PLA Tough / Resin SLA]:
- Khối lượng dự kiến: ~ [X] gram
- Thời gian in tiêu chuẩn: ~ [Y] giờ
- Giá ước tính: [XXX.000]đ (Đã bao gồm xử lý bề mặt hoàn thiện)

Để đảm bảo kích thước lắp ráp chính xác 100%, anh/chị vui lòng kiểm tra nhanh Bản vẽ Blueprint kỹ thuật đính kèm bên dưới. Em xin phép gọi điện trao đổi nhanh 2 phút để thống nhất độ dày thành vỏ và dung sai in cho mình nhé ạ!
```

#### Trường hợp 2: Khách hàng mới để lại thông tin hoặc chỉ có ảnh 2D (Warm Lead)
```text
Chào [Tên khách hàng], cảm ơn anh/chị đã quan tâm đến dịch vụ in 3D công nghệ cao tại SoKinL AI!

Em thấy anh/chị đang có nhu cầu tạo mẫu [Mô tả chi tiết: vỏ thiết bị / phụ kiện / chai mẫu...]. Để giúp anh/chị hình dung trực quan nhất về kích thước và cấu tạo:

👉 Anh/chị có thể xem ngay mô hình tương tác 3D tại Web Studio của bên em:
🔗 Link: https://editor.kimminso.com (Mục 3D Showcase)

Tại đây, anh/chị có thể:
1. Xoay 360 độ và đổi màu sắc vật liệu theo thời gian thực.
2. Bấm nút "📐 Xuất Blueprint SVG" để tải ngay bản vẽ kỹ thuật kích thước mm chuẩn xác.

Anh/chị có thể chia sẻ thêm cho em về kích thước ước tính (Dài x Rộng x Cao) hoặc gửi ảnh bản vẽ tay để em lên dự toán chi phí tốt nhất cho mình nhé ạ!
```

---

### 3.2 Hướng dẫn Khách hàng Sử dụng Tính năng "Xuất Blueprint SVG"
Tư vấn viên luôn hướng dẫn khách hàng xác thực kích thước thông qua tính năng xuất bản vẽ kỹ thuật trên Web Studio theo 3 bước:
1. **Bước 1:** Mở liên kết Web Studio và chọn Preset sản phẩm tương ứng (`hard-case`, `tech-gadget`, `cosmetic-bottle`, `parametric-crystal`).
2. **Bước 2:** Nhìn bảng thông số kỹ thuật SKU Specs Card bên phải để kiểm tra thông số kích thước thực tế (mm), vật liệu khuyến nghị và thời gian in.
3. **Bước 3:** Nhấp vào nút **"📐 Xuất Blueprint SVG"** trên thanh công cụ:
   - Hệ thống tự động tạo ra bản vẽ kỹ thuật Isometric độ phân giải cao kèm các đường gióng kích thước và ghi chú dung sai.
   - Khách hàng ký duyệt hoặc xác nhận qua Zalo bản vẽ này làm căn cứ nghiệm thu bàn giao sản phẩm in thực tế.

---

### 3.3 Kịch bản Xử lý Từ Chối (Objection Handling)

#### Tình huống 1: Khách hàng chê giá cao hơn các xưởng in nhỏ lẻ / hội nhóm sinh viên
- **Thực tế cạnh tranh:** Nhiều nhóm in cá nhân nhận giá rẻ $1.000\text{ đ} - 1.500\text{ đ/g}$ nhưng sử dụng nhựa tạp chất, máy in DIY sai số lớn, không bảo hành.
- **Kịch bản ứng biến của Sales:**
  > *"Dạ em hoàn toàn hiểu băn khoăn về chi phí của anh/chị ạ. Trên thị trường hiện có nhiều bên in máy tự chế với giá rẻ hơn, tuy nhiên với các sản phẩm cơ khí hoặc mẫu thử nghiệm như của mình, rủi ro lớn nhất là sai số kích thước (bị lệch 0.5 - 1mm là không thể lắp vừa mạch điện hay gioăng cao su) và nhựa giòn dễ nứt sau vài tuần sử dụng.*  
  > *Tại SoKinL AI, mức giá của bên em cam kết mang lại 3 giá trị vượt trội:*  
  > *1. Sử dụng 100% nhựa nguyên sinh chính hãng (PETG/PLA Tough gia cường), độ bền va đập cao.*  
  > *2. Máy in công nghiệp CoreXY khép kín với sai số nghiêm ngặt dưới $\pm 0.15\text{ mm}$, có bản vẽ Blueprint SVG đối soát từng mm.*  
  > *3. Chính sách bảo hành độc quyền: **100% in lại miễn phí nếu sai lệch kích thước hoặc nứt gãy lớp in**.*  
  > *Tính ra anh/chị tiết kiệm được toàn bộ thời gian và chi phí rủi ro phải in đi in lại nhiều lần ạ!"*

#### Tình huống 2: Khách hàng lo ngại độ bền cơ học của in 3D so với nhựa ép khuôn
- **Kịch bản ứng biến của Sales:**
  > *"Dạ anh/chị hoàn toàn yên tâm ạ. Với công nghệ in FDM hiện đại của SoKinL AI, bên em có thể điều chỉnh mật độ ruột (infill) từ $40\%$ đến $100\%$ dạng lưới Gyroid chịu lực đa hướng. Ngoài ra vật liệu PETG và ABS của bên em chịu được nhiệt độ cao và va đập rơi từ độ cao 2m mà không hề biến dạng.*  
  > *Bên em đã có video drop-test thực tế và sẵn sàng gửi mẫu thử nghiệm vật liệu đến tận nơi để anh/chị trực tiếp test cơ tính trước khi đặt in số lượng lớn ạ!"*

#### Tình huống 3: Khách hàng Doanh nghiệp yêu cầu xuất hóa đơn và hợp đồng bảo mật (NDA)
- **Kịch bản ứng biến của Sales:**
  > *"Dạ SoKinL AI hoạt động pháp nhân đầy đủ, bên em sẵn sàng ký kết Thỏa thuận Bảo mật Thông tin (NDA) để bảo vệ 100% bản quyền thiết kế của anh/chị trước khi nhận file CAD.*  
  > *Toàn bộ đơn hàng đều được cung cấp hợp đồng thương mại và xuất hóa đơn VAT điện tử hợp lệ ngay khi bàn giao sản phẩm ạ."*

---

## Phần 4: Quy Trình Bảo Hành & In Lại (Reprint SOP)

Nhằm xây dựng uy tín thương hiệu dẫn đầu, SoKinL AI áp dụng chính sách bảo hành *"Không Rủi Ro"* cho mọi khách hàng cá nhân và doanh nghiệp.

### 4.1 Cam kết Bảo hành 100% In Lại Miễn Phí (Reprint Guarantee)

SoKinL AI cam kết in lại $100\%$ miễn phí trong các trường hợp lỗi phát sinh từ kỹ thuật sản xuất:
1. **Sai lệch kích thước vượt ngưỡng:** Sai lệch kích thước đo bằng thước kẹp cơ khí (caliper) vượt quá dung sai cam kết $\pm 0.2\text{ mm}$ so với file CAD hoặc bản vẽ Blueprint SVG đã duyệt.
2. **Khuyết tật cơ học:** Sản phẩm bị nứt gãy, tách lớp (delamination), cong vênh biến dạng do co ngót nhiệt (warping) làm hở khớp ghép nối.
3. **Lỗi bề mặt nghiêm trọng:** Thiếu nhựa (under-extrusion), bề mặt rỗ tổ ong, sợi tơ nhựa bết dính không thể làm sạch, hoặc với sản phẩm Resin SLA bị bọt khí lớn, dính nhựa chưa đông cứng hoàn toàn.
4. **Lỗi đóng gói & vận chuyển:** Sản phẩm bị gãy vỡ, nứt mẻ trong quá trình chuyển phát nhanh từ xưởng đến tay khách hàng.

---

### 4.2 Lưu đồ & 3 Bước Tiếp Nhận Xử Lý Khiếu Nại

```
[Khách hàng phản ánh lỗi]
           │
           ▼
[Bước 1: Tiếp nhận bằng chứng hình ảnh/video]  ───> SLA: <= 4 giờ làm việc
           │
           ▼
[Bước 2: Hội chẩn Kỹ thuật P2 CRM + P3 R&D]   ───> SLA: <= 1 giờ
           │
           ▼
[Bước 3: Phát lệnh In lại Ưu tiên & Giao hàng] ───> SLA: <= 24 giờ hỏa tốc
```

#### Chi tiết 3 bước triển khai:

- **Bước 1: Tiếp nhận Bằng chứng (SLA: Phản hồi trong 4 giờ làm việc)**
  * Chuyên viên CRM tiếp nhận thông tin khiếu nại qua kênh Zalo/Email.
  * Hướng dẫn khách hàng cung cấp 02 hình ảnh rõ nét:
    1. Ảnh chụp toàn cảnh sản phẩm cạnh mã đơn hàng.
    2. Ảnh chụp vị trí lỗi đo cùng thước kẻ hoặc thước kẹp điện tử caliper (nếu khiếu nại kích thước).
  * Ghi nhận mã ticket khiếu nại vào hệ thống quản lý CRM nội bộ.

- **Bước 2: Thẩm định Kỹ thuật (SLA: Hoàn thành trong 1 giờ làm việc)**
  * Chuyên viên P2 chuyển phiếu khiếu nại sang Trưởng phòng P3 (Kỹ sư Đức Long / Hoàng Nam).
  * Đối chiếu file gcode đã in với kích thước bản vẽ Blueprint SVG ban đầu.
  * Xác định nguyên nhân gốc rễ (Root Cause): Lỗi do file thiết kế của khách bị lỗi mesh hay do thông số nhiệt độ/bàn in của máy in.
  * **Nếu lỗi do kỹ thuật xưởng:** Lập tức kích hoạt lệnh `REPRINT-FREE-TICKET`.
  * **Nếu lỗi do file thiết kế của khách:** Hỗ trợ sửa file 3D miễn phí và giảm giá $50\%$ chi phí vật liệu in lại.

- **Bước 3: In lại & Bàn giao Hỏa tốc (SLA: Bàn giao trong vòng 24 giờ)**
  * Lệnh in lại được ưu tiên xếp vào máy in rảnh gần nhất, không phải chờ đợi hàng đợi thông thường.
  * Kỹ thuật viên cao cấp trực tiếp giám sát quá trình in và kiểm tra KCS trước khi đóng hộp.
  * Đóng gói hộp xốp chống sốc 2 lớp và gửi chuyển phát hỏa tốc (GrabExpress nội thành hoặc EMS hỏa tốc liên tỉnh).
  * Tư vấn viên gọi điện thoại xin lỗi chân thành và theo dõi quá trình giao nhận cho đến khi khách hàng hoàn toàn hài lòng.

---

### 4.3 Biểu Mẫu Ghi Nhận Sự Cố (Incident Post-Mortem Form)

Mỗi trường hợp in lại bắt buộc phải được ghi vào file log nội bộ `data/sales/reprint-log.csv` để phục vụ công tác cải tiến chất lượng hàng tháng:

```csv
ticket_id,order_id,customer_name,sku_preset,material,error_type,root_cause,reprint_time_h,cogs_loss,handled_by,status
RP-202610-001,OD-8821,Cty Công Nghệ A,hard-case,PETG,Warping >0.5mm,Nhiệt độ bàn in chưa đạt 80C,12.0,272500,ThuHa,Resolved
RP-202610-002,OD-8834,Anh Hoàng Minh,tech-gadget,PLA Tough,Layer Shift,Kẹt dây đùn filament,4.0,82000,MinhTuan,Resolved
```

---

## Phần 5: Chỉ Số Đo Lường Hiệu Quả (KPIs) của Phòng 2

| Nhóm Chỉ số | Tên Chỉ số (KPI) | Mục tiêu Cam kết | Phương pháp Đo lường |
| :--- | :--- | :---: | :--- |
| **Tốc độ (Speed)** | Tỷ lệ phản hồi Lead Hot dưới 15 phút | $\ge 95\%$ | Log cuộc gọi & thời gian nhận form CRM. |
| | Tỷ lệ giải quyết khiếu nại bảo hành dưới 24h | $\ge 98\%$ | Thời gian từ lúc tiếp nhận vé khiếu nại đến khi tạo vận đơn in lại. |
| **Chuyển đổi (Conversion)** | Tỷ lệ chốt đơn (Lead-to-Order Conversion) | $\ge 35\%$ | Số đơn hàng thành công / Tổng số Lead đạt $\ge 50$ điểm. |
| **Chất lượng (Quality)** | Tỷ lệ sản phẩm phải in lại (Reprint Rate) | $\le 2.5\%$ | Tổng số sản phẩm in lại / Tổng số sản phẩm giao thành công. |
| **Hài lòng (CSAT)** | Điểm đánh giá mức độ hài lòng khách hàng | $\ge 4.8 / 5.0$ | Khảo sát tự động sau 3 ngày nhận hàng qua Zalo OA. |

---

*Tài liệu này là tài sản vận hành nội bộ của Phòng 2 (Kinh doanh & CRM) SoKinL AI. Mọi sửa đổi, bổ sung quy chế định giá và chính sách bảo hành phải được sự phê duyệt bằng văn bản từ Trưởng phòng Thu Hà và Giám đốc điều hành.*
