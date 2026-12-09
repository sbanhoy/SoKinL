# Chuẩn bị commit skill dsh-talking-head (nhánh L1, 01/12 ~12:10)

Chưa commit, chưa push, chưa ghi gì vào `skills/minimal-talking-head/`. Số đo chạy lại được bằng hai script ở `quet-skill/` cạnh file này (mục 5).

## 1. Kết luận

Cả skill chưa từng được commit: 0 file tracked trong `skills/minimal-talking-head/`, 205 file chưa theo dõi, 4,3 MB. Commit đầu sẽ thêm toàn bộ skill. HANDOFF mục 0 liệt kê vài file là "sửa" (`SKILL.md`, `HANDOFF.md`, `Text.tsx`, `Root.tsx`, `Rule Book.md`); thực tế chúng cũng chưa được theo dõi. Quét khoá trên 199 file văn bản không thấy mẫu nào giống khoá thật; 6 file nhị phân bỏ qua đều là font. Quét theo mẫu, không phải bảo đảm tuyệt đối.

Chỗ cần quyết là 29 file chữ suy ra từ video tác giả (`skill_knowledge/Breakdowns`, `Inspiration Guide`, `Lookbook`). Khuyến nghị: chỉ giữ cục bộ, không vào git. Font Be Vietnam Pro thiếu file giấy phép đi kèm. Commit cục bộ không cần duyệt thêm; push là R3a, cần anh duyệt.

## 2. Bảng quyết

| Nhóm | File, dung lượng | Nguồn gốc | Khuyến nghị | Rủi ro, việc kèm |
|---|---|---|---|---|
| Mã và bộ kiểm | `scripts/` 23, `checks/` 14, `render/p3l2_render.sh`, `remotion/src` 43, `remotion/` gốc 11, `luot1-ban-giao/` 14 (12 bộ kiểm, `RESULT.md`, `SOURCES.md`), gốc skill 22 (`SKILL.md`, `HANDOFF.md`, bản cũ hậu tố); khoảng 2 MB | Pro và Team viết | Giữ, commit | Thấp |
| Font | 6 `.ttf` (Montserrat 727 KB, Urbanist 82 KB, Be Vietnam Pro 400/600/700/800 mỗi cái ~120 KB), 2 file `*-OFL.txt` | Bên thứ ba, giấy phép SIL OFL 1.1 | Giữ nếu thêm file OFL cho Be Vietnam Pro | Đã mở `Montserrat-OFL.txt`: ghi SIL Open Font License 1.1; `Urbanist-OFL.txt` cũng có. Be Vietnam Pro chỉ nhúng bản quyền và đường dẫn giấy phép, không có file OFL. OFL 1.1 điều kiện 2: mỗi bản chép phải kèm bản quyền và giấy phép. Có sẵn `~/mth-env/fonts/OFL-BeVietnamPro.txt` để chép sang `remotion/public/fonts/` |
| Nháp | `remotion/tmp-p2look/` 15 file, 0,03 MB | Nháp soi bố cục | Loại, chỉ cục bộ | Không file nào trỏ tới (đã grep `SKILL.md`, `HANDOFF.md`, `remotion/src`, `scripts`, `render`) |
| Bản sao lưu | 9 file `.bak`: `Main.v4.tsx.bak`, `plan.v4.json.bak`, `remotion/{Broll5.h2b, Main.h2a, Main.v5pre, Root.v4, SpeechBlock.v4, Text.v4}.*.bak`, `remotion/src/Root.tsx.bak-truoc-gu-kit` (Pro đếm 8); `remotion/bak/luot1_v2_public/` 3 file, 104 KB | Sao lưu trước khi sửa | Loại, chỉ cục bộ | Lịch sử git thay được chúng sau commit. Giữ `remotion/bak/` nếu Pro cần dựng lại lượt 1 bản v2 |
| Rule Book | 6 file, ~260 KB: `Rule Book.md` 82 KB, 2 bản `.truoc-bosung-*` 81 KB mỗi bản, 3 bản bổ sung (`luot1`, `luot2`, `luot2.v2a-3011`) | Luật rút ra từ nhận xét của anh và từ video tác giả | Giữ, commit | Quy ước giữ bản cũ bằng hậu tố, nên giữ cả hai bản `.truoc-*`. L1 chưa đọc `Rule Book.md` để xem có trích nguyên văn tác giả không; cần Team hoặc anh soi lướt trước push |
| Tư liệu suy ra từ video tác giả | `Breakdowns/` P01-P11 (11 file, 0,41 MB), `Inspiration Guide/` (17 file: 14 `notes.md`, `README.md`, `00-DOC-TRUOC.md`, `index.json` 37 KB; 0,23 MB), `Lookbook/palette_and_fonts.md` 9 KB | Phân tích khung, chữ, bố cục từ video của người khác | Chỉ cục bộ (loại khỏi git), sao lưu lên Drive (R2) | Lịch sử git không gỡ được sau push; nội dung phát sinh từ tác phẩm của người khác. Skill vẫn chạy vì file nằm trên đĩa và `SKILL.md`, `HANDOFF.md` trỏ tới bằng đường dẫn. Đẩy lên chỉ khi repo riêng tư và anh chấp nhận rủi ro bản quyền |
| Bảng gu | `bang-gu/` 8 file, 0,07 MB (`ghi-chu.md`, `picks.json`, `xep-muc.json`, `sheets/index.json`, 4 file `upload-*.txt`) | Lựa chọn khung từ trang chọn khung của anh | Giữ, commit | Là mã khung, nhóm và thứ tự tải Figma; trong 205 file không có ảnh khung. L1 mới đọc dòng đầu mỗi file, chưa đọc hết `picks.json` và `xep-muc.json` |
| Mẫu thử | `remotion/public/transcript_ms.json` 1,1 KB | Mẫu cho bước 0.6, `Test5s.tsx` import | Giữ, commit | Ghi chú trong file: "Chữ hiện là câu thử, không phải lời nói" |

