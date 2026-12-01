// gu-kit · fonts.ts — nạp font khai báo trong tokens.ts (FONT_FILES). Không sửa file này khi đổi font.
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {BE_VIET_FILES, FONT_FILES} from './tokens';

const handle = delayRender('gu-kit: nạp font');
/** Xong khi mọi font của gu-kit đã vào document.fonts (manifest chờ cái này rồi mới đo hộp chữ). */
export const fontsReady: Promise<void> = Promise.all(
  // 30/11: nạp thêm Be Vietnam Pro (font của video lượt 2); không đổi font mặc định, lượt 1 không dùng tới
  [...FONT_FILES, ...BE_VIET_FILES].map((f) =>
    new FontFace(f.family, `url('${staticFile(f.file)}')`, {weight: f.weightRange, style: f.style})
      .load()
      .then((face) => {
        document.fonts.add(face);
      }),
  ),
).then(() => undefined);

fontsReady.then(() => continueRender(handle)).catch((err) => cancelRender(err));
