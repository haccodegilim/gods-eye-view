import { spawn } from 'node:child_process';
import { validAccessPassword } from '../server/hosted/hosted-access.js';

// Fail closed pending the fork's security and third-party data review.
// This switch is a deployment guard, NOT user authentication.
if (process.env.TERRAPULSE_HOSTING_APPROVED !== '1') {
  console.error('TerraPulse hosting is disabled pending security and data-source review.');
  process.exit(1);
}
if (!validAccessPassword(process.env.TERRAPULSE_ACCESS_PASSWORD)) {
  console.error('Set TERRAPULSE_ACCESS_PASSWORD in Render Environment.');
  process.exit(1);
}
const hostname = process.env.RENDER_EXTERNAL_HOSTNAME || '';
if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.onrender\.com$/i.test(hostname)) {
  console.error('Expected an exact Render external hostname.');
  process.exit(1);
}
const port = Number(process.env.PORT || 10000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('Invalid service port.');
  process.exit(1);
}
// Use the prebuilt app, retaining the upstream preview middleware and host checks.
// Never trust arbitrary reverse proxies or enable local credential setup.
const env = {
  // Keep only process essentials and the hosted access password. No API tokens.
  ...Object.fromEntries(['PATH', 'HOME', 'TMPDIR', 'LANG', 'TZ'].filter(key => process.env[key] !== undefined).map(key => [key, process.env[key]])),
  NODE_ENV: 'production',
  RENDER_EXTERNAL_HOSTNAME: hostname,
  TERRAPULSE_ACCESS_PASSWORD: process.env.TERRAPULSE_ACCESS_PASSWORD,
  HOST: '0.0.0.0',
  PORT: String(port),
  GEV_ALLOWED_HOSTS: hostname,
  GEV_KEY_SETUP_TRUSTED_PEERS: 'none',
  GEV_TRUSTED_PROXY_IPS: '',
  OPENSKY_AUTH_MODE: 'anon',
};
const child = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview',
  '--config', 'server/hosted/vite.config.js',
  '--host', '0.0.0.0', '--port', String(port), '--strictPort',
], { env, stdio: 'inherit' });
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => child.kill(signal));
}
child.on('error', (error) => {
  console.error('Could not start TerraPulse:', error.message);
  process.exitCode = 1;
});
child.on('exit', (code) => { process.exitCode = code ?? 1; });
