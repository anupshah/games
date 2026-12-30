import assert from 'node:assert/strict';
import { evening, shells, words } from '../turtle/shells.js';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { asking, praise, things } from '../dive/challenges.js';
import { says as guide, stays } from '../dive/guide.js';
import { Hints, ranks } from '../dive/hints.js';
import { did, other, teaching } from '../dive/lesson.js';
import { inviting } from '../life/face.js';
import { beside } from '../life/whale-shark.js';
import { words as parade } from '../life/parade.js';
import { littering, words as litter } from '../people/litter.js';
import { words as current } from '../rides/current.js';
import { words as race } from '../rides/race.js';
import { prize, riding, words as rides } from '../rides/rides.js';
import { peeking } from '../screen/book-icon.js';
import { facts, whys } from '../screen/animal-facts.js';
import { closeup } from '../screen/look-closer.js';
import { reading, stayFor, stayToTap, timing } from '../screen/reading.js';
import { offering } from '../screen/what.js';
import { guiding } from '../turtle/catching.js';
import { asking as fish } from '../turtle/effort.js';

const game = new URL('../', import.meta.url);
const file = name => readFileSync(new URL(name, game), 'utf8');

test('a time to stay is long enough for the longest of the words, and can be asked to be longer', () => {
  const long = 'one two three four five six';
  assert.equal(stayFor(long), timing.arrive+2);
  assert.equal(stayFor(['one', long]), stayFor(long));
  assert.equal(stayFor(long, 1), timing.arrive+2);
  assert.equal(stayFor(long, 9), 9);
  assert.equal(stayFor(long, 0, .5), timing.arrive+2.5);
});

test('everything that goes away by itself stays long enough to read', () => {
  const loops = {rings: 22, of: 22, had: 20, extra: 0, stars: 3, score: 999}, boxes = ['What is this?', 'What was that?', ...Object.values(facts).flatMap(f => f.asks ?? [])];
  const results = [rides.over({...loops, best: 999, fresh: false}), rides.another({...loops, added: 99, top: 99, best: 99}), rides.another({...loops, added: 0, top: 99, best: 999})];
  const asked = Object.values(things).map(t => t.words);
  const times = [
    ['a race’s advice', race.read, [race.race]],
    ['a race’s result', race.over, [race.end(999)]],
    ['the great current', current.read, [current.seen, current.on]],
    ['a ride’s advice', rides.read, [rides.on]],
    ['a ride’s result', prize.shown, results],
    ['the guide', stays, Object.values(guide)],
    ['the lesson’s tick', teaching.praise, Object.values(did)],
    ['the wrong way', teaching.other, [other]],
    ['the end of learning', guiding.praise, [guiding.cheer]],
    ['asking for fish', fish.hold, [fish.words]],
    ['litter', littering.says, Object.values(litter)],
    ['a whale nearby', inviting.says, [inviting.text, beside.text]],
    ['a challenge', asking.reads, asked],
    ['a distant challenge', asking.travelReads, asked],
    ['a challenge’s tick', asking.cheers, Object.values(praise).map(words => words+' +3 fish')],
    ...['stays', 'lingers', 'tells'].map(name => ['a box about an animal, '+name, offering[name], name === 'lingers' ? ['What was that?'] : boxes])
  ];
  for (const [name, time, texts] of times)
    for (const text of texts) assert.ok(time >= timing.arrive+reading(text)-1e-9, `${name} stays ${time} s, too short for “${text}”`);
});

