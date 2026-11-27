#!/bin/bash
# Bộ kiểm p33-phieu-plan-2711 (S0 + P3.4 plan sokinl-tu-chay): nguồn phiếu thường cho S0 = "dọn plan bỏ dở".
# Máy xác định plan bỏ dở (còn ô "[ ]" trong plan/progress, không đổi > 7 ngày); mỗi plan 1 phiếu loai
# "don-plan" với options cố định: dong / noi-<ID mốc ở map/kenh/lo-trinh.md> / hoan / chuyen-anh.
# Schema chỉ được THÊM (loai don-plan + hành động), không đổi luật cũ; bộ kiểm p22 vẫn PASS.
# Tác giả: Claude (trợ lý quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# Chạy trên root giả (cờ --root, --now). Không gọi model, không mạng.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
PP="$WS/tools/brain/plan-phieu.mjs"; S="$WS/.agents/decisions/schema.json"

# 0. Đủ file + cú pháp
for f in tools/brain/plan-phieu.mjs tools/brain/plan-phieu.test.mjs .agents/decisions/schema.json map/kenh/lo-trinh.md; do
  [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"
done
[ -f "$PP" ] || { echo "KẾT LUẬN: FAIL"; exit 1; }
node --check "$PP" 2>/dev/null && ok "cu-phap-plan-phieu" || bad "cu-phap-plan-phieu"
grep -qE "fable-gate|api\.anthropic|@anthropic-ai/sdk|team-run" "$PP" && bad "plan-phieu-khong-duoc-goi-llm" || ok "plan-phieu-khong-goi-llm"

# 1. Schema: thêm don-plan đúng mốc lộ trình; luật cũ giữ nguyên từng chữ
cat > "$T/goc.json" <<'EOF'
{"version":1,"risk_thu_tu":["R0","R1","R2","R3a","R3b"],"nguoi_tao":["tick","dsh-truc-ca","team","run-task","chi-huy","anh"],"nguoi_quyet":["tick","dsh-truc-ca","team","fable","anh"],"lua_chon_an_toan":["hoan","chuyen-anh"],"quyen":{"R0":["tick","dsh-truc-ca","team","fable","anh"],"R1":["dsh-truc-ca","team","fable","anh"],"R2":["team","fable","anh"],"R3a":["team","fable","anh"],"R3b":["anh"]},"quyen_rieng":{"duyet-dang":["fable","anh"]},"hanh_dong":{"hoan":{"risk":"R0"},"chuyen-anh":{"risk":"R0"},"giao-lai-task-hep-hon":{"risk":"R1"},"giao-task":{"risk":"R1"},"dang":{"risk":"R3a"},"xoa":{"risk":"R3a"},"restart":{"risk":"R3a"},"push":{"risk":"R3a"}},"duong_dan":{"cam":["skills/minimal-talking-head/**","sokinl-ai/**",".agents/config/**","**/.env*","**/secrets*","**/*.pem","**/*.key"],"r3b":["AGENTS.md",".agents/PROTOCOL.md","**/*.plist",".git/**"],"allow":["tools/**","docs/**","map/**","content-kit/**","out/**","tmp/**",".agents/tasks/**",".agents/night-queue/**",".agents/runs/**",".agents/roles/**","AGENTS.md",".agents/PROTOCOL.md"]},"loai":{"fail2":{"options":["giao-lai-task-hep-hon","hoan","chuyen-anh"],"tham_so":{"task":{"kieu":"task","bat_buoc":true,"ton_tai":true}}},"giao-task":{"options":["giao-task","hoan","chuyen-anh"],"tham_so":{"task":{"kieu":"task","bat_buoc":true},"duong_dan":{"kieu":"duong_dan[]","bat_buoc":true}}},"duyet-dang":{"options":["dang","hoan","chuyen-anh"],"tham_so":{"video_id":{"kieu":"regex","mau":"^[A-Za-z0-9_-]{11}$","bat_buoc":true}}},"xoa-backup":{"options":["xoa","hoan","chuyen-anh"],"tham_so":{"duong_dan":{"kieu":"duong_dan[]","bat_buoc":true,"allow":[".agents/backup/**"]}}},"restart-dich-vu":{"options":["restart","hoan","chuyen-anh"],"tham_so":{"label":{"kieu":"enum","gia_tri":["com.sokinl.studio","com.sokinl.house","com.sokinl.dsh-web","com.sokinl.sre-daemon"],"bat_buoc":true}}},"git-push-feat":{"options":["push","hoan","chuyen-anh"],"tham_so":{"nhanh":{"kieu":"regex","mau":"^feat/[a-z0-9][a-z0-9._/-]{0,80}$","bat_buoc":true}}}}}
EOF
node -e '
const fs=require("fs");const [sf,gf,lt]=process.argv.slice(1);const s=JSON.parse(fs.readFileSync(sf,"utf8")),g=JSON.parse(fs.readFileSync(gf,"utf8"));const bad=[];
for(const k of Object.keys(g)) if(k!=="hanh_dong"&&k!=="loai"&&JSON.stringify(s[k])!==JSON.stringify(g[k]))bad.push("doi-"+k);
for(const [k,v] of Object.entries(g.hanh_dong)) if(JSON.stringify(s.hanh_dong[k])!==JSON.stringify(v))bad.push("doi-hanh_dong-"+k);
for(const [k,v] of Object.entries(g.loai)) if(JSON.stringify(s.loai[k])!==JSON.stringify(v))bad.push("doi-loai-"+k);
const ids=[...fs.readFileSync(lt,"utf8").matchAll(/^\|\s*`(M[A-Z0-9-]+)`\s*\|/gm)].map(m=>m[1]);
if(ids.length<5)bad.push("lo-trinh-it-moc:"+ids.length);
const want=["dong",...ids.map(i=>"noi-"+i),"hoan","chuyen-anh"];const d=s.loai&&s.loai["don-plan"];
if(!d)bad.push("thieu-loai-don-plan");else{
 if(JSON.stringify(d.options)!==JSON.stringify(want))bad.push("options:"+JSON.stringify(d.options));
 const ts=d.tham_so||{};if(Object.keys(ts).join()!=="plan"||ts.plan.kieu!=="regex"||ts.plan.bat_buoc!==true)bad.push("tham_so");
 else{const re=new RegExp(ts.plan.mau);
  for(const x of ["2026-11-02-6-hieu-ung-dong","2026-11-12-kit-topic-bank"]) if(!re.test(x))bad.push("regex-tu-choi:"+x);
  for(const x of ["../x","2026-11-02-X","2026-11-02-a/b","2026-11-02-a.progress","x"]) if(re.test(x))bad.push("regex-nhan:"+x);}}
if(!s.hanh_dong.dong||s.hanh_dong.dong.risk!=="R2")bad.push("dong-phai-R2");
for(const i of ids){const h=s.hanh_dong["noi-"+i];if(!h||h.risk!=="R1")bad.push("noi-"+i+"-phai-R1");}
if(bad.length){console.log(bad.join(" | "));process.exit(1)}' "$S" "$T/goc.json" "$WS/map/kenh/lo-trinh.md" > "$T/s1" 2>&1 \
  && ok "schema-them-don-plan-giu-luat-cu" || bad "schema $(head -c 400 "$T/s1")"
bash tools/night/checks/check-p22-phieu-2711.sh > "$T/p22" 2>&1; tail -1 "$T/p22" | grep -q "KẾT LUẬN: PASS" && ok "bo-kiem-p22-van-PASS" || bad "bo-kiem-p22 $(grep FAIL "$T/p22" | head -3)"

# Root giả: 7 plan mẫu, mtime tính theo NOW = 2026-12-05 20:00 (+07)
NOW=2026-12-05T20:00:00+07:00
mkroot(){ mkdir -p "$1/docs/superpowers/plans/briefs" "$1/.agents/decisions" "$1/.agents/state" "$1/map/kenh"
  cp "$S" "$1/.agents/decisions/schema.json"; cp "$WS/map/kenh/lo-trinh.md" "$1/map/kenh/lo-trinh.md"; }
R="$T/r"; mkroot "$R"; D="$R/docs/superpowers/plans"
printf '# Plan A bỏ dở\n\n**Goal:** làm việc A cho kênh\n\n- [ ] bước 1\n- [x] bước 2\n' > "$D/2026-10-01-a-bo-do.md"
printf '# Plan B xong\n- [x] a\n- [x] b\n' > "$D/2026-10-02-b-xong.md"
printf '# Plan C mới\n- [ ] a\n' > "$D/2026-10-03-c-moi.md"
printf '# Plan D\n- [x] a\n- [x] b\n' > "$D/2026-10-04-d-progress.md"
printf '# progress D\n  - [ ] con lại\n' > "$D/2026-10-04-d-progress.progress.md"
printf '# Plan E\n- [ ] a\n' > "$D/2026-10-05-e-progress-moi.md"; printf 'tiến độ\n' > "$D/2026-10-05-e-progress-moi.progress.md"
printf '# Plan F sao\n* [ ] a\n' > "$D/2026-10-06-f-sao.md"
printf '# G trong briefs\n- [ ] a\n' > "$D/briefs/2026-10-07-g.md"
printf '# README\n- [ ] a\n' > "$D/README.md"
touch -t 202611152000 "$D/2026-10-01-a-bo-do.md" "$D/2026-10-02-b-xong.md" "$D/briefs/2026-10-07-g.md" "$D/README.md"
touch -t 202612032000 "$D/2026-10-03-c-moi.md"
touch -t 202611052000 "$D/2026-10-04-d-progress.md" "$D/2026-10-04-d-progress.progress.md" "$D/2026-10-05-e-progress-moi.md"
touch -t 202612042000 "$D/2026-10-05-e-progress-moi.progress.md"
touch -t 202611252000 "$D/2026-10-06-f-sao.md"
pp(){ node "$PP" "$@" --root "$R" --now "$NOW"; }
jl(){ node -e 'const s=require("fs").readFileSync(0,"utf8").trim().split("\n").filter(Boolean);let j;try{j=JSON.parse(s[s.length-1])}catch{process.exit(9)}
  const v=eval(process.argv[1]);console.log(typeof v==="string"?v:JSON.stringify(v));' "$1"; }
npend(){ ls "$R/.agents/decisions/pending" 2>/dev/null | grep -c '\.json$'; }

# 2. list --json: đúng 3 plan bỏ dở (d, a, f — cũ nhất trước), đếm ô đúng, không ghi gì
pp list --json > "$T/l" 2>"$T/le"; rc=$?
[ $rc -eq 0 ] && [ "$(jl 'j.map(x=>x.plan).join(",")' < "$T/l")" = "2026-10-04-d-progress,2026-10-01-a-bo-do,2026-10-06-f-sao" ] && ok "list-dung-3-plan-bo-do" || bad "list rc=$rc $(tail -1 "$T/l" | head -c 300) $(tail -2 "$T/le")"
[ "$(jl 'j.map(x=>x.mo+"/"+x.xong).join(",")' < "$T/l")" = "1/2,1/1,1/0" ] && ok "list-dem-o" || bad "list-dem-o $(jl 'j.map(x=>x.mo+"/"+x.xong)' < "$T/l")"
[ "$(jl 'j.every(x=>x.path==="docs/superpowers/plans/"+x.plan+".md"&&!isNaN(Date.parse(x.ngay_doi)))' < "$T/l")" = true ] && ok "list-path+ngay_doi" || bad "list-path"
[ ! -e "$R/.agents/decisions/pending" ] && [ ! -e "$R/.agents/state/decision-ledger.jsonl" ] && ok "list-khong-ghi" || bad "list-ghi-file"

# 3. seed --toi-da 2 → 2 phiếu (cũ nhất trước), phiếu đúng chuẩn
pp seed --toi-da 2 > "$T/s1" 2>"$T/se"; rc=$?
[ $rc -eq 0 ] && [ "$(jl 'j.ok+"|"+j.tao+"|"+j.con_lai' < "$T/s1")" = "true|2|1" ] && [ "$(npend)" = 2 ] && ok "seed-toi-da-2" || bad "seed1 rc=$rc $(tail -1 "$T/s1") $(tail -2 "$T/se")"
node -e '
const fs=require("fs"),p=require("path");const [root]=process.argv.slice(1);const d=p.join(root,".agents/decisions/pending");
const s=JSON.parse(fs.readFileSync(p.join(root,".agents/decisions/schema.json"),"utf8"));const bad=[];
const ps=fs.readdirSync(d).map(f=>JSON.parse(fs.readFileSync(p.join(d,f),"utf8")));
const plans=ps.map(x=>x.tham_so&&x.tham_so.plan).sort().join(",");
if(plans!=="2026-10-01-a-bo-do,2026-10-04-d-progress")bad.push("plans:"+plans);
for(const x of ps){
 if(x.loai!=="don-plan"||x.risk!=="R2"||x.mac_dinh!=="hoan"||x.chon_dsh!==null||x.nguoi_tao!=="tick"||x.risk_khai!==null)bad.push("truong:"+x.id);
 if(JSON.stringify(x.options)!==JSON.stringify(s.loai["don-plan"].options))bad.push("options:"+x.id);
 const pp="docs/superpowers/plans/"+x.tham_so.plan+".md";if(!(x.bang_chung||[]).includes(pp))bad.push("bang_chung-thieu-plan:"+x.id);
 if(typeof x.boi_canh!=="string"||x.boi_canh.length>800||!/1/.test(x.boi_canh))bad.push("boi_canh:"+x.id);
 if(!/Plan A|Plan D|a-bo-do|d-progress/.test(x.tieu_de))bad.push("tieu_de:"+x.tieu_de);}
const dd=ps.find(x=>x.tham_so.plan==="2026-10-04-d-progress");if(dd&&!(dd.bang_chung||[]).includes("docs/superpowers/plans/2026-10-04-d-progress.progress.md"))bad.push("bang_chung-thieu-progress");
const aa=ps.find(x=>x.tham_so.plan==="2026-10-01-a-bo-do");if(aa&&!/làm việc A/.test(aa.boi_canh))bad.push("boi_canh-thieu-goal");
if(bad.length){console.log(bad.join(" | "));process.exit(1)}' "$R" > "$T/n3" 2>&1 && ok "phieu-dung-chuan" || bad "phieu $(head -c 400 "$T/n3")"
L="$R/.agents/state/decision-ledger.jsonl"
[ "$(grep -c '"su_kien":"tao"' "$L" 2>/dev/null)" = 2 ] && ok "so-2-dong-tao" || bad "so-tao=$(grep -c tao "$L" 2>/dev/null)"

# 4. Không trùng: seed lại chỉ ra plan còn thiếu; phiếu đã sang shadow/ hoặc done/ vẫn tính là có
pp seed > "$T/s2"; [ "$(jl 'j.tao' < "$T/s2")" = 1 ] && [ "$(npend)" = 3 ] && ok "seed-lan2-chi-plan-con-thieu" || bad "seed2 $(tail -1 "$T/s2") pend=$(npend)"
pp seed > "$T/s3"; [ "$(jl 'j.tao' < "$T/s3")" = 0 ] && [ "$(npend)" = 3 ] && ok "seed-lan3-khong-trung" || bad "seed3 $(tail -1 "$T/s3")"
mkdir -p "$R/.agents/decisions/shadow" "$R/.agents/decisions/done"
for f in "$R"/.agents/decisions/pending/*.json; do
  pl="$(node -e 'console.log(JSON.parse(require("fs").readFileSync(process.argv[1],"utf8")).tham_so.plan)' "$f")"
  case "$pl" in *a-bo-do) mv "$f" "$R/.agents/decisions/shadow/";; *d-progress) mv "$f" "$R/.agents/decisions/done/";; esac
done
pp seed > "$T/s4"; [ "$(jl 'j.tao' < "$T/s4")" = 0 ] && [ "$(npend)" = 1 ] && ok "khong-trung-qua-shadow/done" || bad "trung-shadow/done $(tail -1 "$T/s4") pend=$(npend)"

# 5. Lộ trình có mốc mới mà schema chưa có → từ chối bơm, không tạo phiếu
R2="$T/r2"; mkroot "$R2"; cp "$D/2026-10-01-a-bo-do.md" "$R2/docs/superpowers/plans/"; touch -t 202611152000 "$R2/docs/superpowers/plans/2026-10-01-a-bo-do.md"
node -e 'const fs=require("fs");const f=process.argv[1];let s=fs.readFileSync(f,"utf8");s=s.replace(/(\|\s*`M-NEN`[^\n]*\n)/,"$1| `M3112-MOI` | **31/12** | mốc thử | — |\n");fs.writeFileSync(f,s)' "$R2/map/kenh/lo-trinh.md"
node "$PP" seed --root "$R2" --now "$NOW" > "$T/s5" 2>&1; rc=$?
[ $rc -ne 0 ] && grep -q "schema-lech-lo-trinh" "$T/s5" && [ -z "$(ls "$R2/.agents/decisions/pending" 2>/dev/null)" ] && [ ! -s "$R2/.agents/state/decision-ledger.jsonl" ] \
  && ok "tu-choi-khi-schema-lech-lo-trinh" || bad "schema-lech rc=$rc $(tail -1 "$T/s5")"

# 6. WS thật: list đọc được ≥10 plan bỏ dở, không ghi gì
snap_ws(){ { ls -la "$WS/.agents/decisions" "$WS/.agents/decisions/pending" 2>/dev/null; ls -la "$WS/.agents/state/decision-ledger.jsonl" 2>/dev/null; } | md5 -q; }
B0="$(snap_ws)"
node "$PP" list --json > "$T/w" 2>&1; rc=$?
[ $rc -eq 0 ] && [ "$(jl 'j.length>=10&&j.every(x=>x.mo>=1)' < "$T/w")" = true ] && ok "ws-that-co->=10-plan-bo-do($(jl 'j.length' < "$T/w"))" || bad "ws-that rc=$rc $(tail -1 "$T/w" | head -c 200)"
[ "$(snap_ws)" = "$B0" ] && ok "ws-that-khong-ghi" || bad "ws-that-bi-ghi"

# 7. Ghi chú bản đồ + test node
grep -q "don-plan" "$WS/map/luat/r0-r3.md" && ok "map-r0-r3-nhac-don-plan" || bad "map-r0-r3-chua-nhac-don-plan"
node --test tools/brain/plan-phieu.test.mjs > "$T/t" 2>&1 && ok "node-test" || { bad "node-test"; tail -5 "$T/t"; }

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
