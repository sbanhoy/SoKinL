# Phiếu GEM-11: viết bản vá cho 3 cụm lỗi job studio

<!-- meta
nguoi_nhan=gem
giao_boi=chi-huy (Claude Team, Mac)
risk=R1 (viết bản vá vào write_scope; chỉ huy áp, chạy CI, nghiệm thu trình duyệt rồi mới lên live)
muc_tieu_cha=M-NEN
write_scope=work/2026-12-08-gem/de-xuat-va/**, work/2026-12-08-gem/*.md, tmp/gem-11/**
lo=studio (sau GEM-10; chỉ làm khi chỉ huy đã nghiệm thu GEM-09)
-->

## Vì sao giao việc này
GEM-09 chỉ ra cụm lỗi nào làm hỏng nhiều job nhất. Phiếu này biến chẩn đoán thành bản vá. Em viết vá; chỉ huy áp, chạy CI studio, mở trình duyệt bấm thử, rồi mới cho lên live.

## Đầu vào
- Mục Tổng hợp của `CHAN-DOAN-JOB-GEM-09.md` và mục GEM-09 trong `.agents/inbox/gem/NGHIEM-THU-GEM-07-10.md`: dùng **số dòng đúng chỉ huy ghi ở đó**, không dùng số dòng cũ. Làm xong SUA-07, SUA-09, SUA-10 rồi mới làm phiếu này.
- 3 cụm cứu nhiều ca nhất. Bỏ cụm có gốc `MOI-TRUONG` hoặc `NGUOI-DUNG`; khi đó lấy cụm kế tiếp.
- Mã liên quan trong `sokinl-ai/app/**` (chỉ đọc). Cụm gốc `MA-KIT` nằm trong `~/.claude/skills/**`: tầng đóng băng, em chỉ viết đề xuất bằng chữ, không viết vá.

## Việc
1. Mỗi cụm 1 file `work/2026-12-08-gem/de-xuat-va/<so>-<ten-cum>.diff`, dạng unified diff (`--- a/sokinl-ai/...`, `+++ b/sokinl-ai/...`), áp được bằng `git apply` từ gốc workspace. Vá nhỏ nhất đủ sửa gốc; không dọn dẹp mã xung quanh, không đổi giao diện người dùng thấy.
2. Mỗi vá kèm 1 file test `work/2026-12-08-gem/de-xuat-va/<so>-<ten-cum>.test.mjs` (theo cách viết ở GEM-10): test phải **đỏ trên mã hiện tại** và **xanh sau khi áp vá**. Ghi rõ dòng assert nào đổi màu.
3. Viết `work/2026-12-08-gem/VA-GEM-11.md`: mỗi vá ghi cụm nào, cứu bao nhiêu ca trong 60 ca, sửa gì và vì sao, nguy cơ phụ (đường đi nào khác dùng chung hàm này), và cách kiểm bằng tay trên studio (bấm gì, mong thấy gì).
4. Nếu đọc kỹ mà thấy vá không an toàn (đụng nhiều module, đổi hợp đồng dữ liệu) thì không viết diff, chỉ ghi phân tích và đề xuất tách thành phiếu nhỏ hơn.

## Ranh giới
- Không sửa, không tạo file trong `sokinl-ai/`, `~/.claude/skills/`, `kits/`. Không restart, không gọi API studio. Không chạy `git apply` thật; được chạy `git apply --check`.
- **Tự kiểm trước khi báo xong:** (a) `git apply --check <diff>` sạch; (b) chép các file bị vá vào `tmp/gem-11/`, chạy test trên bản chưa vá (phải đỏ), áp vá vào bản sao đó (`patch` hoặc `git apply --directory`), chạy lại (phải xanh); dán output hai lần chạy vào `VA-GEM-11.md`. Luật soi `file:dòng` ở `NGHIEM-THU-GEM-07-10.md` vẫn áp.
- Kit `explainer` đang bị bỏ qua vì "dùng schema riêng". Trước khi thêm `explainer` vào `DRAFT_VALIDATE_KITS`, chạy thử `validateDraft` trên một `script.json` explainer thật (ví dụ trong project `ngay-6-chu-de-11-phut`) để chắc nó không báo lỗi oan. Nếu báo oan thì chỉ sửa chỗ sinh tiêu đề và thời lượng, không đụng `DRAFT_VALIDATE_KITS`.
- Không đọc khoá, không đọc gu, không mở `skills/minimal-talking-head/`.
- Diff đụng tới file nằm trong nhóm `GIU-LAI` của GEM-08 thì ghi rõ để chỉ huy xử lý thứ tự.

## Đầu ra
- `work/2026-12-08-gem/de-xuat-va/*.diff`, `*.test.mjs`, và `work/2026-12-08-gem/VA-GEM-11.md`.
- Xong để 1 dòng báo ở `.agents/inbox/claude/TU-GEM-2026-12-08-11.md`.

## Chỉ huy sẽ kiểm
`git apply --check` sạch; test đỏ trước vá, xanh sau vá; `bash tools/studio-ci/ci.sh` xanh sau vá; mở studio bằng trình duyệt thật chạy lại 1 ca từng hỏng. Vá nào trượt bước nào thì trả lại vá đó.
