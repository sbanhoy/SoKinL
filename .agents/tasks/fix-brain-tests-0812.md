# Task: sửa 4 test đỏ trong tools/brain (bomPhieuPlan x3, S0 tick x1)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=45
risk=R1
approved_by=anh-long
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-08T23:00+07:00
map_note=khong-doi: sửa lỗi test/mã nội bộ tools/brain, không đổi hệ thống
muc_tieu_cha=M-NEN
write_scope=tools/brain/**
qc=node --test tools/brain/plan-phieu.test.mjs tools/brain/tick.test.mjs tools/brain/s0.test.mjs
qc=node --test tools/brain/*.test.mjs
qc=python3 tools/map-lint.py map
-->

## Mục tiêu
`node --test tools/brain/*.test.mjs` xanh toàn bộ (hiện 251/255). Báo cho từng test: nguyên nhân thật và đã sửa mã hay sửa test.

## Input
- `tools/brain/plan-phieu.mjs` + `plan-phieu.test.mjs`: 3 test `bomPhieuPlan` đỏ (`actual: undefined, expected: 3/1`, `actual: false, expected: true`).
- `tools/brain/tick.mjs` + `tick.test.mjs`: test "S0: không có s0.json thì tick y như cũ" đỏ vì mảng thực tế `['chay-task','canh-bao-dia','sinh-now']`, mong `['chay-task','sinh-now']`.
- Tham khảo `git log -p` các file trên để biết thay đổi nào gây đỏ (S0 đóng 03/12, P3.1 04/12 ghi phiếu R0-R1 thật).

## Việc phải làm
1. Chạy 3 file test, ghi nguyên văn lỗi từng test vào RESULT.
2. Với mỗi test đỏ, lần `git log` tìm commit đổi hành vi, rồi phân loại: (a) hành vi mới là CỐ Ý, test lỗi thời; hoặc (b) mã sai.
3. (b) → sửa mã. (a) → chỉ sửa test khi có commit/ghi chú chứng minh cố ý (dẫn commit), sửa đúng chỗ, không nới điều kiện cho xanh. Không rõ thì dừng, `status=blocked`, ghi câu hỏi.
4. Chạy lại toàn bộ `node --test tools/brain/*.test.mjs`.

## Acceptance (đo được)
- [ ] Mọi `qc=` xanh, chạy lại độc lập.
- [ ] RESULT.md ≤ 40 dòng: bảng 4 test · nguyên nhân · (a)/(b) · commit dẫn chứng · file đã sửa.
- [ ] Không đụng file ngoài `write_scope`; không xoá/skip/`.only` test.
- [ ] Báo cáo: JSON đúng schema.

## Ràng buộc
- Không đụng tầng đóng băng, `AGENTS.md`, `tools/night/checks/*` (bộ kiểm có khoá), plist, `~/Library`.
- Không commit, không push.
- Thời gian tối đa: `timeout_min` phút; trần ~100 bước, thấy lặp thì dừng báo.
