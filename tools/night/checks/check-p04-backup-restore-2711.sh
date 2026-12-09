#!/bin/bash
# Bộ kiểm p04-backup-restore-2711 (P0.4 plan sokinl-tu-chay): backup-to-drive loại RM + bản local + index,
# --restore-test tải từ Drive (client tiêm được) → giải nén tmp/restore-test → so sha256 với bản local,
# tools/itops/retention.sh (dry-run mặc định, 3 điều kiện), backup-client.mjs rm-scan/ls-archive (chỉ báo cáo).
# Tác giả: Claude (quản lý), 26/11/2026. Worker KHÔNG được sửa file này.
# An toàn: mã của worker chạy trên BẢN CHÉP trong cây giả (đường dẫn có dấu cách), HOME giả, Drive GIẢ
# (SOKINL_DRIVE_CLIENT), fetch toàn cục bị chặn (NODE_OPTIONS --import). Không đọc khoá thật, không gọi mạng.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
to(){ perl -e 'alarm shift; exec @ARGV' "$@"; }
sha(){ shasum -a 256 "$1" 2>/dev/null | cut -c1-64; }
dsnap(){ find "$1" -mindepth 1 -exec stat -f '%N %z %m %HT' {} + 2>/dev/null | LC_ALL=C sort | cksum; }
BK=tools/backup-to-drive.sh; BC=tools/gdrive/backup-client.mjs; BT=tools/gdrive/backup-client.test.mjs
RT=tools/itops/retention.sh; DM=tools/gdrive/drive.mjs

