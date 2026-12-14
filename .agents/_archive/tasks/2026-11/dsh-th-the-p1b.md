# Task: DSH dựng trọn video bằng skill dsh-talking-head — PHA 1b (làm lại hẹp): mốc chữ + đầu video + nhịp
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=90
risk=R1
approved_by=anh-long-3011
resource=heavy
depends_on=dsh-th-the-p1
subagents=no
constitution=
approved_at=2026-11-30T19:00+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-11-30-dsh-talking-head-the/**
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; test -s "$J/work/preprocessed_9x16.mp4" && test -s "$J/work/transcript_ms.json" && test -s "$J/work/p1/RESULT_p1.md" && test -s "$J/work/p1/RESULT_p1.v1.md"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; bash ~/claude-bridge/checks/mth-tong.sh 4 "$J/qc/verify/moc_chu.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-moc-chu.py --job "$J"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; bash ~/claude-bridge/checks/mth-tong.sh 8 "$J/qc/verify/p1.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 80 --dur-max 105 --asr-model large-v3 --tam-dau --cam-info "anh Long tu quay dien thoai 1080p ngang, may thap" --mat-info "nguon dien thoai may thap; khong phong khung cat dau (Rule Book bo sung luot 2, luat 13-14)"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; bash ~/claude-bridge/checks/mth-tong.sh 6 "$J/qc/verify/nghe_nhip.txt" python -X utf8 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat work/p1/nhip_dsh.json
-->

**Bối cảnh:** pha 1 (`.agents/runs/dsh-th-the-p1/`, `J/work/p1/RESULT_p1.md`) của em ghi `failed` (nghe-nhip 2/7), chuỗi dừng đúng luật. Chọn lời 9 mảnh của em **tốt — GIỮ NGUYÊN danh sách mảnh và nội dung** (chỉ được dời mép đầu/cuối mảnh ≤ 0,3 s để cắt sạch). Claude đo độc lập (không dùng whisper — whisper đặt sai mốc mấy chữ đầu file 2–4 s, đã kiểm trên lượt 2):
1. **Video mở đầu bằng 1,2 s lặng** (năng lượng tiếng: khung có tiếng đầu tiên @1,20 s) — hook phải vào ngay (≤ 0,30 s).
2. **Mốc chữ sai ở mảnh H:** `transcript_ms.json` ghi "tháng" @0,00 s nhưng tiếng đầu @1,20 s; "tháng/nào/bạn/tín/dụng/không" nằm trên khoảng lặng. Giả thuyết của Claude (em tự kiểm): `p1f_map_vi.py` chưa tính `cat_giua` — mốc tính theo đầu đảo tiếng chứ không theo điểm cắt. Các mảnh khác khớp khá (≥ 90 % chữ nằm trên tiếng). Chữ lên hình ở P3 theo mốc này → phải đúng.
3. **Em nói đúng về `p1i_n6.py`:** sàn khe đã sửa trong skill `max(0.10…)` → `max(0.25…)` (luật 13). **Chép lại** `skills/minimal-talking-head/scripts/p1i_n6.py` vào `J/pipeline/` trước khi dùng.
4. Bộ kiểm mới của skill: `skills/minimal-talking-head/checks/check-mth-moc-chu.py` (E1 tiếng đầu ≤ 0,30 s · E2 ≥ 90 % chữ nằm trên tiếng · E3 ≥ 95 % đoạn tiếng có chữ · E4 chữ đầu ±0,25 s quanh tiếng đầu). Lượt 2 đạt 4/4; bản hiện tại của em 2/4 (E1, E4).

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-11-30-dsh-talking-head-the`. Python: `source ~/mth-env/env.sh; export MTH_JOB="$J" MTH_KEEP=keep_dsh.json MTH_NHIP=nhip_dsh.json; cd "$J/pipeline"`. Luật BRIEF giữ nguyên.

## Việc
1. Giữ bản cũ bằng hậu tố trước khi ghi đè: `RESULT_p1.md` → `RESULT_p1.v1.md`, `transcript_ms.json` → `transcript_ms.v1.json`, `preprocessed_9x16*.mp4` → `.v1.mp4`, `cut_log.json` → `.v1.json`, `keep_dsh.json` → `.v1.json`, `nhip_dsh.json` → `.v1.json`.
2. Bỏ lặng đầu video: dời mép đầu mảnh H tới ~0,1 s trước tiếng đầu tiên của "Tháng…" (đo năng lượng trong raw), hoặc sửa chỗ p1d chèn lặng đầu — tuỳ gốc lỗi em tìm ra.
3. Sửa mốc chữ tận gốc trong bản chép `J/pipeline/p1f_map_vi.py` (tính đúng `cat_giua`/điểm cắt) — ghi rõ em sửa gì, vì sao. Không được dựng mốc bằng whisper toàn file.
4. Chạy lại `p1d_auto.py` ↔ `p1i_n6.py` (bản đã sửa) → `p1e_preprocess.py` → `p1f_map_vi.py`; rồi 4 lệnh qc. nghe-nhip giờ đo đúng chỗ: chỉnh khe theo luật nhịp của em (0,30 / 0,52 / 0,70 s), **không** rút khe < 0,25 s; ngập ngừng của chính anh Long trong nguồn mà không chỉnh được thì ghi lệch kèm số đo. Tối đa 2 vòng.
5. Soi lại lưới 9 khung `qc/p1/luoi_9x16.jpg` (vẽ lại) — khung không được đổi so với v1 ngoài chỗ cắt.

## Nộp
`work/p1/RESULT_p1.md` mới (≤ 60 dòng): gốc lỗi mốc chữ + lặng đầu (em xác nhận hay bác giả thuyết của Claude, kèm số), sửa gì ở `p1f`, TỔNG 4 bộ kiểm + FAIL kèm lý do, độ dài mới, thời gian, **chỗ tài liệu/script skill thiếu hoặc sai** (bổ sung so với lần 1). Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/dsh-th-the-p1b/`.
