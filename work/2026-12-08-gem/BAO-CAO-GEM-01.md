# Báo cáo GEM-01: Hiện trạng & Đề xuất hợp nhất tri thức Obsidian (`map/`)

> **Tóm tắt (≤ 10 dòng):**
> - Vault `map/` có **58 ghi chú**, đủ 100% frontmatter (`loai`, `cap_nhat`, `nguon`, `chu_so_huu`), `map-lint` báo **0 lỗi, 0 cảnh báo**.
> - Có **0 link hỏng**, **2 ghi chú mồ côi** (`map/cong-cu/ref-scan.md`, `map/quy-trinh/trung-thuc-va-nghiem-thu.md`), nhưng `.agents/state/map-stale.md` (07/12) chỉ ra **36/58 ghi chú đã cũ** so với commit mới nhất của mã nguồn.
> - Nhiều tri thức sống vẫn nằm ngoài `map/` (`AGENTS.md`, `PROTOCOL.md`, `WORKER.md`, `172` file `docs/`, `40` plans, `51` specs, `5` `CARD.md`, `sokinl-ai/`).
> - Phát hiện **4 điểm lệch lớn** giữa `map/` và code thật: `upload.mjs` **đã có** `containsSyntheticMedia`, `tools/vfx/long16/` **đã tồn tại**, `tools/trends/pull.mjs` **đã tồn tại**, và `BRAND.md`/`brand.json` còn sót chữ `Be Vietnam Pro` dù v1.2 đã đổi font.
> - Mac mini **không cài Obsidian** (`tang-2-claude-mac.md:42`); PC dùng `E:\AI\Claude` chép 1 chiều từ Mac qua `map-pull.ps1`, dễ lệch nếu sửa hai đầu.

---

## 1. Kiểm kê vault `map/`

Kết quả lệnh `python3 tools/map-lint.py map`:
`map-lint: 58 ghi chú | 0 lỗi | 0 cảnh báo`

| Thư mục | Số ghi chú | Thiếu frontmatter | Ghi chú |
|---|---:|---:|---|
| `map/` (gốc) | 2 | 0 | `00-bat-dau.md`, `_kiem-tra.md` |
| `map/cong-cu/` | 15 | 0 | `am-thanh`, `anh-va-veo`, `chon-skill`, `dang-bai-youtube`, `deepseek-connect`, `do-thi-code`, `dsh-talking-head`, `ecc`, `engine-footage-f1`, `kiem-chat-luong`, `long16`, `ref-scan`, `studio-kits`, `trend`, `viet-kich-ban-studio` |
| `map/du-lieu/` | 4 | 0 | `cau-truc-ws`, `o-dia-va-don-dep`, `sao-luu`, `so-sach` |
| `map/he-thong/` | 7 | 0 | `cau-claude-bridge`, `dich-vu`, `house`, `lich-chay`, `studio`, `su-co-thuong-gap`, `tong-quan-may` |
| `map/kenh/` | 5 | 0 | `day-chuyen-video`, `dinh-vi`, `kiem-tien-nen-tang`, `lo-trinh`, `nhan-dien` |
| `map/luat/` | 6 | 0 | `bi-mat`, `ngan-hang-ymyl`, `noi-dung-nen-tang`, `r0-r3`, `thu-tu-uu-tien`, `vung-cam` |
| `map/phong-ban/` | 12 | 0 | `anh-long`, `ban-do-viec-ban-giao`, `chi-huy`, `dsh-tho`, `fable-quyet`, `gemini`, `may-launchd`, `pro-ca-nhan`, `subagent`, `tang-2-claude-mac`, `team-nen`, `truc-ca` |
| `map/quy-trinh/` | 7 | 0 | `bao-cao-va-ban-giao`, `chuan-harness`, `cong-quy-trinh`, `den-bao-context`, `giao-viec-dsh`, `mo-phien-tang-2`, `trung-thuc-va-nghiem-thu` |
| **Tổng** | **58** | **0** | Đủ 4 khoá (`loai`, `cap_nhat`, `nguon`, `chu_so_huu`) trên 58/58 file |

