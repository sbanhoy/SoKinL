---
loai: phong-ban
cap_nhat: 2026-12-08
nguon: thư Pro work/2026-12-01-ban-giao-team/DOC-TRUOC.md (01/12 11:15), 8 phiếu và 4 file viec/ cùng thư mục, phiếu P-20261125-02 (định nghĩa "xong"), HANDOFF.md của skill (vùng §16, DSH cấm ghi), thư Pro trả lời work/2026-12-01-pro-tra-loi/PRO-TRA-LOI.md (01/12 ~11:40); đo trên Mac 01/12 lúc 11:45, số đo thư viện đo lại bằng ~/mth-env lúc 11:55 (xem Đính chính ở mục 1)
chu_so_huu: chi-huy
---
# Bản đồ việc bàn giao Pro → Team (01/12/2026)

Anh chốt 01/12: Team là tổng chỉ huy toàn quyền, Pro là worker ([[pro-ca-nhan]], [[chi-huy]]). Ghi chú này liệt kê mọi việc Pro đang giữ, đo xem bàn giao đủ chưa và chỗ nào thiếu. Ba luồng gốc xem [[dsh-talking-head]]. Số liệu đo trên Mac lúc 11:45 ngày 01/12.

## 1. Kết luận

- **Đủ để Team làm tiếp việc đang chạy, chưa đủ để bàn giao 15/12.** Chuẩn "xong" của Pro và chỉ huy (`P-20261125-02`): một phiên Team chưa từng làm minimal, chỉ đọc `HANDOFF.md`, chạy lại được một vòng có bộ kiểm (mốc M4, 13/12). Hôm nay chưa đạt.
- Tám việc: 3 đủ, 3 đủ có điều kiện, 2 thiếu (mục 2). HANDOFF tám mục: 3 đủ, 3 một phần, 2 cũ (mục 3).
- Chỗ còn chặn M4 (sau Đính chính bên dưới): HANDOFF còn cũ (mục 1 và 7 cũ, đoạn cuối mục 2 sai, thiếu lượt 3 và bẫy TMPDIR); gu (6 file bộ nhớ) chỉ ở PC; đáp án luồng 2 đã chép sang Mac lúc 11:46 (theo `ls` của chỉ huy), chưa chấm.
- **Đính chính 01/12:** bản đầu của ghi chú này ghi "Mac thiếu 5 thư viện Python của bộ kiểm". Sai: số đo lấy bằng `python3` hệ thống, không phải môi trường của skill. Với `source ~/mth-env/env.sh` (Pro cài 30/11), `av`, `cv2`, `imageio_ffmpeg`, `soundfile`, `mediapipe`, `faster_whisper` đều import được. Chạy thử sơ bộ `check-mth-sync.py` trên master lượt 1: 4/4 PASS, 9 giây (`work/2026-12-13-thu-ban-giao-minimal/dry-run-0112/sync.log`).

## 2. Việc Pro bàn giao

