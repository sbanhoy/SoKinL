# PHIEU-GEM-18: xét lại nhóm 6 GIU-LAI (commit hay giữ)

- Giao: chỉ huy, 10/12/2026. Anh Long: "em trao đổi với Gem rồi quyết định".
- Bậc: R1 (chỉ đọc + chạy lệnh đọc; ghi trong write_scope).
- write_scope: `work/2026-12-10-gem/`, `tmp/gem-18/`, `.agents/inbox/claude/TU-GEM-2026-12-10-18.md`.
- Không ghi `sokinl-ai/`, không `git add/commit`. Chỉ huy quyết và commit.

## Bối cảnh (đã đổi so với GEM-08)
GEM-08 (`work/2026-12-08-gem/PHAN-LOAI-CHUA-COMMIT-GEM-08.md` §Nhóm 6) xếp 4 file `GIU-LAI` vì "chưa rõ mức nối vào luồng chính":
`sokinl-ai/app/tools/{viral-kits-engine.mjs, google-flow-router.mjs, intelligence-ledger.mjs, intelligence-ledger.test.mjs}` (cả 4 vẫn `??`).

Sự thật mới chỉ huy đo 10/12 (Gem tự đo lại, đừng tin):
1. Mã ĐÃ commit nạp thẳng các file này: `git grep -l viral-kits-engine HEAD -- sokinl-ai/app` ra `tools/framejam-bridge.mjs`, `tools/simple-draft.mjs`; `intelligence-ledger` ra `tools/simple-draft.mjs`. `viral-kits-engine.mjs:1` nạp `google-flow-router.mjs`.
   → Ai clone repo ra máy khác thì studio không khởi động (thiếu module).
2. Commit `2945502` (GEM-15) vá phần tiêu đề (a) trong `viral-kits-engine.mjs` nhưng không commit file này, nên bản vá (a) phía engine chỉ có trên đĩa Mac.
3. `viral-kits-engine.mjs` giờ 1.873 dòng (GEM-08 ghi 1.866: chênh là vá SUA-11/GEM-15).

## Việc
1. Đo lại 3 sự thật trên bằng lệnh, dán lệnh + kết quả.
2. Thử clone sạch: `git worktree add /tmp/gem18-wt HEAD` (hoặc `git archive HEAD sokinl-ai | tar -x -C tmp/gem-18/clean`), rồi `node -e 'import("./sokinl-ai/app/tools/framejam-bridge.mjs")'` trong bản sạch. Ghi lỗi thật. Xong thì `git worktree remove /tmp/gem18-wt`.
3. Quét 4 file tìm khoá/token/passcode/URL nội bộ/đường dẫn tuyệt đối `/Users/...` (chỉ báo tên biến + `file:dòng`, KHÔNG in giá trị).
4. Chạy `node --test sokinl-ai/app/tools/intelligence-ledger.test.mjs` và `cd sokinl-ai && npm test`; dán dòng tổng.
5. Đề xuất 1 trong 3, có lý do đo được:
   - A. Commit cả 4 file ngay (sửa clone sạch), nợ test ghi sổ.
   - B. Commit 4 file + viết test đặc tả tối thiểu cho `viral-kits-engine` / `google-flow-router` trước (Gem viết test trong `tmp/gem-18/`, chỉ huy áp).
   - C. Giữ lại, nhưng gỡ import khỏi mã đã commit (nêu rõ chỗ, ảnh hưởng gì).
6. Mọi `file:dòng` tự soi bằng `sed -n` trước khi ghi (bài học GEM-07/09/10).

## Acceptance
- `work/2026-12-10-gem/BAO-CAO-GEM-18.md` ≤ 60 dòng: bảng đo (lệnh → kết quả), kết quả clone sạch, kết quả quét bí mật (không lộ giá trị), đề xuất A/B/C.
- `qc=` chỉ huy chạy lại: lệnh ở mục 1, 2, 4.
- Dừng: xong báo cáo; hoặc gặp file có khoá thì dừng, báo tên biến.
