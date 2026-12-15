# HANDOFF 09/12/2026: thống nhất 4 agent (chỉ huy, Pro, Gem, DSH)

Chat cũ: `session_01PeAP36nH55kDeyhswsK7We` (dọn rác + merge repo, xong). Chuyển chat vì đèn WARN.
Anh Long đã DUYỆT (09/12, «Duyệt») toàn bộ việc dưới đây. Làm tới cùng, không hỏi lại; chỉ dừng ở việc khó lùi ngoài phạm vi.

## Ý anh (nguyên văn rút gọn)
Bốn bên phải là một tập thể có quy tắc chung: anh bảo cài một skill thì cả bốn đều thấy và dùng được;
việc đang dở (ví dụ Pro hết quota) thì chuyển sang Gem làm tiếp, KHÔNG bắt DSH tách lại, dùng lại đầu ra đã có.
Ảnh mẫu anh gửi: bài natecue «Cấu trúc thư mục AI Agentic Workspace» (CLAUDE.md, .claude/{hooks,skills,agents,rules}, _client-context, _sop, _memory-logs, Output).

## Đã xong ở chat cũ
- Dọn 70 → 52 GB (vào Thùng rác), archive 4 repo, merge PR #1 #2. Commit `14a6ab9`, `28a9f98` (đã push).
- **§16 đã sửa** (commit `3b54365`, đã push): chỉ Claude Team sửa skill minimal (`SKILL.md`, script, `checks/`, `skill_knowledge/`, `HANDOFF.md`); Pro/Gem/DSH được DÙNG skill, đầu ra vào `work/<ngày>-<việc>/`. Đã sửa khớp `map/luat/vung-cam.md` §2.1, `map/phong-ban/pro-ca-nhan.md`, `map/00-bat-dau.md`.

## Chat thứ 2 (09/12 19:20–19:50) đã xong A + B — commit `5c145c3` (đã push)
- **A XONG:** skill 8,7 → 1,7 GB; hàng → `work/2026-12-01-minimal-long-ghep/tu-skill/`; bản cũ → `skills/minimal-talking-head/_lich-su/`; `render/job_env.sh` (JOB_DIR/MTH_JOB → `$JOB/remotion/{public,out,logs}`, `--public-dir`); nghiệm thu phiếu DSH `mth-tach-skill-still-0912`: ảnh ra `work/2026-12-09-tach-skill-thu/…`, `find -newer` trong skill rỗng (trừ cache `node_modules`). Chi tiết: `HANDOFF.md` của skill mục 00. Claim skill đã trả.
- **B XONG:** `.agents/templates/JOB-template.md`, `work/2026-12-08-mth-3ban/JOB.md` (mục «Bản Pro»; `pro/status.md` có dòng trỏ), `map/quy-trinh/ho-so-viec.md` + mục 8 `giao-viec-dsh.md` + dòng ở `00-bat-dau.md`; map-lint 0 lỗi. Test bàn giao (subagent haiku chỉ đọc JOB.md): ĐẠT 4/4.
- **CÒN: C** (dưới). Chat thứ 2 chuyển vì đèn WARN.

## Chat thứ 3 (09/12 ~20:00–20:30) đã xong C
- Kho = `skills/` (lý do: `map/cong-cu/kho-skill.md`). `tools/skill-sync.sh` (sync/--check/--check-repo/--import/--prune-broken/--dry): link `~/.claude/skills` + `~/.commandcode/skills`, thay bản trùng ở `~/.agents/skills`, sinh `skills/SKILLS.md`; bản thay chuyển vào `~/.agents/skill-archive/skill-sync-*`.
- Nhập 78 skill (+ minimal = 79), 207 link, 19 link hỏng → archive. Gu: bản KHOÁ che `ds-gu-anh-long` ở `~/.commandcode/skills` (DSH trước đó liệt kê được gu thật). Ngoài kho: `agentvid-motion-*`, gu, `impeccable`.
- Kiểm: `--check` XANH; skill thử `zz-thu-cai-skill` cài → Claude + `command-code skills list` + SKILLS.md đều thấy → gỡ. Gem: đọc `skills/SKILLS.md` (ghi ở `map/phong-ban/gemini.md`), chưa chạy phiếu Gem thật.
- Luật gốc: `tools/root-allow.txt` (64 tên) + `tools/root-lint.sh` + `tools/githooks/pre-commit` (`core.hooksPath` đã bật); `map/luat/goc-repo.md`.

## Việc phải làm (thứ tự)

### A. Tách skill minimal: cách làm ở skill, hàng đang dựng ra `work/`
Hiện `skills/minimal-talking-head/` (8,7 GB) lẫn hai thứ. `remotion/`: `out/` 3,9 G · `public/` 1,7 G · `bak/` 776 M · `node_modules/` 693 M · `src/` 776 K · `logs/`. Ngoài ra `output/`, `luot1-ban-giao/` 697 M, `logs/`, nhiều `*.bak`, `SKILL.truoc-*.md`, `HANDOFF.v*.md`.
1. `bash tools/scope-claim.sh claim skills/minimal-talking-head "tach skill"` (Team). Kiểm không ai render (`tools/core/render-lock.sh status`, `ps`).
2. GIỮ ở skill: `SKILL.md`, `HANDOFF.md`, script, `checks/`, `skill_knowledge/` (KHÔNG dọn `skill_knowledge/frames`), `ref_raw/`, `bang-gu/` (gu: không đọc nội dung, §14.3), `remotion/{src,package.json,tsconfig.json,node_modules,prep}`.
3. CHUYỂN ra `work/` (đúng job sinh ra nó; không rõ thì `work/2026-12-01-minimal-long-ghep/tu-skill/`): `remotion/out`, `remotion/public`, `output/`, `luot1-ban-giao/`, `logs/`. Bản cũ (`*.bak`, `remotion/bak`, `SKILL.truoc-*`, `HANDOFF.v*`) → `skills/minimal-talking-head/_lich-su/` hoặc `_archive/`.
4. Sửa script render/prep nhận `JOB_DIR` (Remotion `--public-dir`, đường out) thay đường cứng trong thư mục skill. Tìm bằng `grep -rn "remotion/out\|public/\|output/" skills/minimal-talking-head --include=*.sh --include=*.py --include=*.mjs --include=*.ts`. Đã thấy: `render/p3l2_render.sh`, `remotion/RENDER_CMD.txt`, `stills.sh`.
5. Nghiệm thu: render 1 still (phiếu DSH, cơ khí) với `JOB_DIR=work/...` → file nằm trong `work/`, `find skills/minimal-talking-head -newer <mốc> -type f` = rỗng. Ghi chỗ đổi vào `HANDOFF.md` của skill.

