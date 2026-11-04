# facts.md — "Vì sao SSD NVMe nhanh hơn SSD SATA"

Mọi con số, thông số kỹ thuật và so sánh hiển thị trên màn hình đều bắt nguồn từ các nguồn đo kiểm và đặc tả chính thức dưới đây.
Cột **Status**: `verified` = đã kiểm chứng từ tài liệu nguồn; `derived` = tính toán trực tiếp từ các số liệu chuẩn; `illustrative` = số liệu ngữ cảnh minh hoạ.

| Claim (as shown) | Source and date | Status |
|---|---|---|
| SATA dùng giao thức AHCI chỉ có 1 hàng đợi lệnh, tối đa 32 lệnh (Queue depth: 32) | Kingston Technology: "Understanding SSD Technology: NVMe, SATA, M.2" — https://www.kingston.com/en/blog/pc-performance/understanding-nvme-technology (truy cập 03/11/2026) | verified |
| NVMe hỗ trợ tới 64.000 hàng đợi, mỗi hàng đợi chứa tới 64.000 lệnh xử lý song song | NVM Express Organization: "NVM Express Base Specification Revision 2.0" — https://nvmexpress.org/specifications/ (truy cập 03/11/2026) | verified |
| Tốc độ tối đa của SATA III bị giới hạn vật lý ở mức 600 MB/s (6 Gbps) | Kênh kiến trúc hệ thống ByteByteGo: "SATA vs NVMe Architecture" — https://www.youtube.com/@ByteByteGo (truy cập 03/11/2026) | verified |
| NVMe PCIe 4.0 đạt tốc độ đọc tuần tự lên đến 7.000 MB/s | Kingston Technology: "NVMe SSD Performance Benchmarks" — https://www.kingston.com/en/blog/pc-performance/understanding-nvme-technology (truy cập 03/11/2026) | verified |
| NVMe nhanh gấp khoảng 12 lần SATA III về băng thông tuần tự | 7.000 MB/s chia cho 600 MB/s = 11,66 lần, làm tròn 12 lần | derived |
| Độ trễ phản hồi NVMe từ 20 đến 50 micro giây, trong khi SATA từ 100 đến 500 micro giây | ByteByteGo & Kioxia Architecture Overview — https://bytebytego.com (truy cập 03/11/2026) | verified |

## Không đưa vào video
- Không dùng claim tuyệt đối "nhanh nhất thế giới" hay "SATA đã chết".
- Không đưa thông số PCIe 5.0 (14.000 MB/s) để tránh làm loãng trọng tâm so sánh phổ thông PCIe 4.0 vs SATA III.
