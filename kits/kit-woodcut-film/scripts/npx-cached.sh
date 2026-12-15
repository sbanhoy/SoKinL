#!/bin/bash
# Local shim: the npm cache on this machine has root-owned files, so `npx` cannot install.
# The kit scripts call `npx --yes hyperframes@0.8.75 ...`; run the already-cached 0.8.75 binary instead.
HF="$HOME/.npm/_npx/56de3f8b9956197b/node_modules/.bin/hyperframes"
found=0
args=()
for a in "$@"; do
  case "$a" in
    --yes|-y) ;;
    hyperframes@0.8.75) found=1 ;;
    *) args+=("$a") ;;
  esac
done
if [ "$found" = "1" ] && [ -x "$HF" ]; then
  exec "$HF" "${args[@]}"
fi
exec /opt/homebrew/bin/npx "$@"
