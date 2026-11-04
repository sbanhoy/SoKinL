// Helpers for turning data/*.json asset paths into Remotion static URLs.
import {staticFile} from 'remotion';

// assets.json stores project-relative paths such as "public/images/ch1-s03.jpg".
// Remotion serves public/ at the bundle root, so strip the prefix.
export const assetUrl = (file) => {
  if (!file) return null;
  const clean = String(file).replace(/^\.?\//, '').replace(/^public\//, '');
  return staticFile(clean);
};

export const hasAssetFile = (entry) => Boolean(entry && entry.file);

// assets.json can describe a shot as a single file (old) or as files[] slots (§2.6).
export const normalizeAssets = (assetsJson) => {
  const map = new Map();
  const shots = Array.isArray(assetsJson) ? assetsJson : assetsJson?.shots ?? [];
  for (const entry of shots) {
    if (!entry || !entry.shotId) continue;
    const status = entry.status || 'ok';
    if (Array.isArray(entry.files)) {
      const bySlot = {};
      for (const f of entry.files) {
        bySlot[f.slot || 'main'] = {...f, status: f.status || status};
      }
      map.set(entry.shotId, bySlot);
    } else {
      map.set(entry.shotId, {main: {...entry, status}});
    }
  }
  return map;
};

export const pickAsset = (assetMap, shotId, slot = 'main') => {
  const slots = assetMap?.get ? assetMap.get(shotId) : assetMap?.[shotId];
  if (!slots) return null;
  const entry = slots[slot] || (slot === 'main' ? slots.main : null);
  if (!entry) return null;
  if (entry.status === 'missing' || !entry.file) return entry.status === 'missing' ? entry : null;
  return entry;
};
