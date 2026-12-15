# Task: Kin tập 2 — tải footage + chép lời có timeline từng từ (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=90
risk=R1
approved_by=anh-long-0612
resource=heavy
depends_on=
subagents=no
constitution=
approved_at=2026-12-06T12:15+07:00
map_note=khong-doi: chỉ chạy công cụ có sẵn
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-06-kin-tap2-dung/**
qc=J="$PWD/work/2026-12-06-kin-tap2-dung"; test -s "$J/raw/raw_clip.mp4" && test -s "$J/work/.tmp/audio48k.wav" && test -s "$J/work/asr_raw_large-v3.json" && test -s "$J/work/asr_raw_large-v3_prompt.json" && test -s "$J/work/loi-chep.json" && test -s "$J/work/LOI-CHEP.md"
qc=J="$PWD/work/2026-12-06-kin-tap2-dung"; python3 -c "import json,subprocess,sys;d=json.load(open('$J/work/loi-chep.json'));w=[x for c in d['cau'] for x in c['tu']];dur=float(subprocess.check_output(['ffprobe','-v','0','-show_entries','format=duration','-of','csv=p=0','$J/raw/raw_clip.mp4']));ok=len(w)>300 and all(a['t0']<=a['t1'] for a in w) and all(w[i]['t0']<=w[i+1]['t0']+0.01 for i in range(len(w)-1)) and w[-1]['t1']>0.7*dur;print('tu',len(w),'dur',dur,'cuoi',w[-1]['t1']);sys.exit(0 if ok else 1)"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-06-kin-tap2-dung`. Việc cơ khí, KHÔNG chọn lời, KHÔNG cắt video.

**Đọc trước:** `skills/minimal-talking-head/SKILL.md` mục P1 bước 1; `skills/minimal-talking-head/scripts/README.md` (biến `MTH_JOB`); đầu file `p2a_asr_vi.py`, `p2b_asr_prompt.py`. Thư mục `skills/minimal-talking-head/` chỉ ĐỌC (AGENTS.md §16): chạy script tại chỗ với `export PYTHONDONTWRITEBYTECODE=1 MTH_JOB="$J"`, mọi file ra phải nằm trong `J`. Môi trường: `source ~/mth-env/env.sh`.

## Việc
1. Tải: `node tools/gdrive/drive.mjs get 1D9TdYYbj7YlPGhzxaIibOQiK6uqrNqjW "$J/raw/raw_clip.mp4"` (680 MB, tài khoản token longkin93). Kiểm `ffprobe` (độ dài, khung, fps, luồng tiếng), ghi vào `J/work/probe.txt`.
2. Tách `J/work/.tmp/audio48k.wav` (mono 48 kHz s16) bằng `/opt/homebrew/bin/ffmpeg`.
3. Chép lời: `p2a_asr_vi.py` → `p2b_asr_prompt.py`. Prompt từ vựng cho video này lấy từ `work/2026-12-05-kin-tap2-kich-ban/KICH-BAN.md` (kịch bản anh Long bám theo khi quay): thấu chi, thẻ tín dụng, hạn mức, sao kê, số dư, chuyển khoản, lãi suất, nợ quá hạn, lịch sử tín dụng, Kin, «âm hoài», «xài lố», 5 ngàn rưỡi, 10 triệu, 20 %, 8 triệu. Nếu script p2b cần đổi prompt: chép script sang `J/pipeline/` rồi sửa bản chép, không sửa bản trong skill.
4. Gộp thành `J/work/loi-chep.json`: `{"nguon":"raw/raw_clip.mp4","cau":[{"id":1,"t0":..,"t1":..,"text":"<chữ chép, đúng dấu>","tu":[{"w":"..","t0":..,"t1":..}]}]}` (giây trên raw; lấy bản prompt, chỗ hai bản khác nhau thì ghi cả hai vào trường `"khac"`). **Ghi đúng lời anh nói** (anh nói không đúng 100% kịch bản: KHÔNG sửa cho giống kịch bản; nói lặp, nói vấp, câu nói lại, tiếng ừm đều giữ, đánh dấu `"vap":true`). Chỉ sửa chính tả chỗ whisper nghe nhầm rõ ràng (tên riêng, số, thuật ngữ), mỗi chỗ sửa ghi vào `"sua"`.
5. `J/work/LOI-CHEP.md`: mỗi câu một dòng `[mm:ss.s–mm:ss.s] chữ` + đánh dấu ⟲ chỗ nói lại/vấp; đầu file: độ dài raw, số câu, số từ, số chỗ sửa.
6. Chạy 2 lệnh qc ở meta.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` trong `.agents/runs/kin2-p1-chep/`: độ dài raw, thông số probe, thời gian từng bước, số chỗ ⟲, danh sách chỗ sửa chính tả, chỗ whisper không chắc.

## Dừng
Tải lỗi 2 lần, hoặc `mth-env` thiếu gói → `status=blocked`, ghi lỗi nguyên văn, không tự cài gói.
