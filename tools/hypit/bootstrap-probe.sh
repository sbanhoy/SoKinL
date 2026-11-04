#!/usr/bin/env bash
# Dựng lại lab Hypit (sau khi scratch/ bị dọn 2026-10-31) + render probe 8s 0đ.
# Chỉ dùng shell/CLI, không gọi LLM. Log: /tmp/hypit-bootstrap.log
set -uo pipefail
ROOT="/Users/luongthanhvanlong/VScode/Content Creater"
SRC="$ROOT/vendor/hypit-src"
LAB="$ROOT/hypit-lab/probe"
LOG=/tmp/hypit-bootstrap.log
exec > >(tee "$LOG") 2>&1
set -x

rm -rf "$LAB"
mkdir -p "$LAB"
cd "$LAB" || exit 1

# 1. package.json tối thiểu
cat > package.json <<'JSON'
{
  "name": "sokinl-hypit-probe",
  "private": true,
  "type": "module"
}
JSON

# 2. CLI + runtime providers (bản 0.3.1 / 0.2.0 đang publish)
npm i --no-audit --no-fund @hypit/hypit@0.3.1 @hypit/fontsource@0.2.0 \
  @hypit/provider-html-local@0.2.0 @hypit/media-local@0.2.0 \
  @hypit/composition@0.1.0 @hypit/media@0.1.0 @hypit/timeline@0.1.0 \
  @hypit/spatial@0.1.0 @hypit/temporal@0.1.0 @hypit/html-program@0.1.0 \
  @fontsource-variable/inter || exit 10

npm i -D --no-audit --no-fund typescript@5.9.3 @types/node@24.10.1 || exit 11

# 3. Copy project mẫu + component
cp "$SRC/examples/semantic-composition/chat.svml" .
cp "$SRC/examples/semantic-composition/chat.svs" .
cp "$SRC/examples/semantic-composition/chat.svrun" .
cp "$SRC/examples/semantic-composition/hypit.runtime.json" .
mkdir -p packages
cp -R "$SRC/examples/semantic-composition/packages/chat-scene" packages/chat-scene

# 4. Đổi workspace:* -> version thật rồi build component
python3 - <<'PY'
import json, pathlib
p = pathlib.Path("packages/chat-scene/package.json")
d = json.loads(p.read_text())
def fix(v):
    return "0.3.1" if v == "workspace:*" else v.replace("workspace:^", "").replace("workspace:", "")
for sec in ("dependencies", "devDependencies"):
    if sec in d:
        d[sec] = {k: fix(v) for k, v in d[sec].items()}
p.write_text(json.dumps(d, indent=2) + "\n")
PY

cd packages/chat-scene && npx --no-install tsc -p tsconfig.json || exit 12
cd "$LAB" || exit 1
ls -la packages/chat-scene/dist | head

# 5. CLI help + doctor (để biết bản 0.3.1 dùng lệnh nào)
npx --no-install hypit --help | head -40
npx --no-install hypit version 2>/dev/null || npx --no-install hypit --version
npx --no-install hypit doctor --runtime hypit.runtime.json 2>&1 | tail -25

# 6. Chuẩn bị browser + render probe
npx --no-install hypit programs prepare --runtime hypit.runtime.json --endpoint html.local 2>&1 | tail -15
npx --no-install hypit check chat.svml --project . 2>&1 | tail -15
npx --no-install hypit build chat.svrun --project . --runtime hypit.runtime.json --follow 2>&1 | tail -25

echo "DONE-BOOTSTRAP"
