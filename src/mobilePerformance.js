// TerraPulse's local device check; no fingerprint is stored or sent.
export function isMobilePerformanceDevice(env = globalThis) {
  const nav = env.navigator;
  const ua = String(nav?.userAgent || '');
  const touch = Number(nav?.maxTouchPoints || 0) > 1;
  // iPadOS can identify itself as desktop Safari; orientation is irrelevant.
  if (/iPhone|iPad|iPod|Android/i.test(ua) ||
      (/Macintosh|MacIntel/i.test(`${ua} ${nav?.platform || ''}`) && touch)) return true;
  try {
    const coarse = env.matchMedia?.('(pointer: coarse)')?.matches === true;
    const width = Math.min(env.screen?.width || Infinity, env.screen?.height || Infinity);
    return coarse && width <= 768;
  } catch {
    return false;
  }
}

export const MOBILE_START_LAYERS = Object.freeze(['earthquakes', 'flights']);
