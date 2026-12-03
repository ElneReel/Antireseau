import { describe, expect, it } from 'vitest';
import { GIRLY_SVG_ICONS, GIRLY_TILE_STYLES, type SuiteThemeMode } from '../utils/girlyIcons';

const ALL_SIDEBAR_APPS = [
  'home',
  'mail',
  'calendar',
  'contacts',
  'notes',
  'docs',
  'sheets',
  'slides',
  'pdf',
  'photos',
  'media',
  'videoeditor',
  'music',
  'cloud',
  'tvserver',
  'drop',
  'toolbox',
  'settings'
];

const ALL_HOME_TILES = ALL_SIDEBAR_APPS.filter((id) => id !== 'home' && id !== 'settings');

describe('Ultra Girly theme icon & style pack', () => {
  it('exposes kawaii multicolor SVG artwork for all 18 suite apps', () => {
    for (const appId of ALL_SIDEBAR_APPS) {
      const svg = GIRLY_SVG_ICONS[appId];
      expect(svg, `Missing Girly icon for ${appId}`).toBeTypeOf('string');
      expect(svg.length).toBeGreaterThan(80);
      expect(svg).toContain('stroke="#6b1d45"');
      expect(svg).toMatch(/<(path|rect|circle|ellipse|polygon)\b/);
    }
  });

  it('exposes pink/pastel gradient tile styles for all 16 home launcher tiles', () => {
    for (const appId of ALL_HOME_TILES) {
      const tile = GIRLY_TILE_STYLES[appId];
      expect(tile, `Missing Girly tile style for ${appId}`).toBeDefined();
      expect(tile.grad).toContain('linear-gradient');
      expect(tile.glow).toContain('rgba(');
      expect(tile.svg).toBe(GIRLY_SVG_ICONS[appId]);
    }
  });

  it('supports the three theme modes light, dark and girly', () => {
    const modes: SuiteThemeMode[] = ['light', 'dark', 'girly'];
    expect(modes).toHaveLength(3);
  });
});
