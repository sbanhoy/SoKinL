---
loai: cong-cu
cap_nhat: 2026-12-08
nguon: $WS/tools/vfx/footage/README.md, README-prep.md, tools/footage.ps1 (PC), kế hoạch v3 mục 3 và luật 0b
chu_so_huu: chi-huy
---
# Engine Footage F1

Biến footage anh tự quay thành video có hiệu ứng bằng 1 lệnh. Trạng thái: CHẠY ĐƯỢC, chỉ cho bản DỌC.

## Luật 0b (đọc trước)
- Team chỉ DÙNG F1. KHÔNG sửa code F1 tới bàn giao 15/12/2026.
- Cần logic khác thì chép sang module mới, xem [[long16]].
- Vùng cấm liên quan: `skills/minimal-talking-head/` chỉ Claude Team và Pro được ghi tới 15/12 (AGENTS.md §16). F1 không đụng.
- Chi tiết luật chung: `$WS/AGENTS.md` (v3). Ghi chú này không chép lại luật.

## Vị trí
- Mac: `$WS/tools/vfx/footage/` (`$WS` = `/Users/luongthanhvanlong/VScode/Content Creater`).
- Lệnh chính: `make.sh`. Khâu: `prep.py`, `direct.sh`, `render.py`, `validate_plan.py`, `qc_sheet.py`.
- Hiệu ứng: các file `fx_*.py` + `catalog/*.json`. Plan theo `plan_schema.json`.
- Prompt Đạo diễn DSH: `director-prompt.md` (viết cho clip dọc).
- Tài liệu: `README.md`, `README-prep.md` cùng thư mục.

## Chạy trên Mac
```bash
cd "$WS"
tools/vfx/footage/make.sh <job_dir> plan
tools/vfx/footage/make.sh <job_dir> render [--tag vN] [--clip <id>] [--regress-f0]
```
- `<job_dir>` mặc định `work/<ngày>-<tên>/`, cần `input/raw.mp4` và `input/job.json` (`topic`, `region`, `qr_url` bắt buộc; `notes` tuỳ chọn).
- Chạy riêng prep: `python tools/vfx/footage/prep.py <job> --from asr|cut|matte|grade`.
- Mỗi lúc một render nặng toàn máy. Khoá toàn máy: `agentvid-kits-2026-10/.claims/render/f1-render.lock`.

## Chạy từ PC (thư mục `E:\AI\Claude`)
```powershell
.\tools\footage.ps1 -Topic "<chủ đề>" [-Notes "lời dặn"]   # nhận file ở ANH LONG\00-moi-quay, chạy plan nền
.\tools\footage.ps1 -Job <id> -Status
.\tools\footage.ps1 -Job <id> -Plan       # in tóm tắt plan.draft.json
.\tools\footage.ps1 -Job <id> -Approve    # chép plan.draft.json thành plan.json
.\tools\footage.ps1 -Job <id> -Render [-Tag v1]
.\tools\footage.ps1 -Job <id> -Pull [-Tag v1]
```
- Kế hoạch v3: Mac là xưởng, KHÔNG kéo dữ liệu về PC. `-Pull` kéo về PC chỉ để anh xem. Việc kéo footage dài về PC chưa theo hướng đó, hỏi chỉ huy trước.
- Lệnh `-Topic` (nhận footage mới) chưa thử thật theo hồ sơ 24/11. Chưa nghiệm thu.

## Luồng và file ra
| Bước | Ghi ra |
|---|---|
| prep | `f1/prep/**` (`base.mp4`, `segments.json`, `words-final.json`) |
| plan | `f1/plan.draft.json` (Đạo diễn DSH) |
| duyệt (Claude) | `f1/plan.json` |
| render | `f1/out/<tag>.mp4`, `<tag>-layout.json`, `<tag>-sheet.jpg` |
- `plan` không bao giờ tự ghi `plan.json`. Thiếu `plan.json` thì render dừng, exit 3.
- Tag không ghi đè: không truyền `--tag` thì lấy số kế tiếp.
- Trạng thái: `f1/STATUS`, log: `f1/logs/<bước>.log`.

## Giới hạn quan trọng
- Bản DỌC cứng 1080×1920, 30 fps: `prep_cut.py` dòng 15 `W, H = 1080, 1920`.
- Cắt lặng dài hơn 0,45 s (`MAX_GAP`). Cắt gắt từng bị anh chê "đứt quãng".
- Chưa thử với nguồn quay ngang. Master 16:9 chưa có: xem [[long16]].
- Tốn đĩa: job chatgpt-wallet chiếm 7,6 GB (footage 181 s theo kế hoạch, quyết định 14; một số ghi chú cũ ghi 131 s: chưa xác minh). Xoá `matte/` và frames sau khi render.
- Thời gian đo: 81 s footage cần prep ~5,5 phút, Đạo diễn ~5 phút, render ~1–1,5 phút (+ kiểm).
- Whisper trong prep: `/opt/homebrew/bin/whisper`, model `medium` (đổi bằng biến `WHISPER_MODEL`), tiếng Việt. Xem [[am-thanh]].

## Bộ kiểm
- `~/claude-bridge/checks/check-f1-{prep,plan,render}.py` do Claude viết, DSH không sửa. Xem [[kiem-chat-luong]].
- Bộ kiểm xanh vẫn phải soi lưới khung hình: 15/11 từng qua 99/99 mà thẻ Claude mất vòng khoanh $20.

## Liên quan
[[long16]] · [[am-thanh]] · [[kiem-chat-luong]] · [[studio-kits]]
