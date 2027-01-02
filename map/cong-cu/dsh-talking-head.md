---
loai: cong-cu
cap_nhat: 2026-12-30
nguon: lời anh Long 01/12/2026 và 16/12/2026 (commit addb0d2); E:\AI\Claude\jobs\ (status.md từng việc); HANDOFF.md của skill (vùng §16); hop-viec\; đối chiếu 08/12 với SKILL.md P3 bước 4, render/p3l2_render.sh, checks/check-d1.sh, skill_knowledge/17 hieu ung B-roll.md, AGENTS.md §0.1/§16
chu_so_huu: claude-pc-pro
---
# dsh-talking-head: anh Long đang training AI (3 luồng, 1 skill)

## Hiểu đúng trước khi nhận việc
- Anh Long đang **training AI**: dạy cho một skill bằng video mẫu, nhận xét và chấm điểm của anh. Không phải huấn luyện trọng số mô hình.
- Ba việc dưới đây **không phải ba sản phẩm rời**. Tất cả sẽ về một skill: `dsh-talking-head` (thư mục `skills/minimal-talking-head/`; ai được ghi: xem §16, DSH CẤM).
- Đích: skill đủ rõ để model rẻ làm được phần máy; phần gu (chọn lời, thiết kế cảnh, soi duyệt) vẫn do model mạnh.
- Minimal là xương sống. Học thêm là lồng ghép vào, không phải chọn một bỏ một.

## Cập nhật 30/12/2026: chạy được từng chặng trên VPS
- Chép lời, cắt, dựng hình, ghép tiếng đều đã chạy trên VPS bằng `scripts/chay.sh` và `render/dung.sh` (cách gọi: `scripts/README.md` của skill). Bản đang dùng ở `~/sokinl-ws/skills/minimal-talking-head`, bản lưu git ở `~/kho-mac/skills/minimal-talking-head`.
- Kit bylucus đủ 7/7 style (`skill_knowledge/hieu-ung/kit-bylucus.md` mục 7). Bộ kiểm C1, Y3 đã vá, ngưỡng giữ nguyên.
- Còn thiếu: một video mới đi trọn D1 → D6 cùng anh; nhạc tự sinh (chưa có công cụ hợp với VPS).

## Cập nhật 16/12/2026: nhánh minimal nâng cao đã vào skill
- Gọi bằng `/minimal-talking-head` (tên khác của `dsh-talking-head`, file `skills/minimal-talking-head/alias/minimal-talking-head/SKILL.md`, link `~/.claude/skills/minimal-talking-head`).
- Luật: `skill_knowledge/luat-phong-cach-minimal-nang-cao.md` (sổ 10 video). Học thêm video mẫu: `skill_knowledge/minimal-nang-cao-hoc-them.md`.

