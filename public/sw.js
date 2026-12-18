// TerraPulse network-only PWA. No caching of source data or authenticated pages.
function wireWorker(scope, fetchNetwork, ResponseClass, URLClass) {
  // Never retain maps, credentials, authenticated responses or live data.
  const offline = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="theme-color" content="#0a0a0f"><title>TerraPulse — Offline</title>
<style>html{color-scheme:dark}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;background:#0a0a0f;color:#edf5f5;font:16px system-ui,sans-serif}main{box-sizing:border-box;width:min(100%,440px);padding:32px;text-align:center}h1{color:#39e6e0}p{line-height:1.6;color:#c6d2d5}a{display:inline-block;padding:14px 24px;border:1px solid #39e6e0;border-radius:12px;color:#39e6e0;text-decoration:none}</style></head>
<body><main><h1>TerraPulse</h1><h2>You're offline</h2><p>Reconnect to load the globe and current observations. No cached live data is displayed.</p><a href="/">Try again</a></main></body></html>`;
  scope.addEventListener('activate', (event) => {
    event.waitUntil(scope.clients.claim());
  });
  scope.addEventListener('fetch', (event) => {
    const request = event.request;
    if (request.method !== 'GET' || request.mode !== 'navigate') return;
    const url = new URLClass(request.url);
    if (url.origin !== scope.location.origin || url.pathname !== '/') return;
    // Preserve HTTP errors, authorization redirects and response headers.
    event.respondWith(fetchNetwork(request).catch(() => new ResponseClass(offline, {
      status: 503,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
        'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
      },
    })));
  });
}

wireWorker(self, self.fetch.bind(self), Response, URL);
