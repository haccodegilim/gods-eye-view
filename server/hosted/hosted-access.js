import { createHash, timingSafeEqual } from 'node:crypto';
import { isHostedApiAllowed } from './api-policy.js';

const digest = (value) => createHash('sha256').update(value).digest();
export function validAccessPassword(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_+\/=-]{24,128}$/.test(value);
}

// All hosted requests, including static assets and workers, require access.
// No client IP or forwarding header is trusted for admission.
export function createHostedGate({
  password, hostname, now = Date.now, apiLimit = 240, maxActive = 12,
} = {}) {
  if (!validAccessPassword(password)) throw new Error('Set a strong TERRAPULSE_ACCESS_PASSWORD (24–128 base64 or URL-safe characters).');
  if (!hostname || !/^[a-z0-9-]+\.onrender\.com$/i.test(hostname)) throw new Error('Missing exact Render hostname.');
  const expected = digest('Basic ' + Buffer.from('terrapulse:' + password).toString('base64'));
  let windowStart = now(), failures = 0, apiCount = 0, active = 0;

  return function hostedGate(req, res, next) {
    // Enforce no shared caching even if an upstream handler sets its own cache policy.
    const writeHead = res.writeHead.bind(res);
    res.writeHead = (status, reason, headers) => {
      const explicit = typeof reason === 'string' ? headers : reason;
      const clean = Array.isArray(explicit)
        ? explicit.filter((_, i, array) => String(array[i - i % 2]).toLowerCase() !== 'cache-control')
        : explicit && typeof explicit === 'object'
          ? Object.fromEntries(Object.entries(explicit).filter(([key]) => key.toLowerCase() !== 'cache-control'))
          : undefined;
      res.setHeader('Cache-Control', 'private, no-store');
      return typeof reason === 'string' ? writeHead(status, reason, clean) : writeHead(status, clean);
    };
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=()');
    const send = (status, message, headers = {}) => {
      res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8', ...headers });
      res.end(req.method === 'HEAD' ? undefined : message);
    };
    const raw = String(req.url || '');
    if (!raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\') || raw.length > 8192) return send(400, 'Invalid request');
    const path = raw.split('?', 1)[0];
    if (path === '/healthz' && (req.method === 'GET' || req.method === 'HEAD')) return send(200, 'OK');
    const host = String(req.headers.host || '').toLowerCase();
    if (host !== hostname.toLowerCase() && host !== hostname.toLowerCase() + ':443') return send(403, 'Host not allowed');
    if (now() - windowStart >= 60_000) {
      windowStart = now(); failures = 0; apiCount = 0;
    }
    const auth = req.headers.authorization;
    const authorized = typeof auth === 'string' && auth.length <= 512 && timingSafeEqual(digest(auth), expected);
    if (!authorized) {
      if (++failures > 60) return send(429, 'Too many login attempts', { 'Retry-After': '60' });
      return send(401, 'TerraPulse private preview', { 'WWW-Authenticate': 'Basic realm="TerraPulse", charset="UTF-8"' });
    }
    // The app's password is not a provider credential.
    delete req.headers.authorization;
    if (Array.isArray(req.rawHeaders)) {
      for (let i = req.rawHeaders.length - 2; i >= 0; i -= 2)
        if (String(req.rawHeaders[i]).toLowerCase() === 'authorization') req.rawHeaders.splice(i, 2);
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(405, 'Read-only service', { Allow: 'GET, HEAD' });
    if (req.headers['transfer-encoding'] || Number(req.headers['content-length'] || 0) !== 0) return send(400, 'Request bodies are not accepted');
    if (req.headers.upgrade) return send(403, 'Upgrade not allowed');
    // Disallow browser cross-origin access to the authenticated service.
    const origin = req.headers.origin;
    if (origin && origin !== 'https://' + hostname && origin !== 'https://' + hostname + ':443') return send(403, 'Origin not allowed');
    const isApi = /^\/api(?:$|[/.])/i.test(path);
    if (!isApi) return next();
    if (!isHostedApiAllowed(path)) return send(404, 'Data source not available');
    if (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(req.headers['sec-fetch-site'])) return send(403, 'Cross-site API request');
    if (++apiCount > apiLimit || active >= maxActive) return send(429, 'Data request limit', { 'Retry-After': '60' });
    active++;
    let released = false;
    const release = () => { if (!released) { released = true; active--; } };
    res.once('finish', release);
    res.once('close', release);
    next();
  };
}

export function hostedAccessPlugin({ password, hostname }) {
  return {
    name: 'terrapulse-hosted-access',
    enforce: 'pre',
    configurePreviewServer(server) {
      server.middlewares.use(createHostedGate({ password, hostname }));
      // Hosted mode has no WebSocket services. Do not let upgrade requests reach a handler.
      server.httpServer?.on('upgrade', (_req, socket) => socket.destroy());
    },
  };
}
