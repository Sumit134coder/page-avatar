import { describe, expect, it } from 'vitest';
import {
  createDefaultMascotExpressions,
  createDefaultMascotImages,
  DEFAULT_ASSETS_MANIFEST,
  DEFAULT_MASCOT_EXPRESSIONS,
  DEFAULT_MASCOT_IMAGES,
} from './index.js';

describe('@page-avatar/assets', () => {
  it('exports default asset manifest and SVG data-URI helpers', () => {
    expect(DEFAULT_ASSETS_MANIFEST.packageName).toBe('@page-avatar/assets');
    expect(DEFAULT_ASSETS_MANIFEST.themes).toEqual(['default']);
    expect(Object.keys(DEFAULT_MASCOT_IMAGES)).toHaveLength(9);
    expect(DEFAULT_MASCOT_IMAGES.center).toContain('data:image/svg+xml');
    expect(Object.keys(DEFAULT_MASCOT_EXPRESSIONS)).toHaveLength(10);
    expect(createDefaultMascotImages('happy').center).toContain('data:image/svg+xml');
    expect(createDefaultMascotExpressions('#10b981').love?.center).toContain('data:image/svg+xml');
  });
});
