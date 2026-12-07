import { describe, expect, it } from 'vitest';
import { CORE_VERSION, getCoreInfo } from './index';

describe('@page-avatar/core', () => {
  it('returns placeholder package metadata', () => {
    expect(getCoreInfo()).toEqual({
      name: '@page-avatar/core',
      version: CORE_VERSION,
      status: 'placeholder',
    });
  });
});
