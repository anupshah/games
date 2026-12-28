import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { kinds as curious } from '../life/curious-fish.js';
import { animals, breeds } from '../life/encounters.js';
import { kinds as harmless } from '../life/harmless.js';
import { links } from '../dive/lesson.js';
import { rides } from '../rides/rides.js';
import { testHost } from '../screen/test-host.js';
import { current, modes, tryMenu } from '../screen/try-menu.js';

// The values of `try` that the game does something with.
function recognised() {
  const main = readFileSync(new URL('../main.js', import.meta.url), 'utf8');
  let starts = main.match(/^const starts = \{(.*)\};$/m)[1], before;
  do { before = starts; starts = starts.replace(/\([^()]*\)|\{[^{}]*\}/g, ''); } while (starts !== before);
  const names = [...starts.matchAll(/(?:^|,)\s*(\w+):/g)].map(found => found[1]);
  for (const [, name] of main.matchAll(/params\.get\('try'\)[!=]==\s*'(\w+)'/g)) names.push(name);
  for (const [, list] of main.matchAll(/\[([^\]]*)\]\.includes\(params\.get\('try'\)\)/g)) names.push(...list.match(/\w+/g));
  names.push(...main.match(/\{(animals:\w+,book:\w+)\}/)[1].split(',').map(pair => pair.split(':')[0]));
  return new Set([...names, ...Object.keys(animals), ...breeds, ...Object.keys(curious), ...harmless, ...links, ...rides.map((_, i) => `course${i+1}`)]);
}
const tries = modes.slice(1).map(([, query]) => new URLSearchParams(query).get('try'));

test('the menu is only on for this machine and private networks', () => {
  for (const name of ['localhost', '127.0.0.1', '[::1]', 'mac.local', '10.0.0.4', '172.16.0.1', '172.31.255.1', '192.168.1.36', '[fd12:3456::1]']) assert.ok(testHost(name), name);
  for (const name of ['', 'anupshah.github.io', 'rawcdn.githack.com', 'localhost.example.com', 'local', '10.example.com', '192.168.1.36.example.com', '172.15.0.1', '172.32.0.1', '8.8.8.8', '[2001:db8::1]']) assert.ok(!testHost(name), name);
});

test('every mode in the list is one the game recognises', () => {
  const known = recognised();
  assert.deepEqual(tries.filter(name => !known.has(name)), []);
  assert.equal(new Set(modes.map(([, query]) => query)).size, modes.length);
});

test('every mode the game recognises is in the list', () => {
  const same = ['course', 'learn2', 'learn3']; // Other names for modes that are listed.
  assert.deepEqual([...recognised()].filter(name => !tries.includes(name) && !same.includes(name)), []);
});

test('the running mode is the one that matches the most of the address', () => {
  assert.equal(current(''), '');
  assert.equal(current('?try=humpbacks'), 'try=humpbacks');
  assert.equal(current('?try=humpbacks&seed=1&alongside=1'), 'try=humpbacks&alongside=1');
  assert.equal(current('?try=waves&waves=0'), 'try=waves&waves=0');
  assert.equal(current('?stats'), undefined);
});

test('the button that opens the menu goes in the settings panel', () => {
  const added = {};
  const element = () => ({append() {}, setAttribute() {}, addEventListener() {}});
  globalThis.document = {createElement: element, head: element(), body: element(),
    querySelector: name => ({append: child => { added[name] = child; }})};
  tryMenu({search: ''});
  assert.equal(added['#settings .rows'].textContent, 'Try');
});

test('the settings panel has a switch for each setting, and the screens have only two buttons above them', () => {
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  const ids = from => [...html.match(from)[0].matchAll(/<button id="(\w+)"/g)].map(found => found[1]);
  assert.deepEqual(ids(/<div class="audio">[\s\S]*?<\/div>/), ['met', 'cog']);
  assert.deepEqual(ids(/<dialog id="settings"[\s\S]*?<\/dialog>/), ['music', 'sound', 'tilting', 'evening']);
});
