#!/bin/bash
# team-run.sh <viec> <prompt-file> [out-file] — bậc 2: Claude Team Opus chạy nền (P2.3a plan sokinl-tu-chay).
# Bọc `claude -p` đi đăng nhập gói Team (OAuth, 0$ API): KHÔNG BAO GIỜ dùng khoá API.
#   viec: ke-hoach-ngay | duyet-phieu | nghiem-thu | go-fail2 | duyet-ky-uc | cham-s0 | thu
# Exit: 0 ok (JSON hợp lệ ở out-file) · 2 dùng sai · 3 JSON sai sau 1 lần thử lại (phiếu chờ)
#       4 claude lỗi / chạm quota (phiếu chờ) · 5 chạm trần lượt/ngày · 6 BRAIN_OFF hoặc STOP
# Biến: CLAUDE_BIN (test), SOKINL_WS, TEAM_MAX_PER_DAY (mặc định 6), TEAM_MAX_TURNS (15), TEAM_TIMEOUT (900 s)
# Ghi sổ: $WS/.agents/state/team-usage.jsonl (mỗi lần gọi một dòng, kể cả lỗi).
set -u
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
unset ANTHROPIC_API_KEY ANTHROPIC_AUTH_TOKEN CLAUDE_CODE_USE_BEDROCK CLAUDE_CODE_USE_VERTEX
WS="${SOKINL_WS:-/Users/luongthanhvanlong/VScode/Content Creater}"
CLAUDE="${CLAUDE_BIN:-claude}"
VIEC="${1:-}"; PF="${2:-}"; OUT="${3:-/dev/stdout}"
MAXD="${TEAM_MAX_PER_DAY:-6}"; TURNS="${TEAM_MAX_TURNS:-15}"; TMO="${TEAM_TIMEOUT:-900}"
USAGE="$WS/.agents/state/team-usage.jsonl"
case "$VIEC" in
  ke-hoach-ngay|duyet-phieu|nghiem-thu|go-fail2|duyet-ky-uc|cham-s0|thu) ;;
  *) echo "team-run: viec la '$VIEC'" >&2; exit 2 ;;
esac
[ -f "$PF" ] || { echo "team-run: thieu prompt-file" >&2; exit 2; }
if [ -f "$WS/.agents/BRAIN_OFF" ] || [ -f "$WS/.agents/state/BRAIN_OFF" ] || [ -f "$WS/.agents/STOP" ]; then echo "team-run: BRAIN_OFF/STOP, khong goi" >&2; exit 6; fi
mkdir -p "$WS/.agents/state"
today="$(date +%F)"
used=$(grep -c "\"day\":\"$today\"" "$USAGE" 2>/dev/null); used=${used:-0}
if [ "$used" -ge "$MAXD" ]; then echo "team-run: da $used/$MAXD luot hom nay" >&2; exit 5; fi

# Thư mục trống làm cwd: không CLAUDE.md, không .claude/ → không nạp luật 17k token; hook ECC ở settings user bị bỏ qua.
CWD="$HOME/claude-bridge/team-cwd"; mkdir -p "$CWD"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
need_phieu=0; case "$VIEC" in duyet-phieu|nghiem-thu|go-fail2|cham-s0|thu) need_phieu=1 ;; esac

