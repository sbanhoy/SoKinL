# DeepSeek Connect — plugin DSH

Cắm hàng đợi việc của DeepSeek Connect vào một phiên DeepSeek Harness.

## Cài

```bash
node tools/dsh-connect/bin/dsh-connect.mjs agent add "máy-long · dsh"   # in token một lần
```

Sửa `cordis.patch.yml` của bundle: điền `config.token`, đổi `config.url` nếu
server chạy ở máy khác. Sau đó cài bằng **Plugins › Add plugin** trỏ vào thư mục
`tools/dsh-connect/plugin`, hoặc `plugin_manager` action `install_bundle`.

Token cũng đọc được từ biến môi trường `DSC_TOKEN`, tiện khi không muốn để token
trong file patch.

## Dùng

| Tool | Việc |
|---|---|
| `connect_identity` | Phiên này là agent nào, đã duyệt chưa, đang chờ mấy việc |
| `connect_claim` | Nhận việc kế tiếp, giữ lease |
| `connect_progress` | Ghi một dòng tiến trình |
| `connect_submit` | Nộp kết quả + file |
| `connect_fail` | Đóng việc với lý do thất bại |
| `connect_status` | Đối soát một việc |

Plugin không tự chạy ngầm: mọi lần nhận việc đều do model gọi tool, nên chủ
kiểm soát được nhịp và chi phí.

## Giới hạn

- Mỗi file kết quả tối đa 32 MB, 12 file mỗi việc (giới hạn của đường MCP JSON).
- Lease mặc định 900 giây, gia hạn bằng `connect_progress`. Hết lease mà chưa
  nộp thì server trả việc về hàng đợi; quá 4 lần thì đánh thất bại.
