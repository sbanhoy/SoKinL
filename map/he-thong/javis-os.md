---
loai: he-thong
cap_nhat: 2027-01-02
nguon: ~/javis-os/compose.yml; settings.json (đọc 29/12); sokinl-ws/.agents/state/HANDOFF-team-javis.md
chu_so_huu: anh-long
---
# Javis OS (trợ lý AI riêng của anh Long)

## Ở đâu
- Docker trên VPS, thư mục `~/javis-os`, container `javis`, cổng `127.0.0.1:7777`, tối đa 1 nhân, 2 GB.
- Vào qua `https://javis.sokinl.io.vn`, khoá Cloudflare Access theo Gmail của anh, tunnel `sokinl-ai`.

## Các não (29/12/2026)
| Não | Đường nối | Vai trò |
|---|---|---|
| DeepSeek `deepseek-v4.1-flash` | Command Code (openai-compat) | Mặc định cho chat và việc nền |
| Claude Pro | Đăng nhập claude.ai của anh, kèm kết nối claude.ai | Chỉ chat, bị chặn khỏi việc nền |
| Gemini `gemini-3.5-flash-lite` | Khoá API miễn phí | Dự phòng. Không đưa thông tin khách vào |

- **Không nối:** `agy` (tài khoản Google bị khoá, 403), `gflow`/Veo (cùng tài khoản đó), Claude Team (anh chọn dừng ở Pro, 29/12).
- Thứ tự dùng và não mặc định anh đổi được ở trang Models, nên xem lại ở đó trước khi tin bảng này.

## Hai plugin riêng (`~/javis-os/plugins`, gắn chỉ đọc)
- `commandcode-session`: gửi mã phiên cho Command Code. Mất nó thì DeepSeek hỏng.
- `claude-khong-chay-nen`: bỏ gói Claude khỏi chuỗi việc nền. Healthcheck trong `compose.yml` gọi `/ext/...` để plugin được nạp ngay sau khi khởi động, đừng bỏ. Test: `plugins/test_claude_khong_chay_nen.py`.

## Bộ não «SoKinL» (anh Long duyệt 29/12/2026)
- Javis đọc được 245 trang tài liệu xưởng đã lọc: bản đồ này (45 trang), skill, kit, tài liệu Studio. Muốn hỏi về xưởng thì chọn bộ não «SoKinL» ở góc trái trên; «Brain Default» vẫn là não mặc định.
- Là bản chép, không phải thư mục gốc: `~/javis-os/tai-lieu/sokinl`, gắn chỉ đọc vào `/brains/SoKinL/sources/sokinl`. Bộ nhớ và wiki của bộ não này Javis vẫn ghi được.
- Tài liệu xưởng đổi thì chạy tay `bash ~/javis-os/tai-lieu/cong-cu/cap-nhat.sh`, không cần khởi động lại. Repo lấy từ bản đã commit. Gặp thứ giống khoá, số điện thoại, địa chỉ máy thì lệnh tự dừng.
- Danh sách trang: `giu-map.txt`, `giu-repo.txt`, `giu-skill.txt` cạnh lệnh đó. `giu-skill.txt` (anh Long duyệt 02/01/2027) là trang skill chỉ có ở `~/kho-mac/skills` nên `sources/du-an/skills` không có: hiện gồm `SKILL.md` của `sokinl-tach-loi` và `sokinl-thumbnail-intro`, không kèm script. Thêm trang mới phải soi khoá và thông tin khách trước, vì nội dung Javis đọc được gửi tới não đang dùng.
- Hỏi thử: `sudo -n docker exec -i javis timeout 110 python3 - hoi < ~/javis-backup-20261229-sokinl/hoi-sokinl.py`; đổi `hoi` thành `ghi` để thử ghi, phải bị từ chối.
- Gỡ: bỏ dòng `tai-lieu/sokinl` trong `compose.yml` rồi áp cấu hình.

## Cộng sự trong bộ não «SoKinL» (anh Long giao 29/12/2026)
| Cộng sự | Não | Việc |
|---|---|---|
| Mentor | Claude Pro, `opus`, mức nghĩ medium | Tư vấn, viết phiếu việc, soát kết quả |
| Nhân viên | DeepSeek `deepseek-v4.1-flash`, mức nghĩ high | Làm tay chân theo phiếu |

