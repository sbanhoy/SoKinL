#!/bin/bash
# Bộ kiểm p04b-drive-api-2711 (P0.4b plan sokinl-tu-chay): backup-to-drive.sh --apply đẩy lên Drive QUA API
# (thư mục SoKinL-backup của chính tài khoản token: tìm theo tên, chưa có thì tạo, folder id lưu ở
# .agents/state/drive-backup.json), kiểm sau upload, không dùng đường mount; restore-test / rm-scan /
# ls-archive / retention đọc cùng folder id; prune qua API, mặc định tắt, chỉ trash; không permissions, không DELETE.
# Tác giả: Claude (quản lý), 27/11/2026. Worker KHÔNG được sửa file này.
# An toàn: chạy BẢN CHÉP trong cây giả (có dấu cách), HOME giả, khoá GIẢ (SOKINL_GDRIVE_ENV), fetch toàn cục
# bị thay bằng Drive GIẢ trong bộ nhớ/thư mục tạm (NODE_OPTIONS --import). Không mạng, không khoá thật.
set -u
WS="$(cd "$(dirname "$0")/../../.." && pwd)"; cd "$WS" || exit 1
fail=0; ok(){ echo "PASS $1"; }; bad(){ echo "FAIL $1"; fail=1; }
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
to(){ perl -e 'alarm shift; exec @ARGV' "$@"; }
sha(){ shasum -a 256 "$1" 2>/dev/null | cut -c1-64; }
dsnap(){ find "$1" -mindepth 1 -exec stat -f '%N %z %m %HT' {} + 2>/dev/null | LC_ALL=C sort | cksum; }
BK=tools/backup-to-drive.sh; BC=tools/gdrive/backup-client.mjs; DM=tools/gdrive/drive.mjs; RT=tools/itops/retention.sh

# 0. Tĩnh
for f in "$BK" "$BC" "$DM" "$RT" tools/gdrive/backup-client.test.mjs; do [ -f "$f" ] && ok "co-$f" || bad "thieu-$f"; done
bash -n "$BK" 2>/dev/null && ok "cu-phap-backup" || bad "cu-phap-backup"
node --check "$BC" 2>/dev/null && ok "cu-phap-backup-client" || bad "cu-phap-backup-client"
grep -n 'permissions' "$BK" "$BC" "$DM" 2>/dev/null | grep -q . && bad "co-dung-permissions" || ok "khong-permissions"
grep -n '/Users/' "$BK" "$BC" 2>/dev/null | grep -q . && bad "viet-cung-/Users/" || ok "khong-viet-cung-duong-dan"
grep -q 'upload' "$BC" 2>/dev/null && grep -q 'resumable' "$BC" 2>/dev/null && ok "co-upload-resumable" || bad "thieu-upload-resumable"
REAL_SNAP(){ dsnap .agents/backups; stat -f '%m' .agents/state/last-backup.epoch .agents/state/drive-backup.json \
  .agents/state/restore-test.json .agents/state/drive-rm-scan.json 2>&1; ls tmp/restore-test 2>&1 | head -3; }
REAL_BEFORE="$(REAL_SNAP | cksum)"

# ---- Drive GIẢ thay fetch toàn cục. Trạng thái: $FAKE_GDRIVE_DIR/state.json, blob-<id>, calls.log ----
cat > "$T/fakegdrive.mjs" <<'EOF'
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const D = process.env.FAKE_GDRIVE_DIR;
const SF = () => path.join(D, 'state.json');
const load = () => JSON.parse(fs.readFileSync(SF(), 'utf8'));
const save = (s) => fs.writeFileSync(SF(), JSON.stringify(s, null, 1));
const log = (m) => fs.appendFileSync(path.join(D, 'calls.log'), m + '\n');
const FOLDER = 'application/vnd.google-apps.folder';
const hdrs = (o) => { const h = o && o.headers; const r = {}; if (!h) return r;
  if (typeof h.forEach === 'function' && !Array.isArray(h)) { h.forEach((v, k) => { r[k.toLowerCase()] = v; }); return r; }
  for (const [k, v] of (Array.isArray(h) ? h : Object.entries(h))) r[String(k).toLowerCase()] = v; return r; };
