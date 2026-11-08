# QC 1000 tiêu chí — sokinl-ai (chuẩn PRR)

> **TỆP NÀY DO MÁY SINH.** Nguồn chân lý là `sokinl-ai/app/tools/qc-criteria.mjs` cùng 8 tệp
> `sokinl-ai/app/tools/qc-criteria/*.mjs`. Sửa tay vào thân bảng sẽ bị ghi đè ở lần sinh kế tiếp.
> Biên bản Mục IV cũng do máy sinh, từ `sokinl-ai/data/qc-signoff.json`.

## I. Tổng quan

- Số tiêu chí: **1000** (hợp đồng: 1000)
- Số tiêu chí P0: **449** (hợp đồng: 449)
- Thang điểm: 1 điểm cho mỗi tiêu chí, tổng 1000.
- P0 là veto: một tiêu chí P0 fail thì biên bản ghi KHÔNG ĐẠT, bất kể điểm.
- Điểm chuẩn hoá: `điểm = 1000 × pass / (1000 − số N/A đã duyệt)`.
- N/A chỉ được khai trong định nghĩa tiêu chí. P0 không được N/A nếu chưa có dòng duyệt tay.
- Ngưỡng mở Cloudflare Tunnel: **≥ 985 / 1000 và 0 P0 fail**.
- Lệnh chạy: `cd sokinl-ai && node app/tools/qc-runner-1000.mjs --signoff`

## II. Phân bổ 8 nhóm

| Nhóm | Tên | Tiêu chí | P0 | P1 | P2 |
|---|---|---|---|---|---|
| A | Retention & Vault (Zero Mac mini) | 90 | 48 | 30 | 12 |
| B | MCP & Integration | 90 | 45 | 33 | 12 |
| C | Cổng Bước 1 (intake) | 70 | 38 | 24 | 8 |
| D | Cửa sổ FrameJam | 100 | 52 | 36 | 12 |
| E | Ma trận kit | 410 | 205 | 164 | 41 |
| F | Pipeline & Render | 90 | 30 | 42 | 18 |
| G | Web / UI / A11y | 80 | 16 | 44 | 20 |
| H | Ops / Live / Security | 70 | 15 | 39 | 16 |
| | **Tổng** | **1000** | **449** | **412** | **139** |

## III. Danh mục tiêu chí

### Nhóm A — Retention & Vault (Zero Mac mini) (90 tiêu chí)

| Mã | Mức | Nội dung | Kiểu | Tham chiếu |
|---|---|---|---|---|
| TC-0001 | P0 | ephemeral-vault.mjs xuất hàm purgeProjectFromServerDisk để xoá project khỏi ổ đĩa Mac mini | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0002 | P0 | purge lọc projectId qua whitelist chữ số chữ cái gạch dưới gạch ngang trước khi ghép đường dẫn | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0004 | P0 | purge gỡ project khỏi sổ ephemeral trong bộ nhớ rồi ghi lại sổ xuống đĩa ngay | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0005 | P0 | purge xoá thư mục project bằng fs.rmSync đệ quy và force, không chỉ xoá một tệp | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0006 | P0 | purge trả purged true khi đã xoá thật thư mục trên Mac mini | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0007 | P0 | purge trả purged false khi project vốn không còn trên Mac mini | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0013 | P0 | purge xoá thật thư mục qc1000 trong vùng đệm thử, existsSync trả false sau khi gọi | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0014 | P0 | purge trả ok true và purged true khi xoá được project thật trong vùng đệm thử | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0015 | P0 | purge gọi lần hai vẫn ok true nhưng purged false, tức là idempotent không ném lỗi | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0017 | P0 | purge với projectId toàn ký tự lạ bị lọc thành rỗng nên trả ok false, không xoá nhầm thư mục | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0018 | P0 | purge với projectId chứa hai chấm và gạch chéo không xoá thư mục nằm ngoài sandbox | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0020 | P0 | du -sk thư mục project sau purge trả 0 KB, đúng định nghĩa Zero Mac mini đã chốt | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0025 | P0 | ephemeral-vault.mjs xuất hàm sweepExpiredEphemeralProjects nhận workspaceDir | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0026 | P0 | sweep chỉ chọn project có now lớn hơn hoặc bằng expiresAt để dọn | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0030 | P0 | sweep dọn thật project qc1000 đã hết hạn TTL trong vùng đệm thử | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0031 | P0 | sweep không đụng project qc1000 còn hạn TTL | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0032 | P0 | sweep gỡ project đã dọn khỏi sổ ephemeral.json trên đĩa | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0033 | P0 | server.mjs hẹn giờ quét sweep mỗi 5 phút bằng setInterval unref | file | `sokinl-ai/app/server.mjs` |
| TC-0035 | P0 | sổ ephemeral được ghi xuống data/ephemeral.json để sống sót qua lần restart | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0036 | P0 | sổ ephemeral được nạp lại từ đĩa ngay khi module được import | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0039 | P0 | TTL mặc định của project tạm là 2 giờ theo Luật Bất Biến v12 | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0041 | P0 | sổ ephemeral thật trên Mac mini không còn trỏ thư mục project đã biến mất quá 15 phút | node | `sokinl-ai/data/ephemeral.json` |
| TC-0042 | P0 | purge gỡ id qc1000 khỏi sổ ephemeral.json trên đĩa chứ không chỉ xoá thư mục | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0045 | P0 | server đăng ký route POST /api/vault/purge/:id với id whitelist chữ số chữ cái | file | `sokinl-ai/app/server.mjs` |
| TC-0046 | P0 | route purge gọi purgeProjectFromServerDisk với đúng id và WORKSPACE | file | `sokinl-ai/app/server.mjs` |
| TC-0047 | P0 | route purge làm mới cache danh sách project để sidebar không còn project vừa xoá | file | `sokinl-ai/app/server.mjs` |
| TC-0048 | P0 | route purge trả 200 khi ok và 400 khi purge thất bại | file | `sokinl-ai/app/server.mjs` |
| TC-0049 | P0 | POST /api/vault/purge id không tồn tại trả 200 kèm ok true, không phải lỗi | http | `sokinl-ai/app/server.mjs` |
| TC-0050 | P0 | POST /api/vault/purge với id chứa hai chấm trả 404, chặn thoát thư mục | http | `sokinl-ai/app/server.mjs` |
| TC-0055 | P0 | server đăng ký route GET /api/vault/snapshot/:id để đóng gói dữ liệu project | file | `sokinl-ai/app/server.mjs` |
| TC-0056 | P0 | route snapshot gọi buildClientVaultSnapshot với id và WORKSPACE | file | `sokinl-ai/app/server.mjs` |
| TC-0057 | P0 | GET /api/vault/snapshot id không tồn tại trả 404 để client re-hydrate từ máy họ | http | `sokinl-ai/app/server.mjs` |
| TC-0058 | P0 | GET /api/vault/snapshot id không tồn tại trả ok false trong JSON lỗi | http | `sokinl-ai/app/server.mjs` |
| TC-0059 | P0 | server đăng ký route GET /api/vault/export/:id.zip để tải gói project đầy đủ | file | `sokinl-ai/app/server.mjs` |
| TC-0060 | P0 | route export gọi createPortableProjectZip với id và WORKSPACE | file | `sokinl-ai/app/server.mjs` |
| TC-0061 | P0 | server đăng ký route POST /api/vault/import để khôi phục gói project từ máy khách | file | `sokinl-ai/app/server.mjs` |
| TC-0062 | P0 | route import gọi restoreProjectFromClientSnapshot với snapshot và WORKSPACE | file | `sokinl-ai/app/server.mjs` |
| TC-0063 | P0 | route import trả 201 kèm kết quả khôi phục cho client | file | `sokinl-ai/app/server.mjs` |
| TC-0064 | P0 | import rồi purge qua HTTP để lại 0 tệp và 0 dòng sổ cho project qc1000 thử nghiệm | compose | `sokinl-ai/app/server.mjs` |
| TC-0065 | P0 | restore ghi lại data/intake.json khi khôi phục project từ gói của người dùng | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0066 | P0 | restore đăng ký lại project tạm để sweep dọn đúng hạn sau khi khôi phục | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0067 | P0 | restore từ chối gói dữ liệu không hợp lệ bằng lỗi tiếng Việt rõ ràng | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0068 | P0 | snapshot client vault khai schema sokinl.client-vault.v2 để trình duyệt phân biệt phiên bản | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0079 | P0 | du -sk thư mục project có dữ liệu trước purge lớn hơn 0 và bằng 0 sau purge | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0080 | P0 | mã nguồn không bịa trường bytesOnServerDisk vì spec đã chốt đo bằng du -sk | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0081 | P0 | du -sk thư mục project 256 KB trước purge phải ít nhất 250 KB để phép đo có nghĩa | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0085 | P0 | gốc workspace không còn thư mục qc1000 bị bỏ quên quá 10 phút sau khi chạy kiểm định | node | `sokinl-ai/app/projects.mjs` |
| TC-0086 | P0 | thư mục kits không còn thư mục qc1000 bị bỏ quên quá 10 phút | node | `sokinl-ai/app/projects.mjs` |
| TC-0003 | P1 | purge ghép thư mục đích bằng path.join giữa workspaceDir và id đã lọc | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0008 | P1 | purge từ chối projectId rỗng bằng lỗi Invalid projectId thay vì xoá bừa | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0009 | P1 | purge trả ok false kèm error thay vì ném lỗi ra ngoài khi xoá thất bại | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0010 | P1 | purge chỉ xoá khi fs.existsSync thấy thư mục project trong khối try | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0016 | P1 | purge với projectId rỗng trả ok false và error Invalid projectId, không xoá gì | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0019 | P1 | purge một project qc1000 không làm mất thư mục project qc1000 khác cùng vùng đệm | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0021 | P1 | purge xoá được tệp lớn nằm sâu trong thư mục con của project qc1000 | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0022 | P1 | purge trả projectId đã lọc ký tự lạ chứ không trả lại id gốc của người gọi | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0027 | P1 | sweep trả danh sách purgedIds để biết project nào vừa bị dọn | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0028 | P1 | sweep trả purgedCount đếm đúng số project vừa dọn | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0029 | P1 | sweep trả sweptAt dạng ISO để ghi biên bản lần quét | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0037 | P1 | ephemeral-vault.mjs xuất registerEphemeralProject để đánh dấu project tạm | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0038 | P1 | ephemeral-vault.mjs xuất touchEphemeralProject để gia hạn TTL khi đang sửa | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0040 | P1 | TTL đăng ký không được thấp hơn 60 giây, chặn giá trị 0 hoặc âm | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0043 | P1 | sổ ephemeral thật trên Mac mini không còn id project qc1000 của nhóm A sau khi chạy | node | `sokinl-ai/data/ephemeral.json` |
| TC-0051 | P1 | POST /api/vault/purge với id chứa ký tự lạ bị route regex chặn và trả 404 | http | `sokinl-ai/app/server.mjs` |
| TC-0052 | P1 | POST /api/vault/purge trả projectId đã lọc trong JSON để client đối chiếu | http | `sokinl-ai/app/server.mjs` |
| TC-0069 | P1 | snapshot khai storagePolicy client-owned-ephemeral-compute đúng triết lý lưu phía người dùng | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0070 | P1 | MCP tool studio_export_user_vault purge Mac mini khi purgeServerAfterExport bật | file | `sokinl-ai/app/mcp-server.mjs` |
| TC-0071 | P1 | MCP tool studio_import_user_vault gọi restoreProjectFromClientSnapshot để re-hydrate | file | `sokinl-ai/app/mcp-server.mjs` |
| TC-0072 | P1 | client-vault.js gọi POST /api/vault/purge ngay sau khi lưu project về máy người dùng | file | `sokinl-ai/web/client-vault.js` |
| TC-0073 | P1 | client-vault.js có hàm syncProjectFromServerToClient để kéo gói project từ Mac mini | file | `sokinl-ai/web/client-vault.js` |
| TC-0074 | P1 | ephemeral-vault.mjs xuất buildClientVaultSnapshot để đóng gói dữ liệu project | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0075 | P1 | ephemeral-vault.mjs xuất createPortableProjectZip để tạo gói .sokinl-project.zip | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0076 | P1 | route export gửi tệp zip kèm tên tải về lấy từ zipInfo.filename | file | `sokinl-ai/app/server.mjs` |
| TC-0082 | P1 | du -sk giảm đúng khi purge project qc1000 có ba tệp con mỗi tệp 100 KB | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0083 | P1 | thư mục /tmp của máy chủ không còn gói zip qc1000 sót lại quá 10 phút từ lần xuất vault trước | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0087 | P1 | GET /api/vault/snapshot 404 trả hint hướng dẫn mở lại project đã lưu trên máy | http | `sokinl-ai/app/server.mjs` |
| TC-0088 | P1 | gói zip ghi kèm sokinl-project-manifest.json trước khi nén để khôi phục được | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0089 | P1 | POST /api/vault/purge gọi hai lần liên tiếp đều trả 200, giữ tính idempotent qua HTTP | compose | `sokinl-ai/app/server.mjs` |
| TC-0011 | P2 | thông điệp purge nói rõ đã giải phóng 100% dung lượng project trên Mac mini | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0012 | P2 | thông điệp purge khi không còn bản tạm ghi Project không còn lưu trên Mac mini | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0023 | P2 | purge thiếu workspaceDir trả ok false có kiểm soát thay vì ném TypeError ra ngoài | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0024 | P2 | purge thư mục project rỗng vẫn báo purged true và xoá thư mục | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0034 | P2 | sweep không ném lỗi khi thư mục project đã bị xoá tay trước đó | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0044 | P2 | sổ ephemeral ghi kèm updatedAt và ttlMs để kiểm toán thời điểm dọn | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0053 | P2 | POST /api/vault/purge trả message tiếng Việt nói rõ Mac mini | http | `sokinl-ai/app/server.mjs` |
| TC-0054 | P2 | GET /api/vault/purge/:id bị từ chối 404 vì chỉ nhận POST | http | `sokinl-ai/app/server.mjs` |
| TC-0077 | P2 | GET /api/vault/export của project không tồn tại trả 404 thay vì 500 kèm stack | http | `sokinl-ai/app/server.mjs` |
| TC-0078 | P2 | gói zip xuất vault được ghi vào /tmp của máy chủ, cần dọn để giữ Zero Mac mini | file | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0084 | P2 | route GET /api/vault/export gửi đúng gói zip và không để lại gói tạm trong /tmp sau khi response xong | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0090 | P2 | purge project qc1000 tự dọn luôn gói zip /tmp của chính project đó | node | `sokinl-ai/app/tools/ephemeral-vault.mjs` |

