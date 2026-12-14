# Task: Bộ thương hiệu SoKinL Studio (bản 1)

<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=45
risk=low
approved_by=anh Long ("Duyệt, làm đi" — chat 14/11/2026, brief thương hiệu do Claude viết)
approved_at=2026-11-14T18:20+07:00
resource=light
subagents=no
write_scope=brand/sokinl/**
write_scope=.agents/runs/brand-sokinl/**
qc=/Users/luongthanhvanlong/VScode/Content\ Creater/.venv-vfx/bin/python /Users/luongthanhvanlong/claude-bridge/checks/check-brand.py brand/sokinl
-->

## Mục tiêu
Một bộ thương hiệu MÁY ĐỌC ĐƯỢC cho mọi video SoKinL (engine footage, kit HyperFrames) + 1 bảng xem cho anh. Logo gốc: `brand/sokinl/logo-goc.webp` (1536×1024, nền trắng, raster).

## 1. `brand/sokinl/brand.json`
```jsonc
{
  "name": "SoKinL Studio", "tagline": "Create • Automate • Inspire",
  "colors": {            // ĐO TỪ LOGO bằng máy — giữ đúng mã
    "blue":   "#003DD8",  // xanh chính
    "sky":    "#0295FC",  // xanh sáng, quầng sáng
    "violet": "#7328F8",  // cuối gradient
    "spark":  "#FC9A10",  // cam — ĐIỂM NHẤN DUY NHẤT (chữ đang nói, CTA, khoanh)
    "navy":   "#001E8B",  // chữ trên nền sáng
    "slate":  "#6A7B90",  // chữ phụ
    "ink":    "#…",       // nền tối (tự chọn, navy rất đậm, hợp với blue)
    "paper":  "#…"        // nền sáng (trắng hơi xanh)
  },
  "gradient": ["#0295FC", "#003DD8", "#7328F8"],
  "fonts": {
    "display": {"family": "Be Vietnam Pro", "weight": 800, "file": "fonts/…", "license_file": "fonts/OFL-BeVietnamPro.txt"},
    "body":    {"family": "Be Vietnam Pro", "weight": 500, "file": "fonts/…", "license_file": "fonts/OFL-BeVietnamPro.txt"},
    "condensed": {"family": "…", "file": "…", "license_file": "…", "note": "chữ in hoa hẹp cho chữ to/sau đầu; CHỈ dùng nếu đủ dấu tiếng Việt"}
  },
  "themes": {   // cảnh nói về sản phẩm mang tông của hãng; phụ đề + PiP vẫn màu SoKinL
    "claude":   {"bg": "#…", "fg": "#…", "accent": "#…", "source": "https://… (trang/ảnh chính thức đã đo)"},
    "deepseek": {"bg": "#…", "fg": "#…", "accent": "#…", "source": "https://…"}
  },
  "motion": {
    "ease_out": "cubic-bezier(0.16, 1, 0.3, 1)", "ease_in": "cubic-bezier(0.7, 0, 0.84, 0)",
    "enter_frames": 14, "exit_frames": 8, "stagger_frames": 2, "punch_in_max": 1.03,
    "text_enter": "blur 12→0 px + scale 1.08→1 + y 24→0, stagger từng chữ",
    "transition": "pixel wipe: các ô vuông xanh (motif từ logo) quét chéo 12–16 khung; KHÔNG chớp trắng",
    "glow": "chữ nhấn = lõi trắng + quầng sky #0295FC nhiều lớp (blur 8/24/48); nhấn mạnh nhất dùng quầng spark",
    "grade": "da ấm nhẹ; nền sau người (dùng matte) tối còn ~0.7 + blur 6 px; vignette 0.3; grain 0.05",
    "captions": "Be Vietnam Pro 800, hiện từng chữ, chữ đang nói tô spark + scale 1.06, viền tối mảnh; y 1290–1420",
    "safe": "không đặt chữ ở y < 170 (thanh TikTok) và x > 930 khi y > 900 (cột nút)"
  },
  "motif": "4 ô vuông pixel xanh của logo: dùng làm chuyển cảnh, gạch đầu dòng, hạt trang trí; KHÔNG dùng hình trang trí lạ ngoài motif này"
}
```
Chú thích `//` chỉ để giải thích — file thật phải là JSON hợp lệ (bỏ chú thích).

## 2. Font
- Tải **Be Vietnam Pro** (ExtraBold 800, Medium 500) từ nguồn chính thức (Google Fonts / repo GitHub của font), kèm file giấy phép OFL → `brand/sokinl/fonts/`.
- Chọn 1 font in hoa hẹp (Anton hoặc tương đương OFL) → chỉ giữ nếu đủ dấu tiếng Việt (kiểm bằng fontTools; cài `fontTools` vào `.venv-vfx` bằng pip nếu thiếu). Không đạt thì bỏ, ghi lý do.

## 3. Logo
- `logo-full.png`: logo đầy đủ, nền trắng → trong suốt (tách bằng ngưỡng + viền mềm, giữ bóng mờ dưới chữ S nhẹ hoặc bỏ), ≥ 1600 px ngang.
- `logo-icon.png`: chỉ biểu tượng chữ S + 4 ô pixel, vuông, nền trong suốt, ≥ 512 px. Dùng làm watermark.
- `logo-icon-white.png`: bản một màu trắng (cho nền tối).
- KHÔNG vẽ lại/chế logo. Bản vector để sau (ghi trong BRAND.md là việc còn lại).

## 4. Màu theme hãng
Đo bằng máy từ tài sản chính thức (đã có ở `work/2026-11-14-f0-footage/v3/assets/`: logo Claude, logo DeepSeek, ảnh trang giá) hoặc CSS trang chính thức. Ghi URL nguồn. Claude: tông kem + cam đất; DeepSeek: xanh dương + trắng. Chữ trên nền theme phải đủ tương phản (≥ 4.5:1).

## 5. `brand-sheet.png` (≥ 1600 px ngang) + `BRAND.md`
Bảng xem cho anh: logo đầy đủ + icon (trên nền sáng và tối), ô màu kèm mã, mẫu chữ tiếng Việt ("Tiết kiệm token với Claude Code & DeepSeek"), mẫu phụ đề (chữ đang nói màu spark), mẫu thẻ theme Claude và DeepSeek, mẫu chuyển cảnh pixel (3 khung). Dựng bằng HTML + Chrome headless rồi chụp. BRAND.md: cách dùng ngắn gọn + việc còn lại.

## 6. Tự soi
Mở `brand/sokinl/brand-sheet.png` (đường dẫn tuyệt đối) và soi: dấu tiếng Việt hiện đúng, logo không răng cưa/viền trắng, màu đúng. Sửa tối đa 2 vòng. Ghi nhận xét vào `.agents/runs/brand-sokinl/RESULT.md`.

## Luật
Không sửa `logo-goc.webp`. Không sửa `~/.claude/skills/**`, `tools/vfx/*`. Chỉ ghi trong `brand/sokinl/`.
