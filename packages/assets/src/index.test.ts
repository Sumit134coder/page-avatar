import { describe, expect, it } from 'vitest';
import { DEFAULT_ASSETS_MANIFEST } from './index';

describe('@page-avatar/assets', () => {
  it('exports placeholder asset manifest', () => {
    expect(DEFAULT_ASSETS_MANIFEST.packageName).toBe('@page-avatar/assets');
    expect(DEFAULT_ASSETS_MANIFEST.themes).toEqual([]);
  });
});