# 27/11: KHONG --allowedTools Read (cho doc moi duong dan). Mac dinh -p chi tu cho doc trong cwd + --add-dir; ngoai WS (secrets.env, dap an S0) bi tu choi — da thu that.
call() { # $1 = prompt file → $TMP/res.json ; trả mã thoát claude
  ( cd "$CWD" && perl -e 'alarm shift; exec @ARGV' "$TMO" "$CLAUDE" -p --model opus --max-turns "$TURNS" \
      --setting-sources local --strict-mcp-config --add-dir "$WS" \
      --disallowedTools "Bash,Edit,Write,NotebookEdit,WebFetch,WebSearch" \
      --output-format json < "$1" > "$TMP/res.json" 2> "$TMP/err.txt" )
}
log() { # $1 rc, $2 trạng thái
  # Nợ 29/11: hai lượt nghiệm thu rc=4/cho-quota nhưng sổ ghi is_error=true, error=null,
  # nên lần sau gặp lỗi y vậy không biết vì sao. Sổ phải giữ nội dung lỗi.
  # is_error suy từ NHIỀU nguồn: cờ trong res.json, mã thoát rc, và trạng thái.
  # ly_do lấy từ stderr (thường có thông báo quota), rồi .result, rồi .error.
  # Cắt 500 ký tự và gộp dòng để sổ vẫn đọc được.
  node -e '
    const fs=require("fs"); const [f,viec,day,rc,st,rf,ef]=process.argv.slice(1);
    let r={}; try{r=JSON.parse(fs.readFileSync(rf,"utf8"))}catch(e){}
    let err=""; try{err=fs.readFileSync(ef,"utf8")}catch(e){}
    const u=r.usage||{};
    const motDong=(s)=>String(s||"").replace(/\s+/g," ").trim().slice(0,500);
    const ungVien=[
      r.error?.message, typeof r.error==="string"?r.error:null,
      err, st==="loi"?r.result:null,
    ].map(motDong).filter(Boolean);
    const lyDo = (st==="loi"||st==="json-sai"||r.is_error) ? (ungVien[0]||"(không rõ: không có stderr, không có .error)") : null;
    const isErr = !!r.is_error || st==="loi" || st==="json-sai" || (+rc!==0);
    fs.appendFileSync(f, JSON.stringify({at:new Date().toISOString(),day,viec,rc:+rc,trang_thai:st,
      model:r.model||"opus",is_error:isErr,ly_do:lyDo,num_turns:r.num_turns??null,duration_ms:r.duration_ms??null,
      usd_uoc_tinh:r.total_cost_usd??null,input:u.input_tokens??null,cache_read:u.cache_read_input_tokens??null,
      cache_tao:u.cache_creation_input_tokens??null,output:u.output_tokens??null})+"\n");' \
    "$USAGE" "$VIEC" "$today" "$1" "$2" "$TMP/res.json" "$TMP/err.txt" 2>/dev/null || true
}
extract() { # lấy object JSON từ .result → $TMP/out.json; exit 0 nếu hợp lệ
  node -e '
    const fs=require("fs"); const [rf,of,need,viec]=process.argv.slice(1);
    const r=JSON.parse(fs.readFileSync(rf,"utf8")); let t=String(r.result??"").trim();
    const m=t.match(/```(?:json)?\s*([\s\S]*?)```/); if(m) t=m[1].trim();
    const a=t.indexOf("{"), b=t.lastIndexOf("}"); if(a<0||b<a) process.exit(1);
    const o=JSON.parse(t.slice(a,b+1));
    const TT=["cao","trung-binh","thap"];
    // dạng lô: mảng 1-20 phần tử, mỗi phần tử đủ trường bắt buộc
    const lo=(ds,ok)=>Array.isArray(ds)&&ds.length>=1&&ds.length<=20&&ds.every(ok);
    const loPhieu=(ds)=>lo(ds,(x)=>x&&typeof x==="object"&&typeof x.id==="string"&&!!x.id
      &&typeof x.chon==="string"&&x.chon!==""&&TT.includes(x.tu_tin));
    const loNghiemThu=(ds)=>lo(ds,(x)=>x&&typeof x==="object"&&typeof x.task==="string"&&!!x.task
      &&["dat","khong-dat","can-anh"].includes(x.ket_luan));
    const cu=typeof o.chon==="string"&&!!o.chon&&TT.includes(o.tu_tin);
    if(need==="1"){
      let okk=cu;
      if(!okk&&["duyet-phieu","go-fail2","cham-s0","thu"].includes(viec)) okk=loPhieu(o.phieu);
      if(!okk&&viec==="nghiem-thu") okk=loNghiemThu(o.nghiem_thu);
      if(!okk) process.exit(1);
    }
    fs.writeFileSync(of, JSON.stringify(o,null,1)+"\n");' "$TMP/res.json" "$TMP/out.json" "$need_phieu" "$VIEC" 2>/dev/null
}
iserr() { node -e 'const r=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));process.exit(r.is_error?0:1)' "$TMP/res.json" 2>/dev/null; }

call "$PF"; rc=$?
if [ $rc -ne 0 ] || iserr || [ ! -s "$TMP/res.json" ]; then
  log "$rc" "loi"; echo "team-run: claude loi rc=$rc ($(head -c 200 "$TMP/err.txt" | tr '\n' ' '))" >&2; exit 4
fi
if extract; then log 0 "ok"; cat "$TMP/out.json" > "$OUT"; exit 0; fi
log 0 "json-sai"
# Thử lại đúng 1 lần, nhắc định dạng
{ cat "$PF"; printf '\n\nLAN TRUOC TRA LOI SAI DINH DANG. Chi tra ve DUY NHAT mot object JSON hop le%s, khong kem chu nao khac. Dang lo: co the tra ve {"phieu":[{"id":"...","chon":"...","tu_tin":"cao|trung-binh|thap"}]} hoac {"nghiem_thu":[{"task":"...","ket_luan":"dat|khong-dat|can-anh"}]}.\n' \
  "$([ $need_phieu = 1 ] && echo ' co "chon" (chuoi) va "tu_tin" (cao|trung-binh|thap), hoac mang "phieu"/"nghiem_thu" dung dang lo')"; } > "$TMP/p2.txt"
call "$TMP/p2.txt"; rc=$?
if [ $rc -ne 0 ] || iserr; then log "$rc" "loi"; exit 4; fi
if extract; then log 0 "ok-thu-lai"; cat "$TMP/out.json" > "$OUT"; exit 0; fi
log 0 "json-sai"; echo "team-run: JSON sai sau 1 lan thu lai -> phieu cho" >&2; exit 3
