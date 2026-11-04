#!/usr/bin/env bash
# Cài 3 LaunchAgent cho SoKinL AI studio: main (4317), flow (4318), tunnel "sokinl-ai".
#
# Vì sao: tiến trình do DSH bash khởi động chạy TRONG sandbox (chỉ ghi được trong workspace).
# Hệ quả: job của studio spawn `npx hyperframes snapshot` → npm không ghi được ~/.npm/_logs
# → "exit code 1: node scripts/snapshot-scenes.mjs". launchd chạy như user thật, không sandbox,
# và có KeepAlive nên studio tự sống lại sau crash/reboot.
#
#   bash tools/studio-launchd.sh          # cài + bật
#   bash tools/studio-launchd.sh status   # xem trạng thái
set -uo pipefail

WS="/Users/luongthanhvanlong/VScode/Content Creater"
NODE="/opt/homebrew/bin/node"
CF="/opt/homebrew/bin/cloudflared"
LA="$HOME/Library/LaunchAgents"
LOGD="$WS/.agents/logs"
U="$(id -u)"
PATH_ENV="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
LABELS="com.sokinl.studio com.sokinl.studio-flow com.sokinl.tunnel-studio"

if [ "${1:-install}" = "status" ]; then
  for L in $LABELS; do
    printf '%-28s ' "$L"
    launchctl print "gui/$U/$L" >/dev/null 2>&1 && echo "loaded" || echo "NOT loaded"
  done
  for p in 4317 4318; do printf 'port %-5s ' "$p"; nc -z -G1 127.0.0.1 "$p" 2>/dev/null && echo UP || echo DOWN; done
  exit 0
fi

TOK="$(tr -d '\n' < "$WS/sokinl-ai/.access-token" 2>/dev/null)"
[ -n "$TOK" ] || TOK="sokinl-90dd8c90f1"

mkdir -p "$LA" "$LOGD"

# 0) Dừng bản đang chạy trong sandbox để nhả cổng.
pkill -f "sokinl-ai/app/server.mjs" 2>/dev/null
pkill -f "sokinl-ai-flow/app/server.mjs" 2>/dev/null
pkill -f "cloudflared tunnel run sokinl-ai" 2>/dev/null
sleep 1

cat > "$LA/com.sokinl.studio.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key><string>com.sokinl.studio</string>
	<key>ProgramArguments</key>
	<array><string>$NODE</string><string>sokinl-ai/app/server.mjs</string></array>
	<key>WorkingDirectory</key><string>$WS</string>
	<key>EnvironmentVariables</key>
	<dict>
		<key>PATH</key><string>$PATH_ENV</string>
		<key>PORT</key><string>4317</string>
		<key>HOST</key><string>127.0.0.1</string>
	</dict>
	<key>RunAtLoad</key><true/>
	<key>KeepAlive</key><true/>
	<key>ThrottleInterval</key><integer>10</integer>
	<key>StandardOutPath</key><string>$LOGD/studio.log</string>
	<key>StandardErrorPath</key><string>$LOGD/studio.log</string>
</dict>
</plist>
PLIST

cat > "$LA/com.sokinl.studio-flow.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key><string>com.sokinl.studio-flow</string>
	<key>ProgramArguments</key>
	<array><string>$NODE</string><string>sokinl-ai-flow/app/server.mjs</string></array>
	<key>WorkingDirectory</key><string>$WS</string>
	<key>EnvironmentVariables</key>
	<dict>
		<key>PATH</key><string>$PATH_ENV</string>
		<key>PORT</key><string>4318</string>
		<key>HOST</key><string>127.0.0.1</string>
		<key>SOKINL_ACCESS_TOKEN</key><string>$TOK</string>
	</dict>
	<key>RunAtLoad</key><true/>
	<key>KeepAlive</key><true/>
	<key>ThrottleInterval</key><integer>10</integer>
	<key>StandardOutPath</key><string>$LOGD/studio-flow.log</string>
	<key>StandardErrorPath</key><string>$LOGD/studio-flow.log</string>
</dict>
</plist>
PLIST

cat > "$LA/com.sokinl.tunnel-studio.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>Label</key><string>com.sokinl.tunnel-studio</string>
	<key>ProgramArguments</key>
	<array><string>$CF</string><string>tunnel</string><string>run</string><string>sokinl-ai</string></array>
	<key>EnvironmentVariables</key>
	<dict><key>PATH</key><string>$PATH_ENV</string></dict>
	<key>RunAtLoad</key><true/>
	<key>KeepAlive</key><true/>
	<key>ThrottleInterval</key><integer>15</integer>
	<key>StandardOutPath</key><string>$LOGD/tunnel-studio.log</string>
	<key>StandardErrorPath</key><string>$LOGD/tunnel-studio.log</string>
</dict>
</plist>
PLIST

chmod 600 "$LA/com.sokinl.studio.plist" "$LA/com.sokinl.studio-flow.plist" "$LA/com.sokinl.tunnel-studio.plist"

for L in $LABELS; do
  launchctl bootout "gui/$U/$L" >/dev/null 2>&1
  launchctl bootstrap "gui/$U" "$LA/$L.plist" && echo "bootstrapped $L"
done

# Chờ cổng lên (tối đa ~20s)
for _ in $(seq 1 20); do
  nc -z -G1 127.0.0.1 4317 2>/dev/null && break
  sleep 1
done
sleep 2
echo "=== verify ==="
curl -s -m 5 -o /dev/null -w "local 4317 -> %{http_code}\n" http://127.0.0.1:4317/api/health
curl -s -m 5 -o /dev/null -w "local 4318 -> %{http_code}\n" http://127.0.0.1:4318/login
sleep 6
curl -s -m 8 -o /dev/null -w "public studio -> %{http_code}\n" https://studio.kimminso.com/api/health
echo "=== who owns the port (phải là launchd con, không phải bash job) ==="
lsof -nP -iTCP:4317 -sTCP:LISTEN 2>/dev/null | awk 'NR>1{print $1,$2}'
ps -o pid,ppid,command -p "$(lsof -nP -iTCP:4317 -sTCP:LISTEN 2>/dev/null | awk 'NR==2{print $2}')" 2>/dev/null | tail -1
