# Gói việc 4: đóng gói một lần vào skill `minimal-talking-head` (05/12/2026)

**CHƯA áp vào skill thật.** Chỉ áp khi anh Long duyệt: `bash ap.sh skills/minimal-talking-head`; gỡ: `bash ap.sh skills/minimal-talking-head --hoan-tac`.

## Gồm 3 phần
1. **Gói sửa 2** (`../goi-sua-skill-2/ban-sao/skill.patch`, 12 lỗi nhóm A + C): `SKILL.md`, `Rule Book - bo sung long-ghep.md`, `checks/check-mth-long-ghep.py` (+89/−22).
2. **kitlg**: `remotion/src/kitlg/` (6 component FS-T từ v3 + schema + demo, README từ `../goi-component/`), dữ liệu demo `kitlg/data/thu2-v3/`, `Root.tsx` thêm composition `kitlg-demo`. Footage demo `public/card/aroll_nenmo.mp4` chép dạng bản nhân APFS (bị `.gitignore`, không vào git).
3. **Kallaway**: `skill_knowledge/kallaway/` (CONG-THUC, BANG-KIEM, README). `SKILL.md` §0 thêm 2 dòng (kallaway, kitlg), §3 cây thư mục thêm 2 mục.

Tổng (không tính mp4): 27 file, +1718/−23. Diff `SKILL.md` + `Root.tsx`: `skill-md-root.diff`.

## Đã kiểm (bản sao HEAD trong /tmp)
- `ap.sh` rc 0; chạy lần 2 dừng đúng (không ghi đè); áp rồi `--hoan-tac` trên repo git tạm: 0 file lệch.
- `typecheck.sh <remotion>`: PASS 0 lỗi kitlg + Root.tsx; cài lỗi giả → FAIL 1 (bộ kiểm có bắt).
- `../goi-sua-skill-2/tu-kiem.sh`: TU-KIEM 20/20; `patch --dry-run -F0` rc 0.

## Chưa kiểm / lưu ý
- Chưa render `kitlg-demo` từ cây skill (bản sao /tmp thiếu `public/`); render 1 still ngay sau khi áp thật.
- Mục 19 bảng kiểm (khoảng lặng/phút) chưa có lệnh cho tập mới (`lang.py` chỉ đo 20 reel mẫu).
- LG-L12 đọc số khai, không đo khung; mục 14 gói 2 (0,045) là ước tính.
