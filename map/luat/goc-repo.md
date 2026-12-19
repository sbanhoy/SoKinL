---
loai: luat
cap_nhat: 2026-12-14
nguon: .agents/handoff/HO-20261209-thong-nhat-4-agent.md phần C.3 (anh Long duyệt 09/12); vụ thư mục `ngay-6-*` do test sinh ở gốc 09/12; tools/root-lint.sh
chu_so_huu: anh-long
---
# Luật gốc repo

Gốc `$WS` chỉ chứa các mục có tên trong **`tools/root-allow.txt`** (chụp nền 09/12/2026 sau dọn `14a6ab9`, 64 tên; còn 50 tên sau GEM-29 13/12/2026: gỡ `agentvid-kits-2026-10`, `demo`, `hypit-lab` và các mục đã chuyển vào `kits/`, `projects/`, `tests/fixtures/`; còn **41 tên** sau 14/12/2026: gỡ 8 tên không còn tồn tại `.tmp-beam`, `.tmp-beam2`, `.tmp-beam3`, `concepts`, `content-kit`, `editorial`, `qc-lead`, `writings`, và `TOOL.md` đã chuyển vào `_archive/docs/TOOL.md`).

## Đặt file mới ở đâu
- Hàng đang dựng của một việc: `work/<ngày>-<việc>/` (xem [[ho-so-viec]]); `work/studio/<slug>`: project Studio tạo từ web/API (16/12).
- Nháp, đầu ra test: `tmp/`. Đồ cũ: `_archive/`. Skill: `skills/` ([[kho-skill]]).
- Test, script không được tạo thư mục ở gốc; viết đường ra vào `tmp/` hoặc thư mục tạm của hệ.

## Bộ kiểm
- `bash tools/root-lint.sh`: ĐỎ (exit 1) khi gốc có mục lạ, in tên và chỗ nên chuyển.
- Pre-commit chung `tools/githooks/pre-commit` (bật bằng `git config core.hooksPath tools/githooks`, đã bật trên Mac 09/12): chạy root-lint mọi commit, thêm `skill-sync.sh --check-repo` khi commit đụng `skills/`.
- Cần thêm mục ở gốc thật: thêm dòng vào `tools/root-allow.txt` cùng commit, ghi lý do trong commit.

Xem [[cau-truc-ws]], [[kho-skill]], [[vung-cam]].
