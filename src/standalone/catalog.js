import { hostedSources, hostedAvailability } from '../hostedPolicy.js';
import { createSurfaceServices } from '../app/surfaceServices.js';
import { createApplicationRequestServices } from '../services/requests.js';
import { createApplicationCatalog } from '../app/constructCatalog.js';
import { createStandaloneLayerSources } from './layerSources.js';
export { createStandaloneReferenceSources } from './layerSources.js';

/** Create fresh layer instances using the existing standalone source choices. */
export function createStandaloneCatalog({
  nepalBoundaryResolver,
  sources = {},
  streetLevelProviders,
  signal = new AbortController().signal,
  surface = createSurfaceServices({
    terrainSource: createApplicationRequestServices().terrain,
    signal,
  }),
} = {}) {
  const hosted = import.meta.env?.TERRAPULSE_HOSTED === true;
  const selectedSources = createStandaloneLayerSources(sources);
  const catalog = createApplicationCatalog({
    nepalBoundaryResolver,
    surface,
    sources: hosted ? hostedSources(selectedSources) : selectedSources,
    streetLevelProviders: hosted ? [] : streetLevelProviders,
    signal,
    vesselOptions: {
      maxRows: import.meta.env?.VITE_AIS_LIVE_MAX_ROWS,
      maxLabels: import.meta.env?.VITE_AIS_LIVE_LABEL_MAX_ROWS,
    },
  });
  if (!hosted) return catalog;
  return Object.freeze({
    ...catalog,
    getSourceAvailability: (id) => hostedAvailability(id, catalog.getSourceAvailability),
  });
}

// Direct compatibility callers share one catalog; application startup supplies its own.
let compatibilityCatalog;
export function getStandaloneCatalog() {
  return (compatibilityCatalog ||= createStandaloneCatalog());
}