*(Lưu ý: dù 0 thiếu frontmatter, `.agents/state/map-stale.md:1` đo lúc `2026-12-07T13:33Z` ghi nhận **36 ghi chú** có `cap_nhat` cũ hơn commit của file nguồn chúng nhắc tới).*

---

## 2. Link hỏng & Ghi chú mồ côi

- **Link `[[...]]` hỏng:** **0** (quét toàn bộ 58 file trong `map/`).
- **Ghi chú mồ côi (không có ghi chú nào trong `map/` trỏ `[[...]]` tới, trừ `00-bat-dau.md`):** **2 ghi chú**:
  1. `map/cong-cu/ref-scan.md` — không được liệt kê trong mục lục `map/00-bat-dau.md:102-114` hay bất kỳ ghi chú `map/` nào khác.
  2. `map/quy-trinh/trung-thuc-va-nghiem-thu.md` — được trỏ từ `AGENTS.md:54`, nhưng trong `map/00-bat-dau.md:93` và các file `map/quy-trinh/` không có wikilink trỏ tới.

---

## 3. Tri thức nằm ngoài vault `map/`

| Đường dẫn ngoài `map/` | Nội dung chính | Đã có `map/` phủ? | Đề xuất |
|---|---|---|---|
| `AGENTS.md` (104 dòng), `AGENTS.local.md` (121 dòng) | Hiến pháp workspace & dữ kiện riêng máy (gồm §0–§16, Power Stack) | Một phần ở `00-bat-dau.md`, `chuan-harness.md` | **Giữ làm nguồn gốc** (DSH/Claude nạp đầu phiên), đồng bộ tóm tắt + link trong `map/` |
| `.agents/PROTOCOL.md`, `WORKER.md`, `MODEL-ROUTING.md`, `EVOLVE.md` | Giao thức 4 tầng, hợp đồng DSH headless, routing, tiến hoá | `PROTOCOL`/`WORKER` có phủ ở `giao-viec-dsh.md`, `r0-r3.md`; `MODEL-ROUTING.md` cũ | **Nối link** từ `map/phong-ban/dsh-tho.md`; đánh dấu/lưu trữ `MODEL-ROUTING.md` cũ |
| `.agents/roles/{chi-huy,fable,it-ops,team-nen,tho,truc-ca}/CARD.md` | Thẻ vai chi tiết (`CARD.md`, 5 file) + `rnd-gemini/` | Có `map/phong-ban/*` nhưng `it-ops` & `rnd-gemini` lệch | **Nối link** chéo; dọn/chuyển `rnd-gemini` nếu đã thay bằng `gem` |
| `docs/superpowers/{plans,specs}/*.md` (`40` plans, `51` specs) | Thiết kế & kế hoạch thi công (vd `2026-11-27-sokinl-tu-chay.md`) | Chỉ trỏ rải rác trong `nguon` | **Nối link** các spec/plan còn hiệu lực vào `map/kenh/lo-trinh.md` |
| `docs/` (tổng `172` file `.md`, gồm `TOOL.md`, `reports/`, `research/`) | Báo cáo năng lực, benchmark, nghiên cứu (`ECOSYSTEM-MAP.md`) | Rải rác, nhiều file cũ từ tháng 10–11 | **Giữ nguyên kho nghiên cứu**, chỉ kéo kết luận sống vào `map/` |
| `sokinl-ai/{README,PRODUCT,GO-LIVE,ROUTING,HANDOVER-BIG-UPDATE-V12-DSH}.md`, `docs/GSAP-CONTRACT.md` | Kiến trúc Studio v12, MCP, router, Go-Live, hợp đồng GSAP | Phủ một phần ở `studio.md`, `studio-kits.md` | **Cập nhật `studio.md`** trỏ sang v12 + `PRODUCT.md` ghi rõ mốc trước/sau 24/11 |
| `brand/sokinl/BRAND.md`, `sokinl-core/README.md`, `sokinl-house/README-V3.3-OPERATIONS.md` | Bộ thương hiệu, lõi `sokinl-core`, vận hành House | Có `nhan-dien.md`, `house.md` | **Đồng bộ `BRAND.md` lên v1.2**, nối link `sokinl-core/README.md` vào `studio-kits.md` |
| `skills/minimal-talking-head/{SKILL,HANDOFF}.md`, `skill_knowledge/*.md` | Quy trình & luật 3 luồng training talking-head | Phủ tóm tắt ở `dsh-talking-head.md` | **Giữ trong skill** (vùng §16); chỉ giữ tóm tắt & trỏ đường dẫn trong `map/` |

