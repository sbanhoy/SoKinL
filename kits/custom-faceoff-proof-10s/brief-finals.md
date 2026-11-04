# BRIEF — 2 video thật (Style 03B)

## Video A — Face-off: 5G vs 6G (mục tiêu 35–45s)
- **Chủ đề:** 5G đang dùng vs 6G còn chuẩn hoá; 3 tiêu chí: trạng thái, tốc độ đỉnh, ứng dụng.
- **Thông điệp:** "6G chưa phải để chọn hôm nay — là để chuẩn bị."
- **Cấu trúc:** Hook (plates + VS + CHỌN CÁI NÀO?) → định nghĩa 5G → định nghĩa 6G → bảng 3 tiêu chí (meters fill theo voice) → timeline 2026/2028/2029 → CTA "Lưu lại khi cần quyết định."
- **Voice:** VieNeu `Hải Đăng`; caption Tahoma; bed ambient CC0 tự soạn.
- **Facts:** `data/facts.md` — ITU-R M.2410 (20 Gbps, yêu cầu IMT-2020), ITU-R M.2160 (IMT-2030, 6 nhóm ứng dụng), ITU IMT-2030 page (TPR 02/2026, SG5 12/2026), 3GPP Rel-21 (Stage-3 freeze 12/2028).

## Video B — Myth vs Fact: 6G (mục tiêu 20–30s)
- **Myth 1:** "6G sẽ thay 5G ngay khi ra mắt." → Fact: 3GPP dự kiến chốt chuẩn kỹ thuật 6G 12/2028.
- **Myth 2:** "6G chỉ là 5G nhanh hơn." → Fact: IMT-2030 có 6 nhóm ứng dụng mới (IC, HRLLC, MC, UC, AIAC, ISAC), gồm AI và cảm biến tích hợp.
- **CTA:** "Hiểu đúng trước khi chờ 6G."
- **Voice:** VieNeu `Hải Đăng`; bed ambient CC0; caption Tahoma; BUSTED stamp cho myth.

## Ràng buộc
- 1080×1920, 30 fps, H.264/AAC, loudness ~−14 LUFS, TP ≤ −1 dBTP; QC bằng `qc-video.sh`.
- Không dùng số liệu chưa nguồn; 20 Gbps ghi rõ là **yêu cầu** IMT-2020, không phải tốc độ thực tế.
- 1 video = custom format, **không dùng kit**; brand SoKinL AI; không đụng studio/5 kit.
- Deliverables: MP4 + poster + SRT + QC report + README + lệnh render.
