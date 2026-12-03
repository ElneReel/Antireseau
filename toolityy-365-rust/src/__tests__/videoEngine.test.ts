import { describe, expect, it } from 'vitest';
import {
  applyChromaKeyBuffer,
  computeTransitionState,
  computeVfxFrame,
  detectBeatsFromPeaks,
  evaluateKeyframes
} from '../apps/videoEngine';

describe('videoEngine', () => {
  it('interpolates keyframes smoothly', () => {
    const kfs = [
      { timeOffsetSec: 0, x: 0, scale: 100, opacity: 100 },
      { timeOffsetSec: 2, x: 200, scale: 150, opacity: 50 }
    ];
    const start = evaluateKeyframes(kfs, 0, { x: 0, y: 0, scale: 100, rotation: 0, opacity: 100 });
    expect(start.x).toBe(0);
    expect(start.scale).toBe(100);

    const mid = evaluateKeyframes(kfs, 1, { x: 0, y: 0, scale: 100, rotation: 0, opacity: 100 });
    expect(mid.x).toBeCloseTo(100, 1);
    expect(mid.scale).toBeCloseTo(125, 1);
    expect(mid.opacity).toBeCloseTo(75, 1);
  });

  it('computes transitions correctly', () => {
    const tr = computeTransitionState('slideLeft', 0, 1.0, 1280);
    expect(tr.offsetX).toBeCloseTo(1280);
    const done = computeTransitionState('slideLeft', 1.2, 1.0, 1280);
    expect(done.offsetX).toBe(0);
    const flash = computeTransitionState('flash', 0.5, 1.0, 1280);
    expect(flash.flashAlpha).toBeGreaterThan(0.5);
  });

  it('keys out matching green pixels while preserving subjects', () => {
    const buf = new Uint8ClampedArray([
      0, 255, 0, 255,   // pure green -> alpha 0
      200, 40, 40, 255  // red subject -> alpha 255
    ]);
    applyChromaKeyBuffer(buf, '#00ff00', 40);
    expect(buf[3]).toBe(0);
    expect(buf[7]).toBe(255);
  });

  it('computes VFX frame and extracts musical beat markers from waveform peaks', () => {
    const shake = computeVfxFrame('shake', 0.4);
    expect(shake.scaleMul).toBeGreaterThan(1);
    const vhs = computeVfxFrame('vhs', 1.2);
    expect(vhs.scanlines).toBe(true);

    const peaks = [0.1, 0.9, 0.1, 0.1, 0.85, 0.1, 0.1, 0.92, 0.1];
    const beats = detectBeatsFromPeaks(peaks, 4.5);
    expect(beats.length).toBeGreaterThanOrEqual(2);
  });
});