---

## 4. Ghi chú `map/` lệch thực tế (bằng chứng 2 phía)

1. **Nhãn AI `containsSyntheticMedia` trong `upload.mjs`:**
   - *`map/` ghi sai:* `map/cong-cu/dang-bai-youtube.md:34-36` ghi `grep -c containsSyntheticMedia tools/youtube/upload.mjs = 0` và "Hiện chưa nghiệm thu"; `map/kenh/lo-trinh.md:35` ghi "`containsSyntheticMedia` trong `upload.mjs`: chưa có".
   - *Code thật:* `tools/youtube/upload.mjs:39-43` đã cài `resolveSyntheticMedia()` (mặc định bật `true`), truyền vào `status.containsSyntheticMedia` tại `upload.mjs:225-226` (`setPrivacy`), `upload.mjs:251` (`insertVideo`), `upload.mjs:410,498`.
2. **Font thương hiệu v1.2 (`brand.json` & `BRAND.md` vs `nhan-dien.md`):**
   - *`map/` & `brand.json` ghi đúng v1.2:* `map/kenh/nhan-dien.md:39-41` và `brand/sokinl/brand.json:95-120` chốt cặp font **Bricolage Grotesque 700 / Onest / Phudu 800**, kèm `brand/sokinl/brand.json:350` ghi rõ *"Bỏ Be Vietnam Pro / Anton vì anh chê trông như AI"*.
   - *Còn sót chữ cũ:* `brand/sokinl/BRAND.md:54-56` vẫn ở v1.1 (liệt kê Be Vietnam Pro & Anton); chính `brand/sokinl/brand.json:240,265,323` vẫn còn sót `"Be Vietnam Pro 800"` trong `layouts.editorial_card` và `motion.captions`.
3. **Engine `long16` & `tools/trends/pull.mjs`:**
   - *`map/` ghi chưa có:* `map/cong-cu/long16.md:9` ghi `**Trạng thái: CHƯA CÓ.**`; `map/kenh/lo-trinh.md:33-34` ghi `tools/vfx/long16/: chưa có`, `tools/trends/pull.mjs: chưa có`; `map/kenh/day-chuyen-video.md:15` ghi `tools/trends/pull.mjs (chưa có)`.
   - *Thực tế trên đĩa:* Cả `tools/vfx/long16/` và `tools/trends/pull.mjs` **đều đã tồn tại** trên Mac (kiểm ngày 08/12: `os.path.exists` = `True`).
4. **Số lượng kit trong Studio & `sokinl-ai/README.md`:**
   - *Thực tế:* `sokinl-ai/app/kits.mjs` có **41 kit** trong `KITS` (6 kit ẩn trong `HIDDEN_KITS` → 35 kit mở; `sokinl-core/core.json:1` bật Engine v2 cho **12 kit**).
   - *Lệch nội bộ:* `sokinl-ai/README.md:31` vẫn ghi *"dựng 8 loại video SoKinL AI"* (cũ), trong khi `map/he-thong/studio.md:14` và `map/cong-cu/studio-kits.md:15` ghi *"41 kit"* nhưng thiếu phân tách 35 mở / 6 ẩn / 12 v2.

---

## 5. Chỗ chưa "dùng Obsidian" (Mac vs PC & các Agent)

