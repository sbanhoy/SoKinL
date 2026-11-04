#!/usr/bin/env bash
# generate_veo_flow.sh — Gọi Google Flow / Veo 3.1 (`gflow`) trên máy Mac để sinh 6 cảnh video người thật 9:16
# Sửa đúng cú pháp gflow 0.86.0: dùng --count 1 --out-dir out/clips (thay vì -o) và tự đổi tên file mới nhất.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p prompts out/clips

G="${GFLOW_BIN:-$HOME/.local/bin/gflow}"
PROJ="631f27e5-e7db-45d6-9970-588e719b5794"
MODEL="${VEO_MODEL:-veo-fast}" # Có thể đặt VEO_MODEL=veo-lite để test tiết kiệm credit

echo "🔍 Kiểm tra phiên đăng nhập Google Flow (gflow auth status)..."
if ! "$G" auth status > out/clips/auth-status.log 2>&1; then
  cat out/clips/auth-status.log
  echo "⚠️ Phiên Google Flow đã hết hạn hoặc đang bị khoá bởi cửa sổ Chrome cũ!"
  echo "👉 Đang mở Chrome để đăng nhập lại Google Flow (chọn tài khoản longkin93@gmail.com)..."
  "$G" auth login --browser chrome
fi

cat > prompts/01-hook.txt << 'EOF'
Vertical 9:16 commercial video, fast-paced handheld camera push-in. A young Vietnamese male online shop owner in his late 20s sitting on a stool surrounded by stacks of brown cardboard shipping boxes sealed with packing tape in a home warehouse in Vietnam. He looks directly into the camera speaking with confident energy while holding up his smartphone showing an orange e-commerce order dashboard. Warm natural daylight through window, 35mm lens, shallow depth of field, realistic skin texture. AUDIO: room ambience, cardboard rustle; no music. NEGATIVE: no text, no captions, no watermark, no extra fingers, no deformed hands, no face morphing, no flicker.
EOF

cat > prompts/02-photoroom.txt << 'EOF'
Vertical 9:16 commercial match-cut video: starts with a close-up POV of a Vietnamese seller's hands holding a smartphone snapping a photo of an orange skincare serum dropper bottle on a cluttered wooden desk next to an iced milk coffee glass and packing tape dispenser; then a fast whip-pan transition reveals the exact same orange serum bottle standing on a white marble podium in a sunlit minimalist living room with soft monstera leaf shadows. Crisp commercial lighting, 35mm lens. AUDIO: camera shutter click, soft whoosh; no music. NEGATIVE: no text, no captions, no watermark, no extra fingers, no morphing, no flicker.
EOF

cat > prompts/03-claude.txt << 'EOF'
Vertical 9:16 cinematic over-the-shoulder shot of a young Vietnamese male entrepreneur sitting at a wooden desk at night under a warm tungsten desk lamp, highlighting product reviews on his laptop screen and typing as an AI chat interface rapidly generates a structured product description. He nods with a satisfied smile. Shallow depth of field, 35mm lens, realistic lighting. AUDIO: mechanical keyboard typing, quiet night room tone; no music. NEGATIVE: no text, no captions, no watermark, no extra fingers, no face morphing, no flicker.
EOF

cat > prompts/04-chat.txt << 'EOF'
Vertical 9:16 moody cinematic night shot in a cozy dark Vietnamese bedroom at 1:15 AM: in the sharp foreground on a wooden nightstand beside a glass of water, a smartphone screen lights up with incoming customer chat messages and automatic orange reply bubbles popping up; in the soft-focus background, the young Vietnamese male shop owner sleeps peacefully under a warm blanket. Cool moonlight mixed with warm phone glow, 35mm lens. AUDIO: soft notification ping, quiet night ambience; no music. NEGATIVE: no text, no captions, no watermark, no face morphing, no flicker.
EOF

cat > prompts/05-cost.txt << 'EOF'
Vertical 9:16 dynamic overhead POV shot on a warm wooden desk: a Vietnamese shop owner's hand uses a bold red marker to decisively cross out an expense line in a paper ledger notebook on the left, then taps a sleek tablet on the right glowing green next to a calculator and a glass of Vietnamese iced milk coffee. Crisp commercial lighting, 35mm lens, shallow depth of field. AUDIO: marker stroke on paper, soft tablet tap; no music. NEGATIVE: no text, no captions, no watermark, no extra fingers, no deformed hands, no flicker.
EOF

