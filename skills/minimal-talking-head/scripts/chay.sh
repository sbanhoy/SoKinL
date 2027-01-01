#!/bin/bash
# chay.sh — chạy các bước máy của minimal đúng thứ tự, trên VPS hoặc Mac. Không thay bước chọn lời, kế hoạch cảnh, thiết kế.
#   bash scripts/chay.sh <job> nghe            audio48k/16k → p2a (whisper) → p2b (có prompt; cần work/p1/asr_prompt.txt)
#   bash scripts/chay.sh <job> cat <lượt>      p1b → p1c (có rồi thì bỏ qua) → p1d → p1e → p1f; cần work/p1/keep_<lượt>.json, nhip_<lượt>.json
#   bash scripts/chay.sh <job> kiem-cat <lượt> bộ kiểm P1: moc-chu, nghe-nhip, sync, p1
#   bash scripts/chay.sh <job> chinh-nhip <lượt>  lặp p1i → p1d → p1f → nghe-nhip trên tiếng tới khi đạt, rồi p1e một lần; chạy khi kiem-cat trượt N1/N4/N6
#   bash scripts/chay.sh <job> tieng <hình.mp4 tính từ job> <nhãn> <nhạc.mp3> <bảng cue .py> [giây bắt đầu nhạc]
#        nhạc dưới giọng 16,4 dB (anh 01/01/2027); đổi riêng một video: MTH_NHAC_REL=<dB>
#        p4a → p4_sfx → cue → p4d → check-p4. Bảng cue là RIÊNG từng video: các dòng add("08","vat-bat",say("08","tin"),"lý do")
# Log từng bước ở <job>/logs/. Bước nào lỗi thì dừng ngay, in đuôi log.
set -u
[ $# -ge 2 ] || { sed -n 2,10p "$0"; exit 2; }
J="$(cd "$1" 2>/dev/null && pwd -P)" || { echo "LỖI: không có job $1" >&2; exit 2; }
BUOC="$2"; shift 2
P="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"; C="$(cd "$P/../checks" && pwd -P)"
. "$HOME/mth-env/env.sh"; export MTH_JOB="$J"
mkdir -p "$J/logs" "$J/work/.tmp" "$J/work/p1" "$J/work/p4" "$J/work/audio/src" "$J/output" "$J/video"
b() { local ten="$1" t0 e; shift; t0=$(date +%s); python -X utf8 "$@" </dev/null >"$J/logs/$ten.log" 2>&1; e=$?
  echo "$ten exit=$e $(( $(date +%s)-t0 ))s"; [ $e = 0 ] || { tail -8 "$J/logs/$ten.log" >&2; exit $e; }; }
k() { local ten="$1"; shift; python -X utf8 "$@" </dev/null >"$J/logs/$ten.log" 2>&1; echo "== $ten (exit $?)"; grep -E "^(FAIL|TỔNG)" "$J/logs/$ten.log" | cut -c1-260; }
can() { [ -f "$J/$1" ] || { echo "LỖI: thiếu $1" >&2; exit 2; }; }
tieng() { local r=$1; [ -s "$J/work/.tmp/audio${r}k.wav" ] || ffmpeg -v error -nostdin -y -i "$J/raw/raw_clip.mp4" -vn -ac 1 -ar ${r}000 -c:a pcm_s16le "$J/work/.tmp/audio${r}k.wav" || exit 3; }
can raw/raw_clip.mp4
case "$BUOC" in
  nghe) tieng 48; tieng 16; b p2a "$P/p2a_asr_vi.py"
        if [ -f "$J/work/p1/asr_prompt.txt" ]; then b p2b "$P/p2b_asr_prompt.py"; else echo "bỏ p2b: chưa có work/p1/asr_prompt.txt (tên riêng, số)"; fi;;
  cat)  L="${1:?cần tên lượt}"; export MTH_KEEP="keep_$L.json" MTH_NHIP="nhip_$L.json"; can "work/p1/$MTH_KEEP"
        tieng 48; tieng 16; b p1b "$P/p1b_silence.py"
        [ -s "$J/work/.tmp/face_raw_v5.json" ] && echo "p1c đã có, bỏ qua" || b p1c "$P/p1c_face.py"
        b p1d "$P/p1d_auto.py"; b p1e "$P/p1e_preprocess.py"; b p1f "$P/p1f_map_vi.py";;
  kiem-cat) L="${1:?cần tên lượt}"
        k check_moc_chu "$C/check-mth-moc-chu.py" --job "$J"; k check_nhip "$C/nghe-nhip.py" --job "$J" --luat "work/p1/nhip_$L.json"
        k check_sync "$C/check-mth-sync.py" --job "$J";;
  chinh-nhip) L="${1:?cần tên lượt}"; export MTH_KEEP="keep_$L.json" MTH_NHIP="nhip_$L.json"; can work/transcript_ms.json
        # vòng nhanh trên tiếng (không dựng khung), tối đa 6 vòng; đạt hoặc hết vòng rồi mới dựng khung MỘT lần
        dat=0; for v in 1 2 3 4 5 6; do
          b p1i "$P/p1i_n6.py"; b p1d "$P/p1d_auto.py"; export P1F_WAV=1; b p1f "$P/p1f_map_vi.py"; unset P1F_WAV
          k "check_nhip_v$v" "$C/nghe-nhip.py" --job "$J" --luat "work/p1/nhip_$L.json" --audio work/.tmp/dialogue_out.wav
          grep -q '^FAIL' "$J/logs/check_nhip_v$v.log" || { dat=1; break; }
        done
        [ $dat = 1 ] || { echo "DỪNG: 6 vòng chưa đạt nhịp, sửa work/p1/keep_$L.json tay rồi chạy lại (chưa dựng khung)" >&2; exit 8; }
        [ "${KHONG_DUNG_KHUNG:-0}" = 1 ] && exit 0
        b p1e "$P/p1e_preprocess.py"; b p1f "$P/p1f_map_vi.py"
        k check_nhip "$C/nghe-nhip.py" --job "$J" --luat "work/p1/nhip_$L.json";;
  tieng) H="${1:?cần hình đã khoá}"; N="${2:?cần nhãn}"; M="${3:?cần nhạc}"; Q="${4:?cần bảng cue .py riêng của video này}"; BD="${5:-}"; can "$H"
        [ -f "$Q" ] || Q="$J/$Q"; [ -f "$Q" ] || { echo "LỖI: không có bảng cue $4" >&2; exit 2; }; export MTH_CUES="$Q"
        [ -f "$M" ] || M="$MTH_MUSIC_DIR/$M"; [ -f "$M" ] || { echo "LỖI: không có nhạc $3" >&2; exit 2; }
        cp -n "$M" "$J/work/audio/src/" 2>/dev/null; m="audio/src/$(basename "$M")"
        b p4a "$P/p4a_voice.py"; b p4_sfx "$P/p4_sfx.py"; b p4c "$P/p4c_cues.py" --music "$m"; b p4d "$P/p4d_master.py" --music "$m" --locked "$H" --out "$N" --rel "${MTH_NHAC_REL:-16.4}" ${BD:+--start "$BD"}
        k check_p4 "$C/check-mth-p4.py" --job "$J" --master "$J/output/final_master_1080x1920.$N.mp4" --locked "$J/$H" --nhac 18 --sfx-nghe;;
  *) echo "LỖI: không có bước $BUOC" >&2; exit 2;;
esac
