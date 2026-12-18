// Codespaces HTTPS previews and production use the same network-only worker.
// No worker is registered for embedded or insecure pages.
export function registerPwa() {
  if (!window.isSecureContext || window.top !== window.self ||
      !('serviceWorker' in navigator)) return;

  const register = () => {
    navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      updateViaCache: 'none',
    }).catch((error) => console.warn('TerraPulse PWA registration failed:', error));
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
