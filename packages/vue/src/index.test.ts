import { describe, expect, it } from 'vitest';
import { getVueAdapterInfo, VUE_ADAPTER_VERSION } from './index';

describe('@page-avatar/vue', () => {
  it('returns placeholder Vue adapter metadata linked to core', () => {
    const info = getVueAdapterInfo();
    expect(info.packageName).toBe('@page-avatar/vue');
    expect(info.version).toBe(VUE_ADAPTER_VERSION);
    expect(info.core.name).toBe('@page-avatar/core');
  });
});