- Quy trình «Mentor giao, Nhân viên làm»: Mentor viết phiếu, Nhân viên làm, Mentor soát, trượt thì sửa một lần rồi dừng. Mỗi lượt gọi Claude Pro hai đến ba lần.
- Quy trình để trạng thái **tắt** có chủ ý: anh tự bấm chạy vẫn được, còn Kanban, nhắc hẹn, vòng lặp, webhook bị từ chối. Bật lên là Claude Pro chạy được khi anh vắng (bước quy trình gọi thẳng Claude, plugin `claude-khong-chay-nen` không chặn đường này), nên phải hỏi anh trước.
- Nguồn cho cộng sự (29/12, anh Long bảo mở, chỉ đọc, gắn thẳng nên không nhân đôi): `sources/NHAT-KY-XUONG.md` = `.agents/inbox/studio-ops.log`; `sources/du-an/` = `kits`, `skills`, `tools`, `sokinl-ai`, `assets` của `~/sokinl-ws`; `sources/sokinl/ban-do/` = bản lọc của `map/` (vẫn phải chạy `cap-nhat.sh`). Không gắn `.agents` (trừ nhật ký), `.secrets`, `work`, `out`. Đừng tin bản GitHub ghim trong Team: `docs/` ở đó từ tháng 11, đã làm kế hoạch tuần sai.
- Chỗ Javis ghi được (30/12, anh Long duyệt): `bai-lam/` = `~/sokinl-ws/javis/`. Bài trong đó chưa duyệt; chat Claude soát rồi mới đưa vào mã chính. Bản trước: `~/javis-os/compose.yml.truoc-ghi`.
- Che bằng quyền file: `sokinl-ai/.access-token`, `sokinl-ai/.studio`, `sokinl-ai/app/.studio`, `sokinl-ai/data/ephemeral.json`, `tools/data/dsh-home` phải giữ 600/700. Gỡ lại: `~/javis-backup-20261229-duan/`.
- Team «SoKinL» do anh Long tự tạo 29/12: Mentor trưởng nhóm, Nhân viên thành viên, mức «Cần chủ duyệt». Việc đã giao chạy tiếp cả khi anh rời đi, nên có gọi Claude Pro. Không tự bật Auto, Mục tiêu phòng ban hay hẹn giờ giao việc cho Team khi anh chưa cho phép.
- Cấm gửi tin, đăng bài, xoá là lời dặn trong hướng dẫn cộng sự, không phải khoá cứng: ở chat riêng và Quy trình, cộng sự có đủ quyền như chat, kể cả kết nối Zalo. Trong Team thì cổng duyệt chặn trước.
- File: `agents/mentor.md`, `agents/nhan-vien.md`, `workflows/mentor-giao-nhan-vien-lam.md` trong bộ não. Sao lưu và script tạo: `~/javis-backup-20261229-congsu`.
- **Đừng nạp `main.py` thứ hai trong container đang chạy để thử có công cụ:** 29/12 lượt thử làm tắt tiến trình Zalo của Javis. Muốn thử thì bấm chạy trên trang Cộng sự.

## Bản cài (gộp từ ghi chú 29/12 trên GitHub)
- Repo github.com/blogminhquy/javis-os 0.814.0, commit `8235e2a58`, mã gốc không vá. Tài liệu: https://javisos.com/docs/ (plugin: `/docs/20-plugins/`).
- Plugin khai trong `compose.yml`, gắn chỉ đọc vào `/app/system/plugins/<tên>`, giữ `JAVIS_ENABLE_USER_PLUGINS=false`.
- Tắt: terminal web, plugin ngoài, tự cập nhật, báo lượt cài. Metadata Oracle chặn bằng `javis-chan-metadata.service` (chừa DNS).
- **Đừng bấm Cập nhật trong Javis, đừng chạy `update.sh`:** bản mới phải quét lại rồi mới dựng; chat thử một câu sau khi dựng.
- Gỡ hẳn: `down -v` (xoá cả dữ liệu).

## Luật
- Không sửa mã Javis (`src/`), cần thêm thì làm plugin. Không gọi lại `agy`. Không in giá trị khoá.
- Không dựng lại image khi đang render. Giữ khoá `~/javis-os` bằng `scope-claim.sh` trước khi sửa.

## Kiểm và quay lại
- Kiểm: `sudo -n docker ps`; `curl -s http://127.0.0.1:7777/health`. Hỏi thử não: `~/javis-backup-20261229-geminiapi/hoi-thu.py` (cách chạy ghi trong bàn giao).
- Áp cấu hình: `cd ~/javis-os && sudo -n docker compose up -d --no-build`.
- Sao lưu: `~/javis-backup-20261229-*` (có khoá đã mã hoá kèm chìa, không chép ra ngoài).

## Liên quan
[[gemini]], [[dich-vu]], [[bi-mat]], [[vung-cam]]