## Cập nhật 16/12/2026 (chiều): 5 skill con, tách lời, công tắc kiểu video (commit `addb0d2`)
- **5 skill con** (anh chốt 16/12, từ 18/12 mỗi skill con một file `skills/minimal-talking-head/skill-con/<số>-<tên>.md`, `SKILL.md` gốc chỉ giữ danh sách + đường dẫn + luật chung; phân vai anh chốt 18/12: A-roll dùng 17 hiệu ứng, B-roll/FS vẽ bằng mã dùng kit cứng bylucus): 1 Tách lời · 2 Theme · 3 Thumbnail · 4 SFX + nhạc nền · 5 Animation (chuyển cảnh gộp vào đây). Quy trình: video vào → **Opus** chọn giá trị cho từng skill con, ghi lý do vào `planning_document.md` → giao thợ → nghiệm thu.
- **Tách lời = skill riêng `sokinl-tach-loi`** (`skills/sokinl-tach-loi/`: `can_moc.py`, `cat_got.py`, `soat_mep.py`). Không có lựa chọn: luôn chạy. Luật: chữ trên video là lời nói thật, cắt chỉ được bỏ chữ. Trước khi giao DSH cắt phải làm đủ mục «Soát trước khi giao DSH» (8 bước, rút từ Kin 14/12: v11 → v18 mất 8 lượt). Bản cắt v18 anh nghe duyệt.
- **Thumbnail + intro = skill riêng `sokinl-thumbnail-intro`** (`skills/sokinl-thumbnail-intro/`, anh Long 17/12): làm cho mọi video kể cả bản training; thứ tự đầu video = câu sốc (2–5 s) → intro thương hiệu SoKinL (1,5–2 s) → thân. Opus thiết kế, Gem tạo hình, chữ/logo ghép bằng code.
- Theme: chống lối mòn an toàn, anh vẫn chốt ở D1. Thumbnail: mặc định không làm; khi làm thì giao Gem ([[gemini]]). Nhạc: ACE-Step hoặc Google music (Flow), chưa nối vào quy trình. Animation: Remotion là khung duy nhất; HyperFrames, Three.js, Flow/Veo chỉ xuất clip đưa vào.
- **Công tắc kiểu video:** dòng `Kiểu video: diễn giải` (mặc định, như Brooks) hoặc `Kiểu video: giải thích` trong `planning_document.md`. Giải thích phải khai `Câu cần hình thật: N/M` ≥ 1/3. Tỉ lệ A-roll / B-roll+ảnh / toàn màn hình: diễn giải 50–62 / 20–36 / 12–22 %, giải thích 35–50 / 30–45 / 15–25 %. Bộ kiểm `checks/check-mth-p2.py --kieu auto` (K4 in kiểu đang áp; chạy lại 4 job cũ, kết quả giống hệt).
- Cắt nhịp: p1d khe «liền» 0,08 s; p1i nhớ lịch sử khe; `nghe-nhip.py` có cờ `"hoi": true` cho chỗ kéo hơi không thanh.

## Sơ đồ

    Luồng 1  UPGRADE (nhánh gốc minimal) ──────┐
    Luồng 2  BẢN NÂNG CAO (training thêm) ─────┼──> skill dsh-talking-head (bản gộp, anh duyệt)
    Luồng 3  TRAINING KALLAWAY ────────────────┘

- Luồng 2 sẽ gộp với luồng 1. Luồng 3 sẽ gộp vào skill.
- Chưa chốt: thời điểm gộp và thứ tự gộp. Mỗi lần gộp phải có anh duyệt.