test('something to tap that goes away by itself stays long enough to notice and reach, and not only to read', () => {
  const questions = kinds => ['What is this?', 'What was that?', ...kinds.flatMap(([, f]) => f.asks ?? 'What is '+f.called+'?')];
  const boxes = questions(Object.entries(facts)), passing = questions(Object.entries(facts).filter(([kind]) => kind !== 'hatch'));
  // Every button outside a dialog, which waits for the player, is in one of these two lists.
  const stays = ['met', 'help-button', 'cog', 'play', 'finish', 'sky', 'again', 'pause', 'book', 'look', 'onward', // These don't go by themselves.
    'compass']; // It only makes way for something more important, and comes back. Pause shows the same map meanwhile.
  const timed = {
    ask: [[offering.stays, offering.tells], [...boxes, ...Object.values(whys).map(w => w.name)]],
    lingers: [[offering.lingers], passing], // The same button, once the turtle has swum past.
    show: [[offering.stays, offering.lingers, offering.tells], ['Show me']],
    seek: [[asking.stays-closeup.asks], ['Show me']],
    nightfall: [[evening.stays], [[words.won(shells.slice(2,3)), evening.yes, evening.no].join(' ')]],
    later: [[evening.stays], [[words.won(shells.slice(2,3)), evening.yes, evening.no].join(' ')]],
    peek: [[peeking.stays], ['Show me', 'Tell me more']],
    retry: [[riding.offers], ['Try again Your best try counts']]
  };
  const buttons = file('../turtle-tide.html').replace(/<dialog[\s\S]*?<\/dialog>/g, '').match(/<button[^>]*>/g).map(tag => tag.match(/ id="([^"]+)"/)?.[1]);
  assert.deepEqual(buttons.sort(), [...stays, ...Object.keys(timed).filter(id => id !== 'lingers')].sort(), 'Say here whether a new button goes away by itself. If it does, time it with stayToTap() from screen/reading.js.');
  for (const [id, [times, texts]] of Object.entries(timed))
    for (const time of times) for (const text of texts) assert.ok(time >= timing.arrive+reading(text)+timing.answer-1e-9, `${id} stays ${time} s, too short to tap “${text}”`);
  assert.equal(stayToTap('What was that?'), stayFor('What was that?', 0, timing.answer));
  assert.equal(stayToTap('Go', 20), 20);
});

test('words by the turtle stay until they’ve been read, however soon their speaker stops', () => {
  const long = [parade.first.deeper, parade.follow].join(' ');
  // These go as soon as they're out of date. A ride's stars only stop early when the player presses Try again.
  for (const from of ranks.filter(from => !['explore', 'play', 'whale', 'stars', 'bite'].includes(from))) {
    const hints = new Hints();
    hints.say(from, long);
    hints.advance(.1);
    hints.say(from, '');
    hints.advance(timing.arrive+reading(long)-.05);
    assert.equal(hints.text, long, from);
  }
});

test('each part of the words on the start screen shows long enough to read', () => {
  const parts = file('../turtle-tide.html').match(/<div id="about">([\s\S]*?)<\/div>/)[1].match(/<p>.*?<\/p>/g);
  const css = file('style.css'), whole = Number(css.match(/animation: tell ([\d.]+)s/)[1]);
  const [, from, to] = css.match(/@keyframes tell .*?([\d.]+)%, ([\d.]+)% \{ opacity: 1/);
  for (const part of parts) assert.ok(whole*(to-from)/100 >= reading(part.replace(/<[^>]+>/g, '')), part);
});

// So that a new time can't quietly be a number. rides.js gets its times in the test above.
test('the times for words come from stayFor(), and no other code sets a timer for them', () => {
  const code = readdirSync(game, {recursive: true}).filter(f => f.endsWith('.js') && !/^(tests|progress-log|sound|themes)\//.test(f));
  for (const name of code.filter(f => f !== 'rides/rides.js'))
    assert.doesNotMatch(file(name), /\b(read|reads|travelReads|says|praise|cheers|tells|lingers):\s*[\d.]/, name+' has a fixed time. Use stayFor() from screen/reading.js.');
  assert.deepEqual(code.filter(f => /set(Timeout|Interval)\(/.test(file(f))), ['screen/hud.js'], 'Give any words on a new timer their time with stayFor().');
  assert.match(file('screen/hud.js'), /1000\*stayFor\(text,glows\)/);
});