### B. Hồ sơ việc chuẩn `JOB.md` (theo bước, không theo agent)
1. Mẫu `.agents/templates/JOB-template.md`: mục tiêu + mốc cha; skill dùng (đường + commit); **đang cầm: <bên>**; bảng bước `bước | trạng thái | ai làm | đầu ra (đường) | bộ kiểm | dùng lại được?`; dữ kiện chung chỉ đọc; điểm dừng chờ anh; nhật ký ngắn (mỗi dòng: giờ · bên · việc · file).
2. Áp thử: `work/2026-12-08-mth-3ban/JOB.md`. Job này là SO MÙ 3 bản (DSH · Pro · Gem), xem `BRIEF.md`; dữ kiện chung đã dùng chung ở `nguon/` (S0, DSH làm một lần), đó là mẫu đúng. Chuyển `pro/status.md` thành mục «Bản Pro» trong JOB.md (giữ file cũ, thêm dòng trỏ). Trạng thái Pro hiện: P1b DSH xong, qc TRƯỢT 7/9 (K3 bản cắt 94,93 s vượt cổng 40–62; K5 whisper nghe sai tên riêng), Pro đang sửa chữ duyệt A1b/A4/C2; bước kế: Pro sửa KB/keep rồi phiếu P1b lại hoặc nới cổng có lý do.
3. KHÔNG cho Gem dựng tiếp bản Pro thật (sẽ phá so mù). Test bàn giao bằng câu hỏi: một agent độc lập (phiếu Gem R0, hoặc subagent model rẻ), chỉ được đọc `JOB.md` + đường nó trỏ, trả lời: (a) bước kế của bản Pro, (b) file nào dùng lại, (c) có cần DSH tách/whisper lại không, (d) điểm dừng chờ anh. Đạt = 4/4 khớp `pro/status.md`. Ghi kết quả.
4. Thêm vào `map/quy-trinh/giao-viec-dsh.md` (hoặc ghi chú mới `map/quy-trinh/ho-so-viec.md` + map-lint): mọi việc ≥ 2 bước có `JOB.md`; đổi người cầm = sửa dòng «đang cầm» + ghi nhật ký; phiếu DSH/Gem/Pro trỏ về JOB.md.

### C. Kho skill chung (sau khi A, B đạt)
Hiện trạng đo 09/12: `~/.claude/skills` 105 mục (link tới 5 nguồn: `.agents/skills`, `~/.agents/skills`, `~/.agents/skill-library`, CuaDriver.app, `writings/rd-repos/emilkowalski-skills`); `~/.commandcode/skills` (DSH) chỉ 1; Gem không có kho; `$WS/skills/` chỉ có minimal.
1. Nguồn duy nhất trong repo (đề xuất `$WS/skills/` hoặc `.agents/skills/`, chọn một, ghi lý do). `tools/skill-sync.sh`: link sang `~/.claude/skills` + `~/.commandcode/skills`, sinh `skills/SKILLS.md` (tên · mô tả 1 dòng · ai dùng) cho Gem đọc đầu phiếu. KHÔNG đụng tầng đóng băng (`agentvid-motion-*`, `sokinl-brand`), KHÔNG đưa gu (`ds-gu-anh-long`) vào kho chung (§14.3).
2. «Cài skill» = thả vào kho + chạy sync + 1 dòng SKILLS.md. Kiểm: DSH (`command-code` liệt kê skill) và Gem (đọc SKILLS.md) đều thấy skill mới.
3. Luật gốc: danh sách thư mục được phép ở gốc + bộ kiểm (CI/hook) báo đỏ khi gốc có mục lạ (vụ `ngay-6-*` 09/12 do test sinh ra).

## Luật nhắc
- Opus thẩm mỹ, DSH cơ khí: render/ffmpeg/whisper → phiếu DSH. Không render song song.
- Mỗi bước xong: báo anh ≤ 12 dòng. Sửa AGENTS.md ngoài §16 thì hỏi anh.
- Đổi hệ thống → sửa `map/` + `python3 tools/map-lint.py map` (+ graphify nếu có).
- Commit đúng file của việc mình (nhiều file M của chat khác). Cuối turn: `bash tools/ctx-meter.sh --brief`.

## Còn mở sau phần C (chỉ huy chat gốc, 09/12 tối)
- Gem chưa thử thật: phiếu Gem kế tiếp phải yêu cầu Gem tự đọc `skills/SKILLS.md` và nêu 2 skill sẽ dùng (anh duyệt «Ok»).
- Chỗ đặt gu `~/.agents/skills/ds-gu-anh-long`: anh muốn BÀN LẠI, chưa dời.
- Bản Pro: anh chọn giữ dài ~95 s; đã ghi `JOB.md` + `.agents/inbox/pro/PHIEU-PRO-03b-anh-chon-ban-dai.md`.
