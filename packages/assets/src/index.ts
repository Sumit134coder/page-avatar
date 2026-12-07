export interface MascotAssetManifest {
  packageName: string;
  version: string;
  themes: readonly string[];
}

export const DEFAULT_ASSETS_MANIFEST: MascotAssetManifest = {
  packageName: '@page-avatar/assets',
  version: '0.0.1',
  themes: [],
};
