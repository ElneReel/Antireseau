import type { ClipKeyframe, TransitionKind, VideoMaskKind, VideoVfxKind } from '../utils/projectFormat';

export interface VideoLutPreset {
  id: string;
  label: string;
  filterCss: string;
}

export const VIDEO_LUTS: VideoLutPreset[] = [
  { id: 'none', label: 'Original', filterCss: '' },
  { id: 'cinema', label: 'Cinéma Teal & Orange', filterCss: 'contrast(118%) saturate(112%) sepia(14%) hue-rotate(-6deg)' },
  { id: 'vlog', label: 'Vlog Lumineux', filterCss: 'brightness(108%) contrast(106%) saturate(124%)' },
  { id: 'vintage', label: 'Vintage 90s', filterCss: 'brightness(104%) contrast(92%) sepia(32%) saturate(85%)' },
  { id: 'noir', label: 'Film Noir N&B', filterCss: 'grayscale(100%) contrast(135%) brightness(102%)' },
  { id: 'cyber', label: 'Cyberpunk Néon', filterCss: 'contrast(126%) saturate(155%) hue-rotate(18deg)' },
  { id: 'warm', label: 'Coucher de soleil', filterCss: 'sepia(24%) saturate(132%) brightness(105%)' },
  { id: 'cold', label: 'Nordique Glacé', filterCss: 'saturate(88%) hue-rotate(15deg) brightness(103%) contrast(110%)' }
];

export interface InterpolatedTransform {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Interpolation douce (Ease In-Out) des images clés (Keyframes) sur un clip vidéo.
 */
export function evaluateKeyframes(
  keyframes: ClipKeyframe[] | undefined,
  localTimeSec: number,
  defaults: InterpolatedTransform
): InterpolatedTransform {
  if (!keyframes || keyframes.length === 0) return defaults;
  const sorted = [...keyframes].sort((a, b) => a.timeOffsetSec - b.timeOffsetSec);
  if (localTimeSec <= sorted[0].timeOffsetSec) {
    const k = sorted[0];
    return {
      x: k.x ?? defaults.x,
      y: k.y ?? defaults.y,
      scale: k.scale ?? defaults.scale,
      rotation: k.rotation ?? defaults.rotation,
      opacity: k.opacity ?? defaults.opacity
    };
  }
  const last = sorted[sorted.length - 1];
  if (localTimeSec >= last.timeOffsetSec) {
    return {
      x: last.x ?? defaults.x,
      y: last.y ?? defaults.y,
      scale: last.scale ?? defaults.scale,
      rotation: last.rotation ?? defaults.rotation,
      opacity: last.opacity ?? defaults.opacity
    };
  }
  let idx = 0;
  while (idx < sorted.length - 1 && localTimeSec > sorted[idx + 1].timeOffsetSec) idx++;
  const k0 = sorted[idx], k1 = sorted[idx + 1];
  const rawT = (localTimeSec - k0.timeOffsetSec) / Math.max(0.0001, k1.timeOffsetSec - k0.timeOffsetSec);
  // Smoothstep cubic easing
  const t = rawT * rawT * (3 - 2 * rawT);
  return {
    x: lerp(k0.x ?? defaults.x, k1.x ?? defaults.x, t),
    y: lerp(k0.y ?? defaults.y, k1.y ?? defaults.y, t),
    scale: lerp(k0.scale ?? defaults.scale, k1.scale ?? defaults.scale, t),
    rotation: lerp(k0.rotation ?? defaults.rotation, k1.rotation ?? defaults.rotation, t),
    opacity: lerp(k0.opacity ?? defaults.opacity, k1.opacity ?? defaults.opacity, t)
  };
}

/**
 * Paramètres visuels d'une transition d'entrée (0 = tout début, 1 = fin de transition).
 */
export interface TransitionFrameState {
  alphaMul: number;
  offsetX: number;
  offsetY: number;
  scaleMul: number;
  flashAlpha: number;
  wipeProgress: number;
  glitchShift: number;
}

export function computeTransitionState(
  kind: TransitionKind | undefined,
  localTimeSec: number,
  transitionDurSec: number,
  canvasW: number
): TransitionFrameState {
  const base: TransitionFrameState = {
    alphaMul: 1, offsetX: 0, offsetY: 0, scaleMul: 1, flashAlpha: 0, wipeProgress: 1, glitchShift: 0
  };
  if (!kind || kind === 'none' || transitionDurSec <= 0 || localTimeSec >= transitionDurSec) return base;
  const p = Math.max(0, Math.min(1, localTimeSec / transitionDurSec));
  const ease = 1 - Math.pow(1 - p, 3);
  switch (kind) {
    case 'crossfade':
      return { ...base, alphaMul: ease };
    case 'fadeBlack':
      return { ...base, alphaMul: p < 0.5 ? 0 : (p - 0.5) * 2 };
    case 'slideLeft':
      return { ...base, offsetX: (1 - ease) * canvasW };
    case 'slideRight':
      return { ...base, offsetX: -(1 - ease) * canvasW };
    case 'zoomIn':
      return { ...base, scaleMul: 0.45 + 0.55 * ease, alphaMul: Math.min(1, p * 1.4) };
    case 'wipeRight':
      return { ...base, wipeProgress: ease };
    case 'flash':
      return { ...base, flashAlpha: Math.sin(p * Math.PI) * 0.85 };
    case 'glitch':
      return { ...base, glitchShift: Math.round((1 - ease) * 28 * Math.sin(p * 30)) };
    default:
      return base;
  }
}

/**
 * Chroma Key (suppression fond vert / fond bleu) temps réel sur un buffer ImageData.
 */
export function applyChromaKeyBuffer(
  data: Uint8ClampedArray,
  keyHex: string,
  tolerance: number
): void {
  const clean = keyHex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  const kr = (n >> 16) & 255, kg = (n >> 8) & 255, kb = n & 255;
  const maxDist = Math.max(15, tolerance * 2.6);
  const feather = maxDist * 1.25;
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const dist = Math.hypot(r - kr, g - kg, b - kb);
    if (dist < maxDist) {
      data[i + 3] = 0;
    } else if (dist < feather) {
      const ratio = (dist - maxDist) / (feather - maxDist);
      data[i + 3] = Math.round(data[i + 3] * ratio);
    }
  }
}

