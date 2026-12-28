import {test} from 'node:test';
import assert from 'node:assert/strict';

test('same authorized pixel with voluntary consent and separate demo/redirect events', async () => {
  let consent = '';
  const calls = [];
  globalThis.window = {location:{hostname:'www.wzapflow.com.br',pathname:'/',protocol:'https:'}, fbq:(...args)=>calls.push(args)};
  globalThis.document = {get cookie(){return consent}, set cookie(v){ if(v.startsWith('zf_meta_marketing=')) consent = v.split(';')[0]; }};
  const api = await import('../lib/meta-ads.ts');
  api.trackMetaPageView('/');
  api.trackMetaCustom('DemoCompleted');
  assert.deepEqual(calls, []);
  api.saveMarketingConsent('granted');
  api.trackMetaPageView('/');
  api.trackMetaPageView('/');
  api.trackMetaCustom('DemoCompleted');
  api.trackMetaCustom('SignupRedirect');
  assert.equal(api.META_PIXEL_ID, '849535351307419');
  assert.deepEqual(calls.filter(x=>x[0]==='trackSingle'), [['trackSingle','849535351307419','PageView']]);
  assert.deepEqual(calls.filter(x=>x[0]==='trackSingleCustom').map(x=>x[2]), ['DemoCompleted','SignupRedirect']);
  assert.equal(calls.some(x=>x[2]==='CompleteRegistration'),false);
  api.saveMarketingConsent('denied');
  api.trackMetaCustom('SignupRedirect');
  assert.equal(calls.filter(x=>x[0]==='trackSingleCustom').length,2);
});
