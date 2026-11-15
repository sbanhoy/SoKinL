# Engine Footage F1 — một lệnh `make.sh`

`make.sh` nối 3 khâu đã có: `prep.py` (cắt/matte/grade) → `direct.sh` (Đạo diễn DSH
viết plan) → `render.py` (dựng hiệu ứng) + bộ kiểm. Không cần mở phiên tương tác.

```bash
tools/vfx/footage/make.sh <job_dir> plan
tools/vfx/footage/make.sh <job_dir> render [--tag vN] [--clip <id>] [--regress-f0]
```

`<job_dir>` là thư mục job (mặc định `work/<ngày>-<tên>/`), có `input/raw.mp4` và
`input/job.json` (`topic`, `region`, `qr_url` bắt buộc; `notes` tuỳ chọn).
PATH đã thêm `/opt/homebrew/bin` nên chạy được qua SSH không màn hình.

## Luồng 1 lệnh

| Bước | Việc | Ghi ra |
|---|---|---|
| `prep` | `prep.py`, bước nào xong thì bỏ qua | `f1/prep/**` |
| `plan` | `direct.sh` với `input/job.json` + `prep/words-final.json`, assets `input/assets` nếu có, không thì `brand/sokinl`; hỏng/quá hạn thử lại đúng 1 lần | `f1/plan.draft.json` |
| — | **Claude đọc plan.draft.json rồi tự đặt `f1/plan.json`** (duyệt) | `f1/plan.json` |
| `render` | `validate_plan.py` → `render.py` theo `plan.json` | `f1/out/<tag>.mp4`, `<tag>-layout.json`, `<tag>-sheet.jpg` |
| `check` | `~/claude-bridge/checks/check-f1-render.py <job> <repo> <tag>`, không có thì bỏ qua | `f1/logs/check.log` |

`plan` **không bao giờ** ghi `f1/plan.json`: plan.json chỉ có khi người duyệt đặt.
`render` không có `plan.json` thì dừng với dòng `render fail ... cho duyet plan` (exit 3).

## File trong `f1/`

- `STATUS` — mỗi bước 1 dòng: `<bước> ok|fail <giờ> <giây> <ghi chú>`; grep `^plan ok`.
- `logs/<bước>.log` — log chi tiết prep/plan/render/check; plan hỏng để `plan.draft.bad.json`.
- `plan.draft.json` (Đạo diễn) và `plan.json` (đã duyệt) — hai file khác nhau, đừng lẫn.
- `.lock` — khoá job, tự nhả khi thoát. Khoá toàn máy: `agentvid-kits-2026-10/.claims/render/f1-render.lock`
  (chờ tối đa 20 phút, `F1_LOCK_WAIT` đổi được; khoá chết quá 8 giờ thì tiếp quản).

## Tag và chạy lại

- Không truyền `--tag` thì lấy số kế tiếp chưa dùng: `v1`, `v2`… **không ghi đè** bản cũ.
- `--tag tN` trùng file đã có thì dừng (exit 2), chọn tag khác.
- Chạy lại một bước: xoá đầu ra của bước đó rồi gọi lại `plan`/`render` (prep tự bỏ qua bước xong).
  Riêng prep: `python tools/vfx/footage/prep.py <job> --from asr|cut|matte|grade`.
- Soi một sự kiện: `make.sh <job> render --tag tN --clip e3` → `f1/out/clip-e3.mp4` + 6 ảnh khung.

## Ghi chú

- Phiên DSH bị sandbox chặn ghi `~/.dsh` thì chạy `DSH_HOME=/tmp/dsh-home-f1c make.sh …`
  (bản sao profile headless, không in khoá). Máy không sandbox thì để mặc định.
- Mỗi lúc một render nặng toàn máy; đừng chạy song song với kit/hyperframes.

## Thêm một hiệu ứng mới (1 file fx + 1 file catalog)

Không sửa file chung, không đăng ký tay ở đâu. Hai file, một loại:

| Bước | File | Nội dung |
|---|---|---|
| 1 | `catalog/<nhóm>.json` | `{"<type>": {"required": [...], "big": true|false, "fullframe": true|false, "nontech_id": <số trong bộ 36 hoặc null>, "desc": "..."}}` |
| 2 | `fx_<nhóm>.py` | `RENDERERS = {"<type>": draw_fn}`; thêm `describe(ev, ctx)` trả `{"boxes": [...]}` nếu muốn có layout |

- `fx_registry.py` tự quét mọi `fx_*.py` khi import. Module khai `RENDERERS` thì lấy
  đúng bảng đó; module kiểu cũ chỉ có `draw_<type>` thì suy loại từ tên hàm. Trùng
  một `type` ở hai module là lỗi cấu hình, registry in rõ hai tên module.
- `validate_plan.py` đọc mọi `catalog/*.json`: loại không có trong danh mục, thiếu
  trường `required`, hoặc loại `big: true` có chữ số trong trường chữ mà thiếu
  `sources` đều là lỗi. Luật chồng nhau 0,6 s chỉ áp cho loại `big: true`.
- `big: true` = hiệu ứng lớn đè lên khung hình: không đặt chữ lên vùng mặt, và hai
  loại `big` không được chồng nhau quá 0,6 s.
- Layout `<tag>-layout.json` gắn `fullframe` cho từng sự kiện theo catalog. Hộp
  `kind: "bg"` là hộp phủ toàn khung, dành cho hiệu ứng nền (đổi nền, filter,
  chuyển cảnh); hộp chữ/thẻ để trống `kind` hoặc `text`/`card`/`pip`.
