#!/usr/bin/env bash
# e2e test cho gen-anh.sh, chạy với stub server cục bộ (không gọi mạng thật).
set -uo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
cd "$ROOT"
SCRIPT="tools/anh-fosta/gen-anh.sh"
STUB="tools/anh-fosta/test/stub-server.py"
WORK="$(mktemp -d /tmp/anh-e2e.XXXXXX)"
fail=0
CASE_PID=""
CASE_DIR=""
CASE_PORT=""
RC=0

same() { # $1 tên, $2 nhận, $3 mong
  [ "$2" = "$3" ] && return 0
  echo "FAIL $1: mong '$3' nhận '$2'"; fail=1
}

free_port() {
  python3 -c 'import socket;s=socket.socket();s.bind(("127.0.0.1",0));print(s.getsockname()[1]);s.close()'
}

setup() { # $1 mode, $2 out dir con
  local mode="$1" sub="$2"
  CASE_DIR="$WORK/$sub"
  mkdir -p "$CASE_DIR"
  CASE_PORT="$(free_port)"
  python3 "$STUB" "$CASE_PORT" "$mode" >/dev/null 2>&1 &
  CASE_PID=$!
  local i=0
  while [ $i -lt 60 ]; do
    curl -s -m 1 -o /dev/null "http://127.0.0.1:$CASE_PORT/" >/dev/null 2>&1 && return 0
    sleep 0.1; i=$((i + 1))
  done
  echo "FAIL stub không lên ở cổng $CASE_PORT"; fail=1; return 1
}

teardown() {
  [ -n "$CASE_PID" ] && kill "$CASE_PID" 2>/dev/null
  wait "$CASE_PID" 2>/dev/null
  CASE_PID=""
}

run_anh() { # $@ = tham số thêm cho gen-anh.sh, prompt luôn -p
  local key="${KEY_OVERRIDE:-test-key}"
  FOSTA_BASE="http://127.0.0.1:$CASE_PORT/v1" FOSTA_KEY="$key" \
    bash "$SCRIPT" "$@" -d "$CASE_DIR" >"$CASE_DIR/stdout.txt" 2>"$CASE_DIR/stderr.txt"
  RC=$?
}

png_count() { find "$CASE_DIR" -name '*.png' -type f | wc -l | tr -d ' '; }
status_of() { find "$CASE_DIR" -name '.status' -type f | head -1; }
meta_of() { find "$CASE_DIR" -name 'meta.json' -type f | head -1; }
png_magic() { find "$CASE_DIR" -name '*.png' -type f | head -1; }

echo "== 1. ok =="
setup ok ok1
run_anh -p "meo cam" -q low
same "rc" "$RC" "0"
same "co 1 png" "$(png_count)" "1"
same "magic PNG" "$(head -c 4 "$(png_magic)" | od -An -tx1 | tr -d ' \n')" "89504e47"
same ".status OK" "$(head -c 2 "$(status_of)" 2>/dev/null)" "OK"
same "meta du 8 khoa" \
  "$(python3 -c 'import json,sys;print(len(set(json.load(open(sys.argv[1]))) & {"prompt","model","size","quality","attempts","seconds","png","created_at"}))' "$(meta_of)")" "8"
grep -q "test-key" "$CASE_DIR/stdout.txt" "$CASE_DIR/stderr.txt" "$(find "$CASE_DIR" -name log.txt | head -1)" 2>/dev/null
same "khong lo key" "$?" "1"
teardown

echo "== 2. chay 2 lan cung prompt: khong ghi de =="
setup ok ok2
run_anh -p "meo cam" -q low
sleep 1.1
run_anh -p "meo cam" -q low
same "rc lan 2" "$RC" "0"
same "co 2 png" "$(png_count)" "2"
same "2 thu muc" "$(find "$CASE_DIR" -mindepth 1 -maxdepth 1 -type d | wc -l | tr -d ' ')" "2"
teardown

echo "== 3. prompt co dau nhay, xuong dong, tieng Viet =="
setup ok ok3
run_anh -p "con meo \"traitim\" o Ha Noi
dong 2 co 'nhay don' va dau: à á ả ã ạ" -q low
same "rc json hop le" "$RC" "0"
teardown

echo "== 4. co anh mau (-r) -> /images/edits multipart =="
setup ok ok4
printf 'fake-png' > "$WORK/ref.png"
run_anh -p "sua anh nay" -q low -r "$WORK/ref.png"
same "rc multipart" "$RC" "0"
teardown

echo "== 5. 429 hai lan roi ok =="
setup 429x2-ok ok5
run_anh -p "meo" -q low -n 4
same "rc sau retry" "$RC" "0"
same "attempts = 3" \
  "$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["attempts"])' "$(meta_of)")" "3"
grep -q "wait=1s" "$(find "$CASE_DIR" -name log.txt | head -1)"; same "doc reset after 1s" "$?" "0"
teardown

echo "== 6. 429 mai mai -> exit 3 =="
setup always-429 ok6
run_anh -p "meo" -q low -n 2
same "rc 3" "$RC" "3"
same "khong png" "$(png_count)" "0"
same ".status FAIL 3" "$(head -c 6 "$(status_of)" 2>/dev/null)" "FAIL 3"
teardown