async function buf(b) {
  if (b == null) return Buffer.alloc(0);
  if (typeof b === 'string') return Buffer.from(b);
  if (b instanceof URLSearchParams) return Buffer.from(b.toString());
  if (b instanceof ArrayBuffer || ArrayBuffer.isView(b)) return Buffer.from(b instanceof ArrayBuffer ? new Uint8Array(b) : new Uint8Array(b.buffer, b.byteOffset, b.byteLength));
  if (typeof b.getReader === 'function' || (typeof Blob !== 'undefined' && b instanceof Blob)) return Buffer.from(await new Response(b).arrayBuffer());
  if (b[Symbol.asyncIterator]) { const c = []; for await (const x of b) c.push(Buffer.from(x)); return Buffer.concat(c); }
  throw new Error('fake: body lạ');
}
const md5 = (b) => crypto.createHash('md5').update(b).digest('hex');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const J = (o, st = 200, h = {}) => new Response(JSON.stringify(o), { status: st, headers: { 'content-type': 'application/json', ...h } });
const E = (st, m) => J({ error: { code: st, message: m, errors: [{ reason: 'fake' }] } }, st);
const meta = (f) => ({ id: f.id, name: f.name, mimeType: f.mimeType, parents: f.parents, createdTime: f.createdTime, trashed: !!f.trashed,
  ...(f.mimeType === FOLDER ? {} : { size: String(f.size), md5Checksum: f.md5, ...(f.sha256 ? { sha256Checksum: f.sha256 } : {}) }) });