### Nhóm B — MCP & Integration (90 tiêu chí)

| Mã | Mức | Nội dung | Kiểu | Tham chiếu |
|---|---|---|---|---|
| TC-0091 | P0 | GET /api/mcp trả ok true cho client khám phá server | http | `sokinl-ai/app/server.mjs` |
| TC-0092 | P0 | GET /api/mcp liệt kê đúng 10 tool MCP | http | `sokinl-ai/app/server.mjs` |
| TC-0093 | P0 | POST /api/mcp tools/list trả đúng 10 tool | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0094 | P0 | Tập tên 10 tool qua HTTP khớp đúng hợp đồng | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0095 | P0 | Thứ tự 10 tool qua HTTP giữ đúng thứ tự khai báo | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0103 | P0 | tools/list qua STDIO trả đúng 10 tool | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0104 | P0 | STDIO và HTTP trả cùng một danh sách 10 tool | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0105 | P0 | STDIO initialize trả protocolVersion 2024-11-05 | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0106 | P0 | STDIO tools/call trả cả content text và structuredContent | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0107 | P0 | STDIO không rò rỉ đường dẫn tuyệt đối trong câu trả lời | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0113 | P0 | studio_list_kits trả đủ 41 kit trong ma trận | http | `sokinl-ai/app/kits.mjs` |
| TC-0114 | P0 | studio_list_kits trả mảng kits đúng 41 phần tử | http | `sokinl-ai/app/kits.mjs` |
| TC-0115 | P0 | studio_list_kits gắn playbook và style riêng cho kit farm | cli | `sokinl-ai/app/kits.mjs` |
| TC-0116 | P0 | studio_list_kits công bố chính sách lưu trữ zero macmini | cli | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0118 | P0 | studio_ideate trả đúng 3 thẻ ý tưởng | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0119 | P0 | studio_ideate trả đúng 3 playbook và 3 style của kit farm | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0122 | P0 | studio_get_playbook trả playbook mặc định farm pb instant social | http | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0123 | P0 | studio_get_playbook trả skillMarkdown đủ dài cho agent đọc | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0125 | P0 | studio_get_playbook đọc được playbook phẳng của kho FrameJam | http | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0126 | P0 | studio_get_style trả đúng style kraft của kit farm | http | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0127 | P0 | studio_get_style trả guideMarkdown đủ dài để dựng hình | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0129 | P0 | studio_get_style đọc được style phẳng của kho FrameJam | http | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0130 | P0 | studio_open_picker báo đúng 3 style cho kit farm | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0131 | P0 | studio_open_picker báo đúng 3 playbook cho kit farm | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0132 | P0 | studio_open_picker dựng pickerUrl trên tên miền studio | cli | `sokinl-ai/app/server.mjs` |
| TC-0133 | P0 | studio_open_picker đếm đủ 127 style toàn kho | http | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0134 | P0 | studio_open_picker đếm đủ 123 playbook toàn kho | http | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0136 | P0 | studio_create_project từ chối prompt rỗng bằng mã 32000 | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0150 | P0 | Catalog FrameJam trả đúng 157 visual style | http | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0151 | P0 | Catalog FrameJam trả đúng 141 playbook | http | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0152 | P0 | Catalog FrameJam bật cờ ok true | http | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0153 | P0 | 157 style có id duy nhất không trùng lặp | cli | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0154 | P0 | 141 playbook có id duy nhất không trùng lặp | cli | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0155 | P0 | Mọi style trong catalog có id tên và guide | cli | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0156 | P0 | Mọi playbook trong catalog có id tên và steps | cli | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0157 | P0 | Mọi style khai format thuộc 9:16 16:9 hoặc 1:1 | cli | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0158 | P0 | GET /api/presets trả đúng 157 style cho picker | http | `sokinl-ai/app/server.mjs` |
| TC-0159 | P0 | GET /api/playbooks trả đúng 141 playbook cho picker | http | `sokinl-ai/app/server.mjs` |
| TC-0162 | P0 | STDIO trả mã -32700 khi dòng vào không phải JSON | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0163 | P0 | HTTP trả mã -32601 khi gọi method không tồn tại | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0164 | P0 | HTTP trả mã -32000 khi gọi tool không tồn tại | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0165 | P0 | STDIO trả mã -32000 khi gọi tool không tồn tại | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0172 | P0 | tools/list qua HTTP không rò rỉ đường dẫn tuyệt đối | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0173 | P0 | studio_list_kits không rò rỉ đường dẫn tuyệt đối | cli | `sokinl-ai/app/kits.mjs` |
| TC-0174 | P0 | studio_get_style không rò rỉ đường dẫn tuyệt đối | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0096 | P1 | Mỗi tool MCP khai inputSchema kiểu object hợp lệ | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0097 | P1 | Mỗi tool MCP có description tối thiểu 20 ký tự | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0098 | P1 | GET /api/mcp khai serverInfo.name đúng tên server MCP | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0099 | P1 | GET /api/mcp khai serverInfo.version đúng 2.0.0 | http | `sokinl-ai/app/mcp-server.mjs` |
| TC-0108 | P1 | Thứ tự tool qua STDIO trùng thứ tự qua HTTP | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0109 | P1 | STDIO khai serverInfo.name là sokinl-studio-mcp | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0110 | P1 | STDIO ping trả result rỗng không lỗi | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0111 | P1 | Notification notifications/initialized không sinh dòng trả lời | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0120 | P1 | studio_ideate chỉ đúng bước tiếp theo là studio_create_project | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0124 | P1 | studio_get_playbook trả mảng steps không rỗng | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0128 | P1 | studio_get_style có palette và fonts để render đúng màu chữ | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0137 | P1 | studio_create_project đóng gói project qc1000 và trả reviewId | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0139 | P1 | studio_open_framejam tạo review storyboard từ thư mục snapshots | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0140 | P1 | studio_open_framejam báo không thấy project lạ bằng mã 32000 | http | `sokinl-ai/app/projects.mjs` |
| TC-0142 | P1 | studio_get_feedback trả 0 bình luận cho project mới tạo | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0143 | P1 | studio_get_feedback báo không thấy project lạ bằng mã 32000 | http | `sokinl-ai/app/projects.mjs` |
| TC-0144 | P1 | studio_export_user_vault tạo gói zip có dung lượng dương | cli | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0145 | P1 | studio_export_user_vault purge được project qc1000 khỏi máy chủ | cli | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0147 | P1 | studio_import_user_vault khôi phục đúng project qc1000 từ snapshot | cli | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0148 | P1 | studio_import_user_vault từ chối snapshot null bằng mã 32000 | http | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0160 | P1 | Bundle catalog cục bộ khai đúng version 7.0.0-cloned | file | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0161 | P1 | Bundle catalog cục bộ vẫn giữ 30 style và 18 playbook | cli | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0166 | P1 | STDIO trả mã -32601 khi gọi method không tồn tại | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0167 | P1 | HTTP từ chối thân JSON hỏng bằng status 400 kèm thông điệp | cli | `sokinl-ai/app/server.mjs` |
| TC-0168 | P1 | STDIO trả mã lỗi parse với id null đúng chuẩn | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0169 | P1 | HTTP request thiếu method trả lỗi JSON-RPC chứ không trả result | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0170 | P1 | STDIO vẫn phục vụ bình thường sau một dòng parse lỗi | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0175 | P1 | studio_get_feedback không rò rỉ đường dẫn tuyệt đối | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0176 | P1 | studio_export_user_vault không rò rỉ đường dẫn tuyệt đối | cli | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0177 | P1 | studio_import_user_vault không trả đường dẫn thư mục máy chủ | cli | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0178 | P1 | Lỗi open_framejam không kèm đường dẫn tuyệt đối của project | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0179 | P1 | Catalog FrameJam không rò rỉ thư mục catalog tuyệt đối | cli | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0180 | P1 | Bộ test nhóm B chạy xanh độc lập | cli | `sokinl-ai/app/tools/qc-criteria/b-mcp.test.mjs` |
| TC-0100 | P2 | POST /mcp không tiền tố api cũng trả đúng 10 tool | http | `sokinl-ai/app/server.mjs` |
| TC-0101 | P2 | GET /api/mcp công bố httpEndpoint chính thức của studio | http | `sokinl-ai/app/server.mjs` |
| TC-0102 | P2 | GET /api/mcp không rò rỉ đường dẫn tuyệt đối của máy chủ | cli | `sokinl-ai/app/server.mjs` |
| TC-0112 | P2 | Mỗi dòng stdin hợp lệ sinh đúng một dòng JSON trả lời | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0117 | P2 | studio_list_kits dựng webUrl bằng tên miền studio | cli | `sokinl-ai/app/kits.mjs` |
| TC-0121 | P2 | studio_ideate không truyền kitId thì mặc định về farm | cli | `sokinl-ai/app/mcp-server.mjs` |
| TC-0135 | P2 | studio_open_picker không có kit thì mở trang playbooks | cli | `sokinl-ai/app/server.mjs` |
| TC-0138 | P2 | studio_create_project prompt rỗng không tạo thư mục project rác | cli | `sokinl-ai/app/projects.mjs` |
| TC-0141 | P2 | studio_open_framejam storyboard trả hướng dẫn Finish Review | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0146 | P2 | studio_export_user_vault trả snapshot đúng project vừa đóng gói | cli | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0149 | P2 | studio_import_user_vault trả framejamWindowUrl cho cửa sổ review | cli | `sokinl-ai/app/tools/ephemeral-vault.mjs` |
| TC-0171 | P2 | Request thiếu method trả đúng mã -32600 theo chuẩn JSON-RPC | cli | `sokinl-ai/app/mcp-server.mjs` |

### Nhóm C — Cổng Bước 1 (intake) (70 tiêu chí)

