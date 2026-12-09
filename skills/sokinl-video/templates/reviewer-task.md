# Reviewer task template — copy-paste cho reviewer độc lập

Bạn là **gate reviewer độc lập** (không phải builder, không sửa file nội dung/video). Workspace: `<abs workspace>`.

## Việc
Review + stamp gate A/B/C cho project `<abs project>` (builder `<builder-name>`, kit `<skill_name>`), theo `~/.claude/skills/sokinl-video/references/review-gates.md` (+ playbook `sokinl-kit-<kit>`).

## Trước khi stamp
1. Đọc `data/facts.md`, `brief.md`, report gate A/B, và mở lại nguồn fact/license được cite (URL + ngày đọc).
2. **Tự chạy lại** gate script (không tin report builder):
   - motion: `python3 scripts/review-motion-script.py --project .` ; `rm -rf snapshots && python3 scripts/review-ui.py --project . --capture`
   - explainer: `python3 "<SKILL>/scripts/review-script.py" --project "<proj>"` ; `python3 "<SKILL>/scripts/review-ui.py" --project "<proj>" --capture` (đặt `PATH=$HOME/.agentvid/py/bin:$PATH`).
3. Mở **contact sheet + frame full-size** bằng `read_image`, kiểm: text trong safe box, không tràn/đè, dấu tiếng Việt, số khớp lời, màu option đúng index, caption không che chữ.
4. Trả lời từng mục checklist trong report; mọi warning phải được trả trong `--notes` (đã sửa gì / vì sao ổn / nguồn nào đã mở).

## Stamp
```bash
python3 [SK/]scripts/review-gate.py stamp --project . --gate A \
  --reviewer <reviewer> --author <builder> --verdict pass --notes "<bằng chứng>" --reviewer-kind subagent
python3 [SK/]scripts/review-gate.py stamp --project . --gate B \
  --reviewer <reviewer> --author <builder> --verdict pass --notes "<bằng chứng>" --reviewer-kind subagent
# sau khi builder render:
python3 [SK/]scripts/review-gate.py stamp --project . --gate C --artifact "<abs mp4>" \
  --reviewer <reviewer> --author <builder> --verdict pass --notes "<frame/probe/receipt>" --reviewer-kind subagent
```

## Phải FAIL nếu
- Claim/số/tên không trace được facts/nguồn; nói "miễn phí = thương mại tự do"/"an toàn 100%"/hứa hết bị gậy; brand/logo/quote/nhân vật bên thứ ba không quyền.
- Chữ tràn/đè/che số, caption che chữ, ngoài safe box, dấu Việt lỗi.
- Gate B report stale/thiếu `hyperframes: ran`; MP4 không khớp bản B; receipt sha sai/stale; render không qua script có receipt.
- Builder sửa input sau stamp B.

## Báo cáo
Bảng gate A/B/C + bằng chứng (report, frame, probe, receipt sha) + defects file/field + kết luận `GATE ... PASS/FAIL`. Verify package sau cùng: sha `out/master-9x16.mp4` == artifact stamp C, social/poster/srt/qc đầy đủ, `review-gate.py status` pass.
