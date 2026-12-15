# Task: vá dấu sao Gemini + phóng 15 ảnh Gem lên 1080x1920 (vật liệu dựng thử)
<!-- meta
mode=accept-edits
effort=high
model=
timeout_min=40
risk=R1
approved_by=anh-long-1012-co-tat-ca
resource=normal
depends_on=
subagents=no
constitution=
approved_at=2026-12-10T13:50+07:00
map_note=khong-doi: xu ly anh vat lieu dung thu
muc_tieu_cha=M2412-4X4
write_scope=work/2026-12-10-gem/hinh-nhom-thieu/da-va/**
qc=cd work/2026-12-10-gem/hinh-nhom-thieu && shasum -a 256 -c goc.sha256
qc=python3 -c "from PIL import Image;import glob;f=sorted(glob.glob('work/2026-12-10-gem/hinh-nhom-thieu/da-va/*/*.png'));assert len(f)==15,len(f);assert all(Image.open(p).size==(1080,1920) for p in f)"
qc=python3 -c "from PIL import Image;import glob,numpy as np;f=sorted(glob.glob('work/2026-12-10-gem/hinh-nhom-thieu/da-va/*/*.png'));s=[(p,float(np.asarray(Image.open(p).convert('RGB')).astype(float)[1670:1824,885:1037].std(axis=(0,1)).max())) for p in f];bad=[x for x in s if x[1]>6];assert f and not bad,bad"
-->

Hồ sơ việc: `work/2026-12-01-minimal-nang-cao/JOB.md` (bước G1). Ảnh gốc Gem sinh ở `work/2026-12-10-gem/hinh-nhom-thieu/hinh-nhom-thieu/{bieu-do,duong-minh-hoa,minh-hoa-ben}/01..05.png` (756x1344). Nghiệm thu Opus: `work/2026-12-10-gem/hinh-nhom-thieu/OPUS-NGHIEM-THU.md`. Ảnh chỉ làm vật liệu dựng thử, KHÔNG vào sổ mẫu thật.

## Việc (mỗi ảnh một bản mới trong `da-va/<nhom>/NN.png`, không sửa ảnh gốc; `goc.sha256` phải còn khớp)
1. Vá dấu sao Gemini ở vùng x 82-96 %, y 87-95 % của ảnh gốc: thay bằng màu nền cùng hàng (nền phẳng: lấy trung vị cột x 70-80 % của đúng các hàng đó, điền cả khung; nền có vân hạt thì lấy mẫu hạt cùng hàng, không để thấy ranh vá). Làm TRƯỚC khi phóng.
2. Riêng `duong-minh-hoa/02.png`: tô đen dải chữ rác ở đế hải đăng, x 80-86 %, y 30,5-32 % (màu đen đúng tông của nét hải đăng quanh đó, không để lộ hình chữ nhật).
3. Phóng lên 1080x1920 bằng Lanczos (PIL `Image.LANCZOS`), không làm sắc thêm, không đổi màu.
4. Ghép lưới 3 hàng x 5 cột `da-va/lo-hinh-da-va.jpg` (mỗi ô 216x384) để người soi nhanh; thêm `da-va/crop-truoc-sau.jpg`: góc dưới phải trước và sau của 5 ảnh nền xanh/đen (bieu-do/03, 04; duong-minh-hoa/03, 04; minh-hoa-ben/01).
5. Không gọi mạng, không cài gói, không ghi ngoài write_scope.

## Lệch spec
Ghi vào RESULT ảnh nào vá còn thấy ranh (tự soi crop) và đã xử ra sao; không báo "xong" nếu còn thấy ranh vá.

## RESULT.md (≤ 25 dòng)
status · bảng 15 ảnh (kích thước, std vùng vá) · kết quả từng qc.