| Mã | Mức | Nội dung | Kiểu | Tham chiếu |
|---|---|---|---|---|
| TC-0181 | P0 | index.html: form intake #start-form có novalidate | file | `sokinl-ai/web/index.html` |
| TC-0182 | P0 | index.html: textarea #prompt nhận nội dung video | file | `sokinl-ai/web/index.html` |
| TC-0183 | P0 | index.html: 9 kit chọn bằng radio name=kit | file | `sokinl-ai/web/index.html` |
| TC-0184 | P0 | index.html: #file-input nhận nhiều ảnh và clip | file | `sokinl-ai/web/index.html` |
| TC-0185 | P0 | index.html: #drive-link nhận liên kết Google Drive | file | `sokinl-ai/web/index.html` |
| TC-0186 | P0 | index.html: nút #start-btn là submit của form | file | `sokinl-ai/web/index.html` |
| TC-0187 | P0 | index.html: vùng #start-note hiện lý do chặn | file | `sokinl-ai/web/index.html` |
| TC-0188 | P0 | simple.js: chặn gửi khi prompt, tệp và link đều rỗng | file | `sokinl-ai/web/simple.js` |
| TC-0189 | P0 | simple.js: chặn gửi khi chưa chọn kit ở bước 01 | file | `sokinl-ai/web/simple.js` |
| TC-0190 | P0 | simple.js: POST /api/quickstart gửi kèm kit, style, length, tone | file | `sokinl-ai/web/simple.js` |
| TC-0191 | P0 | index.html: máy chủ trả 200 và form intake có mặt | http | `sokinl-ai/web/index.html` |
| TC-0199 | P0 | studio-3d-live.html: nạp studio-3d-live.js có version cache | file | `sokinl-ai/web/studio-3d-live.html` |
| TC-0200 | P0 | studio-3d-live.js: ô một câu #say với nút #go cho intake nhanh | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0201 | P0 | studio-3d-live.js: nút #go gắn hàm sayVideo | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0202 | P0 | studio-3d-live.js: #say rỗng thì focus và không gửi request | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0203 | P0 | studio-3d-live.js: nút #wsBuild trong trang dựng | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0204 | P0 | studio-3d-live.js: guard lúc bấm #wsBuild khi chưa có ý tưởng | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0205 | P0 | studio-3d-live.js: cảnh báo bước 1 bắt buộc hiện trong #wsReply | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0206 | P0 | studio-3d-live.js: nhãn #wsPrompt ghi rõ bắt buộc nhập | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0207 | P0 | studio-3d-live.js: POST /api/quickstart kèm prompt, kit, files, product | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0208 | P0 | studio-3d-live.js: gửi playbookId và personaMode khi dựng | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0209 | P0 | studio-3d-live.js: chặn tệp thứ bảy, tối đa 6 tệp | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0210 | P0 | studio-3d-live.js: bỏ qua tệp lớn hơn 25 MB | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0211 | P0 | studio-3d-live.js: bấm thẻ ý tưởng điền vào #wsPrompt | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0212 | P0 | studio-3d-live.html: máy chủ trả 200 và khung #view có mặt | http | `sokinl-ai/web/studio-3d-live.html` |
| TC-0223 | P0 | server.mjs: POST /api/quickstart trả 400 khi body rỗng | http | `sokinl-ai/app/server.mjs` |
| TC-0224 | P0 | server.mjs: quickstart trả 400 khi prompt toàn khoảng trắng | http | `sokinl-ai/app/server.mjs` |
| TC-0225 | P0 | server.mjs: quickstart trả 400 khi files và driveLinks rỗng | http | `sokinl-ai/app/server.mjs` |
| TC-0226 | P0 | server.mjs: quickstart bỏ link ngoài http(s) nên trả 400 | http | `sokinl-ai/app/server.mjs` |
| TC-0227 | P0 | server.mjs: chặn 400 khi prompt, files, driveLinks đều rỗng | file | `sokinl-ai/app/server.mjs` |
| TC-0228 | P0 | server.mjs: trim prompt trước khi kiểm rỗng | file | `sokinl-ai/app/server.mjs` |
| TC-0231 | P0 | server.mjs: phải từ chối body.kit không có trong KITS | file | `sokinl-ai/app/server.mjs` |
| TC-0234 | P0 | studio-3d-live.js: bỏ nhãn không bắt buộc của khối bán hàng | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0237 | P0 | kit-playbooks-styles.mjs: buildIdeationCards trả đúng 3 thẻ cho farm | node | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0238 | P0 | server.mjs: POST /api/ideate kit farm trả đúng 3 thẻ | http | `sokinl-ai/app/server.mjs` |
| TC-0239 | P0 | server.mjs: POST /api/ideate kit tech trả đúng 3 thẻ | http | `sokinl-ai/app/server.mjs` |
| TC-0240 | P0 | server.mjs: POST /api/ideate không truyền kit vẫn trả 3 thẻ | http | `sokinl-ai/app/server.mjs` |
| TC-0245 | P0 | server.mjs: đường dẫn gốc phục vụ studio-3d-live.html | file | `sokinl-ai/app/server.mjs` |
| TC-0192 | P1 | simple.js: chặn tổng dung lượng vượt 150 MB | file | `sokinl-ai/web/simple.js` |
| TC-0193 | P1 | simple.js: chặn liên kết Drive thứ sáu | file | `sokinl-ai/web/simple.js` |
| TC-0194 | P1 | index.html: ghi rõ tối đa 5 liên kết Drive mỗi lần | file | `sokinl-ai/web/index.html` |
| TC-0195 | P1 | index.html: chọn thời lượng dự kiến qua #length | file | `sokinl-ai/web/index.html` |
| TC-0196 | P1 | index.html: chọn sắc thái giọng qua #tone | file | `sokinl-ai/web/index.html` |
| TC-0213 | P1 | studio-3d-live.js: nạp bundle playbooks-styles của kit | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0214 | P1 | studio-3d-live.js: #wsSelectedPlaybook mặc định instant-social | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0215 | P1 | studio-3d-live.js: tab persona casual cho người làm nhanh | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0216 | P1 | studio-3d-live.js: lỗi máy chủ hiện trong #wsReply | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0217 | P1 | studio-3d-live.js: đổi chữ nút khi đang đóng gói | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0218 | P1 | studio-3d-live.js: placeholder tự gõ mẫu bằng SAMPLE_ASK | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0219 | P1 | studio-3d-live.js: chuông báo khi tệp vượt 25 MB | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0229 | P1 | server.mjs: trần body quickstart theo SOKINL_QUICKSTART_MAX_MB | file | `sokinl-ai/app/server.mjs` |
| TC-0232 | P1 | server.mjs: bỏ route ngầm khi kit lạ thay vì trả 200 | file | `sokinl-ai/app/server.mjs` |
| TC-0233 | P1 | server.mjs: thiếu kit thì router nội dung tự chọn kiểu | file | `sokinl-ai/app/server.mjs` |
| TC-0235 | P1 | studio-3d-live.js: #wsName phải required cho kit bán hàng | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0236 | P1 | studio-3d-live.js: intakeProduct gom tên, giá, đơn vị, kênh | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0241 | P1 | kit-playbooks-styles.mjs: buildIdeationCards trả đúng 3 thẻ cho english-learning | node | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0242 | P1 | kit-playbooks-styles.mjs: đủ ba id thẻ idea-1, idea-2, idea-3 | compose | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0243 | P1 | studio-3d-live.js: render ideationCards vào lưới thẻ ý tưởng | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0246 | P1 | server.mjs: chặn đọc file ngoài thư mục web | file | `sokinl-ai/app/server.mjs` |
| TC-0247 | P1 | kit-playbooks-styles.mjs: mandatoryIntakeGate bật bắt buộc | file | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0248 | P1 | kit-playbooks-styles.mjs: trường prompt của gate required true | file | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0249 | P1 | test-quickstart-rollback.mjs: intake lỗi không để project mồ côi | test | `sokinl-ai/app/tools/test-quickstart-rollback.mjs` |
| TC-0197 | P2 | index.html: vùng kéo thả tệp #dropzone | file | `sokinl-ai/web/index.html` |
| TC-0198 | P2 | simple.js: gọi /api/crawl-product khi phân tích link | file | `sokinl-ai/web/simple.js` |
| TC-0220 | P2 | studio-3d-live.js: khung góp ý kit #kfbForm | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0221 | P2 | studio-3d-live.js: mở project từ file .json qua wsImportVaultFile | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0222 | P2 | studio-3d-live.js: gắn thư mục máy qua wsBtnBindLocalFolder | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0230 | P2 | server.mjs: chỉ giữ driveLinks khớp http hoặc https | file | `sokinl-ai/app/server.mjs` |
| TC-0244 | P2 | server.mjs: GET /api/kits/farm/playbooks-styles trả 3 thẻ | http | `sokinl-ai/app/server.mjs` |
| TC-0250 | P2 | server.mjs: route /api/ideate khai báo POST | file | `sokinl-ai/app/server.mjs` |

### Nhóm D — Cửa sổ FrameJam (100 tiêu chí)

