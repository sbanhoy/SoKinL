// Local fonts (all have Vietnamese glyphs). Loaded from public/fonts via staticFile.
import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

const load = (family, file, weight, style = 'normal') =>
  loadFont({
    family,
    url: staticFile(`fonts/${file}`),
    weight: String(weight),
    style,
  });

// Serif for titles / chapter cards (Playfair Display + Cormorant Garamond italics for captions)
load('Playfair Display', 'playfair-display-500.ttf', 500);
load('Playfair Display', 'playfair-display-700.ttf', 700);
load('Playfair Display', 'playfair-display-700i.ttf', 700, 'italic');
load('Cormorant Garamond', 'cormorant-garamond-500i.ttf', 500, 'italic');
load('Cormorant Garamond', 'cormorant-garamond-600i.ttf', 600, 'italic');

// Sans for UI / labels (Be Vietnam Pro) and tracked caps (Oswald)
load('Be Vietnam Pro', 'be-vietnam-pro-400.ttf', 400);
load('Be Vietnam Pro', 'be-vietnam-pro-600.ttf', 600);
load('Be Vietnam Pro', 'be-vietnam-pro-800.ttf', 800);
load('Oswald', 'oswald-600.ttf', 600);
load('Oswald', 'oswald-700.ttf', 700);
