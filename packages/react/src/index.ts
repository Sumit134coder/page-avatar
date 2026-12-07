import { getCoreInfo, type MascotPackageInfo } from '@page-avatar/core';

export const REACT_ADAPTER_VERSION = '0.0.1';

export interface ReactAdapterInfo {
  packageName: string;
  version: string;
  core: MascotPackageInfo;
}

export function getReactAdapterInfo(): ReactAdapterInfo {
  return {
    packageName: '@page-avatar/react',
    version: REACT_ADAPTER_VERSION,
    core: getCoreInfo(),
  };
}
