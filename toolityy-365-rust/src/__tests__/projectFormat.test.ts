import { describe, expect, it } from 'vitest';
import {
  exportSrtContent,
  parseImgProject,
  parseSrtContent,
  parseVidProject,
  serializeImgProject,
  serializeVidProject
} from '../utils/projectFormat';

describe('projectFormat (.toolityy-img & .toolityy-vid)', () => {
  it('serializes and parses .toolityy-img projects non-destructively', () => {
    const raw = serializeImgProject({
      format: 'toolityy-img',
      version: 1,
      id: 'proj_1',
      name: 'Portrait retouché',
      width: 1920,
      height: 1080,
      savedAt: '',
      activeLayerId: 'l_1',
      globalAdjustments: {
        brightness: 105, contrast: 112, saturate: 108, sepia: 0, grayscale: 0, hue: 0, invert: 0, vignette: 10, blurPx: 0
      },
      layers: [
        {
          id: 'l_1', name: 'Fond', x: 0, y: 0, visible: true, opacity: 100, blend: 'source-over',
          dataUrl: 'data:image/png;base64,AAA', maskDataUrl: 'data:image/png;base64,BBB', maskEnabled: true
        }
      ]
    });
    const parsed = parseImgProject(raw);
    expect(parsed.format).toBe('toolityy-img');
    expect(parsed.width).toBe(1920);
    expect(parsed.layers[0].maskDataUrl).toBe('data:image/png;base64,BBB');
    expect(() => parseImgProject('{"format":"bad"}')).toThrow();
    expect(() => parseImgProject('{not json')).toThrow();
  });

  it('serializes and parses .toolityy-vid projects with keyframes & chromaKey', () => {
    const raw = serializeVidProject({
      format: 'toolityy-vid',
      version: 1,
      id: 'vid_1',
      name: 'Vlog Paris',
      width: 1080,
      height: 1920,
      fps: 30,
      savedAt: '',
      playheadSec: 2.5,
      clips: [
        {
          id: 'vc_1', track: 'video1', name: 'Clip.mp4', mediaType: 'video', startSec: 0, durationSec: 6, inOffsetSec: 0,
          volume: 100, speed: 1, opacity: 100, brightness: 100, contrast: 100, saturate: 100, fadeInSec: 0.3, fadeOutSec: 0.3,
          scale: 100, xOffset: 0, yOffset: 0, transitionIn: 'zoomIn',
          chromaKey: { enabled: true, color: '#00ff00', tolerance: 45 },
          keyframes: [{ timeOffsetSec: 0, scale: 100 }, { timeOffsetSec: 3, scale: 120 }]
        }
      ]
    });
    const parsed = parseVidProject(raw);
    expect(parsed.width).toBe(1080);
    expect(parsed.clips[0].chromaKey?.enabled).toBe(true);
    expect(parsed.clips[0].keyframes?.length).toBe(2);
    expect(() => parseVidProject('{}')).toThrow();
  });

  it('parses and exports SRT subtitles cleanly', () => {
    const srt = `1\n00:00:01,000 --> 00:00:03,500\nBonjour tout le monde\n\n2\n00:00:04,000 --> 00:00:06,250\nBienvenue sur Toolityy`;
    const cues = parseSrtContent(srt);
    expect(cues).toHaveLength(2);
    expect(cues[0].startSec).toBeCloseTo(1.0);
    expect(cues[1].text).toBe('Bienvenue sur Toolityy');
    const out = exportSrtContent(cues);
    expect(out).toContain('00:00:01,000 --> 00:00:03,500');
  });
});
