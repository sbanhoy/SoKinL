# Cây thư mục

> Tách từ `SKILL.md` ngày 18/12/2026 (anh Long duyệt); chữ giữ nguyên văn. `S` = `skills/minimal-talking-head`, `J` = thư mục việc của video. Luật chung (luật xưởng, 6 điểm dừng, «Không được làm») ở `S/SKILL.md`.

```
S/ (Mac, repo xưởng)
├── SKILL.md · HANDOFF.md
├── skill_knowledge/  Rule Book.md (mục lục) + rule-book/ (5 file tách 18/12) + 2 file bổ sung + bổ sung long-ghep (chỉ khi khai nhánh) · Lookbook/ · Inspiration Guide/ · Breakdowns/ · kallaway/ (công thức + bảng kiểm kịch bản)
├── scripts/          P1–P4 (Python; Mac: `source ~/mth-env/env.sh` — venv 3.11 + model offline; PC: venv .vfx-pc; chọn bằng `MTH_VFX`; README.md)
├── checks/           bộ kiểm check-mth-*.py, nghe-nhip.py, check-mth-chu.py
├── render/           mẫu script render Remotion trên Mac
└── remotion/         src/gu (gu-kit), src/luot1, src/luot2 (video đã làm = mẫu), src/thu (dựng thử), src/kitlg (component FS-T dùng lại, 05/12)
J/ (mỗi video)
├── status.md · raw/raw_clip.mp4 · SOURCES.md · RESULT.md
├── work/  transcript_ms.json · p1/keep_*.json · p1/nhip_*.json · .tmp/ · preprocessed_9x16{,_z110,_z120}.mp4
│          look.md · planning_document.md · p3/plan.json · remotion/scene_manifest.json · audio/ · sfx_cues.json
├── video/visual_render_1080p.vN{,.bare}.mp4 · output/final_master_1080x1920.vN.mp4 · qc/ · logs/
```
Mac **chưa chạy được bộ kiểm Python** (thiếu av, cv2, mediapipe…): chạy trên PC, hoặc dựng venv riêng `S/.venv-check` (HANDOFF §2).

Từ 18/12: `skill-con/` (5 skill con) · `tham-khao/` (file này, ai làm bước nào, chấm P5).
