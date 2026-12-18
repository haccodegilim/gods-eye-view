import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOSTED_START_LAYERS, hostedSources, hostedAvailability } from './hostedPolicy.js';
import { isHostedApiAllowed } from '../server/hosted/api-policy.js';

test('hosted preview does not configure restricted or unknown data sources', () => {
  const allowed = { earthquakes: {}, satellites: {}, wind: {}, weather: {} };
  assert.deepEqual(hostedSources({...allowed, flights: {}, military: {}, cables: {}, cctv: {}, news: {}, 'air-quality-model': {}, mapillary: {}}), allowed);
  assert.deepEqual(HOSTED_START_LAYERS, ['earthquakes']);
  for (const id of ['flights','military','cctv','alpr-cameras','telegeography-submarine-cables','bhote-koshi-2026','unknown']) assert.equal(hostedAvailability(id, () => ({available:true})).available,false);
  assert.equal(hostedAvailability('earthquakes', () => ({available:true})).available,true);
});
test('hosted API path allowlist excludes restricted providers, bulk satellite group and history', () => {
  for (const path of ['/api/weather/manifest','/api/wind','/api/wind/grid/abc-1.bin','/api/celestrak/stations','/api/celestrak-satcat/visual','/api/terrain/heights']) assert.equal(isHostedApiAllowed(path),true,path);
  for (const path of ['/api/flights','/api/flights/track','/api/military','/api/cctv','/api/satellites/classified','/api/celestrak/active','/api/news','/api/library/data/x','/api/setup/status','/API/weather/manifest','/api/weather/manifest/../other']) assert.equal(isHostedApiAllowed(path),false,path);
});
