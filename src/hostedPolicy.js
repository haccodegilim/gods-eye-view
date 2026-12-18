// Hosted preview is deliberately personal/non-commercial, not a commercial data licence.
export const HOSTED_LAYERS = Object.freeze([
  'earthquakes', 'satellites', 'wind', 'weather-radar', 'weather-satellite', 'weather-lightning',
]);
export const HOSTED_START_LAYERS = Object.freeze(['earthquakes']);
const sourcesAllowed = new Set(['earthquakes', 'satellites', 'wind', 'weather']);
const layersAllowed = new Set(HOSTED_LAYERS);

export function hostedSources(sources) {
  return Object.fromEntries(Object.entries(sources).filter(([name]) => sourcesAllowed.has(name)));
}

export function hostedAvailability(id, original) {
  return layersAllowed.has(id)
    ? original?.(id)
    : { available: false, source: 'hosted-policy', reason: 'Unavailable in the private hosted preview (data-use policy)' };
}
