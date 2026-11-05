# Studio dưới dữ liệu xấu — sửa lỗi tên file + harness bắt lỗi chức năng

Ngày: 2026-11-04 · Trạng thái: chờ anh duyệt

## Ý và vì sao

Đêm 2026-11-03 một người dùng thật vào studio, nhập nguyên liệu, bấm dựng và nhận
"Không tạo được dự án — tên file không hợp lệ". Nguyên nhân đã tìm ra:
`sokinl-ai/app/projects.mjs:437` chỉ cho ASCII trong tên file, nên mọi ảnh có tên
tiếng Việt bị chặn. Bản sao cùng luật ở `sokinl-ai/app/server.mjs:1242`.

Mục tiêu kép: cứu người đang bị chặn ngay, và dựng một cái bẫy chạy lại được để
lớp lỗi này không quay lại.

## Mục tiêu

1. Tên file tiếng Việt, emoji, dấu câu thường gặp đi qua được, vẫn chặn đúng
   đường dẫn độc hại.
2. Khi một file bị từ chối, người dùng thấy tên file đó, và không còn project
   mồ côi trong workspace.
3. Có script chạy lại được, 0 đồng, bắt được lỗi chức năng ở đường nhập nguyên
   liệu trước khi người dùng gặp.

## Không làm

- Không dựng "người dùng AI có mắt" (Chrome + vision) trong đợt này. Đó là hướng
  B, để sau khi A chạy đều.
- Không sửa các validator khác (`edit-validate.mjs` SAFE_ID, route id). Chỉ ghi
  nhận, xử lý riêng nếu cần.
- Không refactor tầng upload, không đổi schema API.

## Chống mục tiêu

- Harness cần model để chạy: sai. Phải chạy bằng `node`, 0 token.
- Harness chỉ gọi hàm nội bộ mà không đi qua HTTP: sai. Phải bắn vào endpoint
  thật, vì lỗi đêm qua nằm ở ghép nối giữa route và hàm ghi file.
- Harness làm bẩn workspace thật: sai. Phải chạy trên `SOKINL_WORKSPACE` tạm.

## Ràng buộc

- 0 đồng mỗi lần chạy, dưới 30 giây.
- Không đụng server đang chạy ở `127.0.0.1:4317` của anh: harness tự spawn
  instance riêng ở cổng khác, workspace tạm dưới `/tmp`.
- Báo cáo qua Telegram (`tools/tg.sh`), bản đầy đủ để trong `qc-lead/`.
- Ảnh/clip của người dùng không rời máy: dữ liệu test là file rác sinh tại chỗ.

## Cách làm đã chọn

Anh chọn hướng A, thứ tự hai việc giao em quyết. Em chọn **sửa lỗi trước, harness
sau**: người dùng đang bị chặn thật, và harness viết trước sẽ chỉ báo lại đúng
cái lỗi vừa sửa.

### Phần 1 — sửa (một hàm dùng chung)

Một hàm `safeRawFilename(name)` trong `app/projects.mjs`, `server.mjs` import lại,
để không còn hai bản luật lệch nhau:

- Chuẩn hoá NFC trước khi kiểm.
- Từ chối: ký tự điều khiển, `/ \ : * ? " < > |`, chuỗi `..`, tên bắt đầu bằng `.`.
- Cho qua: chữ và số mọi ngôn ngữ (kể cả emoji), khoảng trắng, `._-()[]#&,'+`.
- Giới hạn **200 byte UTF-8**, không phải 120 code unit. APFS chặn ở 255 byte và
  tiếng Việt tốn 2–3 byte một ký tự, nên con số cũ sẽ nổ `ENAMETOOLONG`.

### Phần 2 — không để lại project mồ côi

Bọc vòng ghi file trong `POST /api/quickstart`: nếu một file bị từ chối thì xoá
thư mục project vừa tạo và trả về thông báo nêu đúng tên file, ví dụ
`Không nhận được file «ảnh mắm cá lóc.jpg»: tên file có ký tự không dùng được`.
Hiện tại lỗi ném ra sau khi project đã tạo, không có rollback, người dùng bấm lại
là sinh thêm thư mục rác.

### Phần 3 — harness

`tools/qc-quickstart-fuzz.mjs`, bộ ca để trong `tools/qc-quickstart-fuzz.cases.json`:

- Tên file: có dấu, toàn emoji, có `#`, có `&`, tên 300 byte, tên rỗng, tên `.`/`..`.
- Số file: 0, 1, 6, 7.
- Kích thước: file 100 byte, file vượt ngưỡng 25 MB.
- Nội dung: prompt rỗng, prompt chỉ emoji, prompt 2000 ký tự, trùng slug hai lần.
- Đường dẫn: `../../etc/passwd` trong tên file.

Mỗi ca assert: mã HTTP, thông báo có nêu tên file hay không, và **không còn thư
mục nào trong workspace tạm** sau khi ca thất bại.

Kết quả: `qc-lead/quickstart-fuzz/<ngày>.md`, kèm một dòng tổng kết gửi Telegram
qua `tools/tg.sh file`.

## Việc còn để người thi công quyết

- Tên file chuẩn hoá xong có giữ nguyên dấu hay chuyển thành không dấu. Em
  nghiêng về giữ nguyên dấu, vì người dùng cần nhận ra file của mình.
- Có thêm assert tầng UI (CDP đọc đúng chữ hiện ra ở `#wsReply`) trong đợt này
  hay để v2. Em nghiêng về để v2.
- Có đưa harness vào `qc=` của task template không, hay chạy tay.
