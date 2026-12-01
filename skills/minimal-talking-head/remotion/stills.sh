set -u
R="$WS/skills/minimal-talking-head/remotion"
cd "$R"
{
  t0=$(date +%s)
  for f in 15 75 135; do
    perl -e 'alarm 600; exec @ARGV' npx remotion still src/index.ts Test5s "out/still-f$f.png" --frame=$f < /dev/null || echo "LOI frame $f"
  done
  perl -e 'alarm 300; exec @ARGV' npx remotion still src/index.ts TypeSpecimen out/type_specimen.png --frame=0 < /dev/null || echo "LOI specimen"
  echo "stills_s=$(( $(date +%s) - t0 ))"
} > logs/stills.log 2>&1
echo "done $(date +%H:%M:%S)" > logs/stills.status
