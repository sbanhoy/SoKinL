---
loai: he-thong
cap_nhat: 2026-12-22
nguon: $WS/tools/studio-ci/README.md và đầu ci.sh, release.sh, rollback.sh; đọc sokinl-ai/data/site.json và /api/health, /api/queue trên Mac 25/11; BAN_DO/20_van-hanh-su-co.md
chu_so_huu: Claude PC; lên live (release) cần anh duyệt
---
# Studio: sokinl-ai

Xem thêm [[dich-vu]], [[su-co-thuong-gap]], [[tong-quan-may]].

## Là gì
- Web "gõ một câu ra video". Mã ở `$WS/sokinl-ai/` (`app/server.mjs`, `web/`, `data/`). Cổng 4317. Launchd `com.sokinl.studio`.
- Public: `studio.sokinl.io.vn` (cũ `studio.kimminso.com`, `editor.kimminso.com` còn song song tới khi anh bảo đặt 301) (tunnel `sokinl-ai`).
- **Từ 22/12/2026 địa chỉ công khai chạy trên VPS Oracle** (`ssh sokinl-vm-claude`, `~/sokinl-ws`, dịch vụ `sokinl-studio`), không còn trỏ về Mac. Sửa mã và khởi động lại Studio trên Mac KHÔNG làm đổi trang công khai; phải chép file sang VPS. Skill trên VPS ở `~/.claude/skills/`, là bản chép riêng. Phân biệt bằng `/health`: `sokinl-ws` là VPS, `Content Creater` là Mac.
- Đưa video mẫu lên trang công khai: `bash tmp/doi-video-mau/len-vps.sh <kit>…` (chạy sau `finish.sh`, chạy nền vì đường truyền chậm). Script giữ bản cũ ở `~/sokinl-ws/work/mau-cu/<ngày-giờ>/`, đối chiếu sha256, không cần khởi động lại dịch vụ. Chỉ chép mẫu và ảnh thẻ, KHÔNG chép mã kit hay mã Studio.
- Kit có bản phủ ở `sokinl-core/engines/motion/overlays/<kit>/`: Studio chép bản phủ đè lên project khi tạo. Sửa CSS trong kit thì phải sửa cả bản phủ (22/12/2026: cảnh kết option-compare).
- Có khoảng 41 kit. Kit tech còn yếu, 388 chuỗi mẫu rò trên kit K1 (khảo sát 24/11).
- Sổ chi tiết kiến trúc, trạng thái Đợt 3: `E:\AI\Claude\kien-truc\HANDOFF.md` (PC). Đọc trước khi sửa Studio.
- Mã Studio có thể đang chưa commit hết. Kiểm `git status` trước khi giao việc.

## Trang chủ chọn qua data/site.json
```bash
cat "$WS/sokinl-ai/data/site.json"
```
Đo 25/11: `home` = `/studio-next.html`, `releasedAt` 2026-11-24T10:49Z, ghi chú "an tam 6 kit lo anh mau". Trang cũ `/studio-3d-live.html` còn nguyên làm đường lùi. Đổi `site.json` không cần restart. Bản trước nằm ở `site.prev.json`.

## Bốn lệnh CI/phát hành (trong `$WS/tools/studio-ci/`)
```bash
# 1) CI: exit 0 chỉ khi không có cổng FAIL
bash tools/studio-ci/ci.sh --base http://127.0.0.1:4317 --home /
# 2) Bản thử tách live: proxy 4399 -> 4317
node tools/studio-ci/staging-proxy.mjs --port 4399 --target http://127.0.0.1:4317 --home /studio-next.html
# 3) Lên live có kiểm soát (R2/R3)
bash tools/studio-ci/release.sh --home /<trang>.html --note "mô tả" [--restart] [--dry-run]
# 4) Lùi trang chủ
bash tools/studio-ci/rollback.sh [--dry-run]
```
- `release.sh`: sao lưu, đóng dấu `?v=`, CI trên bản thử 4399, restart có kiểm queue (`--restart`), ghi `site.json`, kiểm sau live (FAIL thì tự rollback), CHANGELOG và tag `studio-release-*`.
- `--dry-run`: không sao lưu, không ghi `site.json`, không restart, không tag. Bước CI vẫn chạy thật.
- `rollback.sh`: khôi phục `site.json` từ `site.prev.json`, kiểm health và ui-contract, không đụng mã. `--to <tgz>` chỉ in lệnh giải nén tay.
- Các cổng CI: `syntax`, `unit`, `links`, `secrets`, `kit-gate`, `ui-contract` (Chrome thật), và `route-eval` (gọi LLM thật, mặc định tắt, bật bằng `--with route-eval`). Chi tiết: `tools/studio-ci/README.md`.
- Nợ đã biết được chấp nhận: `tools/studio-ci/known-debt.json`.

