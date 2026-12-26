# Handoff 26/12/2026 06:55 (bản 11): Melissa 88/89 kiểu có mã

Đọc bản này trước. Bản 9 (`HANDOFF-2512-melissa-canh-9.md`) có lời anh Long cũ và đường dẫn W, D, T.
S = `work/2026-12-18-bylucus-kit/remotion/src/melissaorta`, NH = `S/nhom`.

## Lời anh Long sáng 26/12 (nguyên văn)
- «Tiếp đi»
- «Pro đã ngưng vì hết hạn mức»

## Trạng thái
- Đã nhận bản Pro sửa cuối (06:34) của `kien-truc-a`, `kien-truc-b`: tường và chữ chung một máy quay, chữ gương soi nền. qc chạy lại `loi=0`, đã soi, mã nguồn khớp thư viện.
- Một phần: `giant-3d-landmark` (anh chưa duyệt), `meaning-color-side-slide-tracked`, `type-holds-through-cut-video-fill`, `backdrop-flip-lockup-behind-head`, `metal-number-lockup`.
- Phiếu Pro neon-2-kieu: không có báo cáo, `neon-ruot-a.tsx` và `dao-mau.tsx` không đổi. Pro hết hạn mức nên việc này về team.

## Việc tiếp, theo thứ tự
1. **Khoá NH** của phiếu DSH `dong-rieng-a` (xong 00:08, quên trả): từ 06:57 `scope-claim.sh claim` tự tiếp quản. Trước đó đừng ghi vào NH, đừng giả SID.
2. **Sửa `khoi-dau-b`**: `python3 /tmp/mel_sua_kdb.py` (CHƯA chạy, chưa thử). `DoiNen` chữ «khách» che «một», `KimLoai` «mùa» dính «qua». Chạy qc 4 tên viết rời (zsh không tách biến): `giant-word-behind-small-front backdrop-flip-lockup-behind-head difference-on-chest-two-step-pop metal-number-lockup`. Chụp khung 135, 325 (`PUBLIC_DIR=/tmp/mel-pub node src/melissaorta/anh-tinh.mjs src/melissaorta/nhom/khoi-dau-b.xem.tsx khoi-dau-b 135,325 <ra> 0.6`), soi. Đạt: `nhan_nhom.py khoi-dau-b`, bỏ hai dòng «Chờ sửa (26/12)» và chữ «một phần» của `metal-number-lockup` trong `T/ma/NHOM.md`.
3. **`neon-bubble-sandwich`** (`NH/neon-ruot-a.tsx`, component `NeonBongBong`, hàm `veNeon`; Opus làm vì cần gu). Gốc `W/day/092-neon-bubble-mixed-stack/net.jpg`: ống neon chạy theo viền chữ bong bóng béo tròn, lòng đục 0,3 thấy vân gỗ, quầng cùng màu, hai chữ kề nhau chạm ống. Bản hiện có dùng Poppins Light ép ngang + `WebkitTextStroke` nên nhoè và đặc.
   Hướng đề nghị, chưa thử: chữ nét đậm (Baloo 2 800 ở `kits/kit-english-listening/assets/fonts/`, chưa kiểm đủ dấu Việt và license; hoặc PoppinsVN ExtraBold), làm tròn bằng bộ lọc SVG: nhoè alpha rồi cắt ngưỡng hai mức, ống = mức ngoài trừ mức trong. Dấu nhỏ tự thành đặc. Lòng tô cùng màu 0,3. Quầng hẹp hơn hiện nay (22 px).
   Đạt thì gỡ tên khỏi `CHUA_DAT` trong `S/xem-dot2.tsx` (cuộn thành 49 cảnh, sửa số cảnh trong phiếu render) và `nhan_nhom.py neon-ruot-a`: đủ 89/89.
4. **Render cuộn mẫu đợt 2**: phiếu `.agents/tasks/mau-melissaorta-dot2-2612.md`, `~/claude-bridge/run-task.sh mau-melissaorta-dot2-2612` tách rời. Trả khoá trước khi giao. Soi `D/mau-dot2/dai-v1/`, gửi anh bằng `bash tools/tg.sh file`.
5. **Cảnh 29** `difference-lockup-converge` và `D/SUA-SAU.md`: sau khi đủ 89. Đo ruột, vành, quầng, nền của gốc trước khi sửa.
6. `melissa-doc-bc-1` tới `-8` xong hết, chưa chấm.

Chưa commit, chưa push: anh chưa bảo. Phiếu DSH mới phải ghi bước trả khoá ở cuối. Không mở workflow nhiều agent Opus cho việc này, trừ khi anh nói khác (anh dặn token đốt nhanh).
