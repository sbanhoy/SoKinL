# Task: bản Pro, P1b lần 3: sửa riêng mép ra của H (chữ «khuya» bị cụt)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=lead
approved_at=2026-12-10T04:50+07:00
resource=normal
depends_on=mth3ban-pro-p1b2
subagents=no
constitution=
map_note=khong-doi: chỉ dựng bản cắt trong thư mục việc của bản Pro
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-08-mth-3ban/pro/work/**
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.md
write_scope=work/2026-12-08-mth-3ban/pro/NGHE-LAI.v1.md
qc=python3 "$PWD/work/2026-12-08-mth-3ban/pro/qc/check_pro_p1b.py"
-->

Chỉ huy viết 10/12/2026. Làm **đúng như phiếu `mth3ban-pro-p1b2`** (`.agents/tasks/mth3ban-pro-p1b2.md`: công cụ, cấm `skills/minimal-talking-head/`, không ghi `J/nguon/`, `J/pro/qc/`, không sửa bộ kiểm), chỉ khác điểm dưới. `J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-08-mth-3ban`.

## Vì sao
Lần 2 còn đỏ một chỗ: K5, mép ra của mảnh H («...11 giờ 24 phút khuya») dừng ở 29,98 s raw. Whisper trên clip gốc cho «khuya» 30,06–30,34 (S0) hoặc 28,96–30,36 (bản prompt), nên 29,98 có thể cắt cụt «khuya». Lần 2 coi vệt 29,51–29,64 là hơi thở và dừng ở đó; đáy thung lũng thật nằm SAU «khuya».

## Việc
1. Giữ bản cũ (đổi tên, không xoá): `work/preprocessed_9x16.mp4` → `preprocessed_9x16.v2.mp4`; `work/face_cut.json` → `face_cut.v2.json`; `work/p1/{keep_pro,cut_log,nghe_lai}.json` → `*.v2.json`; `J/pro/NGHE-LAI.md` → `NGHE-LAI.v2.md`.
2. **Chỉ đổi mép ra của H**: tìm đáy thung lũng RMS 10 ms trong cửa sổ raw **30,25–30,70 s** (sau «khuya», trước «anh» ~30,36–30,5; không vào «anh»), đặt `end` ở đáy, đệm ra theo luật BRIEF (RMS ≤ −55 dBFS liền 50 ms nếu có, tối thiểu 0,12 s sau hết tiếng «khuya»). Ghi RMS của cửa sổ 30,0–30,8 theo từng 50 ms vào `NGHE-LAI.md` để người đọc thấy «khuya» nằm ở đâu. Các mảnh khác GIỮ NGUYÊN mốc, `vi`, `nghe_mep`.
3. Dựng lại toàn bài như lần 2 (tiếng −14 LUFS, khung dời (+54,+31), nhịp), nghe lại mọi cửa sổ.
4. Chạy `qc=`, dán nguyên văn. Độ dài vẫn 85–100 s.

## Dừng
- Vẫn đỏ K5 ở H sau khi mép ra đủ qua «khuya» và RMS cho thấy «khuya» đã nằm trọn trong bản nối: KHÔNG sửa bộ kiểm; `status=blocked`, dán RMS + lời nghe được; chỉ huy hỏi anh nghe.
- Ổ dưới 4 GiB: dừng ghi, `status=blocked`.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` ở `.agents/runs/mth3ban-pro-p1b3/`: mép H (29,98 → mới), RMS quanh «khuya», % khớp H, độ dài, LUFS + đỉnh, kết quả `qc=`.
