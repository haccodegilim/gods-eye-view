import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isMobilePerformanceDevice, MOBILE_START_LAYERS } from './mobilePerformance.js';

test('iPhone and desktop-identifying iPad use mobile defaults', () => {
  assert.equal(isMobilePerformanceDevice({navigator:{userAgent:'iPhone Safari',maxTouchPoints:5}}), true);
  assert.equal(isMobilePerformanceDevice({navigator:{userAgent:'Macintosh Safari',platform:'MacIntel',maxTouchPoints:5}}), true);
});

test('desktop Mac and absent browser facts keep desktop defaults', () => {
  assert.equal(isMobilePerformanceDevice({navigator:{userAgent:'Macintosh Safari',platform:'MacIntel',maxTouchPoints:0}}), false);
  assert.equal(isMobilePerformanceDevice({}), false);
});

test('coarse phone landscape and Android use mobile defaults', () => {
  assert.equal(isMobilePerformanceDevice({navigator:{userAgent:'Android'}}), true);
  assert.equal(isMobilePerformanceDevice({screen:{width:850,height:390},matchMedia:()=>({matches:true})}), true);
  assert.equal(isMobilePerformanceDevice({screen:{width:390,height:850},matchMedia:()=>({matches:true})}), true);
});

test('mobile initial feeds are restricted to two ordinary public layers', () => {
  assert.deepEqual(MOBILE_START_LAYERS, ['earthquakes','flights']);
});
