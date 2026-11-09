# Quyền Drive longkin93 cho DSH — design ngắn

Ngày 09/11/2026 · Trạng thái: chờ anh Long duyệt · Người làm: DSH

## Ý định và lý do

DSH hiện chỉ đọc Drive qua link public (`embeddedfolderview` + `usercontent`), nên không list được thư mục riêng tư, không tải hàng loạt, không ghi. Gemini làm việc trên Drive (queue schema 2.0, bản Ngày 1). Không có quyền ghi thì DSH không nối được queue và không trao đổi file được.

Anh chốt cách 1: dùng OAuth client `installed` đang có (project `gen-lang-client-0973787269`), xin scope `drive`, anh bấm consent trên Brave PC rồi copy `code` về Mac.

## Mục tiêu

- DSH list, tải, upload, tạo folder trong cây `DSH` trên account `longkin93@gmail.com`.
- Token Drive để riêng, không đụng `.agents/state/youtube.env`.

## Không làm (non-goals)

- Không tự upload, đổi privacy hay xoá video YouTube.
- Chưa đồng bộ `daily-publish-queue.json` Drive ↔ local trong bước này (bàn với Gemini sau).
- Không di chuyển, đổi tên hay xoá file có sẵn trên Drive khi chưa có lệnh anh.

## Rủi ro và cách chặn

- Scope `drive` là toàn quyền Drive account đó. Chấp nhận vì cần đọc/ghi folder có sẵn. Code chỉ nằm trong `tools/gdrive/`, không export cho script khác.
- Consent nhầm account: sau khi có token, gọi `drive/v3/about?fields=user` kiểm email. Sai `longkin93@gmail.com` thì không lưu token, báo anh.
- Project chưa bật Drive API: lỗi `403 accessNotConfigured`. Báo anh bật trong GCP, không tự sửa.
- Token lưu `.secrets/gdrive.env` (mode 600, đã gitignore). Không in token ra log, không commit.

## Cách làm

1. `tools/gdrive/auth.mjs` — in URL consent (scope `drive`, redirect `http://localhost:8901`, `login_hint=longkin93@gmail.com`); nhận `--code <code>`, đổi lấy refresh token, ghi `.secrets/gdrive.env`.
2. `tools/gdrive/drive.mjs` — `whoami`, `list <folderId>`, `get <fileId> <path>`, `put <path> <folderId>`, `mkdir <name> <parentId>` trên Drive REST v3.
3. Không sửa file nào khác.

## Tiêu chí xong

- `whoami` in ra `longkin93@gmail.com`.
- `list 183HSw8FA_LmSS1SmtfebLDsB6hYv-EJP` in đúng 3 folder: `AgentVid Kits & Skills`, `GEMINI`, `Quay`.
- Upload 1 file test vào folder test, tải lại, sha256 khớp, rồi xoá file test.
- `git status` không thấy token.
