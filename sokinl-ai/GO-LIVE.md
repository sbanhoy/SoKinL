# SoKinL AI — GO LIVE

Studio chạy **trên máy Mac này**, mở public qua Cloudflare Tunnel để dùng ở bất kỳ đâu
(điện thoại, laptop vợ, máy ở công ty…) mà **không cần cài gì**.

## Link cố định (Cloudflare Named Tunnel)

| | Link |
|---|---|
| **Main Studio** | https://studio.kimminso.com (editor.kimminso.com tự động chuyển hướng 301) |
| **Flow module** | https://flow.kimminso.com |
| Local | http://127.0.0.1:4317 · http://127.0.0.1:4318 |

Link **không đổi** sau khi restart. Hạ tầng: Cloudflare Named Tunnel **`sokinl-ai`**
(`3ee8c7df-0cea-4891-8f21-335fab86bfc6`), config ở `~/.cloudflared/config.yml`, DNS CNAME
`editor/flow/studio.kimminso.com` → tunnel. Account Cloudflare đã authorize trên máy này
(`~/.cloudflared/cert.pem`); nếu chuyển sang máy khác phải `cloudflared tunnel login` lại.

## Bật / tắt

```bash
cd "Content Creater"
bash sokinl-ai/go-live.sh          # bật server + named tunnel, in passcode, ghi LIVE-URLS.txt
bash sokinl-ai/go-live.sh stop     # tắt hết (server + tunnel + caffeinate)
```

Hoặc double-click `sokinl-ai/START-SOKINL-AI.command`. File `LIVE-URLS.txt` (quyền 600) chứa
link + passcode + link one-tap `?token=…`. Login một lần mỗi thiết bị (cookie 30 ngày); đổi passcode
bằng cách sửa `sokinl-ai/.access-token` rồi chạy lại script.

**Domain chính thức là https://studio.kimminso.com**, mọi truy cập vào editor.kimminso.com đều được tự động chuyển hướng 301 sang studio.kimminso.com.
Điện thoại/máy khác đều truy cập trực tiếp qua https://studio.kimminso.com.


## Tự chạy khi Mac khởi động lại (không cần VPS)

VPS là không cần: **Mac này chính là server**. Sau khi reboot/tắt máy, chỉ cần **1 click**:

- Double-click `sokinl-ai/START-SOKINL-AI.command` → đợi ~10 giây là link cố định sống lại.
- Muốn tự chạy khi đăng nhập: System Settings → General → **Login Items** → thêm `START-SOKINL-AI.command`
  (lần đầu Terminal sẽ xin quyền truy cập thư mục Documents — bấm Allow; sau đó tự chạy mỗi lần đăng nhập).

Vì sao không cài background service (launchd) sẵn: macOS chặn tiến trình nền truy cập thư mục `Documents`
(TCC), server đọc/ghi project trong đó nên launchd bị “Operation not permitted”. Hai cách fix nếu muốn tuyệt đối tự động:
1. Cấp **Full Disk Access** cho `/bin/bash` + Node trong System Settings → Privacy & Security → Full Disk Access, rồi bảo em cài lại launchd agent; hoặc
2. Chuyển workspace ra khỏi `Documents` (vd `~/sokinl-ai`) — em làm được nhưng cần đổi đường dẫn dự án.

## Điều kiện để link còn sống

1. **Mac đang bật + có internet** (script bật `caffeinate -dimsu` để không ngủ; tắt bằng `go-live.sh stop`).
2. URL cố định, không đổi khi restart; chỉ cần Mac bật + `go-live.sh` chạy.
3. Không tắt Terminal đang chạy script (hoặc `nohup bash sokinl-ai/go-live.sh &`).
4. Muốn auto-start khi Mac khởi động: có thể cài launchd — nói em làm.
5. Muốn không phụ thuộc Mac: xem mục “Hosting thật” bên dưới.

## Chi phí / token khi dùng

| Việc | Token/chi phí |
|---|---|
| Mở app, xem project, chạy **Build → gate A/B**, Render, ghép master, QC, xuất SRT/poster | **0 token, 0 API** — tất cả chạy local (Node + Python + FFmpeg + ImageMagick + HyperFrames) |
| Voice tiếng Việt (VieNeu-TTS local, 25 preset vùng miền) | **0đ** — CPU local |
| Planner / segment map / prompt pack / auto-route | **0 token** — deterministic, không gọi AI |
| Sửa tay script/storyboard trong tab **Edit** | **0 token** |
| Viết nội dung mới bằng AI agent (Claude Code/Codex/Antigravity/DSH…) | tốn token theo model — chỉ khi *soạn nội dung*, không cần cho render |
| Nút **AI reviewer** (nếu bật backend) | 1 call/gate (packet ~8–15k token in, ~0.5k out); tắt = 0 |
| English TTS (Gemini TTS) / ElevenLabs / Soniox | chỉ tốn nếu bật — cần key trả phí; aligner local mặc định keyless |
| KEY4U (ảnh minh hoạ AI khi thiếu ảnh) | optional, chỉ tốn khi gọi |
| `multix` | AgentVid skill dùng cho vài asset; pipeline SoKinL AI **không cần** |

Tóm lại: **vợ anh bấm Build/Render/Edit hằng ngày = 0 token**. Token chỉ xuất hiện khi nhờ AI viết nội dung mới
hoặc bật AI reviewer.

## Bảo mật

