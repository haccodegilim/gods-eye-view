import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const worker = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const origin = 'https://terrapulse.example';

function fixture(fetcher) {
  const handlers = {};
  const self = {
    location: { origin },
    clients: { claim: async () => {} },
    fetch: fetcher,
    addEventListener(name, handler) { handlers[name] = handler; },
  };
  runInNewContext(worker, { self, URL, Response });
  return (path = '/', overrides = {}) => {
    let response;
    handlers.fetch({
      request: { method: 'GET', mode: 'navigate', url: new URL(path, origin).href, ...overrides },
      respondWith(value) { response = value; },
    });
    return response;
  };
}

test('PWA does not intercept live data, cross-origin requests or subresources', () => {
  const dispatch = fixture(() => { throw new Error('unexpected fetch'); });
  for (const path of ['/api/flights', '/api/earthquakes', '/icons/icon-192.png', 'https://other.example/']) {
    assert.equal(dispatch(path), undefined);
  }
  assert.equal(dispatch('/', { mode: 'cors' }), undefined);
  assert.equal(dispatch('/', { method: 'POST' }), undefined);
});

test('PWA preserves authorization and server HTTP errors', async () => {
  for (const status of [200, 401, 403, 503]) {
    const expected = new Response('upstream', { status });
    const dispatch = fixture(async () => expected);
    assert.equal(await dispatch('/?scene=example'), expected);
  }
});

test('PWA shows only a static offline screen on network failure', async () => {
  const dispatch = fixture(async () => { throw new Error('network offline'); });
  const response = await dispatch('/?secret=not-rendered');
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const body = await response.text();
  assert.match(body, /TerraPulse/);
  assert.match(body, /No cached live data/);
  assert.doesNotMatch(body, /not-rendered/);
});
