import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { createHostedGate } from './hosted-access.js';

test('hosted gate requires password, protects assets/API, and preserves no-store', async (t) => {
  const hostname = 'terrapulse-test.onrender.com';
  const password = 'test+only/12345678901234567890=';
  const auth = 'Basic ' + Buffer.from('terrapulse:' + password).toString('base64');
  let clock = 0;
  const gate = createHostedGate({ hostname, password, now: () => clock, apiLimit: 2 });
  const server = createServer((req,res) => gate(req,res,() => {
    assert.equal(req.headers.authorization, undefined);
    res.writeHead(200, { 'Cache-Control': 'public, max-age=100', 'Content-Type':'text/plain' });
    res.end('protected');
  }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const url = 'http://127.0.0.1:' + server.address().port;
  const call = (path, headers = {}, method = 'GET') => fetch(url + path, {method, headers: {host:hostname,...headers}});
  assert.equal((await call('/healthz')).status, 200);
  for (const path of ['/', '/sw.js', '/assets/example.js', '/api/weather/manifest']) assert.equal((await call(path)).status,401);
  assert.equal((await call('/', {authorization:auth, host:'unrelated.example'})).status,403);
  const ok = await call('/', {authorization:auth});
  assert.equal(ok.status,200);
  assert.equal(ok.headers.get('cache-control'),'private, no-store');
  assert.equal((await call('/api/weather/manifest',{authorization:auth},'POST')).status,405);
  for (const path of ['/api/flights','/api/military','/api/satellites/classified','/api/setup/status','/api/cctv/sources','/api/news/feed','/api/celestrak/active']) assert.equal((await call(path,{authorization:auth})).status,404);
  assert.equal((await call('/api/weather/manifest',{authorization:auth,origin:'https://other.example'})).status,403);
  assert.equal((await call('/api/weather/manifest',{authorization:auth})).status,200);
  assert.equal((await call('/api/weather/manifest',{authorization:auth})).status,200);
  assert.equal((await call('/api/weather/manifest',{authorization:auth})).status,429);
  clock += 60_001;
  assert.equal((await call('/api/weather/manifest',{authorization:auth})).status,200);
});
test('weak or absent access secrets fail closed', () => {
  assert.doesNotThrow(() => createHostedGate({hostname:'test.onrender.com', password:'B0jrphAPOY7pg92AN0c9MN4yecczLMdwnx4OkA1KFUk='}));
  assert.throws(() => createHostedGate({hostname:'test.onrender.com', password:'short'}));
  assert.throws(() => createHostedGate({hostname:'test.onrender.com'}));
});
