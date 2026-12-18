import { defineConfig } from 'vite';
import { createBrowserViteConfig } from '../../build/vite.js';
import { resolveAllowedHosts } from '../../build/allowedHosts.js';
import { hostedAccessPlugin } from './hosted-access.js';
import { celestrakProxy } from '../providers/space.js';
import { weatherProxy } from '../providers/weather.js';
import { windProxy } from '../providers/wind.js';
import { terrainHeightsProxy } from '../providers/terrain.js';
import { apiNotFoundPlugin } from '../standalone/api-not-found.js';

// Separate, deliberately restricted hosted build. No local key setup, MCP,
// voice, camera, military, news, library, history or local receiver middleware.
export default defineConfig(({ command, isPreview }) => {
  if (command === 'serve' && !isPreview) throw new Error('Hosted config is preview-only; use the local config in Codespaces.');
  const hostname = process.env.RENDER_EXTERNAL_HOSTNAME || '';
  const config = createBrowserViteConfig({
    command,
    host: '0.0.0.0',
    port: process.env.PORT,
    allowedHosts: resolveAllowedHosts(hostname),
    googleApiKey: '',
    cesiumToken: '',
    mapillaryToken: '',
    plugins: [
      hostedAccessPlugin({ password: process.env.TERRAPULSE_ACCESS_PASSWORD, hostname }),
      celestrakProxy({ pauseOnError: true }),
      weatherProxy(),
      windProxy(),
      terrainHeightsProxy(),
      apiNotFoundPlugin(),
    ],
  });
  // Ignore checkout dotenv files and VITE_* overrides in the hosted build.
  // Render environment credentials are never embedded in the client.
  return { ...config, define: { ...config.define, 'import.meta.env.TERRAPULSE_HOSTED': 'true' }, envDir: false, envPrefix: 'TERRAPULSE_UNUSED_PUBLIC_', preview: { ...config.preview, cors: false } };
});