echo "== 7. 200 nhung b64 rong -> exit 4 =="
setup empty-b64 ok7
run_anh -p "meo" -q low -n 2
same "rc 4" "$RC" "4"
same "khong png" "$(png_count)" "0"
teardown

echo "== 8. 200 nhung base64 rac -> exit 4 =="
setup garbage-b64 ok8
run_anh -p "meo" -q low -n 2
same "rc 4" "$RC" "4"
same "khong png" "$(png_count)" "0"
teardown

echo "== 9. key sai -> exit 2 =="
setup ok ok9
KEY_OVERRIDE="sai-key" run_anh -p "meo" -q low -n 2
same "rc 2" "$RC" "2"
same "khong png" "$(png_count)" "0"
grep -q "sai-key" "$CASE_DIR/stdout.txt" "$CASE_DIR/stderr.txt" 2>/dev/null
same "khong lo key sai" "$?" "1"
teardown

echo "== 10. 429 roi mat ket noi -> bao dung loi, khong hien body cu =="
setup 429-then-drop ok10
run_anh -p "meo" -q low -n 2
same "rc 3" "$RC" "3"
same "khong png" "$(png_count)" "0"
grep -q "reset after 1s" "$(status_of)"; same "khong lap lai body cu trong .status" "$?" "1"
teardown

echo "== 11. thieu gia tri option -> exit 1, khong treo =="
setup ok ok11
( FOSTA_BASE="http://127.0.0.1:$CASE_PORT/v1" FOSTA_KEY=test-key bash "$SCRIPT" -p >/dev/null 2>&1 & p=$!
  n=0; while kill -0 "$p" 2>/dev/null && [ "$n" -lt 30 ]; do sleep 0.1; n=$((n+1)); done
  if kill -0 "$p" 2>/dev/null; then kill -9 "$p"; echo HUNG; else wait "$p"; echo "RC=$?"; fi ) >"$WORK/c11.txt" 2>&1
same "khong treo" "$(grep -c HUNG "$WORK/c11.txt")" "0"
same "rc 1" "$(grep -o 'RC=[0-9]*' "$WORK/c11.txt" | head -1)" "RC=1"
teardown

echo "== 12. tran thoi gian co tac dung (FOSTA_TIMEOUT=5) =="
setup hang ok12
t0=$SECONDS
FOSTA_TIMEOUT=5 run_anh -p "meo" -q low -n 4
same "rc 4 khi vuot tran" "$RC" "4"
same "dung trong 25s" "$([ $((SECONDS - t0)) -le 25 ] && echo nhanh || echo cham)" "nhanh"
teardown

echo "== 13. prompt bat dau bang @ + co anh mau =="
setup ok ok13
printf 'fake-png' > "$WORK/ref2.png"
run_anh -p "@nokeyfile con meo" -q low -r "$WORK/ref2.png"
same "rc 0" "$RC" "0"
teardown

echo "== 14. -r khong ton tai -> exit 1 =="
setup ok ok14
run_anh -p "meo" -q low -r "$WORK/khong-co-file-nay.png"
same "rc 1" "$RC" "1"
same "khong png" "$(png_count)" "0"
teardown

echo "== 15. mac dinh 6 lan thu =="
setup always-429 ok15
run_anh -p "meo" -q low
same "rc 3" "$RC" "3"
grep -q "sau 6 lần" "$(status_of)"; same "status ghi 6 lan" "$?" "0"
teardown

echo "== 16. key doc tu file env =="
setup ok ok16
printf 'FOSTA_KEY=test-key\n' > "$WORK/key.env"
env -u FOSTA_KEY FOSTA_ENV_FILE="$WORK/key.env" FOSTA_BASE="http://127.0.0.1:$CASE_PORT/v1" \
  bash "$SCRIPT" -p "meo" -q low -d "$CASE_DIR" >"$CASE_DIR/stdout.txt" 2>"$CASE_DIR/stderr.txt"
RC=$?
same "rc 0 doc key tu file" "$RC" "0"
teardown

echo "== 17. FOSTA_BASE unset thi dung base mac dinh =="
same "dry-run in base" \
  "$(env -u FOSTA_BASE bash "$SCRIPT" -p "meo" --dry-run | grep -o 'base=[^ ]*')" \
  "base=https://codex.fosta.app/v1"

echo "== 18. body loi chua key -> phai redact =="
setup 429-with-key ok18
run_anh -p "meo" -q low -n 2
same "rc 3" "$RC" "3"
grep -q "test-key" "$CASE_DIR/stderr.txt" "$CASE_DIR/stdout.txt" "$(status_of)" "$(find "$CASE_DIR" -name log.txt | head -1)" 2>/dev/null
same "khong lo key trong log/status" "$?" "1"
grep -q "REDACTED" "$(status_of)"; same "co danh dau REDACTED" "$?" "0"
teardown

echo "== 19. 403 khong co quyen anh -> phai hien dung thong bao server =="
setup 403-entitled ok19
run_anh -p "meo" -q low -n 2
same "rc 2" "$RC" "2"
grep -q "No account entitled" "$(status_of)"; same "status co thong bao that" "$?" "0"
teardown

rm -rf "$WORK"
if [ "$fail" = 0 ]; then echo "PASS e2e"; else echo "FAILED e2e"; exit 1; fi
