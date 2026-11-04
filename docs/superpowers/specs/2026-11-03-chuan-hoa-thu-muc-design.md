# Chuẩn hoá thư mục workspace Content Creater — design

Ngày: 2026-11-03 · Người duyệt: anh Long · Trạng thái: ĐÃ THỰC HIỆN (commit 4467818)

## Ý định

Root đang có 97 thư mục cấp 1, 21,6 GB, trộn kit video một lần, thư viện dùng lại, lab thử nghiệm và rác. Mục tiêu: root còn dưới 30 mục, kit về một chỗ, lab về một chỗ, không làm hỏng script nào đang chạy.

## Ràng buộc

- `tools/`, `scripts/`, `sokinl-house/`, `sokinl-ai*` có path tuyệt đối và đang chạy qua launchd + dsh-web.
- 186 file còn hardcode path kiểu `Documents/VScode/Content...`; không đụng tới nhóm này trong đợt này.
- Không di chuyển thư mục mà script sống còn trỏ vào (test fixture, manifest, runtime probe).
- Mọi thay đổi phải rollback được bằng một file manifest.

## Cấu trúc đích

```
Content Creater/
  .agents/ .git/ .venv-*/          (hạ tầng)
  tools/ scripts/ docs/ data/      (hạ tầng)
  out/ tmp/ releases/ vendor/      (sinh ra, không phải source)
  content-kit/ video-kit-vn/       (kit engine + kit chuẩn)
  sokinl-house/ sokinl-ai/ sokinl-ai-flow/ sokinl-brand/   (app đang chạy)
  video-lib/ music-lib/ footage-in/                        (thư viện dùng lại)
  kits/     44 kit video một lần (đợt 1) + 10 kit (đợt 2)
  labs/     11 dự án thử nghiệm
  _trash/   (không tạo; xoá thẳng, có manifest)
```

## Đợt 1 — di chuyển 55 thư mục (0 script sống tham chiếu)

- `kits/` ← 44: ai-edit-suite-9x16, ban-kho-muc-duc-loi-960 (+2, +3), capcut-premiere-hay-ai-editor-cho (+2), chom-chom-long-khanh-45k-kg (+2), chom-chom-vuon-quang-ngai-chi, comic-hype-free-music-sfx-9x16, con-toi-noi-i-m-agree-moi, concat-danh-van-9x16, custom-faceoff-proof-10s, custom-mythfact-vpn-anonymity-9x16, d92-studio-readout, dau-lac-nguyen-chat-duoc-khep, day-la-minh-nhot-1-dop, demo-nha-vuon-chanh-mat-ong, ds-flow-saigon, ds-ong-tho-20s, gemini-4-agron-vs-claude-fable, human-evolution-10min, nha-toi-ban-* (4), ong-tho-ad, option-compare-editors-9x16, shinhan-mylife-9x16, shinhan-mylife-card, shopee-ai-1-nguoi-veo, so-sanh-suc-manh-giua-gemini, tech-brief-wifi7-9x16, video-ban-kho-muc-duc-loi, video-videoagent-brief-9x16, video-videoagent-kit-9x16, vua-xoai-nha-toi-moi-hai, xin-gioi-thieu-voi-moi-nguoi (1→6).
- `labs/` ← 11: broll-test-1030, cc-chat, custom-faceoff-styles, du-an-02, du-an-03, du-an-04, qc-lead, react-todo, softgirlnocode-clone, studio-cli, vay-kimminso.

## Đợt 2 — 10 kit bị chặn bởi cache hoặc tài liệu

con-noi-i-very-like, con-noi-today-i-m-very, con-toi-noi-i-m-agree, demo-farm-market-v2-chanh-mat-ong, explainer-ai-music-license-9x16, farm-market-v2, gioi-thieu-toi-la-kien-truc, hay-giai-thich-du-an-doanh, moi-ve-5-mau-ao-he, test6-product-promo-9x16.

Patch kèm: `tools/gsap-gate/baseline.json` (đổi 60 key `dir/file|GATE` → `kits/dir/file|GATE`, đây là cache), `tools/agentvid-icons.sh`, 3 file docs trong `sokinl-ai/`.

## Xoá

| Thư mục | Lý do | Cứu được? |
|---|---|---|
| `con-noi-i-very-like-2`, `-3` | 38/38 file giống hệt bản gốc (sha256) | không cần, bản gốc còn |
| `dsadsadsadsad` | 6,2 MB, tên gõ bậy, chỉ có trong cache gate | không |

## Giữ tại root (có lý do cụ thể)

`du-an-01` (fixture `tools/auto-edit/tests/test_qc.py`), `concepts` (manifest `tools/kit-gifs/build.sh`), `hypit-lab` (`tools/hypit/runtime-probe.sh`), `footage-in` (`tools/vfx/auto_effects.py`), `agentvid-kits-2026-10` (34 ref trong `tools/blender-turntable.sh`), `flow-projects` (`sokinl-ai-flow/app/planner.mjs`), `reelcrew-ref` (ví dụ trong `measure-motion.py`), `big-canvas-sample-9x16`, `kit-life-problem-9x16`, `option-compare-music-sources-9x16`, `footage-bum-danh-van-9x16` (đợt sau, khi sửa tài liệu).

## Cách làm

1. `git commit` checkpoint trước khi động vào gì.
2. Script Python ghi manifest `_move-manifest-2026-11-03.json` (`{from,to}`), `os.rename` từng mục (không copy 21 GB), cập nhật `baseline.json`.
3. Patch ref bằng `sed` có kiểm soát trên đúng 4 file ở đợt 2.
4. Verify: `grep -rl` path cũ trong `tools/ scripts/ sokinl-*/ .agents/bin` phải về 0; `ls` root đếm mục; `git status`; 3 health check (launchd house 302, `gem-task health`, dsh-web 401).
5. Commit kết quả, kèm báo cáo số liệu thật.

## Rollback

`python3 tools/_rollback-move.py` đọc manifest, `os.rename` ngược, `git checkout` 4 file đã patch. Không xoá dữ liệu nào ngoài 3 mục ở bảng trên.

## Ngoài phạm vi

Đổi tên `Content Creater` → `Content Creator` (phá 186 ref + symlink + plist), sửa path tuyệt đối cũ trong tài liệu lịch sử, gộp các bản gần trùng (giữ nguyên từng bản trong `kits/`).
