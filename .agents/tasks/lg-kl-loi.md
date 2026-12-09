# Task: lg-kl-loi: chép lời 20 reel Kallaway (word timestamps) + bảng số nhịp lời. VIỆC CƠ KHÍ, không phân tích, không nhận xét.
<!-- meta
mode=accept-edits
effort=medium
model=
timeout_min=90
risk=R1
approved_by=anh-long-0512
resource=medium
depends_on=
subagents=no
constitution=
approved_at=2026-12-05T00:00+07:00
map_note=map/cong-cu/dsh-talking-head.md
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-01-kin-kallaway-the/cong-thuc/loi/**
qc=D="$PWD/work/2026-12-01-kin-kallaway-the/cong-thuc/loi"; n=$(ls "$D"/json/*.json 2>/dev/null | wc -l | tr -d ' '); echo "json=$n"; test "$n" -ge 20
qc=D="$PWD/work/2026-12-01-kin-kallaway-the/cong-thuc/loi"; python3 -I -c "import json,glob,sys; fs=sorted(glob.glob(sys.argv[1]+'/json/*.json')); bad=[f for f in fs if not any('words' in s and s['words'] for s in json.load(open(f))['segments'])]; print('thieu words:',bad); sys.exit(1 if bad else 0)" "$D"
qc=D="$PWD/work/2026-12-01-kin-kallaway-the/cong-thuc/loi"; python3 -I -c "import csv,sys; r=list(csv.DictReader(open(sys.argv[1]+'/bang.tsv'),delimiter='\t')); need={'reel','dur_s','words','wpm','first3s','first_sentence','last_sentence','pause_max_s'}; print(len(r),'dong'); sys.exit(0 if len(r)>=20 and need<=set(r[0]) and all(float(x['wpm'])>60 for x in r) else 1)" "$D"
qc=D="$PWD/work/2026-12-01-kin-kallaway-the/cong-thuc/loi"; test -s "$D/RESULT.md" && test -s "$D/all.txt"
-->

**Anh Long 05/12:** học công thức Kallaway bằng model tốt nhất, việc tay chân giao DSH. Phiếu này CHỈ là tay chân: chép lời. Phân tích do Opus làm sau, KHÔNG tự viết nhận xét/công thức.

## Đầu vào (chỉ đọc)
`work/2026-11-30-tham-khao-kallaway/reels_km/*.mp4` (20 file, tổng ~1711 s, tiếng Anh).

## Làm
1. Mỗi reel: `ffmpeg -i <mp4> -vn -ac 1 -ar 16000 <tmp>.wav` (wav để trong `/tmp/lg-kl-loi/`, KHÔNG để trong repo), rồi
   `whisper <wav> --model small --language en --word_timestamps True --output_format json --output_dir <D>/json`.
   Đổi tên file ra `<D>/json/<reel_id>.json` (reel_id = tên mp4 bỏ đuôi). Chạy tuần tự, không song song.
2. `<D>/txt/<reel_id>.txt`: mỗi segment một dòng `[mm:ss.s] text`.
3. `<D>/all.txt`: nối các txt, có tiêu đề `## <reel_id> (<dur> s)`.
4. `<D>/bang.tsv` (tab, có header): `reel dur_s words wpm first3s first_sentence last_sentence pause_max_s`
   - dur_s: ffprobe; words: số từ; wpm = words / (giây từ từ đầu tới từ cuối) * 60
   - first3s: các từ có start < 3,0; first_sentence / last_sentence: segment đầu / cuối
   - pause_max_s: khoảng lặng lớn nhất giữa 2 từ liền nhau
5. `<D>/RESULT.md` ≤ 20 dòng: số reel chép được, lỗi nếu có, lệnh đã chạy. Không nhận xét nội dung.

`<D>` = `work/2026-12-01-kin-kallaway-the/cong-thuc/loi`. Script tự viết để ở `<D>/scripts/`.

## Dừng
- whisper không tải được model hay lỗi 2 lần liền: dừng, `status=blocked`, ghi lỗi.
- Không sửa gì ngoài `<D>`. Không tải mạng ngoài model whisper. Không render.
