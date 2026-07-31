import {INTER_WOFF2_DATA_URI} from './fonts/inter';

/**
 * Inter is embedded in the bundle rather than fetched from a CDN or the dev
 * server, so the render never depends on the network and every frame gets
 * identical metrics. See `src/fonts/inter.ts`.
 *
 * The face is registered as plain CSS and the load is kicked off without
 * blocking: Remotion already waits for `document.fonts.ready` before it
 * captures each frame, so a delayRender() here would only add a way for the
 * render to fail.
 */
const inter = 'InterLocal';

if (typeof document !== 'undefined') {
  const styleId = 'life-admin-font-inter';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `@font-face{font-family:'${inter}';src:url(${INTER_WOFF2_DATA_URI}) format('woff2');font-weight:100 900;font-style:normal;font-display:block;}`;
    document.head.appendChild(style);
  }
  document.fonts.load(`600 64px "${inter}"`).catch(() => undefined);
}

/**
 * One visual system for the whole film. Nothing in the scenes should invent a
 * colour or a radius — everything comes from here so the video stays coherent.
 */
export const theme = {
  font: `${inter}, -apple-system, "SF Pro Display", "Segoe UI", system-ui, sans-serif`,
  mono: `"SF Mono", ui-monospace, "JetBrains Mono", Menlo, monospace`,

  color: {
    // Backgrounds — near black, very slightly blue.
    bg: '#05060A',
    bgSoft: '#080A11',
    surface: '#0E1119',
    surfaceRaised: '#141824',

    // Type.
    text: '#F5F7FA',
    textMuted: 'rgba(245, 247, 250, 0.62)',
    textFaint: 'rgba(245, 247, 250, 0.34)',

    // Lines.
    line: 'rgba(255, 255, 255, 0.08)',
    lineStrong: 'rgba(255, 255, 255, 0.16)',

    // The single restrained accent, used sparingly.
    accent: '#6E7BFF',
    accentSoft: '#A5A9FF',
    accentDeep: '#3B45C9',
    warn: '#FFB86B',
    ok: '#5BE49B',
  },

  radius: {
    sm: 10,
    md: 18,
    lg: 28,
    xl: 40,
    pill: 999,
  },

  // Keep everything important inside these margins — vertical social safe area.
  safe: {
    top: 260,
    bottom: 300,
    x: 96,
  },

  shadow: {
    card: '0 24px 60px rgba(0, 0, 0, 0.55)',
    window: '0 60px 140px rgba(0, 0, 0, 0.72)',
  },
} as const;

export const glow = (color: string, size: number, alpha = 0.5) =>
  `0 0 ${size}px ${hexA(color, alpha)}`;

/** Hex + alpha → rgba(). Small helper so glows stay tweakable in one place. */
export function hexA(hex: string, alpha: number) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