## Luồng 1: upgrade skill dsh-talking-head
- Mẫu: video lnF3TUIWkO4 + nhận xét của anh trên các bản dựng thật.
- Đang giữ: Claude Team (thu về từ Pro ngày 01/12, xem [[ban-do-viec-ban-giao]]); Pro chỉ trả lời câu hỏi; bàn giao theo HANDOFF.md trước 15/12.
- Trạng thái 01/12: lượt 1 đã khoá; skill đã commit cục bộ (`de9b86c`, chưa push); lượt 3 (video Kin "trả tối thiểu thẻ tín dụng") có master v4, anh xem rồi: chưa đạt, xa chuẩn Brooks (ông Arthur Brooks, người trong video mẫu), xa nhất ở chuyển động và B-roll.
- Gói training DSH cho hai trục này: `work/2026-12-01-ban-giao-team/dsh-train-chuyen-dong-broll/` (khoảng cách, 13 luật máy, giáo trình B0 đến BK, bộ đo `scripts/kiem_video.sh`). Anh duyệt quyết định 01/12: theo Brooks cho nhịp và B-roll, bỏ luật nhoè mọi điểm cắt, sáng B-roll 45-120, B-roll bài luyện lấy Pexels.
- Nguồn B-roll là lựa chọn theo từng cảnh (anh chốt 07/12): `claude-ve` (Claude viết mã vẽ) hoặc `gemini-flow` (Claude viết prompt, Gemini trên Flow sinh ảnh/video, project `Long-Sokinl`). Chi tiết ở `skills/minimal-talking-head/SKILL.md` P3 mục 1 và [[chi-huy]].
- 07/12 anh soi Kin 2 v5, 4 lỗi thành luật: cằm ≤ Y 64 % + lớp tối đáy bắt đầu ≥ cằm + 40 px (`skill-con/1-tach-loi.md` P1 bước 4); FS/FS-T dựng giàn trước, không khung trống, không mảnh đứng chờ > 2,5 s (luật 14b long-ghep); phụ đề FS-T là cụm 2-5 từ, bỏ 1 chữ/khung (luật 11 sửa). Cổng máy mới `checks/check-mth-fst.py` (K1-K4, ca thử ngược v5 trượt cả 4, `work/2026-12-06-kin-tap2-dung/qc/fst-v5.json`). Bản cũ: `SKILL.truoc-kin2v5-0712.md`.
- 07/12 (tối) anh chê B-roll Opus vẽ «tạm ổn, chưa đẳng cấp», rồi chê mẫu Chart Grow cột 3D «cơ bản, còn rất AI». Từ đây mỗi B-roll phải mang ít nhất 1 trong 17 hiệu ứng (ảnh tham chiếu) và theo luật sàn chống AI rút từ repo hallmark. **Cấu trúc giữ nguyên:** minimal + Kallaway, B-roll tách riêng (FS / FS-T), không đưa đồ hoạ ra sau lưng người. Chi tiết: `skills/minimal-talking-head/skill_knowledge/17 hieu ung B-roll.md`. Báo cáo cho team: `work/2026-12-06-kin-tap2-dung/work/p4/broll-mau/HANDOFF-CHO-TEAM.md`.
- 07/12 (khuya) LaiKep: anh so 3 bản (v3 cột 3D, hallmark lưới phẳng, hallmark phối cảnh) và chọn v3. Mẫu chuẩn (anh duyệt 07/12): v3 qua luật hallmark + «lửa năm 3» (`kin2/kc/chartgrow-h.tsx`, video `laikep-hallmark/chartgrow-h.v2-lua.mp4`). Luật sàn hallmark có miễn trừ: khối 3D mặt phẳng và ánh sáng môi trường được dùng. **Phạm vi: chỉ skill talking-head** (anh chốt, không mở sang skill ảnh/video khác). Chi tiết: `skills/minimal-talking-head/skill_knowledge/17 hieu ung B-roll.md`.
- 08/12 Kin 2 v7: anh đòi dùng 17 hiệu ứng **rộng, không tối thiểu**. 28/28 cảnh B-roll có hiệu ứng, 12/17, bằng các bộ bọc theo chữ được nói (`kin2/kc/fx.tsx`). Bỏ trần «3–5 hiệu ứng» em tự đặt. Bài học cho team: `work/2026-12-06-kin-tap2-dung/work/p4/BAI-HOC-v7.md`. **Anh duyệt v7 ngày 08/12** (`kin2.v7-hieuung.mp4`, 204,76 s, −14,2 LUFS, check-mth-fst ĐẠT); bản mốc v6-chot. **Chỉ là video training, KHÔNG golive** (anh chốt 08/12): kịch bản/nội dung Kin 2 chưa đủ hay, anh sẽ chọn kịch bản mới sau; training tiếp.
- Vòng tự duyệt của DSH dùng MiniMax M3 (ngoại lệ `AGENTS.md` §0.1, anh duyệt 01/12). Ảnh gửi M3 phải cạnh dài từ 2400 px, vì ở 1600 px nó bịa nhãn; luôn truyền `--hop-le`. Chưa hiệu chuẩn, nên chỉ là gợi ý chỗ sửa, không làm điều kiện dừng.
- Việc: PC `jobs\2026-11-15-minimal-talking-head\`, `jobs\2026-11-30-kin-tra-toi-thieu-quay-lai\`; Mac `work/2026-11-30-mth-luot3-kin/`.

## Luồng 2: training bản nâng cao (`minimal-nang-cao`)
- Mẫu: video g9xoKm5DEeU (cùng tác giả) + 66 reel @arthurcbrooks, chỉ tham khảo nội bộ.
- Đang giữ: **Claude Team, 100 % từ 01/12** (phiếu `C-20261201-01`).
- Trạng thái 01/12: kế hoạch bản 2 anh đã duyệt, 4/29 ô; DSH đang chạy bài thử kiểm chứng `mnc-dsh-kc2-0112`.
- Anh chốt 01/12: Team toàn quyền, được ghi vào thư mục skill ngay (§16 đã sửa).
- Việc: PC `jobs\2026-12-01-minimal-nang-cao\`; Mac `work/2026-12-01-minimal-nang-cao/`.

## Luồng 3: training Kallaway
- Mẫu: tham khảo "17 loại cảnh". Học kỹ thuật chuyển A-roll và B-roll: thẻ người nói (FS-T), cắt thẳng, nhịp.
- Đang giữ: Claude Team (thu về từ Pro ngày 01/12), DSH dựng.
- Trạng thái 03/12: **hạn xong 08/12** (mốc `M1208-KALLAWAY`). Bản lồng ghép `output/luot2_longghep.v2-nenmo-m1.mp4` anh duyệt 02/12. Anh duyệt gói luật 03/12: đã chép vào skill nhánh **`minimal-long-ghep`** (`skill_knowledge/Rule Book - bo sung long-ghep.md`, `checks/check-mth-long-ghep.py`, 6 dòng ở `SKILL.md`, bản cũ `SKILL.truoc-longghep-0312.md`); luồng 1 vẫn 14/14. Commit cục bộ `ea71eee` 03/12 (chưa push). Phần luật của mốc đã xong; còn việc ngoài mốc ở `team/ke-hoach-M1208-KALLAWAY.md`. Luật nguồn `work/2026-12-01-minimal-long-ghep/team/luat-L1-L7.v2.md`; L7 để sau 08/12; chiều cắt FS-T → A-roll chờ chốt.
- Việc: PC `jobs\2026-11-30-tham-khao-kallaway\`, `jobs\2026-12-01-minimal-long-ghep\`; Mac `work/2026-12-01-minimal-long-ghep/`.

## Luật khi làm
- Ghi rõ việc thuộc luồng 1, 2 hay 3 trong đề bài và báo cáo.
- Mỗi luồng ghi vào thư mục việc của mình. Chưa được anh duyệt thì không đưa luật của luồng 2, 3 vào luật nhánh gốc.
- `SKILL.md`: mỗi lúc một phiên sửa, giữ bản cũ bằng hậu tố.
- Chỉ huy: Claude Team. Pro là worker. DSH và Gem (Gemini worker, AGENTS §0.1) không ghi vào thư mục skill, xem [[vung-cam]], [[pro-ca-nhan]], [[gemini]].
- Mức bàn giao Pro → Team, việc nào đủ, việc nào thiếu: [[ban-do-viec-ban-giao]].

## Hai cổng máy (anh Long duyệt 08/12/2026)
- **Cổng cơ khí:** `.claude/settings.json` → hook `tools/hooks/opus-co-khi-gate.sh` (PreToolUse Bash). Chat Claude gõ ffmpeg / remotion render / whisper / p1*, p4* / render-*.sh thì phải chờ anh bấm duyệt. DSH có `DSH_SESSION_ID` được miễn. Lý do: test ngẫu nhiên 08/12, Opus biết luật §0.1 vẫn tự cắt + render.
- **Cổng D1:** `skills/minimal-talking-head/checks/check-d1.sh <job>`, gọi trong hook (remotion render ở `work/<ngày>-<tên>/`) và trong `render/p3l2_render.sh` (cần `MTH_JOB`). Thiếu dòng `D1: anh Long chọn …` trong `work/look.md` thì từ chối. Lý do: Opus lấy look Kin 2 v7 cho video khác, bỏ D1. Miễn (anh Long 18/12): job hiệu ứng làm riêng có `loai: hieu-ung` trong `<job>/MUC-DICH.md`.
