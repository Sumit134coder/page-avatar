export interface PreloadResult {
  url: string;
  ok: boolean;
}

/** Preloads image URLs in browser environments and reports per-URL failures. */
export function preloadImages(
  urls: readonly string[],
  onError?: (error: Error) => void,
): Promise<PreloadResult[]> {
  if (typeof Image === 'undefined') {
    return Promise.resolve(urls.map((url) => ({ url, ok: true })));
  }

  const uniqueUrls = [...new Set(urls)];
  return Promise.all(
    uniqueUrls.map(
      (url) =>
        new Promise<PreloadResult>((resolve) => {
          if (!url) {
            onError?.(new Error('Mascot image URL is empty'));
            resolve({ url, ok: false });
            return;
          }
          const img = new Image();
          img.onload = () => resolve({ url, ok: true });
          img.onerror = () => {
            onError?.(new Error(`Failed to load mascot image: ${url}`));
            resolve({ url, ok: false });
          };
          img.src = url;
        }),
    ),
  );
}
