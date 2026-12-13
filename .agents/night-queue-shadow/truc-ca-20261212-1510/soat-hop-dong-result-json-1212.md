# Task: Soát hợp đồng RESULT.json của 15 run gần nhất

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
constitution=
approved_at=2026-12-12T15:10+07:00
map_note=khong-doi: chỉ đọc .agents/runs/ và ghi báo cáo trong .agents/runs/, không sửa run cũ
muc_tieu_cha=M2412-NIGHT10
write_scope=.agents/runs/soat-hop-dong-result-json-1212/**
qc=test -f .agents/runs/soat-hop-dong-result-json-1212/bao-cao.md
qc=grep -q "## Bảng hợp đồng" .agents/runs/soat-hop-dong-result-json-1212/bao-cao.md
-->

## Mục tiêu
Wrapper đêm đánh `failed` khi `RESULT.json` sai hợp đồng (`files` thay vì `files_written`, thiếu `status` trong `qc`, `lech_spec` không phải mảng chuỗi). Soát 15 run gần nhất, chấm từng run đạt/không đạt theo hợp đồng và chỉ ra đúng khoá sai, để mốc "night-run ổn ≥10 đêm" (M2412-NIGHT10) không bị trừ oan.

## Input
- `.agents/runs/*/RESULT.json` (15 thư mục mtime mới nhất; bỏ các thư mục không có file).
- Hợp đồng: `.agents/WORKER.md` mục "Kết thúc" (3 dòng cuối) và `.agents/roles/tho/CARD.md` mục "Đầu ra".
- Sổ chạy `.agents/state/run-ledger.csv` (chỉ đọc các dòng của 15 run đó nếu có).

## Việc phải làm
1. Liệt kê 15 thư mục run mới nhất theo mtime, đọc `RESULT.json` của từng thư mục.
2. Chấm theo 5 điều, mỗi điều Có/Không: `status` ∈ {done,failed,blocked}; `files` là mảng chuỗi; `qc` là mảng và **mọi** phần tử có `status` ∈ {PASS,FAIL}; `lech_spec` là mảng chuỗi; JSON parse được.
3. Ghi `.agents/runs/soat-hop-dong-result-json-1212/bao-cao.md` với: `## Bảng hợp đồng` (15 dòng: run | 5 điều C/K | khoá sai), `## Run lỗi hợp đồng` (mỗi run 1 dòng: khoá sai + giá trị thấy được), `## Đề xuất` (chỉ đề xuất, không sửa file run cũ).
4. Không có run lỗi thì ghi đúng chữ `không có run lỗi hợp đồng`.

## Acceptance (đo được)
- [ ] `bao-cao.md` tồn tại, bảng đúng 15 dòng (hoặc ghi rõ nếu ít hơn vì thiếu file).
- [ ] Mỗi run lỗi nêu đúng tên khoá sai (`files_written`, thiếu `status` trong `qc`, ...).
- [ ] Không sửa, không xoá `RESULT.json` của run khác; không ghi ngoài `.agents/runs/soat-hop-dong-result-json-1212/`.
- [ ] Cả 2 `qc=` pass.

## Ràng buộc
- Chỉ đọc run cũ; mọi đầu ra nằm trong write_scope của task này.
- Không chạy lại run, không gọi `run-task.sh`, không gọi mạng, không `launchctl`.
- Không đọc file khoá (`.env*`, `secrets*`, `.agents/config/*.yml`).
- Thời gian tối đa 20 phút.

## Lệch spec
- Ghi mọi chỗ khác spec (bỏ bước, thêm file, giả định khi thiếu thông tin), mỗi chỗ một dòng kèm lý do. Không lệch thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc tiếp theo.
