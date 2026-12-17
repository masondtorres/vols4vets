const assert = require('node:assert/strict');
const handler = require('../api/free-guide.js');
const env = { FREE_GUIDE_ENABLED: 'true', TURNSTILE_SITE_KEY: 'public', TURNSTILE_SECRET_KEY: 'dummy-secret', RESEND_API_KEY: 'fake-key', FREE_GUIDE_FROM: 'Vols4Vets <guide@vols4vets.com>' };
const usable = { name: 'Example Reader', email: 'test@example.com', token: 'test' };
const headers = { origin: 'https://www.vols4vets.com', 'content-type': 'application/json', 'content-length': '70' };
const output = (ok, obj) => ({ ok, json: async () => obj });
async function call(method, opts={}) {
  const r = { setHeader(k,v) { this[k] = v; }, status(code) { this.code = code; return this; },
    json(value) { this.value = value; return this; } };
  await handler({ method, headers, body: usable, ...opts }, r);
  assert.equal(r['Cache-Control'], 'no-store');
  return r;
}
(async () => {
  Object.assign(process.env, env, { FREE_GUIDE_ENABLED: 'false' });
  assert.deepEqual((await call('GET')).value, {enabled:false});
  assert.equal((await call('POST')).code, 503);
  Object.assign(process.env, env);
  assert.deepEqual((await call('GET')).value, {enabled:true,siteKey:'public'});
  assert.equal((await call('PUT')).code, 405);
  assert.equal((await call('POST',{headers:{...headers,origin:'https://other.example'}})).code, 403);
  assert.equal((await call('POST',{headers:{...headers,'content-type':'text/plain'}})).code, 415);
  assert.equal((await call('POST',{headers:{...headers,'content-length':'9999'}})).code, 413);
  assert.equal((await call('POST',{body:{...usable,name:''}})).code, 400);
  assert.equal((await call('POST',{body:{...usable,email:'a@b.com,c@d.com'}})).code, 400);
  let mailCalls = 0, key = '';
  const valid = {success:true, hostname:'www.vols4vets.com',action:'free_guide'};
  for (const verdict of [{...valid,action:'else'}, {...valid,hostname:'other.example'}, {success:false}, valid, valid]) {
    global.fetch = async (url, options) => {
      if (url.includes('cloudflare')) return output(true, verdict);
      const b = JSON.parse(options.body);
      if (options.headers['Idempotency-Key'].startsWith('vols4vets-guide-request/')) {
        assert.deepEqual(b.to, ['vols4vets@gmail.com']);
        assert.match(b.text,/Example Reader/);
        assert.match(b.text,/test@example.com/);
        return output(true, {id:'test-record'});
      }
      mailCalls++;
      assert.match(b.text,/Example Reader/);
      assert.deepEqual(b.to, ['test@example.com']);
      assert.equal(b.attachments[0].path,'https://www.vols4vets.com/downloads/vols4vets-quick-help.pdf?v=field-guide');
      assert.match(options.headers['Idempotency-Key'], /^vols4vets-guide\/[a-f0-9]{64}$/);
      if (key) assert.equal(options.headers['Idempotency-Key'], key);
      key = options.headers['Idempotency-Key'];
      return output(true, {id:'test-accepted'});
    };
    assert.equal((await call('POST')).code, verdict === valid ? 200 : 403);
  }
  assert.equal(mailCalls, 2);
  global.fetch = async url => url.includes('cloudflare') ? output(true,valid) : output(false,{});
  assert.equal((await call('POST')).code, 503);
  console.log('Email form endpoint checks passed: disabled, origin, input, challenge, exact PDF, dedupe key, send success/failure.');
})().catch(error => { console.error(error); process.exitCode = 1; });