export function applyVideoMaskClip(
  ctx: CanvasRenderingContext2D,
  maskKind: VideoMaskKind | undefined,
  dw: number,
  dh: number
): void {
  if (!maskKind || maskKind === 'none') return;
  ctx.beginPath();
  if (maskKind === 'circle') {
    ctx.arc(0, 0, Math.min(dw, dh) / 2, 0, Math.PI * 2);
  } else if (maskKind === 'rounded') {
    const rad = Math.min(dw, dh) * 0.1;
    ctx.roundRect(-dw / 2, -dh / 2, dw, dh, rad);
  } else if (maskKind === 'splitLeft') {
    ctx.rect(-dw / 2, -dh / 2, dw / 2, dh);
  } else if (maskKind === 'splitRight') {
    ctx.rect(0, -dh / 2, dw / 2, dh);
  } else if (maskKind === 'splitTop') {
    ctx.rect(-dw / 2, -dh / 2, dw, dh / 2);
  } else if (maskKind === 'splitBottom') {
    ctx.rect(-dw / 2, 0, dw, dh / 2);
  }
  ctx.clip();
}

export function computeVfxFrame(
  vfxKind: VideoVfxKind | undefined,
  globalTimeSec: number
): { dx: number; dy: number; scaleMul: number; scanlines: boolean; cineBars: boolean; glitchShift: number } {
  const base = { dx: 0, dy: 0, scaleMul: 1, scanlines: false, cineBars: false, glitchShift: 0 };
  if (!vfxKind || vfxKind === 'none') return base;
  if (vfxKind === 'shake') {
    return {
      ...base,
      dx: Math.round(Math.sin(globalTimeSec * 29) * 10),
      dy: Math.round(Math.cos(globalTimeSec * 37) * 7),
      scaleMul: 1.05
    };
  }
  if (vfxKind === 'pulse') {
    const beat = Math.pow(Math.abs(Math.sin(globalTimeSec * Math.PI * 2)), 6);
    return { ...base, scaleMul: 1 + beat * 0.08 };
  }
  if (vfxKind === 'vhs') {
    return { ...base, scanlines: true, dx: Math.round(Math.sin(globalTimeSec * 14) * 2) };
  }
  if (vfxKind === 'cineBars') {
    return { ...base, cineBars: true };
  }
  if (vfxKind === 'glitchLoop') {
    const spike = Math.sin(globalTimeSec * 19) > 0.78;
    return { ...base, glitchShift: spike ? Math.round(Math.sin(globalTimeSec * 83) * 18) : 0 };
  }
  return base;
}

export function detectBeatsFromPeaks(peaks: number[], durationSec: number): number[] {
  if (!peaks.length || durationSec <= 0) return [];
  const avg = peaks.reduce((a, b) => a + b, 0) / peaks.length;
  const threshold = Math.max(0.25, avg * 1.38);
  const beats: number[] = [];
  let lastBeat = -1;
  for (let i = 1; i < peaks.length - 1; i++) {
    if (peaks[i] > threshold && peaks[i] >= peaks[i - 1] && peaks[i] >= peaks[i + 1]) {
      const t = (i / peaks.length) * durationSec;
      if (t - lastBeat >= 0.32) {
        beats.push(Math.round(t * 100) / 100);
        lastBeat = t;
      }
    }
  }
  return beats;
}
