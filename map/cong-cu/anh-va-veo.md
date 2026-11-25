---
loai: cong-cu
cap_nhat: 2026-11-25
nguon: kiểm Mac 25/11 (gflow --help, .agents/budget/gflow_gate.py), CLAUDE.md (PC) mục cổng ngân sách gflow
chu_so_huu: chi-huy
---
# Ảnh AI và Veo qua gflow

## Công cụ
- `gflow`: `~/.local/bin/gflow` (Python, cài bằng uv, bản 0.92.0; có bản 0.93.0, chưa nâng).
- Lệnh nhóm: `auth`, `credits`, `image` (`t2i`, `i2i`, `upload`, `batch` tối đa 5), `video`, `models`, `doctor`.
- Xem số dư (chỉ đọc, ~12 s): `gflow credits list`.

## Ảnh: nano-pro, 0 credit
- `gflow image t2i --model nano-pro`: đo thật 0 credit, ~30 s/ảnh. `nano2` cũng giá 0 trong ngân sách.
- Ảnh AI chỉ cho DEMO/portfolio: ghi "ảnh minh hoạ" mọi cảnh. Không dùng làm bằng chứng sự thật.
- Ảnh/logo/ảnh chụp thật của sản phẩm được nhắc tới: được dùng theo luật anh quyết 14/11 (giữ logo nguyên bản, ghi ngày chụp, không dựng giả giao diện).
- Ngách AI + tiền bạc: số liệu phải có nguồn công khai. Không tạo ảnh giả cảnh ngân hàng, giấy tờ khách thật.

## Veo: chỉ qua cổng ngân sách
- Cổng: `$WS/.agents/budget/gflow_gate.py`. Thư mục có `budget.json`, `spend-log.jsonl`.
- `budget.json` CHỨA CẤU HÌNH TIỀN, chmod 600: cấm in nội dung, chỉ ghi đường dẫn.
- CẤM gọi `gflow` tiêu credit trực tiếp (`video *`, `movie`, `run`, `scene`, `upscale`). Mọi lệnh phải bọc:
```bash
/usr/bin/python3 "$WS/.agents/budget/gflow_gate.py" --job <id> --model <alias> --count <số clip> -- ~/.local/bin/gflow video t2v ...
```
- Thêm `--dry-run` để chỉ kiểm.
- Cổng chặn (exit 3, có ghi log) khi: chưa duyệt đúng ngày (`allow_spend` + `allow_spend_date`), model chưa có giá, vượt `max_per_job` / `max_per_day` / `max_per_month`, hoặc số dư trừ ước tính thấp hơn `reserve`.
- Sau khi chạy, cổng đọc lại số dư và ghi số tiêu thật. Tiêu vượt ước tính thì báo.
- Mặc định: không cho tiêu. Giá Veo từng ghi: `veo-quality` = 100 credit/clip (theo tài liệu gflow). Số dư lúc lắp 12/11: 140. Số dư hiện tại: chưa xác minh.
- Duyệt chi tiêu = R3, chỉ anh duyệt. Agent không tự sửa `budget.json`.

## Lỗ hổng đã biết
- Cổng chỉ là luật mềm: DSH vẫn gọi được `gflow` trực tiếp, nên task phải ghi cấm rõ.
- Chưa khoá khi 2 việc chạy cùng lúc.
- Báo Telegram của cổng chưa bật (`notify_cmd` trống).

## Ghi sổ
- Chi phí credit nằm trong `spend-log.jsonl`. Kế hoạch v3: gộp sổ chi phí vào một sổ (xem [[so-sach]]).
- Luật 5 (luật ca đêm trong CLAUDE.md): DSH không tiêu credit Flow/Veo khi chưa có ngân sách duyệt trước.
- Nhóm kit dùng gflow: `kits/ds-flow-saigon`, skill `ds-flow-video`.

## Liên quan
[[studio-kits]] · [[kiem-chat-luong]] · [[am-thanh]]
