#!/bin/bash
# Double-click file này để mở Brave riêng cho agent.
cd "$(dirname "$0")" || exit 1
bash ./launch.sh
echo
read -n 1 -s -r -p "Bấm phím bất kỳ để đóng cửa sổ này (Brave vẫn chạy)..."
echo