cat > prompts/06-printer.txt << 'EOF'
Vertical 9:16 bright morning commercial shot: a compact desktop thermal label printer on a wooden worktable rapidly spits out a continuous strip of white barcode shipping labels while a smiling young Vietnamese male shop owner in a casual plaid shirt holds a glass of Vietnamese iced milk coffee (ca phe sua da), looking at the camera with a relaxed expression beside neatly packed cardboard boxes. Natural morning sunlight, 35mm lens, shallow depth of field. AUDIO: thermal label printer whirring, ice clinking in coffee glass; no music. NEGATIVE: no text, no captions, no watermark, no extra fingers, no face morphing, no flicker.
EOF

echo "🎬 Bắt đầu gọi Google Flow / Veo ($MODEL, 8s, 9:16) cho 6 phân cảnh..."
for name in 01-hook 02-photoroom 03-claude 04-chat 05-cost 06-printer; do
  if [[ -s "out/clips/${name}.mp4" ]]; then
    echo "  ✓ Đã có sẵn out/clips/${name}.mp4, bỏ qua."
    continue
  fi
  echo "== Đang tạo $name (8s, model=$MODEL) =="
  marker=$(mktemp "out/clips/.marker_${name}_XXXX")
  if ! "$G" video t2v "$(cat "prompts/${name}.txt")" \
    --model "$MODEL" --duration 8 --aspect 9:16 --count 1 --project "$PROJ" \
    --out-dir "out/clips" --json > "out/clips/${name}.json" 2> "out/clips/${name}.err"; then
    echo "❌ Lỗi khi chạy gflow cho $name! Chi tiết:"
    cat "out/clips/${name}.err" || true
    cat "out/clips/${name}.json" || true
    # Copy incident report vào trong project để kiểm tra ngay
    inc_path=$(python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d.get("error",{}).get("incident",{}).get("path",""))' "out/clips/${name}.json" 2>/dev/null || true)
    if [[ -n "$inc_path" && -d "$inc_path" ]]; then
      cp -r "$inc_path" "out/clips/incident_${name}" || true
      echo "📋 Đã sao chép log chi tiết vào out/clips/incident_${name}/report.md"
    fi
    rm -f "$marker"
    exit 1
  fi

  # Tìm file mp4 vừa được gflow tải về trong out/clips (hoặc đọc từ JSON) và đổi tên thành ${name}.mp4
  dl_file=$(python3 - "$marker" "out/clips/${name}.json" "out/clips/${name}.mp4" << 'PYEOF'
import json, os, sys, glob, shutil

marker, json_path, target = sys.argv[1], sys.argv[2], sys.argv[3]
mtime = os.path.getmtime(marker)
found = None
try:
    data = json.load(open(json_path))
    for k in ("local_path", "output_path", "outputPath", "file_path", "path"):
        p = data.get(k)
        if p and os.path.exists(p):
            found = p
            break
except Exception:
    pass

if not found:
    candidates = [
        f for f in glob.glob("out/clips/*.mp4")
        if os.path.getmtime(f) >= mtime - 2 and os.path.basename(f) not in (
            "01-hook.mp4", "02-photoroom.mp4", "03-claude.mp4",
            "04-chat.mp4", "05-cost.mp4", "06-printer.mp4"
        )
    ]
    candidates.sort(key=os.path.getmtime, reverse=True)
    if candidates:
        found = candidates[0]

if found and os.path.abspath(found) != os.path.abspath(target):
    shutil.move(found, target)
    print(target)
elif os.path.exists(target):
    print(target)
PYEOF
)
  rm -f "$marker"
  echo "  ✓ Đã lưu clip: ${dl_file:-out/clips/${name}.mp4}"
  sleep 6
done

echo "✅ Đã tải xong 6 clip Veo vào out/clips/ ! Chạy tiếp: bash scripts/assemble_final.sh"
