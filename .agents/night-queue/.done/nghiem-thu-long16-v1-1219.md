# Task: Nghiệm thu long16 v1 (theo run ra-long16-v1-1218)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
superpowers=off
constitution=
approved_at=2026-12-19T06:00+07:00
map_note=khong-doi: ghi nhan ket qua nghiem thu vao run, khong doi he thong
muc_tieu_cha=M2412-4X4
write_scope=.agents/runs/nghiem-thu-long16-v1-1219/**
qc=test -s .agents/runs/nghiem-thu-long16-v1-1219/NGHIEM-THU.md
-->

## Mục tiêu
Đọc kết quả run `ra-long16-v1-1218` và kết luận long16 v1 đạt hay chưa đạt mốc
M2412-4X4, ghi vào `.agents/runs/nghiem-thu-long16-v1-1219/NGHIEM-THU.md`.
Chỉ đọc và đánh giá; không sửa mã, không render lại.

## Input
- `.agents/runs/ra-long16-v1-1218/` (RESULT.md, RESULT.json, QC.json nếu có)
- Artifact long16 v1 mà run đó ghi trong RESULT
- `.agents/state/run-ledger.csv` (dòng của run `ra-long16-v1-1218`)

## Việc phải làm
1. Đọc RESULT/QC của run, xác nhận 3/3 QC xanh và các file đầu ra có thật.
2. Đối chiếu artifact với mô tả trong RESULT (đường dẫn, thông số ghi được).
3. Ghi `NGHIEM-THU.md` gồm: kết luận rõ "đạt mốc long16 v1" hoặc "chưa nghiệm thu",
   bằng chứng (đường dẫn file + dòng/số đo), việc còn lại nếu chưa đạt.
4. Không chạy render, không gọi mạng, không xoá file.

## Acceptance (đo được)
- [ ] `.agents/runs/nghiem-thu-long16-v1-1219/NGHIEM-THU.md` tồn tại, không rỗng, có mục kết luận và dẫn bằng chứng.
- [ ] `qc=` pass.
- [ ] Không ghi ngoài `write_scope`.

## Ràng buộc
- Chỉ đọc/ghi trong phạm vi trên; không sửa code hay cấu hình.
- Thời gian tối đa: 20 phút.

## Lệch spec
- Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
