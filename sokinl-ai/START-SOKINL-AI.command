#!/bin/bash
cd "$(dirname "$0")/.."
bash sokinl-ai/go-live.sh
echo ""
read -n 1 -s -r -p "Nhấn phím bất kỳ để đóng cửa sổ này…"
