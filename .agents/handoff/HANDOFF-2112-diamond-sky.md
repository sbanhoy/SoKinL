# Handoff 21/12/2026 ~22:50: quảng cáo căn hộ Diamond Sky (chat f0ad1ea4, CTX WARN)

- Đề anh Long: footage căn 2PN 2WC Diamond Sky, Vạn Phúc City → video quảng cáo trình bày thiết bị, dùng hiệu ứng tap50 đã học.
- Mã (Opus): `work/2026-12-18-bylucus-kit/remotion/src/diamond/DiamondSky.tsx`, composition `diamond-sky` (1249 khung, 41,6 s), đăng ký trong `src/Root.tsx` (bak `~/claude-bridge/bak/Root.tsx.bak-2112-truoc-diamond`). Footage + nhạc CC0 calm-corporate + SFX forge ở `public/diamond/`.
- Cách dựng: chạy → dừng hình ở thiết bị, đẩy nhẹ vào → nhãn D2 trên ô kem (20 nhãn), tên phòng serif, kính lúp soi logo BOSCH trên lò, thẻ kết 7 tick + SĐT «Liên hệ anh Long 0933 522 175».
- Sự thật: nhãn chỉ ghi thứ nhìn thấy (Bosch đọc được trên hút mùi + lò: `work/2026-12-21-diamond-sky/qc/zoom-bep.png`). Không ghi giá, diện tích, view (cửa sổ xanh nghi màn LED nhà mẫu).
- Bản: `work/2026-12-21-diamond-sky/out/diamond-sky.v1.mp4` (lỗi chữ đọc khung toàn cục → không có nhịp vào, chưa SĐT) và **v2 (bản giao)**: sửa bằng Sequence cho từng cảnh + SĐT. Phiếu DSH `diamond-sky-render-2112` 4/4, `diamond-sky-render-v2-2112` 4/4. v2 −15,9 LUFS. Đã gửi cả 2 qua Telegram.
- Luật rút ra: component chữ của he-thong.tsx (ChuTieuDe, ChuThan) đọc `useCurrentFrame()` → luôn đặt cảnh trong `<Sequence>`, đừng truyền f cục bộ bằng tay.
- Chờ anh xem v2. Khoá đã trả. Chưa commit.