Remote: `origin` là `https://github.com/sbanhoy/content-creater.git`. L1 chưa gọi GitHub nên chưa biết repo riêng tư hay công khai.

## 3. Việc Team làm khi anh cho commit (theo thứ tự)

1. `DSH_SESSION_ID=<sid> bash tools/scope-claim.sh claim skills/minimal-talking-head "commit skill"` (vùng §16, mỗi lúc một bên).
2. Chép `~/mth-env/fonts/OFL-BeVietnamPro.txt` thành `remotion/public/fonts/BeVietnamPro-OFL.txt`.
3. Thêm vào `skills/minimal-talking-head/.gitignore` (hiện 2 dòng: `Reference folder/`, `ref_raw/`): `remotion/tmp-p2look/`, `remotion/bak/`, `*.bak`, `*.bak-*`; nếu anh chọn chỉ cục bộ thì thêm `skill_knowledge/Breakdowns/`, `skill_knowledge/Inspiration Guide/`, `skill_knowledge/Lookbook/`.
4. Chạy lại `quet-1-so-do-va-khoa.py`. Kỳ vọng chưa theo dõi còn 178 file (149 nếu loại 29 file tư liệu), cộng 1 file OFL mới.
5. `git add skills/minimal-talking-head`, rồi `git diff --cached --stat | tail -1` để kiểm số file và dung lượng, rồi commit cục bộ. Mẫu thông điệp: `feat: skill dsh-talking-head (thư mục minimal-talking-head), bản đóng gói 30/11`.
6. `bash tools/scope-claim.sh release skills/minimal-talking-head`. Không push.

## 4. Trước khi push (R3a, anh duyệt)

1. Xác minh repo riêng tư hay công khai.
2. Nếu công khai: giữ 29 file tư liệu ngoài git; soi lướt `Rule Book.md` và `bang-gu/`.
3. Quét khoá lại trên chính diff của commit, không trên cây thư mục.

## 5. Chạy lại số đo

```bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
git ls-files skills/minimal-talking-head | wc -l                         # 0: chưa từng commit
git ls-files -o --exclude-standard skills/minimal-talking-head | wc -l   # 205
source ~/mth-env/env.sh
"$MTH_PY" -I work/2026-12-01-ban-giao-team/quet-skill/quet-1-so-do-va-khoa.py    # số đo theo nhóm và quét khoá (không in giá trị)
"$MTH_PY" -I work/2026-12-01-ban-giao-team/quet-skill/quet-2-font-bak-ignore.py  # font, .bak, luật ignore, remote
```
