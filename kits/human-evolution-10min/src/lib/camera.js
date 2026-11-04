// Camera grammar for Ken Burns moves (Discovery-style slow push/pull/pan/tilt).
// Shot.camera values come from data/script.json; unknown values fall back to a slow push-in.
import {Easing, interpolate} from 'remotion';

// Values are fractions of the frame: scale is dimensionless, x/y are % of width/height.
const PRESETS = {
  'push-in': {scale: [1.015, 1.1], x: [0, 0], y: [0, 0]},
  'pull-out': {scale: [1.1, 1.015], x: [0, 0], y: [0, 0]},
  'pan-left': {scale: [1.1, 1.1], x: [0.03, -0.03], y: [0, 0]},
  'pan-right': {scale: [1.1, 1.1], x: [-0.03, 0.03], y: [0, 0]},
  'tilt-up': {scale: [1.09, 1.09], x: [0, 0], y: [0.026, -0.026]},
  'tilt-down': {scale: [1.09, 1.09], x: [0, 0], y: [-0.026, 0.026]},
  'push-in-diagonal': {scale: [1.02, 1.12], x: [-0.012, 0.016], y: [0.012, -0.014]},
  'pull-out-drift': {scale: [1.12, 1.02], x: [0.012, -0.012], y: [-0.008, 0.008]},
};

const ALIASES = {
  in: 'push-in',
  'zoom-in': 'push-in',
  pushin: 'push-in',
  'push in': 'push-in',
  out: 'pull-out',
  'zoom-out': 'pull-out',
  pullout: 'pull-out',
  'pan left': 'pan-left',
  'pan right': 'pan-right',
  'tilt up': 'tilt-up',
  'tilt down': 'tilt-down',
  'pan': 'pan-left',
  'drift': 'pan-right',
};

const CAMERA_EASE = Easing.bezier(0.37, 0, 0.63, 1); // easeInOutSine — no whip pans

export const resolveCameraPreset = (camera) => {
  const key = String(camera || 'push-in').trim().toLowerCase();
  return PRESETS[key] || PRESETS[ALIASES[key]] || PRESETS['push-in'];
};

/**
 * Returns inline transform styles for the current frame of a Ken Burns shot.
 * transform-origin is the shot.focus point (default centre).
 */
export const getCameraTransform = ({
  camera,
  focus,
  frame,
  durationFrames,
  width,
  height,
}) => {
  const preset = resolveCameraPreset(camera);
  const progress = interpolate(frame, [0, Math.max(1, durationFrames - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: CAMERA_EASE,
  });
  const lerp = (a, b) => a + (b - a) * progress;
  const scale = lerp(preset.scale[0], preset.scale[1]);
  const tx = lerp(preset.x[0], preset.x[1]) * width;
  const ty = lerp(preset.y[0], preset.y[1]) * height;
  const [fx, fy] = Array.isArray(focus) && focus.length === 2 ? focus : [0.5, 0.5];
  return {
    transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
    transformOrigin: `${(fx * 100).toFixed(2)}% ${(fy * 100).toFixed(2)}%`,
  };
};
