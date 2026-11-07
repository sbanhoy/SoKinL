# Design ngắn: đóng nốt 3 lỗ hổng Big Update v12

- Ngày 2026-11-07 · Người làm: DSH · Chat: `session-7ba3266e`
- Bối cảnh: audit ngày 07/11 phát hiện HM#1 mới phủ 20/41 kit, tool CSS không idempotent, báo cáo JSON sai gốc.

## Ý định và vì sao

Anh Long chốt v12 phải đạt: người dùng đổi Style trong FrameJam là **màu video đổi thật**, không còn kit nào giữ palette cố định. Hiện 10 kit đời mới đặt biến riêng (`--wc-*`, `--doc-*`, `--nr-*`…) nên đổi Style không có tác dụng. Đồng thời tool `kit-css-vars.mjs` bọc hai lớp `var()` khi chạy lại, và `docs/KIT-CSS-VARS-REPORT.json` không phải bằng chứng của lần chạy thật.

## Mục tiêu

1. Tool chạy lại không sinh thêm lớp `var()`, sinh lại report đúng gốc `kits/`.
2. 10 kit mới đọc `--paper/--ink/--accent` qua khai báo gốc của chúng.
3. Có token `--surface/--card` để Style tối không còn khối nền trắng.

## Không làm (non-goals)

- Không đổi cấu trúc project, không đổi API, không đổi danh mục 41 kit.
- Không đổi màu bão hoà (lemon/lime/gold) trong kit: giữ nguyên có chủ ý như báo cáo cũ.
- Không sửa CSS của các project đã render trong `out/`, chỉ sửa template kit.

## Ràng buộc

- Fallback luôn là mã màu gốc, nên khi chưa chọn Style video giữ nguyên 100% màu cũ.
- Mọi thay đổi phải idempotent: chạy lại lần 2 phải ra 0 thay đổi.
- Chỉ sửa giá trị khai báo, không đụng selector, `#id`, `url(#grad)`, comment.
- `--surface` chỉ nhận `#fff/#ffffff/white` ở `background/background-color`, không đụng overlay.

## Cách đã chọn

| Việc | Cách | Lý do |
|---|---|---|
| A. Idempotent | Bỏ qua mọi hex nằm trong fallback của một `var(...)`. Chỉ có một cách đúng | Không thể lồng thêm; an toàn cho mọi file đã đổi |
| B. 10 kit | Sửa **khai báo gốc** của kit thành `var(--paper, #gốc)` theo bảng map tường minh | Tĩnh, thấy trong diff, không phụ thuộc bridge lúc chạy |
| C. Surface | Thêm `--surface/--surface-2/--card` trong `framejam-style.css`, đổi `background: #fff` thành `var(--surface, #fff)` | Có nền card theo Style; dry-run in diff để soi trước khi ghi |
| D. Push main | Làm cuối, sau A-C | Main nhận luôn bản sửa |

Bảng map B (mỗi kit 2-3 biến, chốt sau khi đọc từng file):

```
kit-woodcut-film  --wc-paper→paper  --wc-ink→ink
kit-documentary   --doc-paper→paper --doc-bg→paper --doc-ink→ink
kit-news-reel     --nr-bg→paper     --nr-fg→ink     --nr-accent→accent
kit-math-formula  --mf-bg→paper     --mf-ink→ink
kit-science-paper --mf-bg→paper     --mf-ink→ink
kit-paper-collage --pc-paper→paper  --pc-ink→ink
kit-cinematic-explain --ce-bg→paper --ce-fg→ink     --ce-accent→accent
kit-animated-lecture  --lec-paper→paper --lec-board→paper
kit-stickman-meme --sm-paper→paper  --sm-ink→ink    --sm-accent→accent
kit-niche-explainer   --ne-bg→paper --ne-ink→ink
```

## Còn để builder quyết

- Tỉ lệ `color-mix` cho `--surface` (mặc định: 92% paper + 8% ink).
- Kit nào có biến thứ 3 không map được rõ nghĩa (ví dụ `--mf-dim`, `--ne-dim`) thì để nguyên.

## Nghiệm thu

- Chạy tool `--report` lần 2 trên `kits/` → **0 tệp cần đổi**.
- `docs/KIT-CSS-VARS-REPORT.json` có `root` = `.../Content Creater/kits`, `totals.files ≈ 297`.
- 41/41 kit đã đăng ký có ít nhất một biến đọc `var(--paper|--ink|--accent)`.
- Đổi Style tối trên 1 kit mới (woodcut-film) → nền `#paper` đổi màu trong CSS resolve.
- `git diff` chỉ chạm CSS kit + tool + bridge; không chạm media.
