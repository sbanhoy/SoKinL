# Task: Gom hồ sơ duyệt Kallaway (bản lồng ghép + luật L1–L7) — chỉ đọc

<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=15
risk=R1
approved_by=truc-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-12T09:10+07:00
map_note=khong-doi: chỉ gom bằng chứng đã có để anh duyệt, không sửa skill
muc_tieu_cha=M1208-KALLAWAY
write_scope=.agents/runs/ho-so-kallaway-1212/**
qc=test -s .agents/runs/ho-so-kallaway-1212/HOSO.md
qc=grep -Eq "L1" .agents/runs/ho-so-kallaway-1212/HOSO.md
qc=grep -Eq "L7" .agents/runs/ho-so-kallaway-1212/HOSO.md
-->

## Mục tiêu
Mốc `M1208-KALLAWAY` chỉ thiếu bước anh duyệt: bản đồng bộ luồng 3 đã rà xong 10/12 nhưng chưa có
một chỗ gom đủ "bản lồng ghép" và "luật L1–L7" để anh đọc một lần. Task này gom thành một hồ sơ duyệt,
chỉ đọc, không sửa `skills/minimal-talking-head/`.

## Vũ khí bắt buộc (Power Bundle)
- Không áp dụng (việc gom hồ sơ, không dựng hình).

## Input
- `.agents/runs/ra-soat-luong-3-kallaway-1210/RESULT.md` và file trong run đó (nguồn chính).
- `skills/minimal-talking-head/SKILL.md` và `skill_knowledge/` (chỉ đọc, để biết luật nào đã có).
- `work/*kallaway*` nếu có.

## Việc phải làm
1. Liệt kê mọi file Kallaway tìm được: đường dẫn + 1 dòng nội dung + ngày sửa.
2. Trích danh sách luật L1–L7 đúng như bản đã rà, mỗi luật 1 dòng, ghi nguồn (file + mục).
3. Đối chiếu từng luật với `SKILL.md`: đã có / chưa có / có nhưng khác. Ghi rõ chỗ khác.
4. Ghi 3 câu hỏi cần anh chốt (ví dụ: gộp luật nào, giữ nguyên văn hay viết lại).
5. Không sửa file nào ngoài `write_scope`. Thiếu nguồn thì ghi rõ thiếu gì, `status=blocked`.

## Acceptance (đo được)
- [ ] `.agents/runs/ho-so-kallaway-1212/HOSO.md` tồn tại, ≤ 60 dòng.
- [ ] Có đủ 7 luật L1–L7, mỗi luật kèm trạng thái đối chiếu với skill.
- [ ] Có mục "Câu hỏi cho anh" ≤ 3 câu.
- [ ] Không file nào ngoài `write_scope` bị sửa.

## Ràng buộc
- Chỉ đọc `skills/minimal-talking-head/`; tuyệt đối không ghi vào đó.
- Không gọi mạng, không chạy `git push`, không `launchctl`.
- Thời gian tối đa: `timeout_min` phút.

## Lệch spec
- Không lệch chỗ nào thì ghi đúng chữ `không`.

## Báo cáo cần có
- Tóm tắt; file đã ghi; QC (lệnh + kết quả); lệch spec; việc còn lại.
