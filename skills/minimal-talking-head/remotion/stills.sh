# Anh tinh thu (Test5s + TypeSpecimen). 09/12: dau ra vao job, khong vao skill.
#   JOB_DIR=work/<ngay>-<viec> bash stills.sh   -> $JOB_DIR/remotion/out/*.png, log $JOB_DIR/remotion/logs/stills.log
# Test5s can aroll.mp4 + person.webm trong $JOB_DIR/remotion/public/.
set -u
[ -d /opt/homebrew/bin ] && export PATH=/opt/homebrew/bin:$PATH
. "$(cd "$(dirname "$0")/.." && pwd)/render/job_env.sh" || exit $?
cd "$R"
{
  t0=$(date +%s)
  for f in 15 75 135; do
    perl -e 'alarm 600; exec @ARGV' npx remotion still src/index.ts Test5s "$JO/still-f$f.png" --frame=$f --public-dir="$JP" < /dev/null || echo "LOI frame $f"
  done
  perl -e 'alarm 300; exec @ARGV' npx remotion still src/index.ts TypeSpecimen "$JO/type_specimen.png" --frame=0 --public-dir="$JP" < /dev/null || echo "LOI specimen"
  echo "stills_s=$(( $(date +%s) - t0 ))"
} > "$JL/stills.log" 2>&1
echo "done $(date +%H:%M:%S)" > "$JL/stills.status"