- **Mac mini (`$WS`) không cài Obsidian:** `map/phong-ban/tang-2-claude-mac.md:42` xác nhận *"Mac mini không cài Obsidian"*. Toàn bộ `map/` trên Mac tồn tại dưới dạng file Markdown thuần trong git (`$WS/map/`).
- **PC (`E:\AI\Claude`) là vault Obsidian thật:** `map/he-thong/tong-quan-may.md:58` ghi `E:\AI\Claude` là vault Obsidian trên Windows; `map/00-bat-dau.md:142` quy định `$WS/map/` trên Mac là bản gốc, còn `E:\AI\Claude\map\` trên PC chỉ kéo 1 chiều về bằng `tools\map-pull.ps1` *"chỉ để xem"*.
- **Agent nào chưa đọc/ghi vault:**
  - **DSH thợ & `truc-ca`:** Đọc `AGENTS.md` + task; không tự quét `map/` trừ khi task trỏ thẳng.
  - **Team Opus nền (`team-tick.mjs`):** Chỉ đọc `NOW.md` và `map/kenh/lo-trinh.md` khi lập `ke-hoach-ngay` (`team-tick.mjs:319-322`), các lượt duyệt phiếu không đọc `map/`.
  - **Đồng bộ Mac ↔ PC:** Chưa có kiểm tự động phát hiện lệch nếu anh/Claude sửa trực tiếp trong `E:\AI\Claude\map\` trên PC trước khi chạy `map-pull.ps1` (do không có máy Windows ở đây nên độ lệch hiện tại trên ổ `E:\`: **chưa xác minh**).

---

## 6. Đề xuất xếp hạng (Lợi ích / Công)

| # | Việc đề xuất | Lợi ích/Công | Ai làm | File đổi | Lệnh đo xong |
|---:|---|---|---|---|---|
| 1 | Cập nhật `map/` khớp code hiện tại (`upload.mjs`, `long16`, `trends/pull.mjs`, `studio.md`) | Rất cao / Thấp | Chỉ huy / Gem | `map/cong-cu/{dang-bai-youtube,long16}.md`, `map/kenh/{lo-trinh,day-chuyen-video}.md` | `python3 tools/map-lint.py map` |
| 2 | Đồng bộ `BRAND.md` lên v1.2 & xoá chữ `Be Vietnam Pro` sót trong `brand.json` | Cao / Thấp | Chỉ huy (anh duyệt) | `brand/sokinl/BRAND.md`, `brand/sokinl/brand.json` | `grep -c "Be Vietnam Pro" brand/sokinl/brand.json` (`=0`) |
| 3 | Nối 2 ghi chú mồ côi vào mục lục `00-bat-dau.md` | Cao / Rất thấp | Chỉ huy / DSH | `map/00-bat-dau.md` | `python3 tools/map-lint.py map` |
| 4 | Gắn link từ `map/` tới 5 `CARD.md`, `sokinl-core/README.md`, `HANDOVER-BIG-UPDATE-V12-DSH.md` | Trung bình / Thấp | DSH cơ khí | `map/phong-ban/*.md`, `map/cong-cu/studio-kits.md` | `python3 tools/map-lint.py map` |
| 5 | Xử lý 36 ghi chú cũ trong `.agents/state/map-stale.md` (cập nhật `cap_nhat` sau khi soát) | Cao / Trung bình | Chỉ huy + Gem | `map/**/*.md` | `node tools/map-gate.mjs stale --root .` |
| 6 | Đánh dấu "lịch sử / trước 24-11" ở đầu `sokinl-ai/PRODUCT.md` & cập nhật `sokinl-ai/README.md` (8 → 41 kit) | Trung bình / Thấp | Chỉ huy | `sokinl-ai/PRODUCT.md`, `sokinl-ai/README.md` | `head -5 sokinl-ai/PRODUCT.md` |
| 7 | Bật nhắc/kiểm đồng bộ 1 chiều `map-pull.ps1` trên PC (hoặc mở `$WS/map/` qua mạng/SMB chỉ đọc) | Trung bình / Trung bình | Anh Long | `E:\AI\Claude\tools\map-pull.ps1` | `diff -rq` Mac vs PC |
| 8 | Bổ sung bước đọc `map/` bắt buộc vào `team-tick.mjs` hoặc thẻ vai `truc-ca` khi đụng luật mới | Trung bình / Trung bình | Chỉ huy | `tools/brain/team-tick.mjs`, `.agents/roles/truc-ca/CARD.md` | `node --test tools/brain/team-tick.test.mjs` |
