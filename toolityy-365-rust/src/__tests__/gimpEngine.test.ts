import { describe, expect, it } from 'vitest';
import {
  applyAutoBackgroundRemove,
  applyBloomGlow,
  applyChromaticAberration,
  applyColorBalance,
  applyCurves,
  applyDesaturate,
  applyEdgeDetect,
  applyEmboss,
  applyGaussianBlur,
  applyHalftone,
  applyHighPass,
  applyHslByHueRange,
  applyInvert,
  applyLevels,
  applyLiquifyPush,
  applyMotionBlur,
  applyNoise,
  applyOilPaint,
  applyPixelate,
  applyPosterize,
  applyRadialBlur,
  applyShadowsHighlights,
  applySpongeAt,
  applySpotHealAt,
  applyTemperatureAndClarity,
  applyThreshold,
  applyUnsharpMask,
  computeHistogram,
  createColorSelection,
  createEllipseSelection,
  createFuzzySelection,
  createLassoSelection,
  createRectSelection,
  featherSelection,
  getSelectionBounds,
  growSelection,
  invertSelection
} from '../apps/gimpEngine';

function makeImg(w: number, h: number, fill: [number, number, number, number] = [100, 150, 200, 255]): Uint8ClampedArray {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < d.length; i += 4) {
    d[i] = fill[0];
    d[i + 1] = fill[1];
    d[i + 2] = fill[2];
    d[i + 3] = fill[3];
  }
  return d;
}

describe('gimpEngine selections', () => {
  it('creates rect, ellipse, lasso, invert and bounds accurately', () => {
    const rect = createRectSelection(10, 10, 2, 3, 4, 5);
    expect(rect.data[3 * 10 + 2]).toBe(255);
    expect(rect.data[2 * 10 + 2]).toBe(0);
    expect(getSelectionBounds(rect)).toEqual({ x: 2, y: 3, w: 4, h: 5 });

    const inv = invertSelection(rect);
    expect(inv.data[3 * 10 + 2]).toBe(0);
    expect(inv.data[0]).toBe(255);

    const ell = createEllipseSelection(20, 20, 4, 4, 12, 12);
    expect(ell.data[10 * 20 + 10]).toBe(255);
    expect(ell.data[0]).toBe(0);

    const lasso = createLassoSelection(10, 10, [
      { x: 2, y: 2 },
      { x: 8, y: 2 },
      { x: 8, y: 8 },
      { x: 2, y: 8 }
    ]);
    expect(lasso.data[5 * 10 + 5]).toBe(255);
    expect(lasso.data[0]).toBe(0);

    const feathered = featherSelection(rect, 2);
    expect(feathered.data[3 * 10 + 2]).toBeGreaterThan(0);
    expect(feathered.data[3 * 10 + 2]).toBeLessThan(255);
  });

  it('supports fuzzy wand and select-by-color', () => {
    const img = makeImg(6, 6, [10, 10, 10, 255]);
    // Set two separate bright islands
    img[(1 * 6 + 1) * 4] = 240;
    img[(4 * 6 + 4) * 4] = 240;

    const fuzzy = createFuzzySelection(img, 6, 6, 1, 1, 15);
    expect(fuzzy.data[1 * 6 + 1]).toBe(255);
    expect(fuzzy.data[4 * 6 + 4]).toBe(0);

    const byColor = createColorSelection(img, 6, 6, 240, 10, 10, 15);
    expect(byColor.data[1 * 6 + 1]).toBe(255);
    expect(byColor.data[4 * 6 + 4]).toBe(255);
    expect(byColor.data[0]).toBe(0);
  });
});

