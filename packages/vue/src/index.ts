import { getCoreInfo, type MascotPackageInfo } from '@page-avatar/core';

export const VUE_ADAPTER_VERSION = '0.0.1';

export interface VueAdapterInfo {
  packageName: string;
  version: string;
  core: MascotPackageInfo;
}

export function getVueAdapterInfo(): VueAdapterInfo {
  return {
    packageName: '@page-avatar/vue',
    version: VUE_ADAPTER_VERSION,
    core: getCoreInfo(),
  };
}