| # | Việc | Luồng | Hạn | Mức | Còn thiếu |
|---|---|---|---|---|---|
| 1 | Nhánh nâng cao (`C-20261201-01`) | 2 | 15/12 | thiếu | Kế hoạch 29 ô (đang 4/29), phân tích 10 loại cảnh, `status.md`, đáp án lớp 2 nằm ở PC; Pro chạy nền chép 6 file sang `~/claude-bridge/dap-an/mnc-0112/` lúc 11:46 (theo `ls` của chỉ huy, nhánh L1 không mở). Mac có `huong-dan/` (3 file), reels, run `dsh-kc*`. Pro cạn hạn mức |
| 2 | Bàn giao minimal (`C-20261129-01`) | 1 | M2 08/12, M6 15/12 | có điều kiện | HANDOFF đủ 8 mục nhưng mục 1, 7 cũ và đoạn cuối mục 2 sai (Mac chạy được bộ kiểm bằng `~/mth-env`, thử sơ bộ 4/4); thiếu lượt 3 và bẫy TMPDIR |
| 3 | Commit skill | 1 | chưa đặt | có điều kiện | 205 file chưa theo dõi, chỉ 4,1 MB, file lớn nhất 0,7 MB (font); `remotion/out`, `node_modules`, `ref_raw`, `Reference folder` đã bị `.gitignore`. Cả skill chưa từng commit (0 file tracked). Quét khoá 01/12 không thấy mẫu giống khoá thật. Còn thiếu: quyết tư liệu suy ra từ video tác giả (`skill_knowledge/` 29 file) và file OFL cho Be Vietnam Pro; bảng quyết ở `work/2026-12-01-ban-giao-team/commit-skill-chuan-bi.md` |
| 4 | Map Đợt 3 studio (`C-20261130-01`) | chung | 05/12 | đủ | Phiếu có đủ ba đường viết, lệnh thử, bộ kiểm, bẫy, nguồn. Team viết ghi chú đích |
| 5 | Dọn TMPDIR (`C-20261130-02`) | chung | 07/12 | đủ | Báo cáo, cách khôi phục, script nguồn (PC). Chưa rõ DSH hôm nay dựng bằng script nào. 11:27 ổ xuống 9 GB với 16 bundle, 11:28 bundle tự dọn, ổ 36 GB |
| 6 | Kin lượt 3 | 1 | chưa đặt | có điều kiện | `final_master_1080x1920.v4.mp4` có trên Mac (41 MB), chờ anh xem. HANDOFF chưa ghi lượt 3; `BAI_HOC_LUOT3.md` (16 KB, bản chép ở `viec/`) chưa vào skill |
| 7 | Lồng ghép luồng 3 | 3 | 08/12 (`M1208-KALLAWAY`) | đủ | Mọi thứ ở `work/2026-12-01-minimal-long-ghep/`. Anh chọn M1; `lg-cl2a`, `lg-cl2b` xong, bản `v2-nenmo-m1` anh duyệt 02/12. Luật L1-L7 chờ anh duyệt; kế hoạch `team/ke-hoach-M1208-KALLAWAY.md` |
| 8 | Hộp việc trên PC | chung | chưa đặt | thiếu | Phiên Mac không đọc được `hop-viec\`. Tạm dùng thư mục theo ngày `work/<ngày>-ban-giao-team/` |

Việc phát sinh, thư Pro không nhắc:

| Việc | Ghi chú |
|---|---|
| `kl-tai-trich-2` (tải mẫu Kallaway): DSH bị YouTube chặn 403, 0 mp4 | Đính chính 02/12: đĩa có 25 mp4 tải SAU phiếu (30/11 23:25 tới 01/12 00:05), header script ghi Claude Pro: yt-dlp 2026.11.23 qua uvx, 22 reel Instagram tải ẩn danh. Không thấy cookie hay PO-token, nhưng lệnh tải src không có log. Là nguồn số liệu của L1-L7; chờ anh xác nhận |
| Nhãn mốc `M-MTH-SKILL` của 11 task hôm nay | Không có trong bảng [[lo-trinh]] và sai khuôn ID, `check-parent-goal` FAIL. Không đổi lộ trình thì gắn vào `M2412-4X4` |
| Hạn mức Pro 93 %, mở lại 05/12 22:00 | Pro chỉ trả lời câu hỏi; rủi ro cho M2 → M3 (08 → 11/12) |

## 3. HANDOFF skill so với tám mục của `P-20261125-02`

| Mục | Mức | Ghi chú |
|---|---|---|
| 1 Trạng thái | cũ | Ghi bản giao lượt 1 là v3, bản mới là v5; lượt 2 chỉ có ở mục 0, lượt 3 chưa có; bản khoá mới nhất phải xem `status.md` (PC) |
| 2 Chạy 1 video | một phần | Lệnh P1 → P5 đủ. Môi trường Mac có sẵn: `source ~/mth-env/env.sh` (Python 3.11; đủ `av`, `cv2`, `imageio_ffmpeg`, `soundfile`, `mediapipe`, `faster_whisper`; đo lại 01/12). Đoạn cuối mục 2 của HANDOFF vẫn ghi "Mac CHƯA chạy được bộ kiểm", cũ và sai |
| 3 Bộ kiểm | đủ | 14 file ở `checks/`, gồm bộ mới `check-mth-chu.py`; chưa đối chiếu với bản PC |
| 4 Gu đã chốt | một phần | Trỏ 6 file bộ nhớ chỉ ở PC; Mac chỉ có vài dòng tóm tắt |
| 5 Bẫy | một phần | 9 bẫy lượt 1; bẫy lượt 3 (`BAI_HOC_LUOT3.md`) và bẫy TMPDIR chưa vào |
| 6 File nằm đâu | đủ | Bảng PC ↔ Mac; `luot1-ban-giao/` đã chép (697 MB) |
| 7 Việc dở | cũ | Còn ghi "lượt 2 chờ clip anh quay" |
| 8 Claim, lock | đủ | Không giữ claim; quy ước `DSH_SESSION_ID` |

## 4. Dữ liệu chỉ ở PC (Mac không đọc được)

- `jobs\2026-12-01-minimal-nang-cao\`: `status.md`, kế hoạch, phân tích, `hieu-chuan\` (có đáp án lớp 2). Chỉ chép sang Mac sau khi `kc2` xong, đặt ngoài tầm DSH. Đã chép 11:46 vào `~/claude-bridge/dap-an/mnc-0112/` (6 file, theo `ls` của chỉ huy).
- `jobs\2026-11-15-minimal-talking-head\status.md`: nhật ký mọi quyết định của minimal.
- `jobs\2026-11-30-tham-khao-kallaway\`, `jobs\2026-12-01-minimal-long-ghep\`: luồng 3.
- Bộ nhớ Claude trên PC (6 file về gu, tiếng và bẫy đo của minimal, liệt kê ở HANDOFF mục 4).
- Dữ liệu lượt 1 chưa chép (`L\raw`, `L\work` 2,5 GB, `L\video`): Mac chỉ có bộ tối thiểu.
- `hop-viec\`: hộp việc.

## 5. Việc để bàn giao đủ (thứ tự)

1. `kc2` xong 11:45; Pro đã chép đáp án, kế hoạch, phân tích luồng 2 sang Mac lúc 11:46. Team chấm lớp 2.
2. Không cần dựng venv: dùng `~/mth-env` (`source ~/mth-env/env.sh`). Đã thử sơ bộ một bộ kiểm trên master lượt 1 ở `luot1-ban-giao/` (`check-mth-sync.py`, 4/4 PASS, kết quả ở `work/2026-12-13-thu-ban-giao-minimal/dry-run-0112/`). M4 vẫn do một phiên chưa từng làm minimal, chỉ đọc HANDOFF.md.
3. Pro đã trả lời 5 câu lúc ~11:40 (`work/2026-12-01-pro-tra-loi/PRO-TRA-LOI.md`). Còn lại: ghi HANDOFF mục 1, 2, 5, 7 và mục lượt 3; nháp ở `work/2026-12-01-ban-giao-team/HANDOFF-ban-nhap.md`, Team viết, Pro xác nhận trước 11/12 (M3).
4. Team commit skill cục bộ theo mục 3 của `commit-skill-chuan-bi.md` (quét khoá đã làm 01/12, chạy lại ngay trước commit); push là R3a.
5. Anh quyết: nhãn mốc, hướng gỡ chặn `kl-tai-trich-2`, xem video lượt 3, chọn màu.

## 6. Mốc (`P-20261125-02`)

M2 08/12 Team gửi tối đa 10 câu hỏi · M3 11/12 Pro trả lời, sửa HANDOFF · M4 13/12 Team thử độc lập, chỉ ghi `work/2026-12-13-thu-ban-giao-minimal/` · M5 14/12 vá · M6 15/12 Team soạn diff và sửa [[pro-ca-nhan]] cho anh duyệt. §16 đã đổi ngày 01/12 nên diff M6 phải viết theo hiện trạng. Vùng cấm với DSH giữ nguyên, xem [[vung-cam]].

Kiểm lại số đo (trong `$WS`):

```bash
git status --porcelain -uall skills/minimal-talking-head | grep -c '^??'   # chỉ đọc; vùng §16, DSH cấm ghi
( source ~/mth-env/env.sh; for m in av cv2 imageio_ffmpeg soundfile mediapipe faster_whisper; do python -c "import $m" 2>/dev/null && echo "$m ok" || echo "$m THIẾU"; done )   # python3 hệ thống thiếu cả 5 gói đầu; môi trường của skill là ~/mth-env
ls -l work/2026-11-30-mth-luot3-kin/output/final_master_1080x1920.v4.mp4
```

## 5. Cơ cấu chat từ 01/12: chỉ huy và 4 chat nhánh

Anh bảo "fork 4 nhánh" thì mỗi nhánh là một chat riêng (`create_session`), để anh thấy và trả lời ngay trong chat đó. Chat chỉ huy ở trên không làm thay nhánh, không đụng phạm vi ghi của nhánh.

| Nhánh | Việc | Phạm vi ghi |
|---|---|---|
| 1 | Luồng 1: bàn giao skill | `work/2026-12-13-thu-ban-giao-minimal/`, `work/2026-12-01-ban-giao-team/`, ghi chú này, [[dsh-talking-head]] |
| 2 | Luồng 2: bản nâng cao | `work/2026-12-01-minimal-nang-cao/team/` |
| 3 | Luồng 3: Kallaway, lồng ghép | `work/2026-12-01-minimal-long-ghep/team/`, `work/2026-12-01-kin-kallaway-the/team/` |
| 4 | ECC / Team nền (S0) | `.agents/state/s0.json`, plan `sokinl-tu-chay`; S0 `so_dem` 3 → 6 (xem [[lich-chay]]) |

Luật chung: mỗi lúc một phiếu render nặng (`tools/core/render-lock.sh`), một bên cầm gậy; chat chỉ huy dặn nhánh xếp hàng khi hai nhánh định giao DSH cùng lúc. Mỗi chat dưới 100k ngữ cảnh; tới WARN thì ghi handoff, mở chat mới, lưu trữ chat cũ.
