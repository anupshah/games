import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const root = new URL('../../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');

// Run worker.js as it is on a site, with a cache that's only a list of addresses. `online` is what the network answers.
function worker(base = '/', {saved = [], online = () => { throw new TypeError('offline'); }} = {}) {
  const site = 'https://games.test', heard = {}, stores = new Map(saved), dropped = [];
  const address = request => new URL(request.url ?? request, site).href;
  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Set());
      return {addAll: async list => list.forEach(request => stores.get(name).add(address(request)))};
    },
    keys: async () => [...stores.keys()],
    delete: async name => { dropped.push(name); return stores.delete(name); },
    match: async request => [...stores.values()].some(urls => urls.has(address(request))) ? `saved ${address(request)}` : undefined
  };
  const self = {location: new URL(`${base}worker.js`, site), addEventListener: (name, listener) => { heard[name] = listener; }, skipWaiting() {}, clients: {claim() {}}};
  class Request { constructor(url, options) { Object.assign(this, options, {url: new URL(url, site).href}); } }
  vm.runInNewContext(read('worker.js'), {self, caches, Request, URL, console, fetch: async request => online(address(request))});
  const run = async name => { const waits = []; heard[name]({waitUntil: wait => waits.push(wait)}); await Promise.all(waits); };
  const get = (path, mode = 'cors') => {
    let answer;
    heard.fetch({request: {method: 'GET', mode, url: `${site}${path}`}, respondWith: a => { answer = a; }});
    return answer;
  };
  const files = () => [...stores.values()].flatMap(urls => [...urls]).map(url => {
    assert.ok(url.startsWith(site+base), url);
    return url.slice((site+base).length);
  });
  return {run, get, files, stores, dropped};
}

// Everything in a folder that a game can load, which is all of it except its tests, notes and trial pages.
const aside = ['tests', 'themes', 'listening', 'progress-log'];
function within(folder) {
  return readdirSync(new URL(folder, root), {withFileTypes: true}).flatMap(entry => {
    const path = folder+entry.name;
    if (entry.isDirectory()) return aside.includes(entry.name) ? [] : within(path+'/');
    return /^\.|\.md$|^LICENSE/.test(entry.name) ? [] : [path];
  });
}

for (const base of ['/', '/games/']) test(`every file the games load is saved for playing offline at ${base}`, async () => {
  const site = worker(base);
  await site.run('install');
  const saved = site.files(), pages = readdirSync(root).filter(name => name.endsWith('.html'));
  const needed = [...pages, ...['turtle-tide/', 'meadow-hop/', 'third-party/'].flatMap(within)];
  assert.deepEqual(needed.filter(name => !saved.includes(name)), [], 'missing from ASSETS in worker.js');
  for (const name of saved.filter(Boolean)) assert.doesNotThrow(() => read(name), `${name} is in ASSETS but isn't there`);
  assert.equal(new Set(saved).size, saved.length);
  assert.deepEqual(saved.filter(name => aside.some(folder => name.includes(`/${folder}/`))), []);
  for (const [, picture] of read('index.html').matchAll(/(?:src|srcset|href)="\.\/([^"]+)"/g)) assert.ok(saved.includes(picture), picture);
});

test('both 3D games load the saved copy of Three.js, and nothing comes from another site', async () => {
  const site = worker();
  await site.run('install');
  for (const page of ['turtle-tide.html', 'meadow-hop.html']) {
    const html = read(page), {imports} = JSON.parse(html.match(/<script type="importmap">([^]*?)<\/script>/)[1]);
    assert.equal(imports.three, './third-party/three-0.180.0/three.module.min.js');
    assert.ok(site.files().includes(imports.three.slice(2)));
    assert.match(html, /serviceWorker\??\.register\('\.\/worker\.js'\)/);
    assert.doesNotMatch(html, /(?:src|href)="https?:|jsdelivr/);
  }
  assert.doesNotMatch(read('worker.js'), /https?:\/\//);
});

test('an upgrade replaces the old files, and offline pages come from the new ones', async () => {
  const site = worker('/games/', {saved: [['mini-games-v45', new Set(['https://games.test/games/old.js'])]]});
  await site.run('install');
  assert.equal(site.stores.size, 2, 'the old files stay until the new ones are all there');
  await site.run('activate');
  assert.deepEqual(site.dropped, ['mini-games-v45']);
  assert.equal(await site.get('/games/turtle-tide.html', 'navigate'), 'saved https://games.test/games/turtle-tide.html');
  assert.equal(await site.get('/games/turtle-tide/sounds/dive.m4a'), 'saved https://games.test/games/turtle-tide/sounds/dive.m4a');
  assert.equal(await site.get('/games/', 'navigate'), 'saved https://games.test/games/');
  assert.equal(await site.get('/games/somewhere-else', 'navigate'), 'saved https://games.test/games/index.html');
});
