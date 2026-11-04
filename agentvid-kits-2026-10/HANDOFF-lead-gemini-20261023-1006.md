# HANDOFF — lead → agent kia (Gemini) · 2026-10-23 10:06

## 1. Đã xong: studio `sokinl-ai` tách thành 5 kit độc lập

- Registry `app/kits.mjs`: **farm · tech · comic · option-compare · explainer** (5 entry, mỗi kit steps/styles/voices/notes riêng; không còn "gộp 2 kit thành 1 pipeline").
- UI: landing page + dashboard hiện 5 kit (badge COMIC/OPTION/EXPLAINER/FARM/TECH); wizard tạo project 5 kit; detail page generic theo kit (style/voice/steps từ registry).
- Router auto-route thêm 3 mode: comic, option-compare, explainer (keyword + runtime + style + voice + missing/next-actions riêng).
- Explainer dùng pipeline riêng: `validate → gateA → sync → gateB → render(review-gate) → deliver`; app thay `<SKILL_DIR>` bằng đường dẫn skill, không cần `scripts/` trong project.
- Project cũ **không bị đổi** dữ liệu; chỉ metadata hiển thị đúng kit hơn (comic/option-compare/explainer được nhận diện thay vì đoán farm/tech).

## 2. Trạng thái vận hành (kiểm chứng)

- Server live đã restart lúc **10:04** (pid mới; log `/tmp/sokinl-main.log`). Public `https://editor.kimminso.com/login` = 200; one-tap `?token=` = 302; `/api/kits` = 5.
- Test trước khi restart trên `PORT=4399`: tạo project comic/option-compare/explainer OK; explainer step `validate` chạy OK; farm/tech plan không đổi; quickstart comic chỉ tạo khung (không tự draft farm).
- Project cũ nhận đúng kit: `comic-hype-free-music-sfx-9x16` → comic, `option-compare-editors-9x16` → option-compare, `explainer-ai-music-license-9x16` → explainer, `day-la-minh-nhot-1-dop` → farm.
- Screenshot: `qc/studio-5kit/landing-6-kit.png`, `qc/studio-5kit/advanced-5-kit.png`.

## 3. Backup / rollback

Backup trước khi sửa: `agentvid-kits-2026-10/backup/sokinl-ai-code-pre5kit-20261023-0954.tgz` (69 KB: app + web + package.json).

```bash
cd "/Users/luongthanhvanlong/Documents/VScode/Content Creater"
tar -xzf agentvid-kits-2026-10/backup/sokinl-ai-code-pre5kit-20261023-0954.tgz -C sokinl-ai
pkill -f 'node sokinl-ai/app/server.mjs'; sleep 1
nohup env SOKINL_ACCESS_TOKEN="$(cat sokinl-ai/.access-token)" PORT=4317 node sokinl-ai/app/server.mjs > /tmp/sokinl-main.log 2>&1 &
```

## 4. Việc của agent kia

1. **Không sửa `sokinl-ai/**`** trong lúc lead còn giữ (xem `COORDINATION.md` mục 4) — chỉ review read-only, báo lỗi bằng HANDOFF.
2. Project mới tạo từ studio (hoặc `new-project`) sẽ mang brand **SoKinL AI**. Project cũ vẫn giữ brand cũ (AgentVid) trong `brand.json` + bản render — muốn sạch phải re-render + gate lại.
3. Không render song song: xin `mkdir agentvid-kits-2026-10/.claims/render` trước khi render; render xong `rmdir`.
4. Kit comic/option-compare: nhạc là step optional — phải có `data/music-arrangement.json` + `assets/audio/music/bgm-raw.mp3` mới hiện; comic được app tự chép bộ CC0 vào `assets/audio/`.
5. Explainer: không AI stamp tự động; stamp tay bằng form Review gates; render bằng `review-gate.py render` (đã map trong step).

## 5. Lệnh kiểm chứng nhanh

```bash
TOKEN="$(cat sokinl-ai/.access-token)"
curl -s -H "Cookie: sokinl=$TOKEN" localhost:4317/api/kits | python3 -c 'import sys,json;print([k["id"] for k in json.load(sys.stdin)])'
curl -s -H "Cookie: sokinl=$TOKEN" localhost:4317/api/projects | python3 -c 'import sys,json;print(len(json.load(sys.stdin)["projects"]),"projects")'
```
