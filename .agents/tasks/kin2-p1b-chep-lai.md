# Task: Kin tập 2 — chép lại đoạn khó theo mẩu ngắn (cơ khí)
<!-- meta
mode=accept-edits
depth=spec 1 trang
model=
timeout_min=60
risk=R1
approved_by=anh-long-0612
resource=heavy
depends_on=kin2-p1-chep
subagents=no
constitution=
approved_at=2026-12-06T15:50+07:00
map_note=khong-doi: chỉ chạy công cụ có sẵn
muc_tieu_cha=M-MTH-SKILL
write_scope=work/2026-12-06-kin-tap2-dung/**
qc=J="$PWD/work/2026-12-06-kin-tap2-dung"; test -s "$J/work/chep-lai/manh.json" && test -s "$J/work/chep-lai/DOI-CHIEU.md"
qc=J="$PWD/work/2026-12-06-kin-tap2-dung"; python3 -c "import json,sys;d=json.load(open('$J/work/chep-lai/manh.json'));m=d['manh'];ok=len(m)>=25 and all(x['t1']-x['t0']<=6.5 and x['t0']<x['t1'] for x in m) and all(m[i]['t1']<=m[i+1]['t0']+0.01 for i in range(len(m)-1)) and all(len(x['ban'])==3 for x in m) and m[0]['t0']<=101 and m[-1]['t1']>=314;print('manh',len(m),m[0]['t0'],m[-1]['t1']);sys.exit(0 if ok else 1)"
-->

`J` = `/Users/luongthanhvanlong/VScode/Content Creater/work/2026-12-06-kin-tap2-dung`. Việc cơ khí: KHÔNG chọn lời, KHÔNG sửa lời cho giống kịch bản, KHÔNG cắt video.

**Bối cảnh:** `J/work/LOI-CHEP.md` đoạn 100–316 s (1:40–5:16) whisper chép câu dài 10 s, chữ vô nghĩa (vd 1:54, 2:07, 2:29). Cần bản chép mẩu ngắn để người biên đọc hiểu. Môi trường `source ~/mth-env/env.sh`; skill dir chỉ đọc; mọi file ra trong `J/work/chep-lai/`.

## Việc
1. Từ `J/work/.tmp/audio48k.wav` cắt 100.0–316.0 s, chuẩn hoá âm lượng (`ffmpeg ... -af "highpass=f=80,loudnorm=I=-16"`), xuống 16 kHz mono → `J/work/chep-lai/doan.wav`.
2. Chia mẩu theo NĂNG LƯỢNG tiếng (RMS 20 ms; lặng = dưới −40 dBFS so với đỉnh, kéo dài ≥ 250 ms). Mẩu dài > 6 s thì chia tiếp ở chỗ RMS thấp nhất trong mẩu. Mẩu < 0,6 s gộp với mẩu kề. Mỗi mẩu đệm 0,15 s hai đầu khi chép (giờ ghi lại vẫn là giờ trên raw, không đệm). Ghi cả khoảng lặng nào ≥ 2 s (vd 3:55–4:08) với giá trị RMS đỉnh trong đó, để biết có tiếng bị sót không.
3. Mỗi mẩu chép bằng whisper large-v3 (cùng thư viện `p2a_asr_vi.py` dùng), `language=vi`, `temperature=0`, `condition_on_previous_text=False`, beam 5, theo 3 bản:
   - `A`: không prompt.
   - `B`: prompt từ vựng: «thấu chi, thẻ tín dụng, hạn mức, sao kê, số dư, lãi suất, nợ gốc, dư nợ, xài lố, cộng dồn, nợ hoài, 10 triệu, 20 phần trăm, ngân hàng, app.»
   - `C`: prompt = chữ bản B của mẩu ngay trước (nối mạch).
4. `J/work/chep-lai/manh.json`: `{"manh":[{"id":1,"t0":..,"t1":..,"ban":{"A":"..","B":"..","C":".."},"rms_db":..}],"lang":[{"t0":..,"t1":..,"rms_dinh_db":..}]}` (giây trên raw, tăng dần, không chồng).
5. `J/work/chep-lai/DOI-CHIEU.md`: bảng `| giờ mm:ss.s–mm:ss.s | A | B | C |`, mỗi mẩu một dòng; cuối file danh sách khoảng lặng ≥ 2 s. Ghi nguyên văn whisper, không tự sửa chữ.
6. Chạy 2 lệnh qc ở meta.

## Nộp
`RESULT.md` (≤ 40 dòng) + `RESULT.json` trong `.agents/runs/kin2-p1b-chep-lai/`: số mẩu, thời gian chạy, khoảng lặng ≥ 2 s, mẩu nào 3 bản khác hẳn nhau.

## Dừng
`mth-env` thiếu gói → `status=blocked`, ghi lỗi nguyên văn, không tự cài.