| Mã | Mức | Nội dung | Kiểu | Tham chiếu |
|---|---|---|---|---|
| TC-0251 | P0 | Bộ catalog đóng gói khai đúng phiên bản hợp đồng 7.0.0-cloned | file | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0252 | P0 | Cầu nối khai rõ hợp đồng FrameJam v7 ở đầu tệp | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0253 | P0 | Cầu nối ghi đủ 5 năng lực cốt lõi của FrameJam v7 | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0254 | P0 | Cầu nối nạp catalog từ bundle trong repo trước khi đọc đĩa | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0255 | P0 | URL cục bộ của FrameJam mặc định trỏ cổng 2400 | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0257 | P0 | Mã review sinh đúng dạng rev_ cộng băm sha1 mười ký tự | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0258 | P0 | Lịch sử version lưu ở data/versions.json của project | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0259 | P0 | Bản sao version ghi đúng out/versions/vN.mp4 | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0260 | P0 | Kho review của project nằm ở review/framejam-store | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0261 | P0 | Cầu nối đọc cả kho review toàn cục .framejam/reviews | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0262 | P0 | Số version mới tăng tuần tự từ version cuối cùng | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0263 | P0 | Transcript trả words có start và end dựng từ captions.srt | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0269 | P0 | Mỗi version được sao lưu bằng clone hệ thống tệp có dự phòng | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0277 | P0 | Ứng dụng FrameJam phản hồi trang chủ trên cổng 2400 | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0278 | P0 | Trang chủ FrameJam trả vỏ ứng dụng có gốc root | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0279 | P0 | API danh sách review của FrameJam trả mảng JSON | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0280 | P0 | API chi tiết review FrameJam có versions và cờ agentListening | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0281 | P0 | Trình phát version của FrameJam trả 206 khi xin Range | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0282 | P0 | Transcript của version trên FrameJam trả words | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0283 | P0 | Gói JS của ứng dụng FrameJam tải được | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0291 | P0 | Project fixture có mảng versions trong data/versions.json | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0292 | P0 | Số version bắt đầu từ 1 và tăng liên tục | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0293 | P0 | videoPath đúng dạng out/versions/vN.mp4 | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0294 | P0 | Mỗi videoPath của fixture bốn version tồn tại trên đĩa | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0295 | P0 | Số entry versions khớp số tệp vN.mp4 trong out/versions | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0296 | P0 | Nhãn version bằng chữ v cộng số version | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0297 | P0 | createdAt của version đúng định dạng ISO 8601 | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0298 | P0 | wordCount của version là số không âm | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0300 | P0 | Route GET /api/projects/:id/versions trả lịch sử version của project | http | `sokinl-ai/app/server.mjs` |
| TC-0301 | P0 | Route video của version 1 trả đúng bytes MP4 | cli | `sokinl-ai/app/server.mjs` |
| TC-0302 | P0 | Route transcript của version 1 trả words cho cửa sổ review | cli | `sokinl-ai/app/server.mjs` |
| TC-0311 | P0 | Version 4 của project bốn bản phát được qua route video | cli | `sokinl-ai/app/server.mjs` |
| TC-0314 | P0 | Mã review trong kho đúng dạng rev_ cộng mười ký tự hex | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0315 | P0 | Tên tệp review trong kho khớp id bên trong | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0316 | P0 | Mỗi review trong kho có mảng versions không rỗng | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0317 | P0 | Mỗi version trong kho có number và videoPath | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0318 | P0 | Bản snapshot video nằm trong thư mục review và versions | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0319 | P0 | Con trỏ framejam.json trỏ tới review có tệp kho thật | cli | `kits/demo-farm-market-v2-chanh-mat-ong/data/framejam.json` |
| TC-0320 | P0 | Kho của project có cả review video và review storyboard | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0321 | P0 | Review storyboard có panels trong version | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_32f3844227.json` |
| TC-0328 | P0 | Route GET /api/reviews trả danh sách review của studio | http | `sokinl-ai/app/server.mjs` |
| TC-0329 | P0 | Route GET /api/reviews/:id trả chi tiết một review | http | `sokinl-ai/app/server.mjs` |
| TC-0330 | P0 | Route GET version video được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0331 | P0 | Route GET version transcript được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0332 | P0 | Route GET version transcription được đăng ký | cli | `sokinl-ai/app/server.mjs` |
| TC-0333 | P0 | Route POST version transcription được đăng ký | cli | `sokinl-ai/app/server.mjs` |
| TC-0334 | P0 | Route POST version download được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0336 | P0 | Route POST comments của review được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0337 | P0 | Route POST submit của review được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0338 | P0 | Route POST reopen của review được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0339 | P0 | Route GET prompt của review được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0340 | P0 | Route POST mở project trong FrameJam được đăng ký | cli | `sokinl-ai/app/server.mjs` |
| TC-0256 | P1 | URL công khai của FrameJam trỏ tên miền framejam.kimminso.com | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0264 | P1 | Transcript có mảng paragraphs cho cửa sổ review | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0265 | P1 | Transcript đọc words dạng mảng ba phần tử trong timeline.json | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0266 | P1 | Thời điểm words tăng dần đơn điệu theo thời gian | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0267 | P1 | Transcript nhận tệp .vtt theo hợp đồng skill v7 | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0270 | P1 | Ghi JSON nguyên tử bằng tệp tạm rồi rename | compose | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0271 | P1 | Con trỏ review của project lưu ở data/framejam.json | file | `kits/demo-farm-market-v2-chanh-mat-ong/data/framejam.json` |
| TC-0272 | P1 | Con trỏ framejam.json có localUrl đúng cổng 2400 | file | `kits/demo-farm-market-v2-chanh-mat-ong/data/framejam.json` |
| TC-0275 | P1 | Có catalog dự phòng khi máy chặn thư mục .framejam | compose | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0284 | P1 | Kho style /api/presets của FrameJam không rỗng | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0285 | P1 | Kho playbook /api/playbooks của FrameJam không rỗng | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0286 | P1 | Trang review theo mã trên FrameJam trả vỏ ứng dụng | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0287 | P1 | Video version của FrameJam trả content type video | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0288 | P1 | FrameJam phục vụ favicon của ứng dụng | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0299 | P1 | data/versions.json có mảng comments để đồng bộ feedback | file | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0303 | P1 | Route transcription của version 1 trả trạng thái đã xong | http | `sokinl-ai/app/server.mjs` |
| TC-0304 | P1 | Route POST download của version 1 phản hồi thành công | http | `sokinl-ai/app/server.mjs` |
| TC-0305 | P1 | Route POST transcription của version 1 phản hồi thành công | http | `sokinl-ai/app/server.mjs` |
| TC-0307 | P1 | Mọi project thật có out/versions đều có data/versions.json | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0309 | P1 | Không nhân đôi version 1 khi project đã có kho review | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0312 | P1 | getProjectVersionsPayload tự khởi tạo khi project thiếu lịch sử | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0313 | P1 | Ghi versions.json cập nhật comments và batches từ review | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0322 | P1 | Review trong kho có mảng comments và batches | compose | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0323 | P1 | updatedAt của review không sớm hơn createdAt | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0324 | P1 | title của review trong kho không rỗng | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0325 | P1 | Đồng bộ review ghi vào kho của project lẫn kho toàn cục | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0326 | P1 | projectKey của review trong kho không rỗng | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0335 | P1 | Route GET version panels được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0341 | P1 | Route prompt trả markdown phản hồi cho người duyệt | http | `sokinl-ai/app/server.mjs` |
| TC-0342 | P1 | Route poster trả ảnh bìa của review | http | `sokinl-ai/app/server.mjs` |
| TC-0343 | P1 | Ba route sửa và xoá comment đều được đăng ký | compose | `sokinl-ai/app/server.mjs` |
| TC-0344 | P1 | Route GET thumbs của review được đăng ký và gọi đúng hàm | cli | `sokinl-ai/app/server.mjs` |
| TC-0345 | P1 | Route feedback của project trả trạng thái duyệt | http | `sokinl-ai/app/server.mjs` |
| TC-0346 | P1 | Route prompt của project trả prompt cho agent | http | `sokinl-ai/app/server.mjs` |
| TC-0347 | P1 | Route panels trả ảnh cho review storyboard | cli | `sokinl-ai/app/server.mjs` |
| TC-0348 | P1 | Route video của version khai Accept-Ranges cho trình phát | cli | `sokinl-ai/app/server.mjs` |
| TC-0268 | P2 | Transcript nhận word timings JSON theo hợp đồng skill v7 | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0273 | P2 | Con trỏ framejam.json có publicUrl công khai | file | `kits/demo-farm-market-v2-chanh-mat-ong/data/framejam.json` |
| TC-0274 | P2 | Bộ catalog có generatedAt dạng ISO | file | `sokinl-ai/app/tools/framejam-catalog-bundle.json` |
| TC-0276 | P2 | Cho phép đổi URL FrameJam bằng biến môi trường FRAMEJAM_URL | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0289 | P2 | Mã review không tồn tại trả 404 JSON trên FrameJam | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0290 | P2 | FrameJam thấy đủ review trong kho của máy | cli | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0306 | P2 | Không còn tệp tạm trong các thư mục out/versions toàn workspace | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0308 | P2 | Mọi project thật đã render MP4 đều có lịch sử version | cli | `danh-gia-du-an-vinhomes-grand/data/versions.json` |
| TC-0310 | P2 | Tìm MP4 của project bỏ qua bản social và hook | file | `sokinl-ai/app/tools/framejam-bridge.mjs` |
| TC-0327 | P2 | createdAt của review trong kho đúng định dạng ISO 8601 | cli | `kits/demo-farm-market-v2-chanh-mat-ong/review/framejam-store/rev_3a3216aee9.json` |
| TC-0349 | P2 | Route panels trả 404 khi review video không có panel | http | `sokinl-ai/app/server.mjs` |
| TC-0350 | P2 | Route GET panels của project được đăng ký | cli | `sokinl-ai/app/server.mjs` |

### Nhóm E — Ma trận kit (410 tiêu chí)

Ma trận 1 kit × 410 tiêu chí, mỗi dòng là một kit:

| Kit | TC1 | TC2 | TC3 | TC4 | TC5 | TC6 | TC7 | TC8 | TC9 | TC10 | TC11 | TC12 | TC13 | TC14 | TC15 | TC16 | TC17 | TC18 | TC19 | TC20 | TC21 | TC22 | TC23 | TC24 | TC25 | TC26 | TC27 | TC28 | TC29 | TC30 | TC31 | TC32 | TC33 | TC34 | TC35 | TC36 | TC37 | TC38 | TC39 | TC40 | TC41 | TC42 | TC43 | TC44 | TC45 | TC46 | TC47 | TC48 | TC49 | TC50 | TC51 | TC52 | TC53 | TC54 | TC55 | TC56 | TC57 | TC58 | TC59 | TC60 | TC61 | TC62 | TC63 | TC64 | TC65 | TC66 | TC67 | TC68 | TC69 | TC70 | TC71 | TC72 | TC73 | TC74 | TC75 | TC76 | TC77 | TC78 | TC79 | TC80 | TC81 | TC82 | TC83 | TC84 | TC85 | TC86 | TC87 | TC88 | TC89 | TC90 | TC91 | TC92 | TC93 | TC94 | TC95 | TC96 | TC97 | TC98 | TC99 | TC100 | TC101 | TC102 | TC103 | TC104 | TC105 | TC106 | TC107 | TC108 | TC109 | TC110 | TC111 | TC112 | TC113 | TC114 | TC115 | TC116 | TC117 | TC118 | TC119 | TC120 | TC121 | TC122 | TC123 | TC124 | TC125 | TC126 | TC127 | TC128 | TC129 | TC130 | TC131 | TC132 | TC133 | TC134 | TC135 | TC136 | TC137 | TC138 | TC139 | TC140 | TC141 | TC142 | TC143 | TC144 | TC145 | TC146 | TC147 | TC148 | TC149 | TC150 | TC151 | TC152 | TC153 | TC154 | TC155 | TC156 | TC157 | TC158 | TC159 | TC160 | TC161 | TC162 | TC163 | TC164 | TC165 | TC166 | TC167 | TC168 | TC169 | TC170 | TC171 | TC172 | TC173 | TC174 | TC175 | TC176 | TC177 | TC178 | TC179 | TC180 | TC181 | TC182 | TC183 | TC184 | TC185 | TC186 | TC187 | TC188 | TC189 | TC190 | TC191 | TC192 | TC193 | TC194 | TC195 | TC196 | TC197 | TC198 | TC199 | TC200 | TC201 | TC202 | TC203 | TC204 | TC205 | TC206 | TC207 | TC208 | TC209 | TC210 | TC211 | TC212 | TC213 | TC214 | TC215 | TC216 | TC217 | TC218 | TC219 | TC220 | TC221 | TC222 | TC223 | TC224 | TC225 | TC226 | TC227 | TC228 | TC229 | TC230 | TC231 | TC232 | TC233 | TC234 | TC235 | TC236 | TC237 | TC238 | TC239 | TC240 | TC241 | TC242 | TC243 | TC244 | TC245 | TC246 | TC247 | TC248 | TC249 | TC250 | TC251 | TC252 | TC253 | TC254 | TC255 | TC256 | TC257 | TC258 | TC259 | TC260 | TC261 | TC262 | TC263 | TC264 | TC265 | TC266 | TC267 | TC268 | TC269 | TC270 | TC271 | TC272 | TC273 | TC274 | TC275 | TC276 | TC277 | TC278 | TC279 | TC280 | TC281 | TC282 | TC283 | TC284 | TC285 | TC286 | TC287 | TC288 | TC289 | TC290 | TC291 | TC292 | TC293 | TC294 | TC295 | TC296 | TC297 | TC298 | TC299 | TC300 | TC301 | TC302 | TC303 | TC304 | TC305 | TC306 | TC307 | TC308 | TC309 | TC310 | TC311 | TC312 | TC313 | TC314 | TC315 | TC316 | TC317 | TC318 | TC319 | TC320 | TC321 | TC322 | TC323 | TC324 | TC325 | TC326 | TC327 | TC328 | TC329 | TC330 | TC331 | TC332 | TC333 | TC334 | TC335 | TC336 | TC337 | TC338 | TC339 | TC340 | TC341 | TC342 | TC343 | TC344 | TC345 | TC346 | TC347 | TC348 | TC349 | TC350 | TC351 | TC352 | TC353 | TC354 | TC355 | TC356 | TC357 | TC358 | TC359 | TC360 | TC361 | TC362 | TC363 | TC364 | TC365 | TC366 | TC367 | TC368 | TC369 | TC370 | TC371 | TC372 | TC373 | TC374 | TC375 | TC376 | TC377 | TC378 | TC379 | TC380 | TC381 | TC382 | TC383 | TC384 | TC385 | TC386 | TC387 | TC388 | TC389 | TC390 | TC391 | TC392 | TC393 | TC394 | TC395 | TC396 | TC397 | TC398 | TC399 | TC400 | TC401 | TC402 | TC403 | TC404 | TC405 | TC406 | TC407 | TC408 | TC409 | TC410 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| khác | TC-0351 | TC-0352 | TC-0353 | TC-0354 | TC-0355 | TC-0356 | TC-0357 | TC-0358 | TC-0359 | TC-0360 | TC-0361 | TC-0362 | TC-0363 | TC-0364 | TC-0365 | TC-0366 | TC-0367 | TC-0368 | TC-0369 | TC-0370 | TC-0371 | TC-0372 | TC-0373 | TC-0374 | TC-0375 | TC-0376 | TC-0377 | TC-0378 | TC-0379 | TC-0380 | TC-0381 | TC-0382 | TC-0383 | TC-0384 | TC-0385 | TC-0386 | TC-0387 | TC-0388 | TC-0389 | TC-0390 | TC-0391 | TC-0392 | TC-0393 | TC-0394 | TC-0395 | TC-0396 | TC-0397 | TC-0398 | TC-0399 | TC-0400 | TC-0401 | TC-0402 | TC-0403 | TC-0404 | TC-0405 | TC-0406 | TC-0407 | TC-0408 | TC-0409 | TC-0410 | TC-0411 | TC-0412 | TC-0413 | TC-0414 | TC-0415 | TC-0416 | TC-0417 | TC-0418 | TC-0419 | TC-0420 | TC-0421 | TC-0422 | TC-0423 | TC-0424 | TC-0425 | TC-0426 | TC-0427 | TC-0428 | TC-0429 | TC-0430 | TC-0431 | TC-0432 | TC-0433 | TC-0434 | TC-0435 | TC-0436 | TC-0437 | TC-0438 | TC-0439 | TC-0440 | TC-0441 | TC-0442 | TC-0443 | TC-0444 | TC-0445 | TC-0446 | TC-0447 | TC-0448 | TC-0449 | TC-0450 | TC-0451 | TC-0452 | TC-0453 | TC-0454 | TC-0455 | TC-0456 | TC-0457 | TC-0458 | TC-0459 | TC-0460 | TC-0461 | TC-0462 | TC-0463 | TC-0464 | TC-0465 | TC-0466 | TC-0467 | TC-0468 | TC-0469 | TC-0470 | TC-0471 | TC-0472 | TC-0473 | TC-0474 | TC-0475 | TC-0476 | TC-0477 | TC-0478 | TC-0479 | TC-0480 | TC-0481 | TC-0482 | TC-0483 | TC-0484 | TC-0485 | TC-0486 | TC-0487 | TC-0488 | TC-0489 | TC-0490 | TC-0491 | TC-0492 | TC-0493 | TC-0494 | TC-0495 | TC-0496 | TC-0497 | TC-0498 | TC-0499 | TC-0500 | TC-0501 | TC-0502 | TC-0503 | TC-0504 | TC-0505 | TC-0506 | TC-0507 | TC-0508 | TC-0509 | TC-0510 | TC-0511 | TC-0512 | TC-0513 | TC-0514 | TC-0515 | TC-0516 | TC-0517 | TC-0518 | TC-0519 | TC-0520 | TC-0521 | TC-0522 | TC-0523 | TC-0524 | TC-0525 | TC-0526 | TC-0527 | TC-0528 | TC-0529 | TC-0530 | TC-0531 | TC-0532 | TC-0533 | TC-0534 | TC-0535 | TC-0536 | TC-0537 | TC-0538 | TC-0539 | TC-0540 | TC-0541 | TC-0542 | TC-0543 | TC-0544 | TC-0545 | TC-0546 | TC-0547 | TC-0548 | TC-0549 | TC-0550 | TC-0551 | TC-0552 | TC-0553 | TC-0554 | TC-0555 | TC-0556 | TC-0557 | TC-0558 | TC-0559 | TC-0560 | TC-0561 | TC-0562 | TC-0563 | TC-0564 | TC-0565 | TC-0566 | TC-0567 | TC-0568 | TC-0569 | TC-0570 | TC-0571 | TC-0572 | TC-0573 | TC-0574 | TC-0575 | TC-0576 | TC-0577 | TC-0578 | TC-0579 | TC-0580 | TC-0581 | TC-0582 | TC-0583 | TC-0584 | TC-0585 | TC-0586 | TC-0587 | TC-0588 | TC-0589 | TC-0590 | TC-0591 | TC-0592 | TC-0593 | TC-0594 | TC-0595 | TC-0596 | TC-0597 | TC-0598 | TC-0599 | TC-0600 | TC-0601 | TC-0602 | TC-0603 | TC-0604 | TC-0605 | TC-0606 | TC-0607 | TC-0608 | TC-0609 | TC-0610 | TC-0611 | TC-0612 | TC-0613 | TC-0614 | TC-0615 | TC-0616 | TC-0617 | TC-0618 | TC-0619 | TC-0620 | TC-0621 | TC-0622 | TC-0623 | TC-0624 | TC-0625 | TC-0626 | TC-0627 | TC-0628 | TC-0629 | TC-0630 | TC-0631 | TC-0632 | TC-0633 | TC-0634 | TC-0635 | TC-0636 | TC-0637 | TC-0638 | TC-0639 | TC-0640 | TC-0641 | TC-0642 | TC-0643 | TC-0644 | TC-0645 | TC-0646 | TC-0647 | TC-0648 | TC-0649 | TC-0650 | TC-0651 | TC-0652 | TC-0653 | TC-0654 | TC-0655 | TC-0656 | TC-0657 | TC-0658 | TC-0659 | TC-0660 | TC-0661 | TC-0662 | TC-0663 | TC-0664 | TC-0665 | TC-0666 | TC-0667 | TC-0668 | TC-0669 | TC-0670 | TC-0671 | TC-0672 | TC-0673 | TC-0674 | TC-0675 | TC-0676 | TC-0677 | TC-0678 | TC-0679 | TC-0680 | TC-0681 | TC-0682 | TC-0683 | TC-0684 | TC-0685 | TC-0686 | TC-0687 | TC-0688 | TC-0689 | TC-0690 | TC-0691 | TC-0692 | TC-0693 | TC-0694 | TC-0695 | TC-0696 | TC-0697 | TC-0698 | TC-0699 | TC-0700 | TC-0701 | TC-0702 | TC-0703 | TC-0704 | TC-0705 | TC-0706 | TC-0707 | TC-0708 | TC-0709 | TC-0710 | TC-0711 | TC-0712 | TC-0713 | TC-0714 | TC-0715 | TC-0716 | TC-0717 | TC-0718 | TC-0719 | TC-0720 | TC-0721 | TC-0722 | TC-0723 | TC-0724 | TC-0725 | TC-0726 | TC-0727 | TC-0728 | TC-0729 | TC-0730 | TC-0731 | TC-0732 | TC-0733 | TC-0734 | TC-0735 | TC-0736 | TC-0737 | TC-0738 | TC-0739 | TC-0740 | TC-0741 | TC-0742 | TC-0743 | TC-0744 | TC-0745 | TC-0746 | TC-0747 | TC-0748 | TC-0749 | TC-0750 | TC-0751 | TC-0752 | TC-0753 | TC-0754 | TC-0755 | TC-0756 | TC-0757 | TC-0758 | TC-0759 | TC-0760 |

Cột TC1..TC10 theo đúng thứ tự khai báo trong `qc-criteria/e-kits.mjs`.

Mẫu 10 tiêu chí của một kit (chi tiết đầy đủ nằm trong tệp nguồn):

| Mã | Mức | Nội dung | Kiểu | Tham chiếu |
|---|---|---|---|---|
| TC-0351 | P0 | Kit farm: catalog khai đủ trường bắt buộc | cli | `sokinl-ai/app/kits.mjs` |
| TC-0352 | P0 | Kit farm: buildKitStyles trả style id dạng farm--style-<short> | cli | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0353 | P0 | Kit farm: buildKitPlaybooks trả playbook id dạng farm--pb-<short> | cli | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0354 | P0 | Kit farm: resolveStyleById trả style thuộc kit này, không rơi về kit khác | cli | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0355 | P0 | Kit farm: G3 có video mẫu mp4 và qc.json cùng nhánh | cli | `tools/kit-gate/theme-gate.mjs` |
| TC-0361 | P0 | Kit tech: catalog khai đủ trường bắt buộc | cli | `sokinl-ai/app/kits.mjs` |
| TC-0362 | P0 | Kit tech: buildKitStyles trả style id dạng tech--style-<short> | cli | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0363 | P0 | Kit tech: buildKitPlaybooks trả playbook id dạng tech--pb-<short> | cli | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0364 | P0 | Kit tech: resolveStyleById trả style thuộc kit này, không rơi về kit khác | cli | `sokinl-ai/app/tools/kit-playbooks-styles.mjs` |
| TC-0365 | P0 | Kit tech: G3 có video mẫu mp4 và qc.json cùng nhánh | cli | `tools/kit-gate/theme-gate.mjs` |

### Nhóm F — Pipeline & Render (90 tiêu chí)

| Mã | Mức | Nội dung | Kiểu | Tham chiếu |
|---|---|---|---|---|
| TC-0761 | P0 | Preflight CLI chạy trọn bộ kiểm tra môi trường và thoát 0 | cli | `sokinl-ai/app/preflight.mjs` |
| TC-0762 | P0 | Preflight khai đủ danh sách kiểm tra từ node tới keys | file | `sokinl-ai/app/preflight.mjs` |
| TC-0763 | P0 | Preflight gọi trong process trả ok true khi môi trường đạt | node | `sokinl-ai/app/preflight.mjs` |
| TC-0771 | P0 | Bộ test ống dựng nháp pipeline upgrade chạy xanh toàn bộ | test | `sokinl-ai/app/tools/test-pipeline-upgrade.mjs` |
| TC-0772 | P0 | simple-draft CLI dựng được script và storyboard trong thư mục tạm | compose | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0773 | P0 | validateHookBait nhận câu mồi có tín hiệu đắt giá | node | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0781 | P0 | Server có route POST refine-script cho project | file | `sokinl-ai/app/server.mjs` |
| TC-0782 | P0 | Refine-script trả 400 khi kịch bản chưa có cảnh nào | file | `sokinl-ai/app/server.mjs` |
| TC-0783 | P0 | Bộ lọc câu thoại bỏ ghi chú trong ngoặc tròn và ngoặc vuông | node | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0789 | P0 | Bộ test job-journal xanh toàn bộ | test | `sokinl-ai/app/job-journal.test.mjs` |
| TC-0790 | P0 | Journal lưu đọc vòng đúng và chỉ giữ trường cho phép | cli | `sokinl-ai/app/job-journal.mjs` |
| TC-0791 | P0 | Journal recover chuyển job running và queued thành interrupted | cli | `sokinl-ai/app/job-journal.mjs` |
| TC-0792 | P0 | Journal ghi log riêng và xoay vòng khi vượt 2 MB | cli | `sokinl-ai/app/job-journal.mjs` |
| TC-0800 | P0 | Bộ test jobs xanh toàn bộ | test | `sokinl-ai/app/jobs.test.mjs` |
| TC-0801 | P0 | Job runner chặn job thứ hai cùng project bằng mã 409 | cli | `sokinl-ai/app/jobs.mjs` |
| TC-0802 | P0 | Huỷ job dừng cả nhóm tiến trình con bằng SIGTERM | file | `sokinl-ai/app/jobs.mjs` |
| TC-0803 | P0 | Watchdog bước chạy quá hạn báo lỗi timeout riêng | file | `sokinl-ai/app/jobs.mjs` |
| TC-0811 | P0 | Job runner nạp lại job dở từ journal thành interrupted khi khởi động | cli | `sokinl-ai/app/jobs.mjs` |
| TC-0812 | P0 | Recover đánh dấu interrupted cho job chưa xong | file | `sokinl-ai/app/job-journal.mjs` |
| TC-0813 | P0 | Recover ghi lý do khôi phục là server restart | file | `sokinl-ai/app/job-journal.mjs` |
| TC-0819 | P0 | Giữ rồi nhả lock hyperframes không để lại tệp lock | cli | `sokinl-ai/app/jobs.mjs` |
| TC-0820 | P0 | Lock của tiến trình đã chết được thu hồi ngay | cli | `sokinl-ai/app/jobs.mjs` |
| TC-0821 | P0 | Lock cũ quá hạn stale được thu hồi thay vì chờ vô hạn | cli | `sokinl-ai/app/jobs.mjs` |
| TC-0822 | P0 | Lock mở độc quyền bằng cờ wx để hai tiến trình không cùng vào | file | `sokinl-ai/app/jobs.mjs` |
| TC-0827 | P0 | gsap-gate chế độ strict trên engine studio trả về 0 lỗi | cli | `tools/gsap-gate/check.mjs` |
| TC-0828 | P0 | gsap-gate báo cáo JSON của engine studio có errors bằng 0 | cli | `tools/gsap-gate/check.mjs` |
| TC-0834 | P0 | power-gate trên gốc workspace kết luận PASS và thoát 0 | cli | `tools/power-gate.mjs` |
| TC-0835 | P0 | Báo cáo JSON của power-gate có ok true và không còn vấn đề | cli | `tools/power-gate.mjs` |
| TC-0840 | P0 | error-map phân loại đúng cả 18 mã và bảng mẫu không lệch | cli | `sokinl-ai/app/error-map.mjs` |
| TC-0841 | P0 | Bộ test error-map xanh toàn bộ | test | `sokinl-ai/app/error-map.test.mjs` |
| TC-0764 | P1 | API preflight trả ok true khi studio đang chạy | http | `sokinl-ai/app/server.mjs` |
| TC-0765 | P1 | envFor bơm model Cloud DeepSeek V4.1 Flash cho tiến trình con | file | `sokinl-ai/app/preflight.mjs` |
| TC-0766 | P1 | Preflight đọc CMD_API_KEY từ tệp .agents/state/cmdcode.env | file | `sokinl-ai/app/preflight.mjs` |
| TC-0767 | P1 | Preflight chỉ đạt khi mọi check bắt buộc ok, optional và keys được bỏ qua | file | `sokinl-ai/app/preflight.mjs` |
| TC-0768 | P1 | Preflight có gợi ý cài ImageMagick khi thiếu magick | file | `sokinl-ai/app/preflight.mjs` |
| TC-0774 | P1 | planShortform chia đúng 14, 18, 21 cảnh cho 60, 75, 90 giây | cli | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0775 | P1 | cleanSpokenLine đổi số điện thoại sang chữ để TTS đọc đúng | node | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0776 | P1 | Draft ghi kèm hook-variants, quality và facts cho người soát | file | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0777 | P1 | Prompt draft cấm bịa thêm số liệu ngoài đề bài | file | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0778 | P1 | Prompt draft shortform có luật hook 30 phần trăm | file | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0784 | P1 | Prompt refine-script buộc mỗi câu thoại không quá 12 từ | file | `sokinl-ai/app/server.mjs` |
| TC-0785 | P1 | Prompt refine-script dặn đổi số điện thoại thành chữ khẩu ngữ | file | `sokinl-ai/app/server.mjs` |
| TC-0786 | P1 | Refine-script rơi về bộ lọc local khi LLM lỗi | file | `sokinl-ai/app/server.mjs` |
| TC-0787 | P1 | Giao diện simple gọi route refine-script sau khi sửa kịch bản | file | `sokinl-ai/web/simple.js` |
| TC-0788 | P1 | Phản hồi refine-script nói rõ số cảnh đổi và engine đã dùng | file | `sokinl-ai/app/server.mjs` |
| TC-0793 | P1 | Journal prune xoá tệp cũ hơn số ngày giữ | cli | `sokinl-ai/app/job-journal.mjs` |
| TC-0794 | P1 | Journal ghi tệp tạm rồi đổi tên để không đọc phải tệp dở | file | `sokinl-ai/app/job-journal.mjs` |
| TC-0795 | P1 | Journal bỏ qua tệp JSON hỏng mà không ném lỗi | file | `sokinl-ai/app/job-journal.mjs` |
| TC-0796 | P1 | Journal chỉ lưu ba trường id, label, state của từng bước | file | `sokinl-ai/app/job-journal.mjs` |
| TC-0797 | P1 | Journal đồng bộ ghi chú note vào meta khi lưu | file | `sokinl-ai/app/job-journal.mjs` |
| TC-0804 | P1 | Bước mềm lỗi giữ trạng thái warn thay vì báo done | file | `sokinl-ai/app/jobs.mjs` |
| TC-0805 | P1 | Job lưu error dạng chuỗi, errorCode riêng và explain tiếng Việt | file | `sokinl-ai/app/jobs.mjs` |
| TC-0806 | P1 | Nhật ký job trong RAM giới hạn 4000 dòng | file | `sokinl-ai/app/jobs.mjs` |
| TC-0807 | P1 | Bước mở trình duyệt được thử lại hai lần trước khi bỏ | file | `sokinl-ai/app/jobs.mjs` |
| TC-0808 | P1 | Job xong dò tệp đầu ra master 9x16 trước khi báo hoàn tất | file | `sokinl-ai/app/jobs.mjs` |
| TC-0814 | P1 | Chạy tiếp bỏ qua bước đã done và có cờ skipped | file | `sokinl-ai/app/jobs.mjs` |
| TC-0815 | P1 | Tạo job nhận skipStepIds để resume có chọn lọc | file | `sokinl-ai/app/jobs.mjs` |
| TC-0816 | P1 | API current-job trả job null khi project không chạy gì | http | `sokinl-ai/app/server.mjs` |
| TC-0823 | P1 | Thông điệp hết giờ chờ lock khớp bảng error-map | compose | `sokinl-ai/app/jobs.mjs` |
| TC-0824 | P1 | Trước mỗi bước job gỡ lock voice của tiến trình đã chết | file | `sokinl-ai/app/jobs.mjs` |
| TC-0825 | P1 | Nhả lock đóng file descriptor rồi xoá tệp lock | file | `sokinl-ai/app/jobs.mjs` |
| TC-0829 | P1 | Bộ tự kiểm gsap-gate đạt 16 trên 16 phép thử | cli | `tools/gsap-gate/self-test.mjs` |
| TC-0830 | P1 | gsap-gate có baseline để chỉ chặn vi phạm mới | file | `tools/gsap-gate/baseline.json` |
| TC-0831 | P1 | gsap-gate bỏ qua script CLI shebang và bundle đã minify | file | `tools/gsap-gate/check.mjs` |
| TC-0836 | P1 | Số lỗi GSAP trong báo cáo power-gate khớp gsap-gate đo thật | cli | `tools/power-gate.mjs` |
| TC-0837 | P1 | power-gate nhận diện MotionTiers và Three.js trong dự án | file | `tools/power-gate.mjs` |
| TC-0842 | P1 | Mã disk_full thắng mã oom khi log có cả hai tín hiệu | cli | `sokinl-ai/app/error-map.mjs` |
| TC-0843 | P1 | Mọi hành động gợi ý đều nằm trong danh sách cho phép | cli | `sokinl-ai/app/error-map.mjs` |
| TC-0844 | P1 | Lỗi không nhận dạng được vẫn có tiêu đề, mô tả và hành động | cli | `sokinl-ai/app/error-map.mjs` |
| TC-0845 | P1 | error-map đọc được logTail và object job làm đầu vào | cli | `sokinl-ai/app/error-map.mjs` |
| TC-0846 | P1 | Bảng lỗi không dùng emoji hay thẻ HTML trong tiêu đề và mô tả | cli | `sokinl-ai/app/error-map.mjs` |
| TC-0847 | P1 | error-map có mã no_artifact cho trường hợp xong mà thiếu video | file | `sokinl-ai/app/error-map.mjs` |
| TC-0769 | P2 | Preflight gợi ý warm cache HyperFrames đúng phiên bản 0.8.75 | file | `sokinl-ai/app/preflight.mjs` |
| TC-0770 | P2 | Preflight CLI thoát mã 1 khi môi trường chưa đạt để cổng CI chặn | file | `sokinl-ai/app/preflight.mjs` |
| TC-0779 | P2 | Draft tự dò cấu hình Cloud LLM trước khi gọi máy chủ ngoài | file | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0780 | P2 | Draft có cờ DRAFT_LLM_DISABLE để chạy đường tất định khi test | file | `sokinl-ai/app/tools/simple-draft.mjs` |
| TC-0798 | P2 | Journal list tôn trọng limit và xếp job mới nhất trước | cli | `sokinl-ai/app/job-journal.mjs` |
| TC-0799 | P2 | Journal prune mặc định giữ 14 ngày | file | `sokinl-ai/app/job-journal.mjs` |
| TC-0809 | P2 | Job xin slot từ scheduler theo nhóm heavy hoặc light | file | `sokinl-ai/app/jobs.mjs` |
| TC-0810 | P2 | Job giữ tối đa 200 job gần nhất trong RAM | file | `sokinl-ai/app/jobs.mjs` |
| TC-0817 | P2 | Recover dọn tiến trình mồ côi theo pgid trước khi đánh dấu dở | file | `sokinl-ai/app/job-journal.mjs` |
| TC-0818 | P2 | Job khôi phục được báo done để giao diện cập nhật lại | file | `sokinl-ai/app/jobs.mjs` |
| TC-0826 | P2 | Ngưỡng lock stale đặt 25 phút để không thu hồi oan render dài | file | `sokinl-ai/app/jobs.mjs` |
| TC-0832 | P2 | gsap-gate hướng dẫn ghi baseline trong README | file | `tools/gsap-gate/README.md` |
| TC-0833 | P2 | gsap-gate strict trên thư mục web studio cũng 0 lỗi | cli | `tools/gsap-gate/check.mjs` |
| TC-0838 | P2 | power-gate chế độ prescribe gọi bộ định tuyến skill | file | `tools/power-gate.mjs` |
| TC-0839 | P2 | power-gate kiểm kê tháng gọi registry tool và theme-gate | file | `tools/power-gate.mjs` |
| TC-0848 | P2 | Danh sách hành động cho phép có nhóm giải phóng dung lượng | file | `sokinl-ai/app/error-map.mjs` |
| TC-0849 | P2 | error-map xuất mặc định hàm explainError cho nơi khác dùng | file | `sokinl-ai/app/error-map.mjs` |
| TC-0850 | P2 | error-map có mã low_ram cho hàng đợi thiếu RAM | file | `sokinl-ai/app/error-map.mjs` |

### Nhóm G — Web / UI / A11y (80 tiêu chí)

| Mã | Mức | Nội dung | Kiểu | Tham chiếu |
|---|---|---|---|---|
| TC-0851 | P0 | impeccable check sokinl-ai web kết luận PASS không lỗi a11y | cli | `tools/impeccable-agent.sh` |
| TC-0852 | P0 | cầu impeccable giữ bộ lọc cứng cỡ chữ và tương phản | file | `tools/impeccable-agent.sh` |
| TC-0853 | P0 | báo cáo contrast không còn kit STYLE-BROKEN | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0854 | P0 | báo cáo pixel không còn kit NO-EFFECT | node | `sokinl-ai/docs/KIT-STYLE-PIXELS.json` |
| TC-0855 | P0 | health của studio trả 200 với ok true | http | `sokinl-ai/app/server.mjs` |
| TC-0856 | P0 | trang chủ studio trả HTML của SoKinL Studio | http | `sokinl-ai/web/studio-3d-live.html` |
| TC-0857 | P0 | trang index.html trả HTML có form intake | http | `sokinl-ai/web/index.html` |
| TC-0858 | P0 | trang index.html có form intake id start-form | file | `sokinl-ai/web/index.html` |
| TC-0859 | P0 | studio intake có ô mô tả id say và nút tạo id go | compose | `sokinl-ai/web/studio-3d-live.js` |
| TC-0860 | P0 | trang index.html khai báo lang vi và viewport responsive | compose | `sokinl-ai/web/index.html` |
| TC-0861 | P0 | trang studio khai báo lang vi và viewport phủ tai thỏ | compose | `sokinl-ai/web/studio-3d-live.html` |
| TC-0862 | P0 | manifest.json tải được với ít nhất hai icon | http | `sokinl-ai/web/manifest.json` |
| TC-0863 | P0 | simple.css của trang index tải được | http | `sokinl-ai/web/simple.css` |
| TC-0864 | P0 | studio-3d-live.js của studio tải được | http | `sokinl-ai/web/studio-3d-live.js` |
| TC-0865 | P0 | studio-3d-live.css của studio tải được | http | `sokinl-ai/web/studio-3d-live.css` |
| TC-0866 | P0 | PRODUCT.md có schema impeccable để nạp ngữ cảnh thiết kế | file | `sokinl-ai/PRODUCT.md` |
| TC-0867 | P1 | báo cáo contrast ghi nhận 79 kit PASS | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0868 | P1 | báo cáo contrast ghi nhận 12 kit STYLE-BROKEN | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0869 | P1 | báo cáo contrast ghi nhận 3 kit vốn đã hỏng trước khi áp style | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0870 | P1 | báo cáo contrast ghi nhận 39 vi phạm tương phản chữ | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0871 | P1 | báo cáo contrast phủ 104 dòng đo của hai style | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0872 | P1 | báo cáo contrast đo đúng 52 kit khác nhau trên hai style | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0873 | P1 | báo cáo contrast dùng ngưỡng WCAG 4.5 và 3 | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0874 | P1 | báo cáo contrast đo trên cặp style midnight-launch và mono-changelog | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0875 | P1 | báo cáo contrast không có kit biến mất hay surface kẹt | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0876 | P1 | báo cáo contrast còn trong hạn cache 24 giờ | node | `sokinl-ai/docs/KIT-STYLE-CONTRAST.json` |
| TC-0877 | P1 | báo cáo pixel phủ đủ 52 kit | node | `sokinl-ai/docs/KIT-STYLE-PIXELS.json` |
| TC-0878 | P1 | báo cáo pixel ghi nhận 49 kit PASS | node | `sokinl-ai/docs/KIT-STYLE-PIXELS.json` |
| TC-0879 | P1 | báo cáo pixel ghi nhận 3 kit NO-EFFECT | node | `sokinl-ai/docs/KIT-STYLE-PIXELS.json` |
| TC-0880 | P1 | báo cáo pixel khớp số kit PASS thật trong danh sách | node | `sokinl-ai/docs/KIT-STYLE-PIXELS.json` |
| TC-0881 | P1 | báo cáo pixel đo 52 kit không trùng tên | node | `sokinl-ai/docs/KIT-STYLE-PIXELS.json` |
| TC-0882 | P1 | mỗi kit trong báo cáo pixel có lý do kết luận | node | `sokinl-ai/docs/KIT-STYLE-PIXELS.json` |
| TC-0883 | P1 | báo cáo pixel còn trong hạn cache 24 giờ | node | `sokinl-ai/docs/KIT-STYLE-PIXELS.json` |
| TC-0884 | P1 | detector impeccable in ra số findings để chấm | cli | `tools/impeccable-agent.sh` |
| TC-0885 | P1 | cầu impeccable gọi detect ở chế độ JSON | file | `tools/impeccable-agent.sh` |
| TC-0886 | P1 | trang index.html có textarea mô tả id prompt | file | `sokinl-ai/web/index.html` |
| TC-0887 | P1 | trang index.html có nút gửi id start-btn | file | `sokinl-ai/web/index.html` |
| TC-0888 | P1 | trang index.html có meta description | file | `sokinl-ai/web/index.html` |
| TC-0889 | P1 | trang index.html có label gắn với ô nhập | file | `sokinl-ai/web/index.html` |
| TC-0890 | P1 | ô chọn tệp của index có role button, tabindex và nhãn | compose | `sokinl-ai/web/index.html` |
| TC-0891 | P1 | trang index.html có mười nhãn aria-label | file | `sokinl-ai/web/index.html` |
| TC-0892 | P1 | studio intake có nút build id wsBuild | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0893 | P1 | studio js có nhãn aria-label cho nút và ô nhập | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0894 | P1 | studio js có vùng thông báo aria-live | file | `sokinl-ai/web/studio-3d-live.js` |
| TC-0895 | P1 | studio html khai báo manifest, icon apple và theme-color | compose | `sokinl-ai/web/studio-3d-live.html` |
| TC-0896 | P1 | trang index không tràn ngang ở bề rộng 360 | node | `sokinl-ai/web/index.html` |
| TC-0897 | P1 | trang index không tràn ngang ở bề rộng 768 | node | `sokinl-ai/web/index.html` |
| TC-0898 | P1 | trang index không tràn ngang ở bề rộng 1440 | node | `sokinl-ai/web/index.html` |
| TC-0899 | P1 | trang studio không tràn ngang ở bề rộng 360 | node | `sokinl-ai/web/studio-3d-live.html` |
| TC-0900 | P1 | trang studio không tràn ngang ở bề rộng 768 | node | `sokinl-ai/web/studio-3d-live.html` |
| TC-0901 | P1 | trang studio không tràn ngang ở bề rộng 1440 | node | `sokinl-ai/web/studio-3d-live.html` |
| TC-0902 | P1 | icon 192 của PWA tải được | http | `sokinl-ai/web/icon-192.png` |
| TC-0903 | P1 | icon 512 của PWA tải được | http | `sokinl-ai/web/icon-512.png` |
| TC-0904 | P1 | manifest khai báo start_url gốc | http | `sokinl-ai/web/manifest.json` |
| TC-0905 | P1 | manifest chạy chế độ standalone | http | `sokinl-ai/web/manifest.json` |
| TC-0906 | P1 | manifest khai báo ngôn ngữ vi | http | `sokinl-ai/web/manifest.json` |
| TC-0907 | P1 | service worker khai báo skipWaiting | file | `sokinl-ai/web/sw.js` |
| TC-0908 | P1 | simple.js của trang index tải được | http | `sokinl-ai/web/simple.js` |
| TC-0909 | P1 | studio css có kiểu focus-visible cho bàn phím | file | `sokinl-ai/web/studio-3d-live.css` |
| TC-0910 | P1 | simple css có kiểu focus-visible cho bàn phím | file | `sokinl-ai/web/simple.css` |
| TC-0911 | P2 | studio html khai báo color-scheme sáng tối | file | `sokinl-ai/web/studio-3d-live.html` |
| TC-0912 | P2 | studio html khai báo mobile-web-app-capable | file | `sokinl-ai/web/studio-3d-live.html` |
| TC-0913 | P2 | studio html có canonical trỏ studio.kimminso.com | file | `sokinl-ai/web/studio-3d-live.html` |
| TC-0914 | P2 | trang index có main làm landmark | file | `sokinl-ai/web/index.html` |
| TC-0915 | P2 | trang studio có main làm landmark | file | `sokinl-ai/web/studio-3d-live.html` |
| TC-0916 | P2 | trang index có tiêu đề title không rỗng | file | `sokinl-ai/web/index.html` |
| TC-0917 | P2 | trang studio có tiêu đề title không rỗng | file | `sokinl-ai/web/studio-3d-live.html` |
| TC-0918 | P2 | trang index không dùng onclick nội tuyến | file | `sokinl-ai/web/index.html` |
| TC-0919 | P2 | ảnh duy nhất của trang index có alt | file | `sokinl-ai/web/index.html` |
| TC-0920 | P2 | simple css có media query theo min-width | file | `sokinl-ai/web/simple.css` |
| TC-0921 | P2 | studio css có media query theo min-width | file | `sokinl-ai/web/studio-3d-live.css` |
| TC-0922 | P2 | simple css cho dải chip cuộn ngang trên máy nhỏ | file | `sokinl-ai/web/simple.css` |
| TC-0923 | P2 | studio css cho dải gợi ý cuộn ngang trên máy nhỏ | file | `sokinl-ai/web/studio-3d-live.css` |
| TC-0924 | P2 | thanh điều hướng của index có nhãn tiếng Việt | file | `sokinl-ai/web/index.html` |
| TC-0925 | P2 | manifest khai báo hướng màn hình any cho thiết bị xoay | http | `sokinl-ai/web/manifest.json` |
| TC-0926 | P2 | trang advanced.html tải được | http | `sokinl-ai/web/advanced.html` |
| TC-0927 | P2 | trang map-video.html tải được | http | `sokinl-ai/web/map-video.html` |
| TC-0928 | P2 | route lạ trả 404 chứ không trả 200 giả | http | `sokinl-ai/app/server.mjs` |
| TC-0929 | P2 | PRODUCT.md nêu nền tảng web | file | `sokinl-ai/PRODUCT.md` |
| TC-0930 | P2 | apple-create css có kiểu focus-visible cho bàn phím | file | `sokinl-ai/web/apple-create.css` |

### Nhóm H — Ops / Live / Security (70 tiêu chí)

| Mã | Mức | Nội dung | Kiểu | Tham chiếu |
|---|---|---|---|---|
| TC-0931 | P0 | /health trả HTTP 200 khi studio đang chạy | http | `sokinl-ai/app/server.mjs` |
| TC-0933 | P0 | /health trả body ok:true để máy đọc được | http | `sokinl-ai/app/server.mjs` |
| TC-0937 | P0 | Passcode không xuất hiện trong response công khai | cli | `sokinl-ai/app/access.mjs` |
| TC-0938 | P0 | Tunnel cloudflared tên sokinl-ai đang chạy | cli | `sokinl-ai/LIVE-URLS.txt` |
| TC-0939 | P0 | config.yml đưa studio.kimminso.com về 127.0.0.1:4317 | cli | `sokinl-ai/LIVE-URLS.txt` |
| TC-0945 | P0 | LIVE-URLS.txt ghi đúng tên miền studio.kimminso.com | file | `sokinl-ai/LIVE-URLS.txt` |
| TC-0948 | P0 | File .access-token có quyền 600 | cli | `sokinl-ai/.access-token` |
| TC-0949 | P0 | File .access-token không bị git theo dõi | cli | `sokinl-ai/.access-token` |
| TC-0952 | P0 | server.mjs không nội suy giá trị token vào log | cli | `sokinl-ai/app/server.mjs` |
| TC-0960 | P0 | Log vận hành không chứa API key hay bearer token | cli | `tools/itops/audit.mjs` |
| TC-0962 | P0 | rate-limit.mjs export hàm createRateLimiter | file | `sokinl-ai/app/rate-limit.mjs` |
| TC-0967 | P0 | Bộ test p0-guards về rate limit chạy PASS | test | `sokinl-ai/app/p0-guards.test.mjs` |
| TC-0970 | P0 | Có bản backup mới nhất trong vòng 24 giờ | cli | `tools/itops/backup.sh` |
| TC-0971 | P0 | backup.sh loại trừ file passcode khỏi gói nén | file | `tools/itops/backup.sh` |
| TC-0990 | P0 | server.mjs chặn đọc file ngoài thư mục web | file | `sokinl-ai/app/server.mjs` |
| TC-0932 | P1 | /api/health trả HTTP 200 cho probe tự động | http | `sokinl-ai/app/server.mjs` |
| TC-0934 | P1 | /health trả JSON parse được và có trường version | cli | `sokinl-ai/app/server.mjs` |
| TC-0940 | P1 | config.yml có hostname editor.kimminso.com | cli | `sokinl-ai/LIVE-URLS.txt` |
| TC-0941 | P1 | config.yml có nhánh dự phòng http_status 404 | cli | `sokinl-ai/LIVE-URLS.txt` |
| TC-0942 | P1 | config.yml khai tunnel dạng UUID định danh | cli | `sokinl-ai/LIVE-URLS.txt` |
| TC-0946 | P1 | LIVE-URLS.txt ghi địa chỉ local 127.0.0.1:4317 | file | `sokinl-ai/LIVE-URLS.txt` |
| TC-0947 | P1 | LIVE-URLS.txt nêu rõ tunnel Cloudflare | file | `sokinl-ai/LIVE-URLS.txt` |
| TC-0950 | P1 | File .access-token có nội dung đã cấu hình | cli | `sokinl-ai/.access-token` |
| TC-0951 | P1 | .gitignore chặn file passcode .access-token | file | `.gitignore` |
| TC-0953 | P1 | LIVE-URLS.txt không chứa passcode hay token | file | `sokinl-ai/LIVE-URLS.txt` |
| TC-0954 | P1 | Chứng thư cert.pem của cloudflared có quyền 600 | cli | `sokinl-ai/GO-LIVE.md` |
| TC-0955 | P1 | File credentials các tunnel không cho group và world đọc | cli | `sokinl-ai/GO-LIVE.md` |
| TC-0957 | P1 | Không có file .env nào bị git theo dõi | cli | `.gitignore` |
| TC-0958 | P1 | Không có file khoá .pem hay .key bị git theo dõi | cli | `.gitignore` |
| TC-0961 | P1 | access.mjs so sánh passcode bằng timingSafeEqual | file | `sokinl-ai/app/access.mjs` |
| TC-0963 | P1 | clientIp ưu tiên header cf-connecting-ip | file | `sokinl-ai/app/rate-limit.mjs` |
| TC-0965 | P1 | Hạn mức tính theo từng IP, không chặn oan IP khác | cli | `sokinl-ai/app/rate-limit.mjs` |
| TC-0966 | P1 | rate-limit.mjs có trần maxKeys chống phình bộ nhớ | file | `sokinl-ai/app/rate-limit.mjs` |
| TC-0968 | P1 | server.mjs trả 429 kèm header Retry-After | file | `sokinl-ai/app/server.mjs` |
| TC-0972 | P1 | Bản backup mới nhất có manifest.txt | cli | `tools/itops/backup.sh` |
| TC-0973 | P1 | Bản backup mới nhất có sha256.txt đúng định dạng | cli | `tools/itops/backup.sh` |
| TC-0974 | P1 | backup.sh có chế độ kiểm thử khôi phục | file | `tools/itops/backup.sh` |
| TC-0975 | P1 | backup.sh quét bí mật khi kiểm thử khôi phục | file | `tools/itops/backup.sh` |
| TC-0976 | P1 | backup.sh bật set -euo pipefail | file | `tools/itops/backup.sh` |
| TC-0978 | P1 | backup.sh qua được kiểm tra cú pháp bash | cli | `tools/itops/backup.sh` |
| TC-0982 | P1 | health.mjs gọi endpoint /api/health | file | `tools/itops/health.mjs` |
| TC-0983 | P1 | health.mjs kiểm tra tiến trình tunnel | file | `tools/itops/health.mjs` |
| TC-0985 | P1 | Trạng thái SRE được cập nhật trong 30 phút | cli | `tools/itops/health.mjs` |
| TC-0986 | P1 | LaunchAgent sre-daemon đã được nạp | cli | `tools/itops/health.mjs` |
| TC-0987 | P1 | test-itops.sh qua được kiểm tra cú pháp bash | cli | `tools/itops/test-itops.sh` |
| TC-0991 | P1 | server.mjs mặc định chỉ nghe 127.0.0.1 | file | `sokinl-ai/app/server.mjs` |
| TC-0992 | P1 | server.mjs không bind địa chỉ 0.0.0.0 | file | `sokinl-ai/app/server.mjs` |
| TC-0993 | P1 | server.mjs qua kiểm tra cú pháp node | cli | `sokinl-ai/app/server.mjs` |
| TC-0994 | P1 | access.mjs qua kiểm tra cú pháp node | cli | `sokinl-ai/app/access.mjs` |
| TC-0995 | P1 | rate-limit.mjs qua kiểm tra cú pháp node | cli | `sokinl-ai/app/rate-limit.mjs` |
| TC-0996 | P1 | health.mjs qua kiểm tra cú pháp node | cli | `tools/itops/health.mjs` |
| TC-0997 | P1 | audit.mjs qua kiểm tra cú pháp node | cli | `tools/itops/audit.mjs` |
| TC-0998 | P1 | resource-guard.mjs qua kiểm tra cú pháp node | cli | `sokinl-ai/app/resource-guard.mjs` |
| TC-1000 | P1 | Phần lớn tiêu chí nhóm H chấm được khi offline | cli | `sokinl-ai/app/tools/qc-criteria/h-ops.mjs` |
| TC-0935 | P2 | /health không lộ stack trace hay đường dẫn node_modules | cli | `sokinl-ai/app/server.mjs` |
| TC-0936 | P2 | /health không lộ đường dẫn tuyệt đối của máy chủ | cli | `sokinl-ai/app/server.mjs` |
| TC-0943 | P2 | config.yml chỉ có service cổng 4317 hoặc http_status | cli | `sokinl-ai/LIVE-URLS.txt` |
| TC-0944 | P2 | config.yml không cho group và world ghi | cli | `sokinl-ai/GO-LIVE.md` |
| TC-0956 | P2 | .gitignore chặn file biến môi trường .env | file | `.gitignore` |
| TC-0959 | P2 | MODEL-ROUTING.md không chứa API key dạng plaintext | file | `.agents/MODEL-ROUTING.md` |
| TC-0964 | P2 | clientIp có fallback x-forwarded-for | file | `sokinl-ai/app/rate-limit.mjs` |
| TC-0969 | P2 | rate-limit.mjs thuần Node, không import fs hay net | file | `sokinl-ai/app/rate-limit.mjs` |
| TC-0977 | P2 | backup.sh có vòng xoay bản backup cũ | file | `tools/itops/backup.sh` |
| TC-0979 | P2 | backup-to-drive.sh đối chiếu sha256 giữa máy và Drive | file | `tools/backup-to-drive.sh` |
| TC-0980 | P2 | audit.mjs nối chuỗi hash bằng prev_hash | file | `tools/itops/audit.mjs` |
| TC-0981 | P2 | audit.mjs export hàm verifyAuditLog | file | `tools/itops/audit.mjs` |
| TC-0984 | P2 | health.mjs ghi thời điểm tạo báo cáo | file | `tools/itops/health.mjs` |
| TC-0988 | P2 | Hộp thư bàn giao SRE cho DSH tồn tại | file | `tools/itops/health.mjs` |
| TC-0989 | P2 | env-doctor.sh có quyền thực thi | cli | `tools/env-doctor.sh` |
| TC-0999 | P2 | daily-brief.mjs qua kiểm tra cú pháp node | cli | `tools/itops/daily-brief.mjs` |

## IV. Biên bản Nghiệm thu (do máy sinh)

<!-- QC:SIGN-OFF:BEGIN -->

## IV. Biên bản Nghiệm thu (Sign-off Scorecard)

Khối này do máy sinh từ `sokinl-ai/data/qc-signoff.json`. Sửa tay sẽ bị ghi đè.

| Hạng mục | Giá trị |
|---|---|
| Thời điểm chạy | 2026-11-08T11:52:48.307Z |
| Chế độ | mặc định (dùng cache có dấu thời điểm) |
| Git HEAD | `40d4ab5` |
| Điểm | **936 / 1000** |
| PASS / FAIL / N/A | 936 / 64 / 0 |
| N/A đã duyệt | không có |
| P0 fail | 31 |
| Ngưỡng | ≥ 985 điểm và 0 P0 fail |
| **KẾT LUẬN** | **KHÔNG ĐẠT** |

| Nhóm | PASS | FAIL | N/A |
|---|---|---|---|
| A | 85 | 5 | 0 |
| B | 82 | 8 | 0 |
| C | 66 | 4 | 0 |
| D | 98 | 2 | 0 |
| E | 373 | 37 | 0 |
| F | 89 | 1 | 0 |
| G | 77 | 3 | 0 |
| H | 66 | 4 | 0 |

### Tiêu chí FAIL (64)

- `TC-0023` (P2) purge thiếu workspaceDir trả ok false có kiểm soát thay vì ném TypeError ra ngoài — bằng chứng: purge ném TypeError: The "path" argument must be of type string. Received undefined khi thiếu workspaceDir, cần trả ok false
- `TC-0077` (P2) GET /api/vault/export của project không tồn tại trả 404 thay vì 500 kèm stack — bằng chứng: GET http://127.0.0.1:4317/api/vault/export/qc1000-khong-ton-tai.zip -> 500: status 500 != 404
- `TC-0083` (P1) thư mục /tmp của máy chủ không còn gói zip qc1000 sót lại quá 10 phút từ lần xuất vault trước — bằng chứng: /tmp còn 2 gói zip qc1000 bị bỏ quên: qc1000-b-import-fixture.sokinl-project.zip, qc1000-kiem-tra-mcp-tool-call-5tpc.sokinl-project.zip
- `TC-0084` (P2) route GET /api/vault/export gửi đúng gói zip và không để lại gói tạm trong /tmp sau khi response xong — bằng chứng: route export gửi xong vẫn còn qc1000-export-route.sokinl-project.zip (4 KB) trên /tmp của Mac mini
- `TC-0090` (P2) purge project qc1000 tự dọn luôn gói zip /tmp của chính project đó — bằng chứng: purge xoá project nhưng còn gói qc1000-purge-zip-tmp.sokinl-project.zip (4 KB) trong /tmp
- `TC-0102` (P2) GET /api/mcp không rò rỉ đường dẫn tuyệt đối của máy chủ — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0137` (P1) studio_create_project đóng gói project qc1000 và trả reviewId — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0171` (P2) Request thiếu method trả đúng mã -32600 theo chuẩn JSON-RPC — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0175` (P1) studio_get_feedback không rò rỉ đường dẫn tuyệt đối — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0176` (P1) studio_export_user_vault không rò rỉ đường dẫn tuyệt đối — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0177` (P1) studio_import_user_vault không trả đường dẫn thư mục máy chủ — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0178` (P1) Lỗi open_framejam không kèm đường dẫn tuyệt đối của project — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0179` (P1) Catalog FrameJam không rò rỉ thư mục catalog tuyệt đối — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0231` (P0) server.mjs: phải từ chối body.kit không có trong KITS — bằng chứng: sokinl-ai/app/server.mjs: không khớp "if \\(body\\.kit && !KITS\\[String\\(body\\.kit\\)\\]\\)" (0 lượt, cần 1)
- `TC-0232` (P1) server.mjs: bỏ route ngầm khi kit lạ thay vì trả 200 — bằng chứng: sokinl-ai/app/server.mjs: không khớp "const pickedKit = KITS\\[String\\(body\\.kit\\)\\] \\? String\\(body\\.kit\\) : null;" (1 lượt, cần 0)
- `TC-0234` (P0) studio-3d-live.js: bỏ nhãn không bắt buộc của khối bán hàng — bằng chứng: sokinl-ai/web/studio-3d-live.js: không khớp "không bắt buộc\\)</span>" (1 lượt, cần 0)
- `TC-0235` (P1) studio-3d-live.js: #wsName phải required cho kit bán hàng — bằng chứng: sokinl-ai/web/studio-3d-live.js: không khớp "<input id=\"wsName\"[^>]*\\brequired\\b" (0 lượt, cần 1)
- `TC-0268` (P2) Transcript nhận word timings JSON theo hợp đồng skill v7 — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "OK"
- `TC-0308` (P2) Mọi project thật đã render MP4 đều có lịch sử version — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "OK"
- `TC-0385` (P0) Kit option-compare: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0395` (P0) Kit explainer: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0416` (P1) Kit profile-intro: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0426` (P1) Kit english-learning: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0435` (P0) Kit big-canvas: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0456` (P1) Kit property: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0475` (P0) Kit kinetic-type: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0476` (P1) Kit kinetic-type: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0495` (P0) Kit app-teardown: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0496` (P1) Kit app-teardown: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0506` (P1) Kit website-build-reel: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0515` (P0) Kit footage-bum: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0516` (P1) Kit footage-bum: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0526` (P1) Kit unboxing: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0535` (P0) Kit kids-story: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0565` (P0) Kit travel-spot: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0575` (P0) Kit hiring: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0585` (P0) Kit learning-path: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0595` (P0) Kit myth-busting: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0605` (P0) Kit product-launch: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0615` (P0) Kit english-listening: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0625` (P0) Kit system-decode: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0635` (P0) Kit whiteboard-draw: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0645` (P0) Kit beat-motion: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0646` (P1) Kit beat-motion: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0655` (P0) Kit math-formula: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0665` (P0) Kit niche-explainer: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0675` (P0) Kit stickman-meme: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0676` (P1) Kit stickman-meme: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0695` (P0) Kit cinematic-explain: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0705` (P0) Kit paper-collage: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0715` (P0) Kit woodcut-film: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0725` (P0) Kit animated-lecture: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0735` (P0) Kit mascot-3d: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0736` (P1) Kit mascot-3d: giọng mặc định là voice id có thật — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0745` (P0) Kit news-reel: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0755` (P0) Kit documentary: G3 có video mẫu mp4 và qc.json cùng nhánh — bằng chứng: node: exit 1 != 0; stdoutMatch không khớp "PASS"
- `TC-0836` (P1) Số lỗi GSAP trong báo cáo power-gate khớp gsap-gate đo thật — bằng chứng: node: exit 1 != 0
- `TC-0853` (P0) báo cáo contrast không còn kit STYLE-BROKEN — bằng chứng: sokinl-ai/docs/KIT-STYLE-CONTRAST.json: summary.styleBroken = 12 != 0
- `TC-0854` (P0) báo cáo pixel không còn kit NO-EFFECT — bằng chứng: sokinl-ai/docs/KIT-STYLE-PIXELS.json: kits: verdict=""NO-EFFECT"" có 3, cần 0
- `TC-0896` (P1) trang index không tràn ngang ở bề rộng 360 — bằng chứng: index.html 360x800: tràn ngang 139px (scrollWidth 499 > clientWidth 360) tại div.showcase-viewport-col, div.preset-chips, div.stage-wrapper
- `TC-0936` (P2) /health không lộ đường dẫn tuyệt đối của máy chủ — bằng chứng: /opt/homebrew/Cellar/node/26.13.0_1/bin/node: exit 1 != 0
- `TC-0949` (P0) File .access-token không bị git theo dõi — bằng chứng: /opt/homebrew/Cellar/node/26.13.0_1/bin/node: exit 1 != 0
- `TC-0951` (P1) .gitignore chặn file passcode .access-token — bằng chứng: .gitignore: không khớp "access-token" (0 lượt, cần ">=1")
- `TC-0961` (P1) access.mjs so sánh passcode bằng timingSafeEqual — bằng chứng: sokinl-ai/app/access.mjs: không khớp "timingSafeEqual" (0 lượt, cần ">=1")

<!-- QC:SIGN-OFF:END -->
