#!/bin/bash
# 2 luong song song, moi luong chay tuan tu; gia han gay truoc moi phieu
cd "/Users/luongthanhvanlong/VScode/Content Creater"
lane(){ for ID in "$@"; do node tools/brain/baton.mjs take --as chi-huy-mnc --ttl-min 30 >/dev/null 2>&1 || node tools/brain/baton.mjs renew --as chi-huy-mnc --ttl-min 30 >/dev/null 2>&1
  echo "$(date +%T) START $ID"; BATON_AS=chi-huy-mnc bash ~/claude-bridge/run-task.sh mnc-t35c-$ID-l1 9000 >/dev/null 2>&1
  while [ ! -f .agents/runs/mnc-t35c-$ID-l1/finished ]; do sleep 30; node tools/brain/baton.mjs renew --as chi-huy-mnc --ttl-min 30 >/dev/null 2>&1; done
  echo "$(date +%T) DONE $ID exit=$(cat .agents/runs/mnc-t35c-$ID-l1/exit 2>/dev/null)"; done; }
lane yt_8jssje9jicw yt_ktwKW7mRBX4 yt__TP6MEGM-Js &
lane yt_fIweUN5LoUU yt_poQOOHAcKlA &
wait; echo "$(date +%T) ALL DONE"