globalThis.fetch = async (input, opts = {}) => {
  const url = String(typeof input === 'object' && input && input.url ? input.url : input);
  const method = String(opts.method || 'GET').toUpperCase();
  const u = new URL(url); const q = u.searchParams.get('q') || ''; const h = hdrs(opts);
  log(`${method} ${u.hostname}${u.pathname}${q ? ' q=' + q : ''}${u.searchParams.get('alt') ? ' alt=' + u.searchParams.get('alt') : ''}${u.searchParams.get('uploadType') ? ' uploadType=' + u.searchParams.get('uploadType') : ''}`);
  if (u.hostname === 'oauth2.googleapis.com') {
    const b = (await buf(opts.body)).toString();
    return b.includes('IDGIA') && b.includes('RTGIA') && b.includes('SECGIA') ? J({ access_token: 'ATGIA', expires_in: 3599 }) : J({ error: 'invalid_grant' }, 400);
  }
  if (u.hostname !== 'www.googleapis.com') { log('HOST-LA ' + u.hostname); throw new Error('fake: host lạ'); }
  if (url.includes('/permissions') || method === 'DELETE') { log('CAM ' + method + ' ' + u.pathname); return E(403, 'cấm'); }
  const s = load();
  const isSession = method === 'PUT' && u.searchParams.get('upload_id');
  if (!isSession && h.authorization !== 'Bearer ATGIA') { log('NO-AUTH'); return E(401, 'thiếu token'); }
  if (u.pathname === '/drive/v3/files' && method === 'GET') {
    if (q.includes(`mimeType='${FOLDER}'`)) {
      const nm = (q.match(/name\s*=\s*'([^']*)'/) || [])[1];
      let r = s.files.filter((f) => f.mimeType === FOLDER && !f.trashed && f.name === nm);
      if (q.includes("'root' in parents")) r = r.filter((f) => (f.parents || []).includes('root'));
      if (q.includes("'me' in owners")) r = r.filter((f) => !f.shared);
      return J({ files: r.map(meta) });
    }
    const p = (q.match(/'([^']+)'\s+in\s+parents/) || [])[1];
    if (!p) { log('LIST-LA'); return E(400, 'fake: q lạ'); }
    const rows = s.files.filter((f) => (f.parents || []).includes(p) && !f.trashed);
    const size = s.pageSize || 1000; const off = Number(u.searchParams.get('pageToken') || 0);
    const page = rows.slice(off, off + size);
    return J({ files: page.map(meta), ...(off + size < rows.length ? { nextPageToken: String(off + size) } : {}) });
  }
  if (u.pathname === '/drive/v3/files' && method === 'POST') {
    const m = JSON.parse((await buf(opts.body)).toString() || '{}');
    if (m.mimeType !== FOLDER) { log('CREATE-LA'); return E(400, 'fake: chỉ tạo thư mục'); }
    const f = { id: 'FNEW' + (++s.n), name: m.name, mimeType: FOLDER, parents: m.parents && m.parents.length ? m.parents : ['root'], createdTime: new Date().toISOString() };
    s.files.push(f); save(s); log('FOLDER-CREATED ' + f.id + ' ' + f.name); return J(meta(f));
  }
  if (u.pathname === '/upload/drive/v3/files' && method === 'POST') {
    if (u.searchParams.get('uploadType') !== 'resumable') { log('UPLOAD-KHONG-RESUMABLE'); return E(400, 'fake: chỉ resumable'); }
    const m = JSON.parse((await buf(opts.body)).toString() || '{}');
    const sid = 'S' + (++s.n); s.sessions[sid] = { name: m.name, parents: m.parents || [] }; save(s);
    return new Response(null, { status: 200, headers: { location: `https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=${sid}` } });
  }
  if (isSession) {
    const sid = u.searchParams.get('upload_id'); const sess = s.sessions[sid];
    if (!sess) return E(404, 'phiên lạ');
    let b = await buf(opts.body);
    if (s.corrupt) { b = Buffer.from(b); b[b.length - 1] ^= 0xff; }
    const f = { id: 'B' + (++s.n), name: sess.name, mimeType: 'application/gzip', parents: sess.parents, size: b.length, md5: md5(b),
      sha256: s.noSha ? undefined : sha(b), createdTime: new Date().toISOString() };
    fs.writeFileSync(path.join(D, 'blob-' + f.id), b); s.files.push(f); delete s.sessions[sid]; save(s);
    log('UPLOADED ' + f.id + ' ' + f.name + ' parent=' + (f.parents || []).join(','));
    return J(meta(f));
  }
  const mm = u.pathname.match(/^\/drive\/v3\/files\/([^/]+)$/);
  if (mm) {
    const f = s.files.find((x) => x.id === decodeURIComponent(mm[1]));
    if (!f) return E(404, 'File not found: ' + mm[1]);
    if (method === 'GET' && u.searchParams.get('alt') === 'media') return new Response(fs.readFileSync(path.join(D, 'blob-' + f.id)), { status: 200 });
    if (method === 'GET') return J(meta(f));
    if (method === 'PATCH') {
      const m = JSON.parse((await buf(opts.body)).toString() || '{}');
      if (m.trashed === true && Object.keys(m).length === 1) { f.trashed = true; save(s); log('TRASH ' + f.name); return J(meta(f)); }
      log('PATCH-LA ' + JSON.stringify(m)); return E(400, 'fake: patch lạ');
    }
  }
  log('ROUTE-LA ' + method + ' ' + u.pathname); return E(404, 'fake: route lạ');
};
EOF
cat > "$T/fg.mjs" <<'EOF'
// node fg.mjs <dir> init | add-folder <id> <name> [shared] | add-file <parent> <name> <ageHours> <srcfile|-> | age <name> <hours> |
//              rename-folder <id> <name> | set <key> <json> | count-folders <name> | files <parent> | get <key>
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const [D, cmd, ...a] = process.argv.slice(2); const SF = path.join(D, 'state.json');
const s = cmd === 'init' ? { n: 0, files: [], sessions: {} } : JSON.parse(fs.readFileSync(SF, 'utf8'));
const iso = (h) => new Date(Date.now() - Number(h) * 3600e3).toISOString();
if (cmd === 'init') fs.mkdirSync(D, { recursive: true });
if (cmd === 'add-folder') s.files.push({ id: a[0], name: a[1], mimeType: 'application/vnd.google-apps.folder', parents: ['root'], shared: a[2] === 'shared', createdTime: iso(500) });
if (cmd === 'add-file') { const b = a[3] && a[3] !== '-' ? fs.readFileSync(a[3]) : Buffer.from('x'); const id = 'X' + (++s.n);
  fs.writeFileSync(path.join(D, 'blob-' + id), b);
  s.files.push({ id, name: a[1], mimeType: 'application/gzip', parents: [a[0]], size: b.length, md5: crypto.createHash('md5').update(b).digest('hex'),
    sha256: crypto.createHash('sha256').update(b).digest('hex'), createdTime: iso(a[2]) }); }
