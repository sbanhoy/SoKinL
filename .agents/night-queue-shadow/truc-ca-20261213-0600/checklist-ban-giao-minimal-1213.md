# Task: Checklist bàn giao minimal-talking-head trước 15/12 (shadow, chưa giao)

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=20
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-13T06:00+07:00
map_note=khong-doi: chỉ soạn tài liệu checklist, không sửa skill
muc_tieu_cha=M2412-4X4
write_scope=docs/ban-giao-minimal-1213/**
qc=test -s docs/ban-giao-minimal-1213/CHECKLIST.md
qc=grep -q "15/12" docs/ban-giao-minimal-1213/CHECKLIST.md
-->

## Mục tiêu
Pro cá nhân hết hạn và bàn giao skill `minimal-talking-head` cùng ngày **15/12/2026**, chỉ còn
2 ngày. Soạn checklist bàn giao để hôm đó chỉ việc tick: cái gì phải có, ai nhận, kiểm bằng lệnh gì,
cái gì sẽ mất khi hết Pro. **Task này chỉ viết tài liệu, không sửa skill.**

## Input (chỉ đọc)
- `skills/minimal-talking-head/` — chỉ đọc `SKILL.md` và `HANDOFF.md` nếu có, **không ghi vào đây**.
- `map/luat/vung-cam.md` §2.1 (ai được sửa skill) và `AGENTS.md` §16.
- `map/kenh/lo-trinh.md` mốc `M2412-4X4`.
- Các `checks/` trong skill: chỉ liệt kê tên file, không sửa.

## Việc phải làm
1. Liệt kê tài sản của skill: file bắt buộc, script chạy được, `checks/`, `skill_knowledge/`,
   `HANDOFF.md`. Ghi đường dẫn + có/không có.
2. Với mỗi mục, ghi **lệnh kiểm chạy lại được** (vd `test -f <path>`, `node --test checks/`)
   và kết quả hiện tại. Lệnh nào chưa chạy được thì ghi `chưa kiểm`, không đoán.
3. Ghi mục "Mất gì khi hết Pro": chỗ nào phụ thuộc dịch vụ trả tiền, chỗ nào chạy local.
4. Ghi `CHECKLIST.md`: bảng 4 cột (hạng mục · đường dẫn · lệnh kiểm · trạng thái), đầu file ghi
   hạn **15/12/2026**, cuối file 3 dòng "việc còn lại trước bàn giao".

## Acceptance (đo được)
- [ ] `docs/ban-giao-minimal-1213/CHECKLIST.md` có hạn 15/12, bảng 4 cột, và mục "Mất gì khi hết Pro".
- [ ] Mỗi hạng mục có lệnh kiểm cụ thể hoặc chữ `chưa kiểm`.
- [ ] Không có file nào trong `skills/minimal-talking-head/` bị sửa (ghi `git status --short` phần
      skill vào báo cáo; rỗng = sạch).

## Ràng buộc
- Tuyệt đối không ghi/sửa/xoá trong `skills/minimal-talking-head/`; chỉ đọc.
- Không cài lại kit, không đụng studio, không gọi mạng, không `git push`, không đụng dịch vụ.
- Không đọc file khoá. Không bịa số liệu về hạn Pro.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; rủi ro; việc tiếp theo.