## ?dry=1 (chặn tầng mạng)
- Bộ kiểm dựng thật gọi API Studio kèm `?dry=1` để chặn ở tầng mạng, không tốn LLM hay render.
- CHỈ chạy bộ kiểm trên trang MỚI. KHÔNG chạy trên trang cũ (trang cũ không hiểu `dry`).
- Chưa xác minh vị trí xử lý `dry` trong mã (grep không ra một chỗ duy nhất). Hỏi Claude PC trước khi giao DSH sửa phần này.

## Hàng đợi /api/queue
```bash
curl -s http://127.0.0.1:4317/api/queue
```
- Đo 25/11: ngân sách `heavy` 2, `light` 3; không job nào chạy; `freememMB` 5926; `diskFreeMB` 32436.
- Trần `SOKINL_QUEUE_MAX=40`, mỗi client 3. Trả 429 `queue_full` là hàng đầy, chờ.
- Job lưu ở `.studio/jobs/<id>.log`. Lock chết `hyperframes.lock`, `.generate-voiceover.lock`: SRE tự gỡ.

## Máy dựng hình
- Từ 22/12/2026 job dựng tự chọn seek2mp4 hoặc HyperFrames, không cần restart. Log job có dòng `engine: ...`. Luật chọn, cách cài và cách ép về HyperFrames: [[studio-kits]].
- Electron của seek2mp4 nằm trong `tools/seek2mp4/node_modules` (không vào git). Mất thư mục này thì Studio vẫn dựng bằng HyperFrames, chỉ chậm hơn.
- Cổng duyệt nội dung (`content-review.mjs`, 22/12/2026, anh Long duyệt «Sửa cả hai»): kit không có `data/script.json` thì cổng đọc mọi chữ lên hình trong `data/storyboard.json`, vẫn soát bịa đặt và phóng đại như cũ.
- Kit có màu riêng thì khai `palette` ở style trong `sokinl-ai/app/kits.mjs`, khớp `data/theme.json` của kit (test `kit-playbooks-styles.test.mjs`). Ô chỉ nhận số khai `count: true` trong `board-specs.mjs`.
- `content-review.mjs` và `kits.mjs` do server nạp: sửa xong phải khởi động lại Studio, chỉ khi `/api/queue` trống.

## Sức khoẻ và nghiệm thu
```bash
curl -s http://127.0.0.1:4317/api/health   # {"ok":true,"version":"1.0.0","workspace":"Content Creater"}
bash tools/studio-health.sh                 # chạy một lần, in trạng thái
bash ~/claude-bridge/shot.sh <tên> <url>    # nghiệm thu UI bằng Chrome thật
```
`curl` 200 hoặc `/health` 200 KHÔNG phải bằng chứng nghiệm thu UI. Phải mở trình duyệt bấm thử và có ảnh.

## Restart
Chỉ khi `/api/queue` không có job `running`. Lệnh (R3):
```bash
launchctl kickstart -k gui/$(id -u)/com.sokinl.studio
```
SRE daemon cũng tự kickstart cổng 4317 khi chết (circuit breaker tối đa 2 lần/10 phút).

## Lưu ý vận hành
- Tỉ lệ job lỗi cao (khảo sát 24/11: 25% trong 60 job gần nhất). Nguyên nhân chưa chốt.
- Studio chưa tách dữ liệu giữa người dùng. Không dùng nhận ảnh của khách trả tiền.
- Log: `$WS/.agents/logs/studio.log`.

Khâu viết kịch bản: [[viet-kich-ban-studio]].
