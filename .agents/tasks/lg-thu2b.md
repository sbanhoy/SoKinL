# Task: lg-thu2 v2: B-roll thật + đồ hoạ bằng gu-kit có sẵn, dời 3 nhát cắt vào khe lời, sửa thẻ (footage Kin, nhánh `minimal-long-ghep`)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=180
risk=R1
approved_by=anh-long-0412
resource=heavy
depends_on=lg-thu2
subagents=no
constitution=
approved_at=2026-12-04T11:00+07:00
map_note=map/cong-cu/dsh-talking-head.md
muc_tieu_cha=M1208-KALLAWAY
write_scope=work/2026-12-01-minimal-long-ghep/thu2/**
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; test -s "$T/work/RESULT_thu2.v2.md" && test -s "$T/qc/luoi_1s.v2.jpg" && test -s "$T/qc/luoi_cat.v2.jpg" && test -s "$T/qc/luoi_broll.v2.jpg" && test -s "$T/output/kin_longghep.v2-gukit.mp4" && test -s "$T/output/kin_longghep.v1-catthang.mp4" && test -s "$T/work/SOURCES.v2.md"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" ti-le --planning "$T/work/planning_document.md"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" cat --plan "$T/work/p3/plan.json" --transcript "$T/work/transcript_ms.json" --planning "$T/work/planning_document.md" --cong
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" ti-le --planning "$T/work/planning_document.md" | python3 -I -c "import sys,re; l=[x for x in sys.stdin if x.startswith('CHUOI_A')][0]; v=[float(a) for a in re.findall(r'[\d.]+', l.split(':')[1].split('|')[0])]; print('CHUOI_A max', max(v)); sys.exit(0 if max(v)<=14.5 else 1)"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; python3 -I "$PWD/skills/minimal-talking-head/checks/check-mth-long-ghep.py" chu-day --manifest "$T/work/scene_manifest.json"
qc=T="$PWD/work/2026-12-01-minimal-long-ghep/thu2"; grep -cE "from ['\"].*gu/(FSNumber|FSObject|FSNodes|FSTwo|Footage|SpeechBlock|CtaCard|Overlays)['\"]" -r "$T/remotion/src/thu2lg_v2" | awk -F: '{s+=$2} END {print "import gu-kit:", s; exit (s>=4?0:1)}'
-->

**Anh Long chấm v1 (04/12), nguyên văn:** "Màu sắc ổn, âm thanh ổn, B - roll cẩu thả chưa đạt, remotion có nhiều template đẹp nhưng chưa biết tận dụng. Yêu cầu ra lại v2".

**Chẩn đoán của Team (đã kiểm trên đĩa):** v1 đổi cả 8 dòng BR1 thành A-roll (B-roll 0 %), và tự viết đồ hoạ (`remotion/src/thu2lg/Fs3.tsx`, `FsT.tsx`, `CreamT.tsx`) thay vì dùng bộ khung có sẵn `skills/minimal-talking-head/remotion/src/gu/` (gu-kit, đọc `gu/README.md` §2 trước).

## Giữ nguyên (anh đã khen)
- Màu, look, tiếng: dùng lại đúng LookProvider/màu và bản tiếng mux của v1. Không đổi nhạc, không đổi mức tiếng.
- Cắt thẳng cả hai chiều A-roll ↔ FS-T, không nhoè lớp hình.
- Giữ `output/kin_longghep.v1-catthang.mp4`; bản mới là `output/kin_longghep.v2-gukit.mp4` (AGENTS §14.2).

## Làm
1. **Mã mới ở `remotion/src/thu2lg_v2/`** (không sửa `thu2lg/`). Mọi cảnh đồ hoạ PHẢI lắp từ gu-kit, import theo đường dẫn tương đối tới `skills/minimal-talking-head/remotion/src/gu/` (chỉ đọc, không chép sửa vào skill):
   - số (1 triệu rưỡi, 20-30 %, hơn 8 năm, hơn 20 triệu) → `FSNumber` / `FSChart` (`kind='bars'` cho nợ gốc vs tiền lãi);
   - sao kê → `FSObject` (vật là thẻ sao kê dựng bằng mã, nhãn "minh hoạ", không logo ngân hàng);
   - so sánh 2 vế → `FSTwo`; chuỗi nhân quả → `FSNodes`; thẻ kết → `CtaCard`; chữ theo lời → `SpeechBlock`; clip → `BRollClip` (`Footage`).
   Không tự chọn màu, cỡ chữ, thời gian ngoài token của gu-kit (`gu/tokens.ts`).
2. **B-roll thật, không bỏ trống:**
   - Clip có sẵn, license Pexels: `work/2026-11-30-mth-luot3-kin/broll/pexels/{vd1_vi_35072497,vd2_lich_35332817,vd3_the_6956640}.mp4` (ví/tiền, lịch, thẻ). Chép vào `thu2/remotion/public/broll/`, ghi nguồn + ID + license vào `work/SOURCES.v2.md`.
   - Đặt B-roll theo kiểu lồng ghép: **clip ở nửa trên + thẻ người nói ở đáy** (tính là FS-T, ô Bố cục có `thẻ người nói`), nhờ vậy giữ LG-R1 ≥ 90 %. B-roll đầy khung không thẻ: tối đa 2 cảnh, mỗi cảnh ≤ 2,0 s.
   - Mỗi clip: nhận ra hành động trong 1 giây, có chuyển động (punch/đẩy nhẹ của `BRollClip`), cắt đúng đoạn có hành động, không lặp cùng một clip quá 2 lần.
   - Dòng BR1 không có clip phù hợp → đồ hoạ gu-kit (mục 1), KHÔNG đổi thành A-roll im.
   - Phá chuỗi A-roll 21,47 s (cảnh 27-31): mọi chuỗi A-roll liền ≤ 14,5 s (qc lệnh 4).
3. **Dời 3 nhát cắt** 32,87 / 35,93 / 46,47 s vào khe lời thật ≥ 120 ms (lệnh `cat --cong` phải PASS). Dời mốc thì dời cả khối chữ và đồ hoạ theo, không để lệch tiếng.
4. **Sửa thẻ người nói:** bỏ dải tối ở mép phải thẻ (crop/mask phủ kín 900×500, đo: cột 20 px sát mép phải có độ sáng trung bình chênh ≤ 15 % so với cột giữa thẻ, ghi số vào RESULT); chữ theo lời không dính sát trên thẻ: cách mép trên thẻ ≥ 32 px hoặc bỏ khi đồ hoạ đã mang cùng chữ.
5. **Xem trước rồi mới render:** xuất ảnh tĩnh từng cảnh đồ hoạ + B-roll bằng `stills.mjs`, ghép `qc/luoi_broll.v2.jpg` (mọi cảnh không phải A-roll, mỗi cảnh 2 mốc). Kiểm `bash tools/core/render-lock.sh status` trống rồi mới render mp4.
6. Lưới `qc/luoi_1s.v2.jpg`, `qc/luoi_cat.v2.jpg` (4 mốc/nhát, mốc viết dấu chấm). `work/RESULT_thu2.v2.md` ≤ 40 dòng: tỉ lệ đo bằng lệnh, bảng cảnh B-roll (giây, clip, đoạn cắt), số đo mép thẻ, khác v1 ở đâu. Không tự chấm gu.

## Dừng khi
render-lock bận quá 30 phút; một import gu-kit không bundle được sau 2 lần sửa (ghi lỗi, không sửa gu-kit); qc FAIL sau 3 vòng (không nới ngưỡng, không sửa bộ kiểm); ổ < 10 GB.

## Không làm
Không ghi `skills/**`, không tải mạng, không dùng clip không rõ license, không đụng job luồng 1/2, không commit.
