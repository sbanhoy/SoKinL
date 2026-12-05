#!/usr/bin/env bash
# Việc 4 (05/12/2026): đóng gói một lần vào skill minimal-talking-head.
#   bash ap.sh <thư-mục-skill>             áp: gói sửa 2 + kitlg + công thức/bảng kiểm Kallaway
#   bash ap.sh <thư-mục-skill> --hoan-tac  gỡ (chỉ dùng cho skill thật trong git; bản sao /tmp thì xoá thư mục)
# Chỉ áp vào skill thật khi anh Long đã duyệt. Dừng ngay nếu đích đã có kitlg/ hoặc kallaway/ (không ghi đè).
set -euo pipefail
WS="$(cd "$(dirname "$0")/../../../.." && pwd)"
S="${1:?cần thư mục skill}"; S="$(cd "$S" && pwd)"
LG="$WS/work/2026-12-01-minimal-long-ghep"
G2="$LG/team/goi-sua-skill-2/ban-sao/skill.patch"
KIT="$LG/thu2/remotion/src/kitlg"
DATA="$LG/thu2/remotion/src/thu2lg_v3"
DEMO_MP4="$LG/thu2/remotion/public/card/aroll_nenmo.mp4"
CT="$WS/work/2026-12-01-kin-kallaway-the/cong-thuc"
MARK="$(cd "$(dirname "$0")" && pwd)/.mp4-do-goi4-tao.$(printf %s "$S" | shasum | cut -c1-8)"  # ngoài skill để không lọt vào git

if [ "${2:-}" = "--hoan-tac" ]; then
  cd "$S"
  git checkout -- SKILL.md "skill_knowledge/Rule Book - bo sung long-ghep.md" checks/check-mth-long-ghep.py remotion/src/Root.tsx
  rm -rf remotion/src/kitlg skill_knowledge/kallaway
  if [ -f "$MARK" ]; then rm -f remotion/public/card/aroll_nenmo.mp4 "$MARK"; fi
  echo "HOAN-TAC xong"; exit 0
fi

[ -f "$S/SKILL.md" ] && [ -f "$S/remotion/src/Root.tsx" ] || { echo "DỪNG: $S không phải skill minimal-talking-head"; exit 2; }
[ ! -e "$S/remotion/src/kitlg" ] || { echo "DỪNG: đã có remotion/src/kitlg"; exit 2; }
[ ! -e "$S/skill_knowledge/kallaway" ] || { echo "DỪNG: đã có skill_knowledge/kallaway"; exit 2; }
grep -q 'kitlg' "$S/remotion/src/Root.tsx" && { echo "DỪNG: Root.tsx đã nhắc kitlg"; exit 2; }

# 1. gói sửa 2 (3 file). Đường dẫn trong patch: a/skills/minimal-talking-head/... → -p3 tính từ gốc skill.
(cd "$S" && patch -p3 --dry-run -F0 -s < "$G2" && patch -p3 -F0 -s < "$G2")
echo "1/4 goi-sua-2: OK"

# 2. kitlg + dữ liệu demo (face/transcript thu2-v3) chuyển vào kitlg/data/thu2-v3/
cp -R "$KIT" "$S/remotion/src/kitlg"
cp "$LG/team/goi-component/README.md" "$S/remotion/src/kitlg/README.md"
printf '\n> Trong skill (05/12): mã ở `S/remotion/src/kitlg/`, dữ liệu demo ở `kitlg/data/thu2-v3/`; đường dẫn `thu2/...` ở trên là nơi gốc trong `work/2026-12-01-minimal-long-ghep/`.\n' >> "$S/remotion/src/kitlg/README.md"
mkdir -p "$S/remotion/src/kitlg/data/thu2-v3"
cp "$DATA/face.json" "$DATA/transcript.json" "$S/remotion/src/kitlg/data/thu2-v3/"
python3 - "$S/remotion/src/kitlg/data-refs.ts" <<'PY'
import sys; p=sys.argv[1]; t=open(p).read()
n=t.count("'../thu2lg_v3/")
assert n==2, f"data-refs: thấy {n} import thu2lg_v3, cần 2"
open(p,"w").write(t.replace("'../thu2lg_v3/","'./data/thu2-v3/"))
PY
grep -rqE "from '[^']*thu2lg" "$S/remotion/src/kitlg" && { echo "DỪNG: kitlg còn tham chiếu thu2lg"; exit 3; }
# demo cần footage thẻ người nói; *.mp4 bị .gitignore của skill nên không vào git. cp -c = bản nhân APFS, không tốn chỗ.
mkdir -p "$S/remotion/public/card"
if [ ! -e "$S/remotion/public/card/aroll_nenmo.mp4" ]; then
  cp -c "$DEMO_MP4" "$S/remotion/public/card/aroll_nenmo.mp4" 2>/dev/null || cp "$DEMO_MP4" "$S/remotion/public/card/aroll_nenmo.mp4"
  : > "$MARK"
