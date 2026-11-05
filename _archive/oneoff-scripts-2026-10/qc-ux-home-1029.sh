#!/usr/bin/env bash
# QC độc lập cho task ux-home-idea-first-1029 — chạy từ gốc workspace.
set -u
F="sokinl-ai/web/studio-3d-live.html"
fail=0
ok() { printf 'PASS  %s\n' "$1"; }
no() { printf 'FAIL  %s\n' "$1"; fail=$((fail+1)); }

[ -f "$F" ] && ok "file tồn tại" || { no "thiếu $F"; exit 1; }

node -e '
const fs=require("fs"),vm=require("vm");
const h=fs.readFileSync(process.argv[1],"utf8");
const m=[...h.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if(!m.length) process.exit(1);
new vm.Script(m.map(x=>x[1]).join("\n;\n"));
' "$F" && ok "JS trong trang parse được" || no "JS trong trang lỗi cú pháp"

# 1) Bố cục ĐÃ QUAY LẠI kiểu cũ: dải kiểu video đứng TRƯỚC ô nhập ý tưởng
node -e '
const t=require("fs").readFileSync(process.argv[1],"utf8");
const a=t.indexOf("function viewHome"), b=t.indexOf("function controlsByType");
const home=t.slice(a,b);
const i=home.indexOf(String.fromCharCode(105,100,61,34,115,97,121,34)); // id="say"
const j=home.indexOf("stage-box");
process.exit(i>0&&j>0&&j<i?0:1);
' "$F" && ok "bố cục cũ: stage-box đứng trước ô ý tưởng (#say)" || no "bố cục bị đảo — stage-box phải đứng trước #say"

grep -q 'Bạn muốn làm video về việc gì' "$F" && ok "H1 hỏi ý tưởng còn" || no "thiếu H1 'Bạn muốn làm video về việc gì'"
grep -q 'Để studio chọn' "$F" && ok "nút 'Để studio chọn kiểu'" || no "thiếu nút 'Để studio chọn kiểu'"

# 2) 8 kiểu có đủ 3 dòng dữ liệu: result / forWho / ideas
for k in result forWho ideas; do
  n=$(grep -c "$k:" "$F")
  [ "$n" -ge 8 ] && ok "$k: >=8 ($n)" || no "$k: chỉ $n/8"
done

# 2b) Bố cục chốt 29/10: dải 8 thẻ lên trên, H1 + ô nhập nằm DƯỚI dải, không có thanh ý tưởng phụ
node -e '
const t=require("fs").readFileSync(process.argv[1],"utf8");
const a=t.indexOf("function viewHome"), b=t.indexOf("function controlsByType");
const home=t.slice(a,b);
const stage=home.indexOf("stage-box"), h1=home.indexOf("h1 class=\"ask\""), say=home.indexOf(String.fromCharCode(105,100,61,34,115,97,121,34));
process.exit(stage>0&&h1>stage&&say>h1?0:1);
' "$F" && ok "H1 + ô nhập nằm dưới dải thẻ" || no "H1/ô nhập chưa nằm dưới dải thẻ"
grep -q 'sayTop' "$F" && no "còn sót thanh ý tưởng phụ (sayTop)" || ok "không còn thanh ý tưởng phụ"
grep -q 'max-width:1080px' "$F" && ok "có luật gọn 1 màn cho dải thẻ" || no "thiếu luật gọn 1 màn"

# 3) id cũ còn nguyên để handler JS không gãy
for id in say go reply; do
  grep -q "id=\"$id\"" "$F" && ok "id=$id còn" || no "mất id=$id"
done
grep -q 'data-say' "$F" && ok "chip ý mẫu (data-say) có mặt" || no "mất chip ý mẫu data-say"
grep -q 'http://127.0.0.1:4317' "$F" || true

# 4) Không được bịa bằng chứng chưa có
if grep -qE 'giây mẫu|clip mẫu|video mẫu 6' "$F"; then no "bịa 'xem mẫu' khi chưa có clip"; else ok "không bịa clip mẫu"; fi

# 4b) Bấm 1 kiểu video -> TRANG HƯỚNG DẪN làm video (không nhảy thẳng vào xưởng dựng)
grep -q 'function viewTypeWorkspace' "$F" && ok "có trang hướng dẫn theo kiểu" || no "thiếu viewTypeWorkspace"
grep -q 'Hướng dẫn làm video · kiểu' "$F" && ok "trang kiểu có nhãn 'Hướng dẫn làm video'" || no "thiếu nhãn hướng dẫn làm video"
grep -q 'location.href = "/advanced.html?route=' "$F" && no "bấm kiểu vẫn nhảy thẳng vào xưởng dựng" || ok "bấm kiểu không nhảy thẳng vào xưởng dựng"
grep -q 'đã có data-back\|data-back>' "$F" && ok "có nút quay lại danh sách kiểu" || no "thiếu nút quay lại"
for id in wsPrompt wsBuild wsReply; do
  grep -q "id=\"$id\"" "$F" && ok "trang kiểu có id=$id" || no "trang kiểu mất id=$id"
done

# 4c) Bộ dữ liệu hướng dẫn: đủ 8 kiểu, mỗi kiểu 4 bước + mẹo + cách có nháp
node tools/qc-guide-data.mjs "$F" >/dev/null 2>&1 && ok "GUIDE: 8 kiểu, mỗi kiểu 4 bước + mẹo + cách có nháp" || no "GUIDE thiếu dữ liệu hướng dẫn ($(node tools/qc-guide-data.mjs "$F" 2>&1 | tail -1))"

# 4d) Chip câu mẫu ở trang kiểu phải ĐIỀN VÀO Ô, không dựng ngay
grep -q 'data-idea' "$F" && ok "có chip câu mẫu (data-idea)" || no "thiếu chip câu mẫu"
grep -q 'wsInp.value = el.dataset.idea' "$F" && ok "chip câu mẫu điền vào ô mô tả" || no "chip câu mẫu không điền vào ô"

# 4e) Deep link ?type=<id> mở đúng trang kiểu
grep -q 'render(q.get("type"))' "$F" && ok "deep link ?type= mở trang kiểu" || no "mất deep link ?type="

# 4f) Bản cơ bản phải DỰNG RA VIDEO được (không phải sang bản chuyên sâu mới build)
grep -q 'auto-build' sokinl-ai/app/server.mjs && ok "server có route auto-build" || no "thiếu route auto-build"
grep -q 'registerCustom("autoStamp"' sokinl-ai/app/server.mjs && ok "có bước tự duyệt A+B cho bản nháp" || no "thiếu autoStamp"
grep -q '/auto-build' sokinl-ai/web/studio-3d-live.html && ok "trang cơ bản gọi auto-build" || no "trang cơ bản chưa gọi auto-build"
grep -q 'finishBuild' sokinl-ai/web/studio-3d-live.html && ok "có hiện video + nút tải ngay trang cơ bản" || no "thiếu khối hiện video"
grep -q 'maxBeat' sokinl-ai/app/tools/preflight-sync-gate.mjs && ok "timeline tự kẹp mốc nhạc theo thời lượng thật" || no "chưa kẹp mốc nhạc (build dễ gãy)"

# 5) Server đang chạy thì kiểm tra bản phục vụ thật
if curl -sf -o /dev/null --max-time 3 http://127.0.0.1:4317/; then
  body=$(curl -s --max-time 5 http://127.0.0.1:4317/)
  case "$body" in *"Để studio chọn kiểu"*) ok "server / phục vụ bản mới";; *) no "server / chưa có bản mới";; esac
else
  echo "SKIP  server 4317 không chạy"
fi

echo "----"
if [ "$fail" -eq 0 ]; then echo "QC PASS"; exit 0; else echo "QC FAIL ($fail)"; exit 1; fi
