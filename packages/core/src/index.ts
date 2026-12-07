export interface MascotPackageInfo {
  name: string;
  version: string;
  status: 'placeholder';
}

export const CORE_VERSION = '0.0.1';

export function getCoreInfo(): MascotPackageInfo {
  return {
    name: '@page-avatar/core',
    version: CORE_VERSION,
    status: 'placeholder',
  };
}