fi
python3 - "$S/remotion/src/Root.tsx" <<'PY'
import sys; p=sys.argv[1]; t=open(p).read()
imp="import {DshCap12Compositions} from './thu/DshCap12';\n"
use="    <DshCap12Compositions />\n"
assert t.count(imp)==1 and t.count(use)==1, "Root.tsx khác mẫu, không chèn"
t=t.replace(imp, imp+"import {KitDemo, KITDEMO_FRAMES} from './kitlg/KitDemo';\n")
t=t.replace(use, use+"    {/* kitlg (05/12, Opus): component tái dùng từ bài thử 2 v3 (nhánh minimal-long-ghep); demo dựng lại 6 cảnh từ kitlg/demo.v3.json */}\n"
              "    <Composition id=\"kitlg-demo\" component={KitDemo} durationInFrames={KITDEMO_FRAMES} fps={30} width={1080} height={1920} />\n")
open(p,"w").write(t)
PY
echo "2/4 kitlg: OK"

# 3. công thức + bảng kiểm Kallaway
mkdir -p "$S/skill_knowledge/kallaway"
cp "$CT/CONG-THUC-KALLAWAY.md" "$CT/BANG-KIEM-KICH-BAN.md" "$S/skill_knowledge/kallaway/"
cat > "$S/skill_knowledge/kallaway/README.md" <<'MD'
# Công thức Kallaway cho kênh Kin (Opus, 05/12/2026)

- `CONG-THUC-KALLAWAY.md`: công thức rút từ 20 reel Kallaway (học công thức, không bắt chước từng li; anh Long chốt 05/12).
- `BANG-KIEM-KICH-BAN.md`: 19 mục có/không, chạy **trước khi quay** trên kịch bản + shotlist (bài thử 2 v3 đạt 12/19).
- Số liệu gốc, lời 20 reel và script đo (`scripts/phan_tich.py`, `scripts/lang.py`) nằm ở
  `work/2026-12-01-kin-kallaway-the/cong-thuc/`, không chép vào skill. `lang.py` hiện chỉ đo 20 reel mẫu:
  mục 19 của bảng kiểm (khoảng lặng/phút) chưa có lệnh chạy cho bản đọc thử của tập mới.
MD
echo "3/4 kallaway: OK"

# 4. SKILL.md: thêm 2 dòng vào bảng §0 (sau dòng long-ghep) + cây thư mục
python3 - "$S/SKILL.md" <<'PY'
import sys; p=sys.argv[1]; L=open(p).read().split("\n")
i=[k for k,l in enumerate(L) if l.startswith("| `S/skill_knowledge/Rule Book - bo sung long-ghep.md`")]
assert len(i)==1, "không thấy đúng 1 dòng long-ghep ở bảng §0"
L[i[0]+1:i[0]+1]=[
 "| `S/skill_knowledge/kallaway/` | Kịch bản (trước khi quay, mọi nhánh): `BANG-KIEM-KICH-BAN.md` 19 mục có/không rút từ `CONG-THUC-KALLAWAY.md` (20 reel Kallaway; học công thức, không bắt chước từng li; anh duyệt 05/12/2026). Là gợi ý chấm kịch bản, không phải cổng bộ kiểm. |",
 "| `S/remotion/src/kitlg/README.md` | Nhánh `minimal-long-ghep`: 6 component đồ hoạ FS-T tái dùng từ bài thử 2 v3 (`calendar-ticks`, `statement-count`, `card-tap-pos`, `odometer-range`, `bar-compare`, `card-cut`), khai bằng JSON, schema báo lỗi tiếng Việt; demo `kitlg-demo`. Cảnh mới ngoài 6 loại: Opus dựng (luật Opus thẩm mỹ, DSH cơ khí). |",
]
j=[k for k,l in enumerate(L) if l.startswith("└── remotion/")]
assert len(j)==1, "không thấy dòng remotion/ ở cây thư mục"
L[j[0]]=L[j[0]].rstrip()+", src/kitlg (component FS-T dùng lại, 05/12)"
k=[k for k,l in enumerate(L) if l.startswith("├── skill_knowledge/")]
assert len(k)==1
L[k[0]]=L[k[0]].rstrip()+" · kallaway/ (công thức + bảng kiểm kịch bản)"
open(p,"w").write("\n".join(L))
PY
echo "4/4 SKILL.md: OK"
echo "AP XONG: $S"