- Mọi request đều qua passcode (cookie), API trả 401 nếu chưa đăng nhập.
- Link/token trong `LIVE-URLS.txt` là chìa khoá — chỉ chia cho người cần dùng; đừng đăng công khai.
- File, project, footage nằm trên Mac; tunnel chỉ chuyển tiếp, không upload dữ liệu lên Cloudflare.
- Khi không dùng: `go-live.sh stop` (link chết ngay).

## Hosting thật (nếu muốn khỏi phụ thuộc Mac)

Backend cần runtime nặng (FFmpeg, Python+numpy/scipy, ImageMagick, Chromium cho HyperFrames, VieNeu-TTS ~1GB).
VPS thuê ngoài cần: 4 vCPU/8GB RAM trở lên + cài lại stack + copy `~/.agentvid`, `~/.claude/skills`; TTS CPU sẽ chậm hơn Mac.
Cách gọn nhất: giữ Mac làm render farm, chỉ cần thêm **Cloudflare Named Tunnel + domain** (URL cố định, không đổi sau restart),
hoặc dùng Tailscale/ZeroTier nếu chỉ cho người thân.

---

## Trạng thái GO-LIVE 5 kit — 2026-10-23 11:28

Studio `studio.kimminso.com` đang chạy **8 kit độc lập**: `farm`, `tech`, `comic`, `option-compare`, `explainer`, `product-promo`, `profile-intro`, `english-learning`
(registry 5 entry; landing/wizard hiện 5 kit + Flow; brand mặc định SoKinL AI).

### Parity "cơ chế kit ↔ web" đã chốt

| # | Lệch trước | Đã sửa | Test |
|---|---|---|---|
| 1 | Explainer gate B `--capture` báo 0 frame (hyperframes mới ghi sai chỗ) | Vá `explainer-ai-for-business-music/scripts/review-ui.py`: snapshot kèm `-o snapshots --no-end` | Chạy lại trên bản copy project → **0 error/0 warning** |
| 2 | Web motion kit thiếu `captions.srt` (deliver cần `scripts-local/gen-srt.py`) | Deliver tự copy `~/.claude/skills/sokinl-video/scripts/gen-srt.py` rồi sinh SRT | Chạy deliver qua API → 23 cue, `out/captions.srt` tạo lại OK |
| 3 | Docs còn "2 kit" | Cập nhật `MERGED-METHOD.md`, `ROUTING.md` | grep sạch |
| 4 | 3 kit mới không có dữ liệu để Build trên web | Thêm nút **⚡ Tạo bản nháp mẫu** (`POST /api/projects/:id/sample-draft`) cho comic/option-compare/explainer | Tạo + sample-draft 3 kit OK; option sample chạy voice→align→arrange→timeline dry "all anchors spoken" |
| 5 | Không phân biệt video test | Badge **MẪU / TEST** cho project `test5-*`/`demo-*` + `sample` trong `/api/projects` | Screenshot `agentvid-kits-2026-10/qc/go-live/studio-dashboard-5kit-sample.png` |

### Trạng thái hiện tại

- Server live: **5 kit**, `/api/kits` = 5; `/login` 200; public tunnel OK; one-tap `?token=` 302.
- 2 video test đã có trong dashboard (comic 33.0s, explainer 79.3s — A/B/C pass, gắn nhãn MẪU).
- 3 video test còn lại do Gemini làm (farm → option-compare → tech) theo `agentvid-kits-2026-10/TASKS-5-VIDEO-TEST.md`; Lead review + stamp.
- Passcode giữ nguyên trong `sokinl-ai/.access-token` (xem `LIVE-URLS.txt`).
- Restart: `pkill -f 'node sokinl-ai/app/server.mjs'` rồi `nohup env SOKINL_ACCESS_TOKEN="$(cat sokinl-ai/.access-token)" PORT=4317 node sokinl-ai/app/server.mjs > /tmp/sokinl-main.log 2>&1 &` (tunnel giữ nguyên).
- Backup code trước/sau go-live: `agentvid-kits-2026-10/backup/sokinl-ai-code-golive-*.tgz`.

## Studio: cấu trúc file & cache (2026-11-01)

Studio KHÔNG còn là 1 file 170KB. Đã tách (A):

| File | Vai trò | Cache |
|---|---|---|
| `web/studio-3d-live.html` | shell ~1.5KB (cards do JS dựng) | `no-store` — sửa là thấy ngay |
| `web/studio-3d-live.css` | toàn bộ CSS (gộp 5 khối `<style>` cũ) | `immutable` 1 năm khi URL có `?v=<hash>` |
| `web/studio-3d-live.js` | toàn bộ JS studio | như trên |
| `web/manifest.json`, `web/sw.js`, `web/icon-*.png` | PWA (B) | manifest/sw `no-store`, icon `immutable` |

**Sau mỗi lần sửa CSS/JS phải chạy:**
```bash
node sokinl-ai/scripts/hash-assets.mjs     # đổi ?v=<hash> trong html -> bust cache
```
Quên bước này = người dùng cũ (đã cache immutable) vẫn chạy bản cũ 1 năm.

**PWA:** mở `https://studio.kimminso.com` trên điện thoại → Chia sẻ → *Thêm vào MH chính* → chạy full-screen,
có icon riêng, offline shell (HTML network-first, asset cache-first).

**Autoplay:** carousel không tự chạy trên `(hover: none)` (điện thoại); desktop vẫn tự chạy và dừng khi chạm/rê.
