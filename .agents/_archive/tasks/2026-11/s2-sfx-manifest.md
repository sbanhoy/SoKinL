# Task: MANIFEST lõi ghi nhận bản gộp của file phụ render-audio-mix.mjs

<!-- meta
mode=accept-edits
effort=low
model=
timeout_min=15
risk=normal
approved_by=anh Long (chốt làm Đợt 3 — chuyển cụm kit sang Engine Motion v2, 15/11/2026)
approved_at=2026-11-15T13:20+07:00
resource=light
subagents=no
write_scope=tools/core/make-manifest.mjs
write_scope=sokinl-core/pipeline/MANIFEST.json
write_scope=sokinl-core/pipeline/merges/**
write_scope=.agents/runs/s2-sfx-manifest/**
qc=node tools/studio-ci/checks/check-sfx-fallback.mjs
qc=node tools/studio-ci/checks/check-core.mjs
qc=node tools/studio-ci/checks/check-apply-core.mjs
-->

## LUẬT LÀM VIỆC
**KHÔNG đọc file trong `tools/studio-ci/checks/`.** Chỉ chạy qc, đọc dòng `FAIL`. Đọc `tools/core/make-manifest.mjs` dòng 20–35 (bảng `MERGES`) và 80–101 (vòng `for (const d of importReport.deps)`). Nghĩ ngắn. 2 Edit + 1 lệnh chạy.

## Bối cảnh
Task trước đã sửa `sokinl-core/pipeline/scripts/lib/render-audio-mix.mjs` (thêm `pickSfx`, thiếu SFX thì thay/bỏ cue). `make-manifest.mjs` hiện throw `dep …: nội dung lệch bản gốc của kit` vì file phụ chưa có cách khai báo gộp.

## Việc phải làm
1. Ngay dưới bảng `MERGES`, thêm:
```
// File phụ (role=dep) đã sửa trong lõi: khai báo ở đây thì được phép lệch bản gốc của kit.
const DEP_MERGES = {
  "lib/render-audio-mix.mjs": { ids: ["claude-sfx-fallback-20261115"], notes: "Thiếu file SFX (vd cue mặc định synth-pop ở kit chỉ có pop/swish/chime) thì pickSfx() chọn SFX cùng loại có sẵn, không có thì bỏ cue + cảnh báo, không dừng build (lỗi thật 15/11: english-listening, farm)." },
};
```
2. Trong vòng `for (const d of importReport.deps)`:
   - điều kiện throw thành: `if (sha(coreText) !== sha(srcText) && !DEP_MERGES[d.file] && !…startsWith("// Shim:"))` (giữ nguyên phần Shim).
   - trong object `files.push({...})`: `merged: DEP_MERGES[d.file]?.ids || []`, và `mergeNotes:` ưu tiên `DEP_MERGES[d.file]?.notes` trước biểu thức cũ.
3. Chạy `node tools/core/make-manifest.mjs` (ghi lại MANIFEST.json). Nếu nó throw ở chỗ khác → DỪNG, ghi nguyên văn lỗi vào RESULT.md, không tự sửa thêm.

## Cấm
Chỉ ghi trong `write_scope`. Không sửa `render-audio-mix.mjs`, bộ kiểm, `core.json`. Không restart, không render.

## Acceptance
- [ ] 3 lệnh `qc=` pass. RESULT.md ≤ 3 dòng.
