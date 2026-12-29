---
loai: he-thong
cap_nhat: 2026-12-29
nguon: cài và kiểm trực tiếp trên VPS 29/12/2026; AGENTS.md §0.1 (anh Long duyệt 29/12)
chu_so_huu: chi-huy
---
# Javis OS trên VPS (đang thử)

- Repo github.com/blogminhquy/javis-os 0.814.0, commit `8235e2a58`, **mã gốc, không vá**. Tài liệu: https://javisos.com/docs/ (plugin: `/docs/20-plugins/`).
- **Luật (anh Long 29/12): không sửa mã Javis, cần thêm gì thì làm plugin.** Plugin của mình ở `~/javis-os/plugins/<tên>/` (`plugin.yaml` + `plugin.py`), khai trong `compose.yml`, gắn chỉ đọc vào `/app/system/plugins/<tên>`; nhờ vậy vẫn giữ `JAVIS_ENABLE_USER_PLUGINS=false`, AI trong Javis không tự nạp được mã. Đang có: `commandcode-session` (gửi `CommandCode-Session-Id`, Command Code bắt buộc từ 23/12/2026).
- Chỗ nằm: VPS `~/javis-os` (`src/`, `compose.yml`, `.env` quyền 600). Container `javis`, 1 nhân, 2 GB, không quyền root, không thấy thư mục máy chủ.
- Vào: `ssh -N -L 17777:127.0.0.1:7777 sokinl-vm-claude`, mở http://127.0.0.1:17777, user `long`, mật khẩu trong `.env`. Không mở ra Internet.
- Não: `deepseek/deepseek-v4.1-flash` qua Command Code, cả chat lẫn việc nền; chung hạn mức với [[dsh-tho]].
- Tắt: terminal web, plugin ngoài, tự cập nhật, báo lượt cài. Metadata Oracle chặn bằng `javis-chan-metadata.service` (chừa DNS).
- Lệnh (trong `~/javis-os`): `sudo docker compose -f compose.yml up -d --no-build` / `stop` / `logs --tail 50`. Gỡ hẳn: `down -v` (xoá cả dữ liệu).
- **Đừng bấm Cập nhật trong Javis, đừng chạy `update.sh`:** bản mới phải quét lại rồi mới dựng; plugin giữ nguyên, chat thử một câu sau khi dựng.
- Còn lại: anh bật 2FA; nối Claude Team, Claude Pro, Gemini Pro, Flow/Veo (rủi ro khoá tài khoản, xem [[gemini]]).

Xem thêm [[dich-vu]], [[studio]].
