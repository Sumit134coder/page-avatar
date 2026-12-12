const UNSAFE_SCHEME_RE = /^\s*(?:javascript:|vbscript:|data:text\/html(?:[,;]|$))/i;

/**
 * Validates and sanitizes image asset URLs, blocking unsafe script/HTML schemes.
 * Returns empty string if the URL is empty or unsafe.
 */
export function sanitizeAssetUrl(url: string | undefined): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || UNSAFE_SCHEME_RE.test(trimmed)) {
    return '';
  }
  return trimmed;
}

/** Escapes characters that could break out of a CSS url("...") value. */
export function toSafeCssUrl(url: string | undefined): string {
  const safe = sanitizeAssetUrl(url);
  if (!safe) return 'none';
  const escaped = safe.replace(/["\\()\n\r]/g, (ch) => `\\${ch}`);
  return `url("${escaped}")`;
}