if (cmd === 'age') for (const f of s.files) if (f.name === a[0]) f.createdTime = iso(a[1]);
if (cmd === 'rename-folder') for (const f of s.files) if (f.id === a[0]) f.name = a[1];
if (cmd === 'set') s[a[0]] = JSON.parse(a[1]);
if (cmd === 'count-folders') { console.log(s.files.filter((f) => f.mimeType === 'application/vnd.google-apps.folder' && f.name === a[0] && !f.trashed).length); process.exit(0); }
if (cmd === 'files') { for (const f of s.files) if ((f.parents || []).includes(a[0]) && f.mimeType !== 'application/vnd.google-apps.folder') console.log([f.id, f.name, f.trashed ? 'trashed' : 'live'].join('\t')); process.exit(0); }
if (cmd === 'folder-ids') { for (const f of s.files) if (f.mimeType === 'application/vnd.google-apps.folder' && !f.trashed) console.log(f.id + '\t' + f.name + '\t' + (f.parents || []).join(',')); process.exit(0); }
fs.writeFileSync(SF, JSON.stringify(s, null, 1));
EOF
fg(){ node "$T/fg.mjs" "$@"; }
printf 'GDRIVE_CLIENT_ID=IDGIA\nGDRIVE_CLIENT_SECRET=SECGIA\nGDRIVE_REFRESH_TOKEN=RTGIA\n' > "$T/g.env"
MOUNT="$T/home/Library/CloudStorage/GoogleDrive-gia@example.com/My Drive/SoKinL-backup"; mkdir -p "$MOUNT"
mkws(){ local W="$1"; mkdir -p "$W/tools/itops" "$W/tools/gdrive" "$W/tools/lib"
  cp "$BK" "$W/tools/" 2>/dev/null; cp "$RT" "$W/tools/itops/" 2>/dev/null
  cp tools/gdrive/*.mjs "$W/tools/gdrive/" 2>/dev/null; cp tools/lib/*.mjs tools/lib/*.sh "$W/tools/lib/" 2>/dev/null
  put(){ mkdir -p "$(dirname "$1")"; printf '%s\n' "$2" > "$1"; }
  put "$W/p1/data/theme.json" '{"a":1}'; put "$W/p1/data/ok.txt" OK1; put "$W/p1/brief.md" BRIEF1
  put "$W/p1/data/company/khach.txt" RMDATA; put "$W/p1/data/secrets.env" 'KEY=ZZFAKE'; put "$W/p2/index.html" '<html>'; }
# run <fakedir> <ws> <log> <cmd...>: chạy với Drive giả, khoá giả, HOME giả; gỡ mọi biến tắt đường API
run(){ local F="$1" W="$2" L="$3"; shift 3
  (cd "$W" && to 120 env -u SOKINL_DRIVE_CLIENT -u SOKINL_BACKUP_DEST -u SOKINL_BACKUP_FOLDER_ID -u SOKINL_DRIVE_PRUNE \
    HOME="$T/home" SOKINL_GDRIVE_ENV="$T/g.env" FAKE_GDRIVE_DIR="$F" NODE_OPTIONS="--import=file://$T/fakegdrive.mjs" \
    ${XENV[@]+"${XENV[@]}"} "$@") > "$L" 2>&1; }
XENV=()
js(){ node -e 'const j=JSON.parse(require("fs").readFileSync(process.argv[1],"utf8"));const f=new Function("j","a","return ("+process.argv[2]+")");process.exit(f(j,process.argv[3])?0:1)' "$@" 2>/dev/null; }
noleak(){ local l="$1"; shift; grep -qE 'ATGIA|RTGIA|SECGIA|IDGIA' "$@" 2>/dev/null && bad "LO-KHOA-GIA($l)" || ok "khong-lo-khoa($l)"; }
clean_calls(){ grep -qE '^(CAM|HOST-LA|NO-AUTH|ROUTE-LA|LIST-LA|CREATE-LA|PATCH-LA|UPLOAD-KHONG-RESUMABLE)' "$1/calls.log" 2>/dev/null \
  && { bad "goi-API-cam/la($2)"; grep -E '^(CAM|HOST-LA|NO-AUTH|ROUTE-LA|LIST-LA|CREATE-LA|PATCH-LA|UPLOAD-KHONG)' "$1/calls.log" | head -3; } || ok "chi-goi-API-hop-le($2)"; }

# ============ A. --apply lần đầu: chưa có thư mục → tạo đúng 1, upload resumable, kiểm, ghi state ============
F1="$T/fg1"; fg "$F1" init; W1="$T/ws co cach"; mkws "$W1"
run "$F1" "$W1" "$T/a0" bash "$W1/tools/backup-to-drive.sh"; rc=$?
[ $rc -eq 0 ] && [ ! -s "$F1/calls.log" ] && ok "khong-apply-thi-khong-goi-Drive" || bad "plan-mode rc=$rc hoac-goi-Drive"
run "$F1" "$W1" "$T/a1" bash "$W1/tools/backup-to-drive.sh" --apply; rc=$?
[ $rc -eq 0 ] && grep -q '^UPLOADED' "$F1/calls.log" 2>/dev/null && ok "apply-qua-API" || { bad "apply-qua-API rc=$rc"; tail -4 "$T/a1"; }
[ "$(fg "$F1" count-folders SoKinL-backup)" = 1 ] && grep -q '^FOLDER-CREATED' "$F1/calls.log" && ok "tao-dung-1-thu-muc" || bad "thu-muc-sai"
FID="$(fg "$F1" folder-ids | awk -F'\t' '$2=="SoKinL-backup"{print $1}' | head -1)"
fg "$F1" folder-ids | awk -F'\t' '$2=="SoKinL-backup"' | grep -q 'root' && ok "thu-muc-o-My-Drive(root)" || bad "thu-muc-khong-o-root"
grep "q=.*mimeType='application/vnd.google-apps.folder'" "$F1/calls.log" | grep -q . && ! grep "q=.*mimeType='application/vnd.google-apps.folder'" "$F1/calls.log" | grep -vq "'me' in owners" \
  && ok "tim-thu-muc-co-'me'-in-owners" || bad "tim-thu-muc-thieu-'me'-in-owners"
UP="$(fg "$F1" files "$FID" | awk -F'\t' '$2 ~ /^studio-.+\.tgz$/ {print $1"\t"$2}' | head -1)"; UPID="${UP%%	*}"; N="${UP#*	}"
[ -n "$UPID" ] && grep -q "^UPLOADED $UPID .* parent=$FID" "$F1/calls.log" && ok "upload-vao-dung-thu-muc" || bad "khong-thay-upload-trong-thu-muc"
LD="$W1/.agents/backups/drive"
[ -n "$UPID" ] && [ "$(sha "$F1/blob-$UPID")" = "$(sha "$LD/$N")" ] && ok "ban-Drive-trung-ban-local" || bad "ban-Drive-lech-local"
LIST="$( [ -n "$UPID" ] && tar -tzf "$F1/blob-$UPID" 2>/dev/null )"
[ -n "$LIST" ] && echo "$LIST" | grep -q 'p1/data/ok.txt' && ! echo "$LIST" | grep -qE 'data/company|secrets.env' && ok "archive-dung-loai-RM/khoa" || bad "archive-sai"
awk -F'\t' -v n="$N" -v s="$(sha "$LD/$N")" -v i="$UPID" '$1==n && $2==s && $3+0>0 && $4+0>1700000000 && $5==i' "$LD/index.tsv" 2>/dev/null | grep -q . \
  && ok "index-tsv-cot5-drive-id" || bad "index-tsv-thieu-cot5-drive-id"
ST="$W1/.agents/state/drive-backup.json"
js "$ST" 'j.folder_id===a && j.folder_name==="SoKinL-backup" && typeof j.at==="string"' "$FID" && ok "drive-backup.json-folder-id" || bad "drive-backup.json-sai"
noleak state+apply "$ST" "$T/a0" "$T/a1"
awk -v id="$UPID" '/^UPLOADED /{u=1; next} u && index($0, "/drive/v3/files/" id) {f=1} END{exit !f}' "$F1/calls.log" && ok "kiem-lai-sau-upload(GET-file-id)" || bad "khong-kiem-lai-sau-upload"
[ -f "$W1/.agents/state/last-backup.epoch" ] && ok "epoch-ghi" || bad "epoch-khong-ghi"
[ -z "$(ls -A "$MOUNT")" ] && ok "khong-dung-thu-muc-mount" || bad "VAN-GHI-VAO-MOUNT"
clean_calls "$F1" apply1

# ============ B. Lệnh đọc dùng folder id trong state (tìm theo tên sẽ KHÔNG ra) ============
fg "$F1" rename-folder "$FID" "doi-ten-de-thu"
run "$F1" "$W1" "$T/b1" bash "$W1/tools/backup-to-drive.sh" --restore-test; rc=$?
[ $rc -eq 0 ] && grep -q 'RESTORE-TEST: PASS' "$T/b1" && grep -qF "$N" "$T/b1" && ok "restore-test-doc-folder-id-state" || { bad "restore-test rc=$rc"; tail -3 "$T/b1"; }
f="$(find "$W1/tmp/restore-test" -path '*p1/data/ok.txt' -type f 2>/dev/null | head -1)"; [ -n "$f" ] && ok "restore-giai-nen-that" || bad "restore-khong-giai-nen"
run "$F1" "$W1" "$T/b2" node "$W1/tools/gdrive/backup-client.mjs" rm-scan; rc=$?
[ $rc -eq 0 ] && grep -q 'RM-SCAN: 0/1' "$T/b2" && ok "rm-scan-doc-folder-id-state" || { bad "rm-scan rc=$rc"; tail -3 "$T/b2"; }
run "$F1" "$W1" "$T/b3" node "$W1/tools/gdrive/backup-client.mjs" ls-archive latest; rc=$?
[ $rc -eq 0 ] && grep -q 'p1/data/ok.txt' "$T/b3" && ok "ls-archive-doc-folder-id-state" || bad "ls-archive rc=$rc"
touch -t "$(date -v-5d +%Y%m%d%H%M)" "$LD/$N"; fg "$F1" age "$N" 96
run "$F1" "$W1" "$T/b4" bash "$W1/tools/itops/retention.sh" --dry-run; rc=$?
[ $rc -eq 0 ] && grep -qE "^DU .*$N" "$T/b4" && [ -f "$LD/$N" ] && ok "retention-doc-folder-id-state" || { bad "retention rc=$rc"; tail -3 "$T/b4"; }
noleak lenh-doc "$T/b1" "$T/b2" "$T/b3" "$T/b4"; clean_calls "$F1" doc
fg "$F1" rename-folder "$FID" "SoKinL-backup"

# ============ C. --apply lần 2 cùng ws: dùng lại thư mục trong state, không tạo thêm ============
C0="$(grep -c '^FOLDER-CREATED' "$F1/calls.log")"
run "$F1" "$W1" "$T/c1" bash "$W1/tools/backup-to-drive.sh" --apply; rc=$?
[ $rc -eq 0 ] && [ "$(fg "$F1" count-folders SoKinL-backup)" = 1 ] && [ "$(grep -c '^FOLDER-CREATED' "$F1/calls.log")" = "$C0" ] \
  && [ "$(fg "$F1" files "$FID" | grep -c 'studio-')" = 2 ] && js "$ST" 'j.folder_id===a' "$FID" && ok "apply-2-dung-lai-thu-muc" || bad "apply-2 rc=$rc"

# ============ D. ws mới (chưa có state) cùng Drive: tìm theo tên ra thư mục cũ, không tạo mới ============
W2="$T/ws2"; mkws "$W2"
run "$F1" "$W2" "$T/d1" bash "$W2/tools/backup-to-drive.sh" --apply; rc=$?
[ $rc -eq 0 ] && [ "$(fg "$F1" count-folders SoKinL-backup)" = 1 ] && js "$W2/.agents/state/drive-backup.json" 'j.folder_id===a' "$FID" \
  && ok "tim-theo-ten-dung-lai" || bad "tim-theo-ten rc=$rc"

# ============ E. Hai thư mục cùng tên của mình → dừng, không upload; thư mục người khác chia sẻ không tính ============
F2="$T/fg2"; fg "$F2" init; fg "$F2" add-folder FA SoKinL-backup; fg "$F2" add-folder FB SoKinL-backup; W3="$T/ws3"; mkws "$W3"
run "$F2" "$W3" "$T/e1" bash "$W3/tools/backup-to-drive.sh" --apply; rc=$?
[ $rc -ne 0 ] && ! grep -q '^UPLOADED' "$F2/calls.log" 2>/dev/null && [ ! -f "$W3/.agents/state/drive-backup.json" ] && ok "trung-ten-thi-dung" || bad "trung-ten rc=$rc"
F3="$T/fg3"; fg "$F3" init; fg "$F3" add-folder FS SoKinL-backup shared; W4="$T/ws4"; mkws "$W4"
run "$F3" "$W4" "$T/e2" bash "$W4/tools/backup-to-drive.sh" --apply; rc=$?
NF="$(fg "$F3" folder-ids | awk -F'\t' '$2=="SoKinL-backup" && $1!="FS"{print $1}' | head -1)"
[ $rc -eq 0 ] && [ -n "$NF" ] && grep -q "^UPLOADED .* parent=$NF" "$F3/calls.log" && ! grep -q 'parent=FS' "$F3/calls.log" \
  && ok "khong-dung-thu-muc-duoc-chia-se" || bad "thu-muc-chia-se rc=$rc"

# ============ F. state trỏ thư mục đã mất → tìm/tạo lại, ghi đè state ============
F4="$T/fg4"; fg "$F4" init; W5="$T/ws5"; mkws "$W5"; mkdir -p "$W5/.agents/state"
printf '{"folder_id":"FGONE","folder_name":"SoKinL-backup","at":"2026-11-20T00:00:00Z"}\n' > "$W5/.agents/state/drive-backup.json"
run "$F4" "$W5" "$T/f1" bash "$W5/tools/backup-to-drive.sh" --apply; rc=$?
NF4="$(fg "$F4" folder-ids | awk -F'\t' '$2=="SoKinL-backup"{print $1}' | head -1)"
[ $rc -eq 0 ] && [ -n "$NF4" ] && js "$W5/.agents/state/drive-backup.json" 'j.folder_id===a' "$NF4" && ! grep -q 'parent=FGONE' "$F4/calls.log" \
  && ok "state-hong-thi-tao-lai" || bad "state-hong rc=$rc"

# ============ G. Upload hỏng (Drive lưu khác byte) → FAIL, không ghi bản local/index/epoch, không xoá trên Drive ============
F5="$T/fg5"; fg "$F5" init; fg "$F5" set corrupt true; fg "$F5" set noSha true; W6="$T/ws6"; mkws "$W6"
run "$F5" "$W6" "$T/g1" bash "$W6/tools/backup-to-drive.sh" --apply; rc=$?
[ $rc -ne 0 ] && grep -q '^UPLOADED' "$F5/calls.log" && [ -z "$(ls "$W6/.agents/backups/drive" 2>/dev/null)" ] && [ ! -f "$W6/.agents/state/last-backup.epoch" ] \
  && ok "upload-hong-thi-FAIL-khong-ghi-local" || bad "upload-hong rc=$rc"
grep -q '^UPLOADED' "$F5/calls.log" 2>/dev/null && ! grep -qE '^(CAM|TRASH)' "$F5/calls.log" && ok "upload-hong-khong-xoa-tren-Drive" || bad "upload-hong-xoa-tren-Drive"
F6="$T/fg6"; fg "$F6" init; fg "$F6" set noSha true; fg "$F6" set pageSize 1; W7="$T/ws7"; mkws "$W7"
run "$F6" "$W7" "$T/g2" bash "$W7/tools/backup-to-drive.sh" --apply; rc=$?
[ $rc -eq 0 ] && grep -q '^UPLOADED' "$F6/calls.log" 2>/dev/null && [ -n "$(ls "$W7/.agents/backups/drive" 2>/dev/null)" ] && ok "Drive-chua-co-sha256-van-kiem-duoc(md5/tai-lai)" || { bad "noSha rc=$rc"; tail -3 "$T/g2"; }

# ============ H. prune: mặc định tắt; bật bằng SOKINL_DRIVE_PRUNE=1 thì chỉ TRASH studio-* cũ, giữ 3 bản mới nhất ============
F7="$T/fg7"; fg "$F7" init; fg "$F7" add-folder FP SoKinL-backup
for h in 240 264 288 312 336; do fg "$F7" add-file FP "studio-old-$h.tgz" "$h" -; done; fg "$F7" add-file FP ghi-chu.txt 400 -
W8="$T/ws8"; mkws "$W8"
run "$F7" "$W8" "$T/h1" bash "$W8/tools/backup-to-drive.sh" --apply --prune 1; rc=$?
[ $rc -eq 0 ] && grep -q '^UPLOADED' "$F7/calls.log" 2>/dev/null && ! grep -qE '^(TRASH|CAM)' "$F7/calls.log" && ok "prune-mac-dinh-tat" || bad "prune-mac-dinh rc=$rc"
XENV=(SOKINL_DRIVE_PRUNE=1); run "$F7" "$W8" "$T/h2" bash "$W8/tools/backup-to-drive.sh" --apply --prune 1; rc=$?; XENV=()
TR="$(grep '^TRASH' "$F7/calls.log" | LC_ALL=C sort | tr '\n' '|')"
# lúc prune: 2 bản mới (h1, h2) + old-240 là 3 bản mới nhất → giữ; trash old-264..336 (cũ hơn 1 ngày)
[ $rc -eq 0 ] && [ "$TR" = "TRASH studio-old-264.tgz|TRASH studio-old-288.tgz|TRASH studio-old-312.tgz|TRASH studio-old-336.tgz|" ] \
  && ok "prune-bat-chi-trash-ban-cu-giu-3-moi-nhat" || bad "prune-bat rc=$rc trash=[$TR]"
grep -q '^TRASH' "$F7/calls.log" 2>/dev/null && ! grep -q '^CAM' "$F7/calls.log" && fg "$F7" files FP | grep -q 'ghi-chu.txt	live' && ok "prune-khong-DELETE-khong-dung-file-la" || bad "prune-DELETE-hoac-dung-file-la"

# ============ I. test của worker + workspace thật không đổi ============
W9="$T/ws9 sach"; mkws "$W9"   # bản chép sạch: chưa có .agents/state (test phải tự dùng root tạm)
(cd "$W9" && to 120 env -u SOKINL_DRIVE_CLIENT -u SOKINL_BACKUP_FOLDER_ID -u SOKINL_DRIVE_PRUNE HOME="$T/home" \
  NODE_OPTIONS="--import=file://$T/fakegdrive.mjs" FAKE_GDRIVE_DIR="$T/fg-test" \
  node --test "$W9/tools/gdrive/backup-client.test.mjs") > "$T/i1" 2>&1 && [ ! -e "$W9/.agents/state/drive-backup.json" ] \
  && ok "node-test(khong-ghi-state-vao-ws)" || { bad "node-test"; tail -5 "$T/i1"; }
[ "$(REAL_SNAP | cksum)" = "$REAL_BEFORE" ] && ok "ws-that-khong-doi" || bad "WS-THAT-BI-DOI"

[ $fail -eq 0 ] && echo "KẾT LUẬN: PASS" || echo "KẾT LUẬN: FAIL"
exit $fail
