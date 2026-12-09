import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

// Font nam trong du an (public/fonts), khong cai vao he thong. Ban bien thien wght 100-900.
const FILES: [string, string][] = [
  ['Urbanist', 'fonts/Urbanist-wght.ttf'],
  ['Montserrat', 'fonts/Montserrat-wght.ttf'],
];

const handle = delayRender('nap font');
Promise.all(
  FILES.map(([family, file]) =>
    new FontFace(family, `url('${staticFile(file)}') format('truetype')`, {weight: '100 900'})
      .load()
      .then((f) => {
        document.fonts.add(f);
      }),
  ),
)
  .then(() => continueRender(handle))
  .catch((err) => cancelRender(err));
