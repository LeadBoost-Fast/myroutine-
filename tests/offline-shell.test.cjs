// Run with node --test tests/offline-shell.test.cjs (Node 18+).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = 'https://example.test/myroutine-/';
const shell = root + 'index.html';
const source = fs.readFileSync(path.join(__dirname, '..', 'sw.js'), 'utf8');
const html = (text, status = 200) =>
  new Response(text, {status, headers: {'content-type': 'text/html; charset=utf-8'}});

function setup() {
  const listeners = {};
  const cache = new Map([[shell, html('current app')]]);
  const clone = key => cache.get(new URL(key, root).href)?.clone();
  let network, writeFails = false;
  vm.runInNewContext(source, {
    URL, Response, location: new URL(root),
    self: {location: new URL(root + 'sw.js'), addEventListener: (name, cb) => listeners[name] = cb},
    caches: {
      match: async key => clone(key),
      open: async () => ({put: async (key, value) => {
        if (writeFails) throw Error('cache full');
        cache.set(new URL(key, root).href, value);
      }})
    },
    fetch: async () => {
      if (!network) throw Error('offline');
      return network.clone();
    }
  });
  async function request(url, response, mode = 'navigate', headers = new Headers()) {
    network = response;
    const waiting = [];
    let handled;
    listeners.fetch({
      request: {url: new URL(url, root).href, method: 'GET', mode, headers},
      respondWith(promise) { handled = promise; },
      waitUntil(promise) { waiting.push(promise); }
    });
    const result = await handled;
    await Promise.all(waiting);
    return result;
  }
  return {request, stored: async () => clone(shell).text(), failWrites: () => {writeFails = true;}};
}
test('old and missing pages cannot replace the offline app', async () => {
  const t = setup();
  assert.equal(await t.request('old.html', html('old app')), undefined);
  assert.equal(await t.request('missing', html('not found', 404)), undefined);
  assert.equal(await t.stored(), 'current app');
  assert.equal(await (await t.request('./', null)).text(), 'current app');
});
test('server and invalid content errors do not replace the app', async () => {
  const t = setup();
  const unavailable = await t.request('./', html('service unavailable', 503));
  assert.equal(unavailable.status, 200);
  assert.equal(await unavailable.text(), 'current app');
  assert.equal((await t.request('index.html', html('not found', 404))).status, 404);
  await t.request('./', new Response('wrong type', {headers: {'content-type': 'text/plain'}}));
  assert.equal(await t.stored(), 'current app');
});
test('redirected HTML never replaces the shell', async () => {
  const t = setup();
  const response = html('other page');
  const clone = response.clone.bind(response);
  response.clone = () => Object.defineProperty(clone(), 'redirected', {value: true});
  await t.request('./', response);
  assert.equal(await t.stored(), 'current app');
});
test('valid online update is shared between root and index offline', async () => {
  const t = setup();
  assert.equal(await (await t.request('./?v=2', html('updated app'))).text(), 'updated app');
  assert.equal(await t.stored(), 'updated app');
  assert.equal(await (await t.request('index.html?v=3', null)).text(), 'updated app');
  assert.equal(await (await t.request('./', null)).text(), 'updated app');
});
test('failed cache write does not break the successful network response', async () => {
  const t = setup();
  t.failWrites();
  assert.equal(await (await t.request('./', html('new app'))).text(), 'new app');
  assert.equal(await t.stored(), 'current app');
});
