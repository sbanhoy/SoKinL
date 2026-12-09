---
loai: cong-cu
cap_nhat: 2026-12-07
nguon: kiểm Mac 25/11 (gflow --help, .agents/budget/gflow_gate.py), CLAUDE.md (PC) mục cổng ngân sách gflow
chu_so_huu: chi-huy
---
# Ảnh AI và Veo qua gflow

## Công cụ
- `gflow`: `~/.local/bin/gflow` (Python, cài bằng uv). Nâng 0.92.0 → **0.115.0** ngày 07/12 (bản 0.92 lỗi kiểm phiên); nâng xong phải cài Chromium khớp Playwright: `~/.local/share/uv/tools/gflow-cli/bin/python3 -m playwright install chromium`.
- Phiên: profile `default`, tài khoản `longkin93@gmail.com` (cùng tài khoản Brave của anh, anh xác nhận 07/12). gflow chỉ chạy Chrome/Playwright riêng, không dùng được Brave.
- Lệnh nhóm: `auth`, `credits`, `image` (`t2i`, `i2i`, `upload`, `batch` tối đa 5), `video`, `models`, `doctor`.
- Xem số dư (chỉ đọc, ~12 s): `gflow credits list`.

## Quy trình chuẩn (anh Long chốt 07/12/2026)
- Gemini vào team **chỉ để làm ảnh/clip B-roll** (AGENTS.md §0.1). Claude viết prompt → Gemini (Flow) sinh ảnh → anh duyệt ảnh → clip hero → duyệt → mới chạy loạt.
- Luôn vào project **Long-Sokinl**: `--project f2af83ba-521f-4309-b7d2-19181aa7203e` (`https://flow.google.com/project/f2af83ba-521f-4309-b7d2-19181aa7203e`). Không tạo project rác.
- Mỗi việc một thư mục trong project: gflow không có lệnh thư mục, anh tạo tay trong Flow. Dưới máy: `work/<ngày>-<việc>/` (still/, clip/, PROMPT-*.md, assets.md).
- Điều khoản "quyền dùng ảnh" khi tải ảnh lên: anh đã bấm đồng ý 07/12 (một lần cho tài khoản).
- Là nguồn `gemini-flow` trong skill `minimal-talking-head` P3 mục 1 (nguồn còn lại: `claude-ve`).

## Số đo thật 07/12
- `image t2i --model nano-pro --aspect 9:16`: 0 credit, ra 768×1376, có dấu ✦ góc phải dưới.
- `video i2v --model veo-fast --aspect 9:16`: **20 credit**, ra 720×1280, 24 fps, 7,93 s. `--duration 8` bị từ chối trên tài khoản này (exit 11, không tốn): bỏ cờ để dùng mặc định.
- `video upscale <mediaId> --scale 1080p`: 0 credit, ra 1080×1920. Clip có dấu Veo nhỏ góc phải dưới và tiếng nền rất nhỏ (thay khi mix).
- Số dư sau thử: 230.
- **Sai phạm 07/12:** clip thử gọi `gflow video i2v` trực tiếp, KHÔNG qua cổng ngân sách bên dưới (anh có duyệt làm clip, nhưng chưa qua cổng). Lần sau bắt buộc bọc cổng.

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
- Mặc định: không cho tiêu. Giá Veo từng ghi: `veo-quality` = 100 credit/clip (theo tài liệu gflow). Số dư lúc lắp 12/11: 140. Số dư 07/12: 230 (đo bằng `gflow credits user`). Cổng đã có mục giá `veo-fast` (kiểm 07/12, không in nội dung); đo thật 20 credit/clip.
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
[[studio-kits]] · [[kiem-chat-luong]] · [[am-thanh]] · [[chi-huy]] · [[dsh-talking-head]]