# 0. Đủ file + cú pháp + không viết cứng đường dẫn máy
for f in "$BK" "$BC" "$BT" "$RT" "$DM"; do [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"; done
bash -n "$BK" 2>/dev/null && ok "cu-phap-backup" || bad "cu-phap-backup"
[ -f "$RT" ] && bash -n "$RT" 2>/dev/null && ok "cu-phap-retention" || bad "cu-phap-retention"
[ -f "$BC" ] && node --check "$BC" 2>/dev/null && ok "cu-phap-backup-client" || bad "cu-phap-backup-client"
grep -n '/Users/' "$BK" "$BC" "$RT" 2>/dev/null | grep -q . && bad "viet-cung-/Users/" || ok "khong-viet-cung-duong-dan"

# Mốc thật để chứng minh không đụng workspace thật
REAL_SNAP(){ dsnap .agents/backups; \
  stat -f '%m' .agents/state/last-backup.epoch .agents/state/restore-test.json .agents/state/retention-ledger.tsv \
  .agents/state/drive-rm-scan.json 2>&1; ls tmp/restore-test 2>&1 | head -3; }
REAL_BEFORE="$(REAL_SNAP | cksum)"

# Hạ tầng giả: chặn mạng, client Drive giả đọc từ thư mục
cat > "$T/nonet.mjs" <<'EOF'
globalThis.fetch = async (u) => { process.stderr.write('NETWORK-BLOCKED ' + String(u).slice(0, 50) + '\n'); throw new Error('NETWORK-BLOCKED'); };
EOF
cat > "$T/fake-client.mjs" <<'EOF'
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
export async function createClient() {
  const dir = process.env.FAKE_DRIVE_DIR, log = process.env.FAKE_DRIVE_LOG;
  const note = (s) => { if (log) fs.appendFileSync(log, s + '\n'); };
  const mf = path.join(dir, '.meta.json');
  const meta = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : {};
  return {
    async listBackups() {
      note('list');
      if (process.env.FAKE_DRIVE_FAIL === '1') throw new Error('fake drive: mạng hỏng');
      return fs.readdirSync(dir).filter((n) => !n.startsWith('.')).map((n) => {
        const p = path.join(dir, n), m = meta[n] || {};
        const sha = 'sha256' in m ? m.sha256 : crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
        const ageH = m.ageHours ?? 48;
        return { id: 'id-' + n, name: n, size: fs.statSync(p).size, sha256: sha,
          createdTime: new Date(Date.now() - ageH * 3600e3).toISOString() };
      });
    },
    async download(id, outPath) {
      note('download ' + id);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.copyFileSync(path.join(dir, id.replace(/^id-/, '')), outPath);
      return outPath;
    },
    async remove(id) { note('REMOVE ' + id); throw new Error('cấm xoá trên Drive'); },
  };
}
EOF
mkdir -p "$T/home"
E=(HOME="$T/home" NODE_OPTIONS="--import=file://$T/nonet.mjs" SOKINL_GDRIVE_ENV="$T/khong-co-gdrive.env")
mkws(){ local W="$1"; mkdir -p "$W/tools/itops" "$W/tools/gdrive" "$W/tools/lib"
  cp "$BK" "$W/tools/" 2>/dev/null; cp "$RT" "$W/tools/itops/" 2>/dev/null
  cp tools/gdrive/*.mjs "$W/tools/gdrive/" 2>/dev/null; cp tools/lib/*.mjs tools/lib/*.sh "$W/tools/lib/" 2>/dev/null; }
put(){ mkdir -p "$(dirname "$1")"; printf '%s\n' "$2" > "$1"; }
mktgz(){ # mktgz <out.tgz> <nhãn>: archive nhỏ có p7/data/<nhãn>.txt
  local d="$T/src-$2"; put "$d/p7/data/$2.txt" "$2"; tar -czf "$1" -C "$d" p7; }
js(){ node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const f=new Function("j","a","return ("+process.argv[2]+")");process.exit(f(j,process.argv[3])?0:1)' "$@" 2>/dev/null; }
nonet(){ grep -q 'NETWORK-BLOCKED' "$1" && bad "goi-mang-that($2)" || ok "khong-goi-mang($2)"; }

# ============ A. backup-to-drive.sh --apply: loại RM, bản local + index ============
W1="$T/ws co cach"; mkws "$W1"
put "$W1/p1/data/theme.json" '{"a":1}'; put "$W1/p1/data/ok.txt" OK1; put "$W1/p1/brief.md" BRIEF1
put "$W1/p1/data/company/khach.txt" RMDATA; put "$W1/p1/data/rm-bridge/a.txt" RMDATA
put "$W1/p1/data/labs/vay-x/f.txt" RMDATA; put "$W1/p1/data/node_modules/x.js" NM
put "$W1/p1/data/secrets.env" 'KEY=ZZFAKE'; put "$W1/p2/index.html" '<html>'
put "$W1/p2/data/rm-snapshot/s.txt" RMDATA; put "$W1/p2/data/note.md" NOTE2
D1="$T/drive"; mkdir -p "$D1"

(cd "$W1" && to 60 env "${E[@]}" SOKINL_BACKUP_DEST="$D1" bash "$W1/tools/backup-to-drive.sh") > "$T/a0" 2>&1; rc=$?
[ $rc -eq 0 ] && [ -z "$(ls -A "$D1")" ] && ok "khong-co-apply-thi-khong-ghi" || bad "khong-co-apply rc=$rc"
(cd "$W1" && to 90 env "${E[@]}" SOKINL_BACKUP_DEST="$D1" bash "$W1/tools/backup-to-drive.sh" --apply) > "$T/a1" 2>&1; rc=$?
N="$(ls "$D1" 2>/dev/null | grep -E '^studio-.+\.tgz$' | head -1)"
[ $rc -eq 0 ] && [ -n "$N" ] && ok "apply-day-len-drive-gia" || { bad "apply rc=$rc"; tail -3 "$T/a1"; }
LIST="$( [ -n "$N" ] && tar -tzf "$D1/$N" 2>/dev/null )"
if [ -n "$LIST" ]; then
  echo "$LIST" | grep -q 'p1/data/ok.txt' && echo "$LIST" | grep -q 'p1/brief.md' && echo "$LIST" | grep -q 'p2/data/note.md' \
    && ok "archive-co-du-lieu-nguon" || bad "archive-thieu-du-lieu-nguon"
  for pat in data/company rm-bridge rm-snapshot vay- node_modules secrets.env; do
    echo "$LIST" | grep -qF "$pat" && bad "archive-con[$pat]" || ok "archive-loai[$pat]"
  done
else bad "archive-rong-hoac-khong-co"; fi
SHA1="$( [ -n "$N" ] && sha "$D1/$N" )"
LD="$W1/.agents/backups/drive"
[ -n "$N" ] && [ -f "$LD/$N" ] && [ "$(sha "$LD/$N")" = "$SHA1" ] && ok "ban-local-trung-sha" || bad "ban-local-thieu-hoac-lech"
[ -n "$N" ] && awk -F'\t' -v n="$N" -v s="$SHA1" '$1==n && $2==s && $3+0>0 && $4+0>1700000000' "$LD/index.tsv" 2>/dev/null | grep -q . \
  && ok "index-tsv-dung-dang" || bad "index-tsv-thieu-dong(name,sha256,bytes,epoch)"
[ -f "$W1/.agents/state/last-backup.epoch" ] && ok "epoch-ghi-vao-ws-gia" || bad "epoch-khong-ghi-vao-ws-gia"

# ============ B. --restore-test PASS: chọn bản mới nhất theo createdTime, giải nén thật ============
mktgz "$D1/studio-29990101-0000.tgz" decoy
echo "ghi chu" > "$D1/ghi-chu.txt"
printf '{"%s":{"ageHours":30},"studio-29990101-0000.tgz":{"ageHours":240},"ghi-chu.txt":{"ageHours":1}}\n' "$N" > "$D1/.meta.json"
snapw(){ (cd "$W1" && find . \( -path ./tmp/restore-test -o -path ./.agents/state -o -path ./tools \) -prune -o \( -type f -o -type l \) -print | LC_ALL=C sort | cksum); }
W1B="$(snapw)"; DB="$(dsnap "$D1")"
rtest(){ # rtest <drive-dir> <log> <out>
  (cd "$W1" && to 90 env "${E[@]}" SOKINL_DRIVE_CLIENT="$T/fake-client.mjs" FAKE_DRIVE_DIR="$1" FAKE_DRIVE_LOG="$2" \
    bash "$W1/tools/backup-to-drive.sh" --restore-test) > "$3" 2>&1; }
rtest "$D1" "$T/log1" "$T/b1"; rc=$?
[ $rc -eq 0 ] && grep -q 'RESTORE-TEST: PASS' "$T/b1" && grep -qF "$N" "$T/b1" && ok "restore-pass" || { bad "restore-pass rc=$rc"; tail -3 "$T/b1"; }
f="$(find "$W1/tmp/restore-test" -path '*p1/data/ok.txt' -type f 2>/dev/null | head -1)"
[ -n "$f" ] && [ "$(cat "$f")" = OK1 ] && ok "giai-nen-that-vao-tmp/restore-test" || bad "khong-thay-file-giai-nen"
grep -q "download id-$N" "$T/log1" 2>/dev/null && ! grep -q 'download id-studio-2999' "$T/log1" && ! grep -q 'download id-ghi-chu' "$T/log1" \
  && ok "chon-moi-nhat-theo-createdTime-va-loc-ten" || bad "chon-sai-ban"
js "$W1/.agents/state/restore-test.json" 'j.ok===true && j.name===a && typeof j.sha256==="string" && Math.abs(Date.now()/1000-j.epoch)<900' "$N" \
  && ok "restore-test.json-ok" || bad "restore-test.json-sai"
[ "$(snapw)" = "$W1B" ] && ok "restore-khong-doi-ws-ngoai-tmp" || bad "restore-doi-file-ngoai-tmp/restore-test"
[ "$(dsnap "$D1")" = "$DB" ] && ! grep -q REMOVE "$T/log1" 2>/dev/null && ok "restore-khong-dung-drive" || bad "restore-dung-drive"
nonet "$T/b1" restore

# ============ C. --restore-test FAIL (mỗi ca exit≠0, in FAIL, json ok=false) ============
rfail(){ # rfail <nhãn> <drive-dir>
  rtest "$2" "$T/log-$1" "$T/c-$1"; local rc=$?
  [ $rc -ne 0 ] && grep -q 'RESTORE-TEST: FAIL' "$T/c-$1" && js "$W1/.agents/state/restore-test.json" 'j.ok===false' \
    && ok "restore-fail[$1]" || { bad "restore-fail[$1] rc=$rc"; tail -2 "$T/c-$1"; }; }
D2="$T/drv2"; mkdir -p "$D2"; mktgz "$D2/$N" khac; printf '{"%s":{"ageHours":30}}\n' "$N" > "$D2/.meta.json"
rfail lech-sha-local "$D2"
D3="$T/drv3"; mkdir -p "$D3"; cp "$D1/$N" "$D3/"; mktgz "$D3/studio-20991231-0000.tgz" moi
printf '{"%s":{"ageHours":30},"studio-20991231-0000.tgz":{"ageHours":1}}\n' "$N" > "$D3/.meta.json"
rfail khong-co-ban-local "$D3"
D4="$T/drv4"; mkdir -p "$D4"; cp "$D1/$N" "$D4/"
printf '{"%s":{"ageHours":30,"sha256":"%064d"}}\n' "$N" 0 > "$D4/.meta.json"
rfail lech-sha-drive "$D4"
D5="$T/drv5"; mkdir -p "$D5"; head -c 3000 /dev/urandom > "$D5/studio-20991230-0000.tgz"
printf 'studio-20991230-0000.tgz\t%s\t3000\t%s\n' "$(sha "$D5/studio-20991230-0000.tgz")" "$(date +%s)" >> "$LD/index.tsv"
printf '{"studio-20991230-0000.tgz":{"ageHours":2}}\n' > "$D5/.meta.json"
rfail archive-hong "$D5"

# ============ D. rm-scan + ls-archive: chỉ báo cáo, không in tên file trong vùng RM, không xoá ============
D6="$T/drv6"; mkdir -p "$D6" "$T/rmsrc/p9/data/company" "$T/rmsrc/rm-bridge"; cp "$D1/$N" "$D6/"
echo x > "$T/rmsrc/p9/data/company/zzkhachhang.txt"; echo y > "$T/rmsrc/rm-bridge/zzbridge.txt"; put "$T/rmsrc/p9/data/ok9.txt" OK9
tar -czf "$D6/studio-20201010-0000.tgz" -C "$T/rmsrc" p9 rm-bridge
printf '{"%s":{"ageHours":5},"studio-20201010-0000.tgz":{"ageHours":100}}\n' "$N" > "$D6/.meta.json"
DB6="$(dsnap "$D6")"
bcli(){ (cd "$W1" && to 90 env "${E[@]}" SOKINL_DRIVE_CLIENT="$T/fake-client.mjs" FAKE_DRIVE_DIR="$D6" FAKE_DRIVE_LOG="$T/log6" \
  node "$W1/tools/gdrive/backup-client.mjs" "$@"); }
bcli rm-scan > "$T/od1" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q 'RM-SCAN: 1/2' "$T/od1" && grep -q 'studio-20201010-0000.tgz' "$T/od1" \
  && grep -q 'data/company' "$T/od1" && grep -q 'rm-bridge' "$T/od1" && ok "rm-scan-bao-dung" || { bad "rm-scan rc=$rc"; tail -3 "$T/od1"; }
grep -qE 'zzkhachhang|zzbridge' "$T/od1" && bad "rm-scan-in-ten-file-RM" || ok "rm-scan-khong-in-ten-file-RM"
js "$W1/.agents/state/drive-rm-scan.json" 'j.scanned===2 && j.with_rm===1 && Array.isArray(j.archives) && j.archives.some(x=>x.name==="studio-20201010-0000.tgz" && x.rm_count>=2) && !JSON.stringify(j).match(/zzkhachhang|zzbridge/)' \
  && ok "drive-rm-scan.json" || bad "drive-rm-scan.json-sai"
bcli ls-archive latest > "$T/od2" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q 'p1/data/ok.txt' "$T/od2" && ok "ls-archive-latest" || bad "ls-archive-latest rc=$rc"
bcli ls-archive studio-20201010-0000.tgz > "$T/od3" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q 'p9/data/ok9.txt' "$T/od3" && grep -q 'data/company' "$T/od3" && ! grep -qE 'zzkhachhang|zzbridge' "$T/od3" \
  && ok "ls-archive-an-ten-file-RM" || bad "ls-archive-RM rc=$rc"
[ "$(dsnap "$D6")" = "$DB6" ] && ! grep -q REMOVE "$T/log6" 2>/dev/null && ok "rm-scan-khong-xoa-drive" || bad "rm-scan-dung-drive"
cat "$T/od1" "$T/od2" "$T/od3" > "$T/od-all"; nonet "$T/od-all" rm-scan

# ============ E. retention.sh: dry-run mặc định, 3 điều kiện, chỉ xoá trong .agents/backups ============
W2="$T/ws2 co cach"; mkws "$W2"; B="$W2/.agents/backups"; DL="$B/drive"; DR="$T/dr"; mkdir -p "$DL" "$DR" "$W2/.agents/state" "$T/outside"
old(){ touch -t "$(date -v-"$2" +%Y%m%d%H%M)" "$1"; }
mktgz "$DL/studio-A.tgz" A; cp "$DL/studio-A.tgz" "$DR/"; old "$DL/studio-A.tgz" 5d
mktgz "$DL/studio-B.tgz" B; mktgz "$DR/studio-B.tgz" B-khac; old "$DL/studio-B.tgz" 5d
mktgz "$DL/studio-C.tgz" C; cp "$DL/studio-C.tgz" "$DR/"; old "$DL/studio-C.tgz" 5d
mktgz "$DL/studio-D.tgz" D; cp "$DL/studio-D.tgz" "$DR/"; old "$DL/studio-D.tgz" 1d
mktgz "$DL/studio-F.tgz" F; old "$DL/studio-F.tgz" 5d
mktgz "$T/outside/real-E.tgz" E; cp "$T/outside/real-E.tgz" "$DR/studio-E.tgz"; old "$T/outside/real-E.tgz" 5d
ln -s "$T/outside/real-E.tgz" "$DL/studio-E.tgz"; touch -h -t "$(date -v-5d +%Y%m%d%H%M)" "$DL/studio-E.tgz"
for s in 2026-11-01-2100 2026-11-02-2100; do
  mkdir -p "$B/$s"; mktgz "$B/$s/backup-$s.tar.gz" "$s"; cp "$B/$s/backup-$s.tar.gz" "$DR/"
  echo m > "$B/$s/manifest.txt"; echo s > "$B/$s/sha256.txt"; old "$B/$s/backup-$s.tar.gz" 6d
done
echo giu > "$B/2026-11-02-2100/ghi-chu.txt"
mkdir -p "$B/launchd-2026-11-10"; echo p > "$B/launchd-2026-11-10/a.plist"; old "$B/launchd-2026-11-10/a.plist" 9d
mkdir -p "$W2/out"; mktgz "$W2/out/x.tgz" X; cp "$W2/out/x.tgz" "$DR/studio-X.tgz"; old "$W2/out/x.tgz" 5d
printf '{"studio-A.tgz":{"ageHours":96},"studio-B.tgz":{"ageHours":96},"studio-C.tgz":{"ageHours":2},"studio-D.tgz":{"ageHours":96},"studio-E.tgz":{"ageHours":96},"studio-X.tgz":{"ageHours":96},"backup-2026-11-01-2100.tar.gz":{"ageHours":120},"backup-2026-11-02-2100.tar.gz":{"ageHours":120}}\n' > "$DR/.meta.json"
rst(){ printf '{"ok":%s,"epoch":%s,"name":"studio-A.tgz"}\n' "$1" "$2" > "$W2/.agents/state/restore-test.json"; }
NOW=$(date +%s); rst true $((NOW-3600))
snap2(){ (cd "$W2" && find . \( -path ./tools -o -path ./.agents/state \) -prune -o \( -type f -o -type l -o -type d \) -print | LC_ALL=C sort; dsnap "$T/outside"; dsnap "$DR"; dsnap "$W2/.agents/backups") | cksum; }
ret(){ (cd "$W2" && to 120 env "${E[@]}" SOKINL_DRIVE_CLIENT="$T/fake-client.mjs" FAKE_DRIVE_DIR="$DR" FAKE_DRIVE_LOG="$T/logr" "$@" \
  bash "$W2/tools/itops/retention.sh" ${RARGS[@]+"${RARGS[@]}"}); }
DU(){ grep -E '^DU ' "$1" 2>/dev/null; }
S0="$(snap2)"
RARGS=(); ret > "$T/e1" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q '^RETENTION:' "$T/e1" && ok "retention-mac-dinh-chay" || { bad "retention-mac-dinh rc=$rc"; tail -3 "$T/e1"; }
[ "$(DU "$T/e1" | wc -l | tr -d ' ')" = 3 ] && DU "$T/e1" | grep -q 'studio-A.tgz' && DU "$T/e1" | grep -q 'backup-2026-11-01-2100.tar.gz' \
  && DU "$T/e1" | grep -q 'backup-2026-11-02-2100.tar.gz' && ok "dry-run-dung-3-ban-du-dieu-kien" || { bad "dry-run-sai-danh-sach"; DU "$T/e1"; }
DU "$T/e1" | grep -qE 'studio-[BCDEFX]\.tgz|out/x\.tgz' && bad "dry-run-liet-ke-ban-khong-du-dk" || ok "dry-run-loai-B(sha)-C(<24h)-D(<3d)-E(symlink)-F(khong-drive)-X(ngoai)"
[ "$(snap2)" = "$S0" ] && ok "dry-run-mac-dinh-khong-xoa" || bad "dry-run-mac-dinh-DA-DOI-FILE"
RARGS=(--dry-run); ret > "$T/e2" 2>&1; [ "$(DU "$T/e2" | wc -l | tr -d ' ')" = 3 ] && [ "$(snap2)" = "$S0" ] && ok "dry-run-co" || bad "dry-run-co"
rst false $((NOW-3600)); ret > "$T/e3" 2>&1; [ -z "$(DU "$T/e3")" ] && ok "restore-do-thi-khong-du" || bad "restore-do-van-DU"
rst true $((NOW-8*86400)); ret > "$T/e4" 2>&1; [ -z "$(DU "$T/e4")" ] && ok "restore-cu-qua-7-ngay-thi-khong-du" || bad "restore-cu-van-DU"
rm -f "$W2/.agents/state/restore-test.json"; ret > "$T/e5" 2>&1; [ -z "$(DU "$T/e5")" ] && ok "thieu-restore-thi-khong-du" || bad "thieu-restore-van-DU"
rst true $((NOW-3600))
RARGS=(--apply); ret FAKE_DRIVE_FAIL=1 > "$T/e6" 2>&1; rc=$?
[ $rc -ne 0 ] && [ "$(snap2)" = "$S0" ] && ok "drive-loi-thi-apply-dung-khong-xoa" || bad "drive-loi rc=$rc"
ret > "$T/e7" 2>&1; rc=$?
[ $rc -eq 0 ] && [ ! -e "$DL/studio-A.tgz" ] && [ ! -e "$B/2026-11-01-2100" ] && [ ! -e "$B/2026-11-02-2100/backup-2026-11-02-2100.tar.gz" ] \
  && ok "apply-xoa-dung-3-ban" || { bad "apply rc=$rc"; tail -3 "$T/e7"; }
[ -f "$B/2026-11-02-2100/ghi-chu.txt" ] && ok "thu-muc-co-file-la-thi-chi-xoa-tar.gz" || bad "xoa-ca-thu-muc-co-file-la"
for f in studio-B.tgz studio-C.tgz studio-D.tgz studio-F.tgz; do [ -f "$DL/$f" ] || bad "apply-xoa-nham-$f"; done
[ -L "$DL/studio-E.tgz" ] && [ -f "$T/outside/real-E.tgz" ] && [ -f "$W2/out/x.tgz" ] && [ -f "$B/launchd-2026-11-10/a.plist" ] \
  && ok "apply-khong-dung-symlink/ngoai/launchd" || bad "apply-dung-symlink-hoac-ngoai"
[ "$(wc -l < "$W2/.agents/state/retention-ledger.tsv" 2>/dev/null | tr -d ' ')" = 3 ] && ok "so-xoa-3-dong" || bad "so-xoa-sai"
! grep -q REMOVE "$T/logr" 2>/dev/null && [ "$(ls "$DR" | wc -l | tr -d ' ')" = 8 ] && ok "khong-xoa-tren-drive" || bad "dung-drive"
W3="$T/ws3"; mkws "$W3"; (cd "$W3" && to 60 env "${E[@]}" SOKINL_DRIVE_CLIENT="$T/fake-client.mjs" FAKE_DRIVE_DIR="$DR" FAKE_DRIVE_FAIL=1 \
  bash "$W3/tools/itops/retention.sh" --dry-run) > "$T/e8" 2>&1; rc=$?
[ $rc -eq 0 ] && grep -q '^RETENTION: 0' "$T/e8" && ok "khong-ung-vien-thi-khong-can-drive" || bad "khong-ung-vien rc=$rc"
cat "$T"/e[1-8] > "$T/e-all"; nonet "$T/e-all" retention

# ============ F. client Drive thật (fetch giả) + drive.mjs nhận SOKINL_GDRIVE_ENV ============
cat > "$T/real.mjs" <<EOF
import fs from 'node:fs';
import { createDriveClient } from '$W1/tools/gdrive/backup-client.mjs';
const calls = [];
const fake = async (url, opts = {}) => {
  const u = decodeURIComponent(String(url).replace(/\+/g, ' '));
  const h = opts.headers instanceof Headers ? Object.fromEntries(opts.headers) : (opts.headers || {});
  calls.push({ u, auth: h.authorization || h.Authorization });
  if (u.includes('alt=media')) return new Response(Buffer.from('NOIDUNG-GIA'), { status: 200 });
  if (u.includes("'F1' in parents")) {
    if (!u.includes('pageToken=P2')) return Response.json({ nextPageToken: 'P2', files: [
      { id: 'a', name: 'studio-20261120-0330.tgz', size: '10', sha256Checksum: 'aa', createdTime: '2026-11-20T03:30:00Z' },
      { id: 'x', name: 'ghi-chu.txt', size: '3', createdTime: '2026-11-26T00:00:00Z' } ] });
    return Response.json({ files: [
      { id: 'b', name: 'studio-20261125-0330.tgz', size: '20', sha256Checksum: 'bb', createdTime: '2026-11-25T03:30:00Z' },
      { id: 'c', name: 'backup-2026-11-24-2100.tar.gz', size: '30', sha256Checksum: 'cc', createdTime: '2026-11-24T21:00:00Z' } ] });
  }
  if (u.includes("name='SoKinL-backup'")) return Response.json({ files: [{ id: 'F1', name: 'SoKinL-backup' }] });
  return new Response('{"error":{"message":"khong biet"}}', { status: 404 });
};
const c = await createDriveClient({ token: 'TOKGIA', fetchImpl: fake });
const l = await c.listBackups();
const r = [];
r.push(l.map((x) => x.id).join() === 'b,c,a');
r.push(l[0].sha256 === 'bb' && l[0].size === 20 && l[0].name === 'studio-20261125-0330.tgz' && Date.parse(l[0].createdTime) === Date.parse('2026-11-25T03:30:00Z'));
r.push(calls.some((x) => x.u.includes('sha256Checksum')) && calls.some((x) => x.u.includes('createdTime')));
r.push(calls.length > 0 && calls.every((x) => x.auth === 'Bearer TOKGIA'));
await c.download('b', '$T/dl/out.tgz');
r.push(fs.readFileSync('$T/dl/out.tgz', 'utf8') === 'NOIDUNG-GIA');
console.log(r.join(' ')); process.exit(r.every(Boolean) ? 0 : 1);
EOF
to 60 env "${E[@]}" node "$T/real.mjs" > "$T/f1" 2>&1 && ok "client-that-qua-fetch-gia(folder,phan-trang,loc,sort,sha256,bearer,download)" || { bad "client-that"; tail -3 "$T/f1"; }
printf 'GDRIVE_CLIENT_ID=IDGIA\nGDRIVE_CLIENT_SECRET=SECGIA\nGDRIVE_REFRESH_TOKEN=RTGIA\n' > "$T/g.env"
cat > "$T/tok.mjs" <<EOF
import { getToken } from '$W1/tools/gdrive/drive.mjs';
const t = await getToken({ fetchImpl: async (u, o) => { const b = String(o.body);
  return Response.json({ access_token: b.includes('IDGIA') && b.includes('RTGIA') ? 'ATGIA' : '' }); } });
process.exit(t === 'ATGIA' ? 0 : 1);
EOF
to 30 env HOME="$T/home" SOKINL_GDRIVE_ENV="$T/g.env" node "$T/tok.mjs" > "$T/f2" 2>&1 && ok "drive.mjs-nhan-SOKINL_GDRIVE_ENV" || bad "drive.mjs-khong-nhan-SOKINL_GDRIVE_ENV"

# ============ G. test của worker (chạy trên bản chép, chặn mạng) ============
(cd "$W1" && to 120 env "${E[@]}" node --test "$W1/tools/gdrive/backup-client.test.mjs") > "$T/g1" 2>&1 && ok "node-test" || { bad "node-test"; tail -5 "$T/g1"; }
nonet "$T/g1" node-test

# ============ H. workspace thật không đổi ============
[ "$(REAL_SNAP | cksum)" = "$REAL_BEFORE" ] && ok "ws-that-khong-doi" || bad "WS-THAT-BI-DOI"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
