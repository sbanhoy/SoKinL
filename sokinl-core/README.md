# sokinl-core — lõi pipeline dùng chung cho các kit HyperFrames

Lõi là **một bản chuẩn** của 14 họ script mà 33 kit đang copy riêng (mỗi kit một bản, 39 diff chỉ vì fork/CRLF).
Sửa lỗi ở đây một lần, không sửa 33 chỗ. Chưa nối vào studio ở bước này: project hiện có vẫn chạy `scripts/` của nó.

## Trong này có gì

- `pipeline/scripts/` — 14 họ (`build-timeline`, `render-and-verify`, `check-storyboard`, `timeline-config`, …)
  + mọi file chúng import (`lib/*`). File phụ mà kit đặt ở `scripts/lib/` được "kéo lên" `scripts/`;
  `scripts/lib/<họ>.mjs` chỉ là shim `export *` để import kiểu kit (`./lib/x.mjs`) vẫn chạy, không nhân đôi mã.
- `pipeline/MANIFEST.json` — mỗi file: `baseSha` (sha256 bản chuẩn trong báo cáo đo lõi c16), `sha` (bản lõi),
  `merged` (biến thể đã gộp), `mergeNotes`, `from` (kit nguồn), `targets` (đường dẫn trong project).
- `pipeline/merges/<họ>.diff` — diff so với bản chuẩn, chỉ có ở họ đã gộp bugfix/tham số hoá.
- `pipeline/GOLDEN.json` — project dùng làm mốc so cũ/mới.

## Cách so khớp cũ/mới

```
node tools/core/golden.mjs --project <dir> --kit <id> [--json <file>|-]
```
Chép project ra 2 thư mục tạm (A = `scripts/` gốc, B = thay các file trong MANIFEST bằng bản lõi), chạy
`build-timeline --no-audio` ở cả hai (không TTS/whisper/render/LLM), rồi so `data/timeline.json`,
`data/vo-lines.json`, `data/captions.json`, mã thoát và cảnh báo `check-storyboard`.
Đường dẫn tuyệt đối được đổi thành `<ROOT>`, số lệch ≤ 0,05 s coi là khớp. Exit 0 khớp, 1 lệch, 2 không chạy được.
**Không bao giờ ghi vào project gốc** (2 bản tạm dưới `os.tmpdir()`, xoá sau khi xong).

Chạy cả bộ mốc: `node tools/studio-ci/checks/check-core.mjs`. Test phần so/chuẩn hoá: `node --test tools/core/`.

## Cách thêm một bugfix (đọc trước khi sửa)

1. Sửa **ở `pipeline/scripts/`**, không sửa bản copy trong từng kit.
2. Thêm id biến thể vào `merged` + viết `mergeNotes` trong `pipeline/MANIFEST.json`; sinh lại
   `pipeline/merges/<họ>.diff` bằng `node tools/core/make-manifest.mjs`.
3. Chạy `node tools/core/golden.mjs` trên các project trong `GOLDEN.json`. Lệch thì hoặc là bugfix đổi hành vi
   (giải thích trong `expected`), hoặc là hồi quy (sửa lõi).
4. Không đổi tên file, không đổi CLI hay chuỗi import: project đang chạy `./lib/...` phải tiếp tục chạy.

Nạp lại từ bản chuẩn: `node tools/core/import-core.mjs` (không ghi đè file đã gộp trừ khi `--force`).
