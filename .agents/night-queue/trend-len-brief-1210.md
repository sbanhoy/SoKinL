# Task: Dựng brief trend 08/12 từ dữ liệu đã có trong máy (không gọi mạng)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=30
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T17:45+07:00
map_note=khong-doi: brief là đầu ra nội dung, chưa đổi quy trình
muc_tieu_cha=M1208-TREND
write_scope=docs/trend-brief/**
qc=test -s docs/trend-brief/BRIEF-20261210.md
qc=grep -c "^### Trend" docs/trend-brief/BRIEF-20261210.md
-->

## Mục tiêu
Mốc `M1208-TREND` là "trend lên brief" nhưng chưa có brief nào trong máy. Dựng một brief 1 trang: 3–5 trend, mỗi trend có bằng chứng nguồn lấy từ dữ liệu đã có sẵn (fixture, file export, ghi chú cũ), không gọi mạng.

## Input
- `tools/trends/` — đọc `fixtures/` và các file dữ liệu đã tải sẵn; **không chạy** `pull.mjs`, `fetch.mjs`, `youtube-api.mjs`.
- `content-kit/` và `docs/research/` cho ghi chú trend cũ.
- `map/kenh/lo-trinh.md` mục `M1208-TREND`.

## Việc phải làm
1. Liệt kê nguồn local đã có (đường dẫn + ngày dữ liệu). Thiếu dữ liệu trend thì ghi rõ `thiếu dữ liệu local` và dừng phần đó, không bịa số.
2. Chọn 3–5 trend, mỗi trend một mục `### Trend <n>: <tên>` gồm: mô tả 2 câu, bằng chứng (file + dòng), gợi ý áp vào video 9:16.
3. Cuối brief: mục "Cần tải thêm" liệt kê nguồn muốn có, để ca sau xin phép chạy mạng.

## Acceptance (đo được)
- [ ] `docs/trend-brief/BRIEF-20261210.md` tồn tại, có ≥3 mục bắt đầu bằng `### Trend`.
- [ ] Mỗi trend có 1 dòng bằng chứng trỏ file thật trong máy; không có số liệu không nguồn.
- [ ] Không chạy lệnh mạng, không sửa `tools/trends/`.

## Ràng buộc
- Chỉ ghi trong `docs/trend-brief/`. Không sửa `tools/**`, không sửa `sokinl-ai`.
- Không gọi mạng, không xoá, không push.
- Thời gian tối đa: 30 phút.

## Lệch spec
- Liệt kê mọi chỗ làm khác spec, mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
