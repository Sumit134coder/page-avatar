import { describe, expect, it } from 'vitest';
import { getReactAdapterInfo, REACT_ADAPTER_VERSION } from './index';

describe('@page-avatar/react', () => {
  it('returns placeholder React adapter metadata linked to core', () => {
    const info = getReactAdapterInfo();
    expect(info.packageName).toBe('@page-avatar/react');
    expect(info.version).toBe(REACT_ADAPTER_VERSION);
    expect(info.core.name).toBe('@page-avatar/core');
  });
});
