# Ai làm bước nào (đo ở lượt 1–2)

> Tách từ `SKILL.md` ngày 18/12/2026 (anh Long duyệt); chữ giữ nguyên văn. `S` = `skills/minimal-talking-head`, `J` = thư mục việc của video. Luật chung (luật xưởng, 6 điểm dừng, «Không được làm») ở `S/SKILL.md`.

| Bước | Việc | Model tối thiểu | Ai soi |
|---|---|---|---|
| Chọn lời | đọc bản chép lời dài, chọn đoạn giữ (`keep_*.json`), ghép ý | **mạnh** (Opus/Fable) | anh duyệt kịch bản gọn |
| Luật nhịp | `work/p1/nhip_*.json`: chỗ có khe thật + loại (S/C/P) | **điều phối** (không phải người dựng) | — |
| P1 máy | `p1b → p1c → p1d_auto ↔ p1i → p1e → p1f`, mốc chữ, nghe-nhịp | Sonnet / DSH (chạy lệnh theo README) | điều phối đọc số + soi lưới khung |
| D1 look + preset | màu, font, preset chữ | mạnh đề xuất | **anh chọn** |
| P2 bảng cảnh | 1 dòng / cảnh theo Rule Book 5.2 | Sonnet, đề hẹp | điều phối soát số, anh D2 |
| Thiết kế FS | mỗi cảnh toàn màn hình: vật/đồ hoạ nói đúng nghĩa + chiều sâu | **mạnh** đề xuất (DSH làm thẻ chữ phẳng → 2/5) | điều phối + anh D2 |
| P3 mã Remotion | cảnh theo `plan.json` + gu-kit | Sonnet / DSH, đề hẹp | **điều phối soi lưới (bắt buộc)** |
| P4 tiếng | `p4a → p4_sfx → p4c → p4d` | Sonnet / DSH | **anh nghe** |
| P5 chấm | 12 cặp, % bám sát | Sonnet **khác người dựng** | anh chấm cuối |
| Render, ffmpeg, bộ kiểm | script | không cần model | — |
Bằng chứng: lượt 2 giao 5 agent Sonnet tốn ~16–18 % hạn mức tuần Pro (lượt 1 toàn Opus ~40 %). Model rẻ **tối ưu theo bộ kiểm** (lượt 2: phóng khung cắt đỉnh đầu, rút khe nghỉ còn 0,09 s mà máy vẫn xanh) → bước soi lưới không giao được. Haiku chưa giao được (bước nào cũng đọc mã dài hoặc nhìn ảnh). **DSH (DeepSeek Flash), thử 30/11:** đọc SKILL.md + gu-kit rồi viết mã 1 khối chữ preset v2 trong 10,6 phút, dịch được ngay, đúng luật, tự chỉ ra 5 chỗ tài liệu thiếu → giao được P3 mã cảnh hẹp. **DSH dựng TRỌN BỘ footage thẻ, 30/11** (P1→P4 + 2 vòng sửa, ~5 giờ máy, 0 credit; job Mac `work/2026-11-30-dsh-talking-head-the/`, chấm PC `jobs\2026-11-30-dsh-talking-head-the\RESULT.md`): chạy hết quy trình, P2–P4 nhanh (10–44 phút/pha), chọn lời tốt, tự tìm 6 lỗi gói skill — nhưng chấm độc lập **tầng 3 9/15** (lượt 2: 13/15), bám sát 81,3 % (lượt 2: 93,8 %; cùng cách bỏ N/A): FS thẻ chữ phẳng, chữ đè cằm, nhịp còn ngập ngừng, rơi chú thích + thẻ trống mà bộ kiểm không bắt → DSH hợp phần MÁY; chọn lời, luật nhịp, thiết kế FS, soi lưới vẫn cần model mạnh. **Anh so mù 30/11: lượt 2 = 3/10, DSH = 3/10** (nội dung 4 và 3/10; cảnh vẽ bằng mã "thô" ở cả hai; chữ lượt 2 đẹp hơn, nét thanh + gạch chân của DSH đáng phối; "Đúng là quá cần 1 cái não của opus 5.5") → điểm agent chấm (13/15 "đạt") chỉ là sàn kỹ thuật, không phải gu anh. Tới 15/12 DSH chỉ ĐỌC thư mục skill (AGENTS.md §16): DSH viết vào `.agents/runs/<id>/`, Claude Pro chép vào + dựng + chấm.
