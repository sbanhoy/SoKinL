# PLAYBOOK — kit-travel-spot (Điểm đến du lịch)

Slot #22 · "Một địa điểm trong 45 giây: ảnh thật + lịch trình." · Họ: ảnh + chữ · 9:16.
Research gốc: `sokinl-ai/docs/research/KIT-TRAVEL-SPOT.md`.

## 1. Khi nào dùng / khi nào không

**Dùng khi:** khách có 6–10 **ảnh tĩnh** của một điểm đến + lịch trình đi được thật (2–3 ngày hoặc 1 ngày theo buổi), mục đích là giới thiệu điểm đến để người xem lưu lại lên kế hoạch.

**Không dùng — sang kit khác:**
- Bán dự án BĐS, cần bản đồ tuyến + km/phút → `property`.
- Khách có **video tự quay** ở điểm đến → `footage-bum`.
- Bán gói tour như bán một món hàng (giá + kênh nhận đơn) → `product-promo`.
- Không có ảnh thật, chỉ có ý tưởng → không làm, yêu cầu ảnh trước.

## 2. Input tối thiểu

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `destination` | Có | Tên điểm đến + tỉnh/thành, viết đúng chính danh |
| `photos[]` | Có | 6–10 ảnh thật, dọc hoặc crop dọc được; ≥1 ảnh rộng, ≥2 ảnh cận, ưu tiên ảnh có người; ghi rõ ảnh nào là AI/mạng để gắn disclosure |
| `itinerary[]` | Có | 3–5 mốc theo buổi/ngày: tên chỗ + giờ đến + 1 dòng ghi chú; phải đi được thật theo thứ tự |
| `prices[]` | Không | Giá vé/chi phí **kèm nguồn** (ảnh vé, bảng giá, trang chính thức); không nguồn → bỏ số |
| `total_cost` | Không | Tổng chi phí chuyến, chỉ dùng khi từng khoản có nguồn |
| `best_season` | Không | Mùa/thời điểm đẹp nhất; không chắc thì bỏ, không nói "mùa nào cũng đẹp" |
| `caveat` | Nên có | Một lưu ý thật (đường xấu, cuối tuần đông, cần đặt trước) |
| `channel` | Có | Tên kênh + CTA (lưu video / xem điểm đến tiếp theo) |
| `voice` | Không | VieNeu hoặc file giọng thật; mặc định VieNeu |

## 3. Bốn nhịp dựng (45s, 7 cảnh)

1. **Mở — 0–3s (1 ảnh):** ảnh đẹp nhất bộ làm khung hình đầu. Câu mở có số hoặc góc riêng, đúng **một** lời hứa: "3 ngày 2 đêm Đà Lạt, ngủ homestay 400 nghìn." Không chào hỏi.
2. **Thân — 3–35s (5 ảnh):**
   - 3–8s định vị: ở đâu, hợp với ai, đi mùa nào — 1 câu.
   - 8–35s lịch trình: mỗi ảnh một buổi/ngày, thẻ chữ "Ngày 1 · Sáng" + tên chỗ + giá (nếu có nguồn) + 1 ghi chú. Nói đến đâu chữ hiện đến đó.
3. **Chốt — 35–42s (1 ảnh):** tổng chi phí hoặc điều đáng nhất + một lưu ý thật. Có nhược điểm nhỏ làm video đáng tin hơn.
4. **CTA — 42–45s:** "Lưu lại kẻo trôi" + tên kênh. Không hứa kết quả, không giục mua.

Kỹ thuật: chữ ≤6 từ/cụm, chừa 120px trên + 220px dưới; ảnh tĩnh dùng pan/zoom nhẹ (Ken Burns), không hiệu ứng lò xo; nhạc nền thấp hơn giọng 12–18 dB; caption cháy máy 2–5 từ/cụm không che mặt người.

## 4. Ba lỗi hay gặp + cách tránh

1. **Ảnh đẹp nhưng vô dụng** — không tên chỗ, không giá → người xem không lưu. Tránh: mỗi cảnh thân bài bắt buộc có ≥1 thông tin dùng được (tên/giờ/giá/ghi chú) hiện trên chữ.
2. **Hook chào hỏi, frame đầu không phải ảnh mạnh nhất** — trôi trong 1 giây. Tránh: chọn ảnh mở trước khi viết kịch bản; câu mở phải có số hoặc góc "người bản địa"; QC frame 1–3 đầu tiên.
3. **Bịa số** — giá vé, km, giờ mở cửa "cho hay". Tránh: mọi con số phải trỏ được về `prices[]` có nguồn; không có nguồn thì nói định tính; km/phút lấy từ bản đồ thật.

## 5. Gate kiểm

**QC máy (bắt buộc PASS trước khi giao):**
- Container MP4, 9:16, **1080×1920**, **30fps** (`ffprobe` đúng cả ba).
- Loudness **−14 LUFS** (±1), true peak ≤ −1 dB.
- **0 khung đen, 0 khung đứng hình**: không frame nào đen toàn phần; không chuỗi frame giống hệt nhau > 1,5s (ảnh tĩnh phải có pan/zoom).
- Thời lượng 43–47s; chữ không lọt vùng 120px trên / 220px dưới ở mọi frame có text.
- Chạy: `~/.claude/skills/ds-tao-video/scripts/qc-video.sh` + ghi `qc.json`.

**Gate nội dung (người duyệt, không máy nào thay được):**
- Câu mở: 1 lời hứa duy nhất, có số hoặc góc riêng, không chào hỏi.
- Lịch trình đi được thật theo thứ tự; mỗi mốc có tên chỗ; ≤6 từ/cụm chữ.
- Mọi con số trên hình có nguồn trong `prices[]`; không superlative ("nhất", "ai cũng"); không cam kết kết quả; có disclosure nếu ảnh AI/ảnh mạng.
- Có ≥1 lưu ý thật ở nhịp chốt; CTA không giục mua.
- Sai bất kỳ dòng nào → FAIL, sửa rồi QC lại từ đầu.
