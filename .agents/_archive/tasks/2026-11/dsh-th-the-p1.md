# Task: DSH dựng trọn video bằng skill dsh-talking-head — PHA 1/4: chép lời + chọn lời + cắt + khung 9:16
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=120
risk=R1
approved_by=anh-long-3011
resource=heavy
depends_on=
subagents=no
constitution=
approved_at=2026-11-30T17:00+07:00
map_note=
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-11-30-dsh-talking-head-the/**
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; test -s "$J/work/preprocessed_9x16.mp4" && test -s "$J/work/transcript_ms.json" && test -s "$J/work/p1/keep_dsh.json" && test -s "$J/work/p1/nhip_dsh.json" && test -s "$J/work/p1/RESULT_p1.md"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; bash ~/claude-bridge/checks/mth-tong.sh 8 "$J/qc/verify/p1.txt" python -X utf8 skills/minimal-talking-head/checks/check-mth-p1.py --job "$J" --dur-min 80 --dur-max 105 --asr-model large-v3 --tam-dau --cam-info "anh Long tu quay dien thoai 1080p ngang, may thap" --mat-info "nguon dien thoai may thap; khong phong khung cat dau (Rule Book bo sung luot 2, luat 13-14)"
qc=J="$PWD/work/2026-11-30-dsh-talking-head-the"; bash ~/claude-bridge/checks/mth-tong.sh 6 "$J/qc/verify/nghe_nhip.txt" python -X utf8 skills/minimal-talking-head/checks/nghe-nhip.py --job "$J" --luat work/p1/nhip_dsh.json
-->

**Đọc trước, theo thứ tự:** `work/2026-11-30-dsh-talking-head-the/BRIEF.md` (bắt buộc, có quyết định của anh Long + điều cấm) → `skills/minimal-talking-head/SKILL.md` (mục 0–4 và **P1**) → `skills/minimal-talking-head/skill_knowledge/Rule Book - bo sung luot2.md` (toàn bộ; nhất là A, C luật 12–17) → các file mục 0 của SKILL.md trỏ tới khi cần → `J/pipeline/README.md` (thứ tự chạy, biến môi trường, file phải tự tạo) → đầu từng script trước khi chạy.

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-11-30-dsh-talking-head-the`. Mọi lệnh Python: `source ~/mth-env/env.sh; export MTH_JOB="$J" MTH_KEEP=keep_dsh.json MTH_NHIP=nhip_dsh.json; cd "$J/pipeline"`.

## Việc (SKILL.md P1, bước 1–5)
1. Tách `work/.tmp/audio48k.wav` (mono 48 kHz s16) từ `raw/raw_clip.mp4` bằng ffmpeg (`python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"` hoặc `/opt/homebrew/bin/ffmpeg`) — gói không có script cho bước này.
2. **Chép lời:** `p2a_asr_vi.py` → `p2b_asr_prompt.py` (sửa prompt từ vựng cho video này: thẻ tín dụng, sao kê, thanh toán tối thiểu, lãi suất, ngân hàng…). Soát tay tên riêng, số, thuật ngữ (whisper hay nghe nhầm tiếng Việt).
3. **Chọn lời (việc phán đoán nặng nhất — làm kỹ):** đọc toàn bộ lời đã chép, chọn đoạn giữ thành một mạch kể trọn vẹn **80–105 s** theo BRIEF (bỏ chào dài, đoạn tính lại, lạc đề cuối, "60 %", thấu chi). Cắt ở ranh giới câu/cụm, tránh cắt giữa tiếng. Ghi `work/p1/keep_dsh.json` đúng định dạng `p1d_auto.py` đọc (đọc mã để biết khoá), kèm chữ đã soát. Ghi luật nhịp `work/p1/nhip_dsh.json` đúng định dạng `p1i_n6.py`/`nghe-nhip.py` đọc: khoảng nghỉ đích phẩy 0,30 s / hết câu 0,52 s / chuyển ý 0,70 s (Rule Book bổ sung lượt 2 luật 12).
4. **Máy:** `p1b_silence.py` → `p1c_face.py` → `p1d_auto.py` ↔ vòng `p1i_n6.py` (gap_adjust; **không chạy p1d_auto một mình** — luật 12) → `p1e_preprocess.py` (sửa hằng số lượt 2 ở đầu file bản chép cho video này; khung **cao trọn**, phóng 1,778× từ nguồn ngang, tâm đầu X 0,46–0,52 — luật 14) → `p1f_map_vi.py`.
5. **Tự soi:** trích 9 khung rải đều từ `work/preprocessed_9x16.mp4` ghép thành `qc/p1/luoi_9x16.jpg`, mở xem bằng đường dẫn tuyệt đối: đủ đỉnh đầu, đầu giữa khung, không giật. Chạy 3 lệnh qc ở meta (bộ kiểm GỐC trong `skills/minimal-talking-head/checks`). FAIL: sửa đúng chỗ (không nới ngưỡng, không rút khe < 0,25 s, không phóng cắt đầu), tối đa 2 vòng; còn FAIL vì nguồn (máy thấp, mắt lệch, ASR nghe sai) thì ghi lệch + số đo.

## Nộp
`work/p1/RESULT_p1.md` (≤ 60 dòng): độ dài bản cắt; số đoạn giữ + bảng ngắn (giây gốc → chữ); vì sao bỏ những phần đã bỏ; quyết định thay D (nếu có); số đo nhịp; TỔNG từng bộ kiểm + FAIL kèm lý do; thời gian từng bước; **chỗ tài liệu skill thiếu/khó hiểu/sai**. Cộng `RESULT.md` + `RESULT.json` trong `.agents/runs/dsh-th-the-p1/`.
