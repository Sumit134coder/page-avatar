import { describe, expect, it } from 'vitest';
import { CORE_VERSION, getCoreInfo } from './index.js';

describe('@page-avatar/core', () => {
  it('returns core package metadata', () => {
    expect(getCoreInfo()).toEqual({
      name: '@page-avatar/core',
      version: CORE_VERSION,
      status: 'ready',
    });
  });
});
