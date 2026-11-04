# Task 0 report — git baseline + test runner (sokinl-house)

Status: **done**. Repo: `/Users/luongthanhvanlong/VScode/Content Creater/sokinl-house`. Branch: `main`.

## Commits

| Hash | Message | Nội dung |
|---|---|---|
| `214602c901b0e0b5bd7517a2d8be4b0b3a37ac41` | chore: baseline house v3.3 before task board | 339 file: code + `data/**` JSONL + docs + lockfile |
| `e82a5a817484ae16a0102bca3f6f7d773dcbe8e4` | test: node:test baseline | `package.json` (+`test` script), `test/smoke.test.mjs` |

## Việc đã làm

- `git init -q` tại thư mục house (trước đó chưa có `.git` nào, kể cả ở thư mục cha).
- Tạo `.gitignore` đúng 6 dòng yêu cầu: `node_modules`, `dist`, `out`, `.npm-cache`, `data/house.db`, `data/house.db-*`. Không ignore gì khác trong `data/`.
- `data/house.db` chưa tồn tại trên máy, nên rule đó hiện chưa chặn file nào; toàn bộ `data/*.jsonl`, `data/inbox/**`, `data/tasks/**`, `data/jobs/**` đã commit nguyên trạng.
- Script: `"test": "node --test test/"`; file `test/smoke.test.mjs` dán đúng nội dung spec (kiểm `node:sqlite` mở DB in-memory).
- Git identity local: `DSH <dsh@local>`.

## Secret check

Quét `.env*`, `*.key`, `*.pem`, `*password*`, `*secret*`, `*.p12`, `*.pfx` (bỏ `node_modules`): **không có file nào**. Grep thêm nội dung đã stage tìm `sk-…`, Telegram bot token, `BEGIN … PRIVATE KEY`: **không khớp**. Nên **không phải loại trừ file nào**.

## Test

`npm test` → 1 test, pass 1, fail 0 (~56 ms), Node v26.13.0.

## Ràng buộc đã giữ

Không chạy lại server, không `launchctl`, không sửa `server/`, `src/`, `data/` (diff giữa 2 commit chỉ có `package.json` + `test/smoke.test.mjs`), không cài package, không push, không tạo branch khác. Working tree sạch sau commit.
