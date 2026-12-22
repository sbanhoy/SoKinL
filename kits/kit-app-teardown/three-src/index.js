// Lối vào: window.Teardown3D.create({canvas, look, board, timing, ratio}) → {draw(t), anchors() px, illustrative}.
import {beats, ease, out} from './film.js';
import {buildDevice} from './device.js';
import {buildHddFilm} from './hdd-film.js';
import {labelTexture, materials} from './geo.js';
import {isHdd, kindOf, guess} from './kinds.js';
import {createStage} from './stage.js';

export function create({canvas, look, board, timing, ratio = 1, factLines = []}) {
  const scenes = board.scenes || [];
  const pick = (type) => scenes.find((s) => s.type === type) || {};
  const name = pick('at-hero').name || board.meta?.device || '';
  const layers = (pick('at-exploded').layers || []).slice(0, 6);
  const cuts = pick('at-detail').cuts || [];
  const T = beats(timing, scenes);
  const label = labelTexture(look, name, factLines);
  const hdd = isHdd(name, layers);
  const film = hdd ? buildHddFilm({look, layers, cuts, T, label}) : buildDevice({look, M: materials(look), name, layers, cuts, T, label});
  const stage = createStage({canvas, machine: film.root, look, noAO: film.noAO});
  stage.resize(1080, 1920, ratio);
  let inked = false;
  // paint=false: chỉ tính vị trí (nhãn vẫn đúng chỗ), không tô 3D
  const draw = (t, shown = true, paint = true) => {
    if (!inked && document.fonts.check('700 40px "Be Vietnam Pro"', 'Ổ')) { // font nạp xong thì in lại nhãn dán
      label.draw();
      inked = true;
    }
    film.pose(t);
    film.root.visible = shown;
    stage.setCam(film.camera(t));
    if (paint) stage.render();
  };
  return {draw, anchors: () => film.anchors().map((p) => stage.project(...p)), illustrative: film.illustrative, kinds: film.kinds, hdd, beats: T, ease, out};
}
export {guess, isHdd, kindOf};