describe('gimpEngine color adjustments & filters', () => {
  it('computes histogram and applies levels, curves, balance, threshold, posterize, invert, desaturate', () => {
    const img = makeImg(4, 4, [64, 128, 192, 255]);
    const hist = computeHistogram(img);
    expect(hist.r[64]).toBe(16);
    expect(hist.g[128]).toBe(16);
    expect(hist.b[192]).toBe(16);

    const lvl = applyLevels(img, 50, 1.0, 200);
    expect(lvl[0]).toBeLessThan(64);
    expect(lvl[2]).toBeGreaterThan(192);

    const inv = applyInvert(img);
    expect(inv[0]).toBe(191);
    expect(inv[1]).toBe(127);

    const thr = applyThreshold(img, 110);
    expect(thr[0]).toBe(255);
    expect(applyThreshold(img, 120)[0]).toBe(0);

    const post = applyPosterize(img, 2);
    expect([0, 255]).toContain(post[0]);

    const desat = applyDesaturate(img, 'average');
    expect(desat[0]).toBe(desat[1]);
    expect(desat[1]).toBe(desat[2]);

    const curves = applyCurves(img, [
      { x: 0, y: 0 },
      { x: 128, y: 180 },
      { x: 255, y: 255 }
    ]);
    expect(curves[1]).toBeGreaterThan(128);

    const bal = applyColorBalance(img, [0, 0, 0], [30, -20, 10], [0, 0, 0]);
    expect(bal[0]).toBeGreaterThan(64);
    expect(bal[1]).toBeLessThan(128);
  });

  it('respects selection mask on filters (blur, sharpen, emboss, edge, pixelate, noise)', () => {
    const img = makeImg(8, 8, [40, 80, 120, 255]);
    img[(4 * 8 + 4) * 4] = 250;
    const mask = createRectSelection(8, 8, 3, 3, 3, 3);

    const blurred = applyGaussianBlur(img, 8, 8, 2, mask);
    expect(blurred[0]).toBe(40); // outside selection untouched
    expect(blurred[(4 * 8 + 4) * 4]).toBeLessThan(250);

    const sharp = applyUnsharpMask(img, 8, 8, 1.2, 1, mask);
    expect(sharp[0]).toBe(40);

    const emboss = applyEmboss(img, 8, 8, mask);
    expect(emboss[0]).toBe(40);

    const edges = applyEdgeDetect(img, 8, 8, mask);
    expect(edges[0]).toBe(40);

    const pix = applyPixelate(img, 8, 8, 4, mask);
    expect(pix[0]).toBe(40);

    const noisy = applyNoise(img, 30, true, mask);
    expect(noisy[0]).toBe(40);
  });

  it('supports Photoshop-grade HSL per hue, Raw temp/clarity, Shadows/Highlights, Spot Heal, Motion Blur & Chromatic Aberration', () => {
    const redImg = makeImg(10, 10, [220, 40, 40, 255]);
    const hslBlue = applyHslByHueRange(redImg, 0, -80, 0, 'blue');
    expect(hslBlue[0]).toBe(220); // Red untouched when targeting blue
    const hslRed = applyHslByHueRange(redImg, 60, 0, 0, 'red');
    expect(hslRed[1]).toBeGreaterThan(100); // Shifted toward yellow

    const warm = applyTemperatureAndClarity(makeImg(10, 10, [100, 100, 100, 255]), 10, 10, 25, 10, 15);
    expect(warm[0]).toBeGreaterThan(warm[2]);

    const darkImg = makeImg(8, 8, [30, 30, 30, 255]);
    const shd = applyShadowsHighlights(darkImg, 40, 0);
    expect(shd[0]).toBeGreaterThan(30);

    // Spot heal a white defect in the middle of a dark image
    darkImg[(4 * 8 + 4) * 4] = 250;
    darkImg[(4 * 8 + 4) * 4 + 1] = 250;
    darkImg[(4 * 8 + 4) * 4 + 2] = 250;
    const healed = applySpotHealAt(darkImg, 8, 8, 4, 4, 2);
    expect(healed[(4 * 8 + 4) * 4]).toBeLessThan(150);

    const mb = applyMotionBlur(darkImg, 8, 8, 4, 0);
    expect(mb[(4 * 8 + 4) * 4]).toBeLessThan(250);

    const ca = applyChromaticAberration(darkImg, 8, 8, 2);
    expect(ca.length).toBe(darkImg.length);
  });

  it('supports Auto Background Remove, Liquify, Sponge, Oil, Halftone, Bloom, HighPass, RadialBlur & GrowSelection', () => {
    // 10x10 green background with red center block
    const scene = makeImg(10, 10, [10, 220, 20, 255]);
    for (let y = 3; y <= 6; y++) {
      for (let x = 3; x <= 6; x++) {
        const i = (y * 10 + x) * 4;
        scene[i] = 220; scene[i + 1] = 20; scene[i + 2] = 20;
      }
    }
    const cutout = applyAutoBackgroundRemove(scene, 10, 10, 35);
    expect(cutout[3]).toBe(0); // corner transparent
    expect(cutout[(5 * 10 + 5) * 4 + 3]).toBe(255); // center subject preserved

    const liq = applyLiquifyPush(scene, 10, 10, 2, 5, 5, 5, 3, 0.8);
    expect(liq.length).toBe(scene.length);

    const sponge = applySpongeAt(scene, 10, 10, 5, 5, 2, false);
    expect(sponge[(5 * 10 + 5) * 4]).toBeLessThan(220);

    expect(applyRadialBlur(scene, 10, 10, 5).length).toBe(scene.length);
    expect(applyOilPaint(scene, 10, 10, 2).length).toBe(scene.length);
    expect(applyHalftone(scene, 10, 10, 4).length).toBe(scene.length);
    expect(applyBloomGlow(scene, 10, 10, 0.5).length).toBe(scene.length);
    expect(applyHighPass(scene, 10, 10, 2).length).toBe(scene.length);

    const sel = createRectSelection(10, 10, 4, 4, 2, 2);
    const grown = growSelection(sel, 1);
    expect(grown.data[3 * 10 + 4]).toBe(255);
  });
});
