export interface MascotAssetManifest {
  packageName: string;
  version: string;
  themes: readonly string[];
}

export const DEFAULT_ASSETS_MANIFEST: MascotAssetManifest = {
  packageName: '@page-avatar/assets',
  version: '1.0.0',
  themes: ['default'],
};

const DIRECTIONS = [
  'top-left',
  'top',
  'top-right',
  'left',
  'center',
  'right',
  'bottom-left',
  'bottom',
  'bottom-right',
] as const;

type DirectionKey = (typeof DIRECTIONS)[number];

const BUILTIN_EXPRESSIONS = [
  'neutral',
  'happy',
  'sad',
  'surprised',
  'sleepy',
  'thinking',
  'angry',
  'excited',
  'confused',
  'love',
] as const;

const PUPIL_OFFSETS: Record<DirectionKey, [number, number]> = {
  'top-left': [-10, -10],
  top: [0, -12],
  'top-right': [10, -10],
  left: [-12, 0],
  center: [0, 0],
  right: [12, 0],
  'bottom-left': [-10, 10],
  bottom: [0, 12],
  'bottom-right': [10, 10],
};

function renderFeatures(expression: string, px: number, py: number): string {
  const lx = 48 + px * 0.55;
  const ly = 60 + py * 0.55;
  const rx = 92 + px * 0.55;
  const ry = 60 + py * 0.55;

  let eyes = `<circle cx="48" cy="60" r="14" fill="#f8fafc"/><circle cx="92" cy="60" r="14" fill="#f8fafc"/><circle cx="${lx}" cy="${ly}" r="6.5" fill="#0f172a"/><circle cx="${rx}" cy="${ry}" r="6.5" fill="#0f172a"/>`;
  let brows = '';
  let mouth =
    '<path d="M 52 94 Q 70 104 88 94" stroke="#94a3b8" stroke-width="4" stroke-linecap="round" fill="none"/>';

  switch (expression) {
    case 'happy':
      mouth =
        '<path d="M 48 90 Q 70 112 92 90" stroke="#34d399" stroke-width="4.5" stroke-linecap="round" fill="none"/>';
      break;
    case 'sad':
      brows =
        '<path d="M 36 42 L 58 48" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/><path d="M 104 42 L 82 48" stroke="#94a3b8" stroke-width="3.5" stroke-linecap="round"/>';
      mouth =
        '<path d="M 52 102 Q 70 88 88 102" stroke="#60a5fa" stroke-width="4" stroke-linecap="round" fill="none"/>';
      break;
    case 'surprised':
      eyes = `<circle cx="48" cy="58" r="16" fill="#f8fafc"/><circle cx="92" cy="58" r="16" fill="#f8fafc"/><circle cx="${lx}" cy="${ly - 2}" r="5.5" fill="#0f172a"/><circle cx="${rx}" cy="${ry - 2}" r="5.5" fill="#0f172a"/>`;
      mouth = '<ellipse cx="70" cy="96" rx="10" ry="12" fill="#f472b6"/>';
      break;
    case 'sleepy':
      eyes =
        '<path d="M 35 60 Q 48 68 61 60" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M 79 60 Q 92 68 105 60" stroke="#f8fafc" stroke-width="4" stroke-linecap="round" fill="none"/>';
      mouth = '<circle cx="70" cy="96" r="5" fill="#94a3b8"/>';
      break;
    case 'thinking':
      brows =
        '<path d="M 36 44 Q 48 38 60 44" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M 80 46 L 104 46" stroke="#fbbf24" stroke-width="3.5" stroke-linecap="round"/>';
      mouth =
        '<path d="M 56 96 L 84 94" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/>';
      break;
    case 'angry':
      brows =
        '<path d="M 36 42 L 60 50" stroke="#f87171" stroke-width="4" stroke-linecap="round"/><path d="M 104 42 L 80 50" stroke="#f87171" stroke-width="4" stroke-linecap="round"/>';
      mouth =
        '<path d="M 52 100 Q 70 86 88 100" stroke="#f87171" stroke-width="4" stroke-linecap="round" fill="none"/>';
      break;
    case 'excited':
      eyes = `<circle cx="48" cy="58" r="15" fill="#fef08a"/><circle cx="92" cy="58" r="15" fill="#fef08a"/><circle cx="${lx}" cy="${ly}" r="7" fill="#0f172a"/><circle cx="${rx}" cy="${ry}" r="7" fill="#0f172a"/>`;
      mouth = '<path d="M 46 88 Q 70 116 94 88 Z" fill="#f43f5e"/>';
      break;
    case 'confused':
      brows =
        '<path d="M 36 46 Q 48 38 60 46" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round" fill="none"/><path d="M 80 42 L 104 48" stroke="#c084fc" stroke-width="3.5" stroke-linecap="round"/>';
      mouth =
        '<path d="M 52 96 Q 61 90 70 96 T 88 96" stroke="#c084fc" stroke-width="4" stroke-linecap="round" fill="none"/>';
      break;
    case 'love':
      eyes =
        '<text x="48" y="67" text-anchor="middle" font-size="24" fill="#fb7185">&#10084;</text><text x="92" y="67" text-anchor="middle" font-size="24" fill="#fb7185">&#10084;</text>';
      mouth =
        '<path d="M 52 92 Q 70 108 88 92" stroke="#fb7185" stroke-width="4" stroke-linecap="round" fill="none"/>';
      break;
    default:
      break;
  }

  return `${brows}${eyes}${mouth}`;
}

/** Generates a 9-direction SVG data-URI image map for a given expression and accent color. */
export function createDefaultMascotImages(
  expression = 'neutral',
  accent = '#6366f1',
): Record<DirectionKey, string> {
  const map = {} as Record<DirectionKey, string>;
  for (const dir of DIRECTIONS) {
    const [px, py] = PUPIL_OFFSETS[dir];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="0 0 140 140"><rect x="8" y="8" width="124" height="124" rx="28" fill="#1e293b" stroke="${accent}" stroke-width="3"/>${renderFeatures(expression, px, py)}</svg>`;
    map[dir] = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }
  return map;
}

/** Generates SVG data-URI expression assets for all 10 built-in expressions. */
export function createDefaultMascotExpressions(
  accent = '#6366f1',
): Record<string, Record<DirectionKey, string>> {
  return Object.fromEntries(
    BUILTIN_EXPRESSIONS.map((expr) => [expr, createDefaultMascotImages(expr, accent)]),
  );
}

export const DEFAULT_MASCOT_IMAGES = createDefaultMascotImages('neutral');
export const DEFAULT_MASCOT_EXPRESSIONS = createDefaultMascotExpressions();
