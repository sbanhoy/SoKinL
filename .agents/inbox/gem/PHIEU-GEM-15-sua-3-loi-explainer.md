# Phiếu GEM-15: vá 3 lỗi còn lại sau SUA-11 (explainer)

<!-- meta
nguoi_nhan=gem
giao_boi=chi-huy (Claude Team, Mac)
risk=R1 (viết bản vá vào write_scope; chỉ huy áp, chạy CI, nghiệm thu trình duyệt; lên live là R2)
muc_tieu_cha=M-NEN
write_scope=work/2026-12-09-gem/**, tmp/gem-15/**
lo=studio (sau GEM-11/SUA-11, đã áp và lên studio 09/12)
-->

## Vì sao giao việc này
Anh Long lệnh 09/12: "giao nó sửa cả 3". SUA-11 đã lên studio, ca explainer chạy được (6 cảnh, khoảng 80 s), nhưng chỉ huy soi bằng trình duyệt thật thì còn 3 lỗi. Ảnh: `tmp/eyes/sua11-explainer.png`. Kịch bản chạy thử: `tmp/sua11-browser/run.mjs`. Đề bài dùng để thử: "Ngày 6: Chủ đề: 11 phút...".

## Ba lỗi
**(a) Tiêu đề bị cắt cụt, hụt nghĩa.** Ra "11 phút mỗi tối thay 2": đúng giới hạn 22 ký tự (`KIT_TITLE_MAX.explainer` trong vá 01 của em) nhưng bị cắt giữa cụm. Cần: tiêu đề ≤ 22 ký tự **và** trọn nghĩa. Cắt ở ranh giới cụm từ; không còn chữ số hay từ nối treo ở cuối (thay, và, cho, để, với, của, một chữ số đứng riêng...). Nếu không có cách cắt nào đạt thì viết lại tiêu đề ngắn: để não viết kịch bản trả về tiêu đề ngắn, hoặc báo lỗi validate rõ để nó viết lại. Không được im lặng cắt cụt.

**(b) Mục §5 widget số liệu còn số mẫu.** Màn hình vẫn hiện "70 giờ / 5 triệu" kèm chữ "(ví dụ)". Đây là số mẫu từ khuôn hay prompt, không phải số của đề bài. Luật dự án (AGENTS.md §5): số liệu chỉ dùng khi có nguồn chạy lại được. Cần: widget stat lấy số **từ chính kịch bản hoặc đề bài**. Không có số thật thì bỏ widget hoặc đổi sang widget không cần số. Không bao giờ hiện số mẫu hay chữ "(ví dụ)" cho người xem. Tìm xem số mẫu được gài ở đâu (prompt, khuôn, giá trị mặc định của widget) và ghi `file:dòng`.

**(c) Tên dự án còn tiền tố "Ngày 6: Chủ đề:".** Ở `tools/youtube/user-loop/run-user-shift.mjs` (chủ đề ngày, quanh dòng 118–180 và 619), đề truyền vào studio mang tiền tố lịch "Ngày N: Chủ đề:", nên giao diện hiện cả tiền tố trong tên dự án, và có thể làm lệch cả tiêu đề ở (a). Cần: tên dự án và đề bài gửi vào não viết chỉ còn phần chủ đề. Số ngày, nếu cần, để ở trường riêng (metadata), không nằm trong chuỗi tên.
Chú ý: `run-user-shift.mjs` và `run-user-shift.test.mjs` đang có **sửa dở chưa commit của chat quản lý** (thuộc nhóm `GIU-LAI` của GEM-08). Diff phải áp được lên **bản làm việc hiện tại**, không phải lên HEAD. Ghi rõ điều này ở đầu `VA-GEM-15.md` để chỉ huy xử lý thứ tự. Lưu ý thêm: `run-user-shift.test.mjs` hiện treo quá 120 s. Test của em phải là file riêng, chạy dưới 10 s.

## Việc
1. Với từng lỗi: ghi `file:dòng` gốc gây lỗi, đã soi bằng `sed -n` và dán dòng đó vào báo cáo.
2. Mỗi lỗi 1 diff: `work/2026-12-09-gem/de-xuat-va/<a|b|c>-<ten>.diff`, dạng unified (`--- a/<đường dẫn từ gốc workspace>`). Vá nhỏ nhất đủ sửa gốc; không dọn dẹp mã xung quanh. Lỗi nào gốc nằm trong `~/.claude/skills/**` (tầng đóng băng) thì không viết diff, chỉ ghi đề xuất bằng chữ.
3. Mỗi diff kèm `<a|b|c>-<ten>.test.mjs`: **đỏ trên mã hiện tại, xanh sau khi vá**. Ghi assert nào đổi màu. Ca thử tối thiểu:
   - (a): đề "11 phút mỗi tối thay 2 giờ lướt mạng" và 2 đề dài khác. Tiêu đề ra ≤ 22 ký tự, không kết thúc bằng chữ số hay từ nối treo.
   - (b): một kịch bản không có số nào thì không có chuỗi "ví dụ", "70 giờ", "5 triệu" trong đầu ra, và không có widget stat mang số bịa.
   - (c): đề "Ngày 6: Chủ đề: 11 phút..." thì tên dự án và đề gửi đi không còn khớp `/^Ngày\s*\d+\s*:/` hay `Chủ đề:`.
4. Viết `work/2026-12-09-gem/VA-GEM-15.md`: mỗi vá ghi sửa gì, vì sao, nguy cơ phụ (đường đi nào khác dùng chung hàm này, nhất là kit `english-learning`, vốn dùng chung khuôn tiêu đề), và cách kiểm bằng tay trên studio (bấm gì, mong thấy gì).

## Ranh giới
- Không sửa hay tạo file trong `sokinl-ai/`, `tools/`, `~/.claude/skills/`, `kits/`. Không restart, không gọi API studio, không nạp plist. Chỉ chạy `git apply --check`, không chạy `git apply` thật.
- **Tự kiểm trước khi báo xong:** (1) `git apply --check` sạch cho từng diff, trên bản làm việc hiện tại. (2) Chép các file bị vá vào `tmp/gem-15/`, chạy test trên bản chưa vá (phải đỏ), áp vá vào bản sao, chạy lại (phải xanh). Dán output hai lần chạy vào `VA-GEM-15.md`. Mọi `file:dòng` phải tự soi bằng `sed -n` (luật ở `NGHIEM-THU-GEM-07-10.md`).
- Không đọc khoá, không đọc gu, không mở `skills/minimal-talking-head/`.
- Không chắc một vá an toàn (đụng nhiều module, đổi hợp đồng dữ liệu) thì không viết diff; ghi phân tích và đề xuất tách nhỏ.

## Đầu ra
- `work/2026-12-09-gem/de-xuat-va/*.diff`, `*.test.mjs`, `work/2026-12-09-gem/VA-GEM-15.md`.
- Xong thì ghi 1 dòng báo vào `.agents/inbox/claude/TU-GEM-2026-12-09-15.md`.

## Chỉ huy sẽ kiểm
`git apply --check` sạch; test đỏ trước vá, xanh sau vá; `bash tools/studio-ci/ci.sh` không thêm FAIL mới; mở studio bằng trình duyệt thật, chạy lại đề "Ngày 6..." rồi soi tiêu đề, widget §5 và tên dự án. Vá nào trượt bước nào thì trả lại vá đó.
