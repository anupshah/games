import assert from 'node:assert/strict';
import { exploring } from '../dive/explore.js';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { capacity } from '../turtle/air.js';
import { Chart, charting, trial } from '../screen/chart.js';
import { asking } from '../turtle/effort.js';
import { starting } from '../turtle/energy.js';
import { bindHUD } from '../screen/hud.js';
import { lasts } from '../rides/race.js';
import { GameState } from '../state.js';

// Just enough of the page for the HUD to run.
class Element {
  children = [];
  dataset = {};
  attributes = {};
  classes = new Set();
  style = {setProperty() {}};
  hidden = false;
  textContent = '';
  animations = [];
  classList = {add: name => this.classes.add(name)};
  firstChild = {textContent: ''};
  get lastElementChild() { return this.children.at(-1); }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  append(child) { child.parent = this; this.children.push(child); }
  remove() { this.parent.children = this.parent.children.filter(c => c !== this); }
  replaceChildren() { this.children = []; this.innerHTML = ''; }
  querySelector(name) { return this.children.find(c => c.classes.has(name.slice(1))); }
  animate(frames) {
    const animation = {frames, cancel() { animation.cancelled = true; }};
    this.animations.push(animation);
    return animation;
  }
  focus() { globalThis.document.activeElement = this; }
  addEventListener(name, listener) { this[name] = listener; }
}

function page({still = false, best = 0} = {}) {
  const found = new Map();
  const get = key => found.get(key) ?? found.set(key, new Element()).get(key);
  globalThis.document = {
    body: new Element(),
    getElementById: get,
    querySelector: name => get(name),
    createElement: () => new Element()
  };
  document.activeElement = document.body;
  globalThis.matchMedia = () => ({matches: still});
  globalThis.window = new Element();
  const game = new GameState();
  game.update({best});
  bindHUD(game, false);
  return {game, get, shown: () => get('cue').children.filter(c => !c.classes.has('leaving')).map(c => c.dataset.cue)};
}

test('one cue shows at a time and each stays until the next', () => {
  const {game, get, shown} = page();
  for (const cue of ['3', '2', '1']) {
    game.update({phase: 'countdown', cue});
    assert.deepEqual(shown(), [cue]);
    assert.ok(get('cue').children.length <= 2);
  }
  game.update({cue: 'Swim!', phase: 'playing'});
  assert.deepEqual(shown(), ['Swim!']);
  game.update({cue: ''});
  assert.deepEqual(shown(), []);
  // It goes once it has faded out, and not when a bubble inside it finishes.
  const [last] = get('cue').children;
  last.animationend({target: new Element()});
  assert.equal(get('cue').children.length, 1);
  last.animationend({target: last});
  assert.equal(get('cue').children.length, 0);
});

test('stopping during a cue leaves nothing to show again on return', () => {
  for (const [from, cue, to] of [['countdown', '2', 'ready'], ['playing', 'Swim!', 'paused'], ['playing', 'Swim!', 'break']]) {
    const {game, get} = page();
    game.update({phase: from, cue});
    game.update({cue: '', phase: to});
    assert.equal(get('cue').children.length, 0);
    game.update({phase: 'playing'});
    assert.equal(get('cue').children.length, 0);
  }
});

test('the score reacts once for each fish, and not to a new dive', () => {
  const {game, get} = page(), {animations} = get('.catch');
  game.update({phase: 'playing', score: 1, best: 1});
  game.update({score: 2, best: 2});
  game.update({air: 20});
  assert.equal(animations.length, 2);
  assert.ok(animations[0].cancelled && !animations[1].cancelled);
  game.update({phase: 'countdown', score: 0});
  assert.equal(animations.length, 2);
});

test('with reduced motion the score glows without moving', () => {
  const {game, get} = page({still: true});
  game.update({phase: 'playing', score: 1});
  const [{frames}] = get('.catch').animations;
  assert.ok(frames[0].boxShadow);
  assert.ok(frames.every(f => (f.scale ?? 1) === 1 && (f.rotate ?? '0deg') === '0deg'));
});

test('the end of a dive celebrates only a real best score', () => {
  const {game, get} = page({best: 5}), result = get('result');
  const dive = (score, best) => {
    game.update({phase: 'countdown', score: 0});
    game.update({phase: 'playing'});
    game.update({score, best});
    game.update({phase: 'over'});
    return result.textContent.split(/\s+·\s+/);
  };
  assert.deepEqual(dive(5, 5), ['5 fish', 'Best 5']);
  assert.deepEqual(dive(7, 7), ['7 fish', 'New best!']);
  assert.deepEqual(dive(6, 7), ['6 fish', 'Best 7']);
});

test('the panel about an animal hides the pause screen, and closing it carries on like any other pause', () => {
  const {game, get} = page({best: 9}), menu = get('main');
  game.update({phase: 'playing', score: 4});
  game.update({learning: true, phase: 'paused'});
  assert.ok(menu.hidden && get('aside').hidden);
  game.update({reason: 'look', phase: 'countdown'});
  assert.ok(menu.hidden && !get('aside').hidden);
  assert.equal(String(get('aside').dataset.again), 'true');
  // Pausing in that countdown is an ordinary pause.
  game.update({learning: false, reason: '', phase: 'paused'});
  assert.equal(menu.hidden, false);
  assert.equal(get('title').textContent || get('h1').textContent, 'Paused');
});

test('goals and controls show whenever the player is about to swim', () => {
  const {game, get} = page();
  for (const phase of ['ready', 'paused', 'rested']) {
    game.update({phase});
    // A paused dive has how to play in its own box.
    assert.ok(!get('goals').hidden && get('controls').hidden === (phase === 'paused') && get('info').hidden, phase);
  }
  for (const phase of ['over', 'finished', 'break']) {
    game.update({phase});
    assert.ok(get('goals').hidden && get('controls').hidden && !get('info').hidden, phase);
    assert.ok(get('info').textContent, phase);
  }
});

test('a player who’s still learning to swim has the steering words and the lesson on the pause screen', () => {
  const {game, get} = page();
  game.update({phase: 'paused', novice: true});
  assert.ok(!get('controls').hidden && !get('again').hidden);
});

test('a pause shows the map where the goals were, with words for a screen reader', () => {
  const {game, get} = page(), chart = new Chart(trial), view = size => chart.view({x: 62, z: -520, heading: 0}, size), drawn = [];
  game.update({phase: 'paused', map: {view, draw: (canvas, ...what) => drawn.push(what)}});
  assert.ok(!get('map').hidden && get('goals').hidden && get('controls').hidden && !get('finish').hidden);
  assert.equal(get('map').attributes['aria-label'], 'Map. '+view().words);
  assert.match(get('map').innerHTML, /<canvas.*>You are here<\/text>/s);
  const [[{turtle, width, height}, palm]] = drawn;
  assert.equal(turtle.turn, 0);
  assert.ok(palm.x > 0 && palm.x < width && palm.y < height && palm.y > height-charting.sand);
  // Nothing about the map is left for the next screen to read out, or in memory.
  game.update({phase: 'finished'});
  assert.ok(get('map').hidden && !get('map').attributes['aria-label'] && !get('map').innerHTML);
});

test('the map fills the room it has, and is drawn again when the phone is turned round', () => {
  const {game, get} = page(), sizes = [], chart = new Chart(trial), map = get('map');
  let drawings = 0;
  const shown = () => map.innerHTML.match(/<canvas style="width:([\d.]+)px;height:([\d.]+)px/).slice(1).map(Number);
  Object.assign(map, {clientWidth: 352, clientHeight: 363});
  game.update({phase: 'paused', map: {view: size => { sizes.push(size); return chart.view({x: 62, z: -520, heading: 0}, size); }, draw: () => drawings++}});
  assert.deepEqual(shown(), [352, 363]);
  Object.assign(map, {clientWidth: 332, clientHeight: 175});
  window.resize();
  assert.deepEqual(shown(), [332, 175]);
  assert.ok(Math.abs(sizes[1].width/sizes[1].height-332/175) < .01);
  // The words are never smaller than this on the screen.
  const scale = 332/sizes[1].width, words = Number(map.innerHTML.match(/font-size="([\d.]+)"/)[1]);
  assert.ok(words*scale > 13.9);
  // Drawing it uses the game's own canvas, so it must never happen in the middle of a dive.
  for (const phase of ['playing', 'finished']) {
    game.update({phase});
    assert.equal(map.innerHTML, '', phase);
    window.resize();
    assert.equal(drawings, 2, phase);
  }
});

test('Drag or Tilt is shown beside every button that starts a dive, and isn’t a button itself', () => {
  const {game, get} = page();
  for (const phase of ['ready', 'paused', 'finished', 'over', 'met', 'rested', 'break']) {
    game.update({phase, reason: phase === 'met' ? 'shark' : ''});
    assert.equal(get('steering').hidden, phase === 'break', phase);
    assert.equal(get('steering').hidden, get('play').hidden, phase);
  }
  assert.ok(get('tilt').hidden);
  game.update({tilt: true});
  assert.ok(!get('tilt').hidden);
  assert.match(get('way').textContent, /tilt forward to dive/);
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  const labels = html.match(/<p id="steering".*?<\/p>/s)[0];
  assert.doesNotMatch(labels, /<button|role=|tabindex|aria-pressed/);
  assert.equal(labels.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim(), 'Drag or Tilt');
});

test('a dive to come back to is offered in words, and ending it is asked about first', () => {
  const {game, get} = page({best: 20}), button = () => get('play').firstChild.textContent;
  assert.ok(get('welcome').hidden && get('finish').hidden && !get('goals').hidden && button() === 'Swim ');
  game.update({phase: 'ready', reason: 'back', score: 12});
  assert.equal(get('h1').textContent, 'Welcome back!');
  assert.equal(get('welcome').innerHTML, 'Carry on with your dive?');
  assert.ok(!get('welcome').hidden && get('goals').hidden && !get('finish').hidden && button() === 'Carry on ');
  assert.equal(get('finish').textContent, 'New dive');
  assert.match(get('result').textContent, /^12 fish\s+·\s+Best 20$/);
  // The main button is always the one that keeps the dive, and it takes the focus.
  document.activeElement = get('finish');
  game.update({reason: 'sure'});
  assert.equal(get('welcome').innerHTML, '<b>New dive?</b> <span>This dive with 12 fish will end.</span>');
  assert.ok(get('result').hidden);
  assert.ok(button() === 'Carry on ' && get('finish').textContent === 'Yes, new dive');
  assert.equal(document.activeElement, get('play'));
  game.update({phase: 'countdown', reason: ''});
  game.update({phase: 'paused'});
  assert.ok(get('finish').textContent === 'Finish' && get('welcome').hidden);
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  assert.match(html, /id="play" aria-describedby="title welcome /);
  assert.match(html, /<p id="welcome" hidden><\/p>\s*<div class="choices">/); // The question is beside the buttons.
});

test('a dive that was already the best still says so at the end after coming back', () => {
  const {game, get} = page({best: 12});
  game.update({phase: 'ready', reason: 'back', score: 12});
  assert.match(get('result').textContent, /Best 12/);
  game.update({phase: 'countdown', beat: 8, reason: ''});
  assert.equal(get('aside').dataset.again, true); // The numbers keep off the turtle, which is low in the frame.
  game.update({phase: 'finished'});
  assert.match(get('result').textContent, /New best!/);
});

test('the break counts down on screen', () => {
  const {game, get} = page();
  game.update({phase: 'break', seconds: 60});
  assert.match(get('info').textContent, /1:00$/);
  game.update({seconds: 9});
  assert.match(get('info').textContent, /0:09$/);
});

test('the main button takes focus when a dive stops, but never from another control', () => {
  const {game, get} = page();
  game.update({phase: 'playing'});
  document.activeElement = document.body;
  game.update({phase: 'paused'});
  assert.equal(document.activeElement, get('play'));
  game.update({phase: 'break'});
  document.activeElement = get('cog');
  game.update({phase: 'rested'});
  assert.equal(document.activeElement, get('cog'));
});

test('the title takes focus for a break, so that it is read out, and the button does afterwards', () => {
  const {game, get} = page();
  game.update({phase: 'playing'});
  document.activeElement = get('pause');
  game.update({phase: 'break', seconds: 60});
  assert.equal(document.activeElement, get('h1'));
  game.update({phase: 'rested'});
  assert.equal(document.activeElement, get('play'));
});

test('the gauge is full at full air and drains to nothing', () => {
  const {game, get} = page();
  const read = air => {
    game.update({air});
    return [get('air').value, get('fill').style.transform];
  };
  assert.deepEqual([get('air').value, get('fill').style.transform], [capacity+'s', 'scaleX(1)']);
  assert.deepEqual(read(capacity / 2), [Math.ceil(capacity / 2)+'s', 'scaleX(0.5)']);
  assert.deepEqual(read(0), ['0s', 'scaleX(0)']);
});

test('the energy bar follows energy and leaves oxygen and the warning alone', () => {
  const {game, get} = page(), oxygen = get('fill').style.transform;
  assert.equal(get('charge').style.transform, `scaleX(${starting})`);
  for (const [energy, shown] of [[.2, '20'], [.57, '57'], [1, '100']]) {
    game.update({phase: 'playing', energy});
    assert.equal(get('charge').style.transform, `scaleX(${energy})`);
    assert.equal(get('energy').attributes['aria-valuenow'], shown);
    assert.equal(String(get('power').value), shown);
    assert.equal(get('fill').style.transform, oxygen);
    assert.equal(get('notice').textContent, '');
    assert.equal(get('aside').dataset.warning, '');
  }
});

test('a race shows its seconds in a bar that drains, marks the last five, and is said once', () => {
  const {game, get} = page(), said = [];
  let words = '';
  Object.defineProperty(get('news'), 'textContent', {get: () => words, set: text => { words = text; if (text) said.push(text); }});
  game.update({phase: 'playing', energy: 1, racing: 'ready'});
  assert.equal(get('race').hidden, true);
  for (const race of [lasts, 19, 6, 5, 1]) {
    game.update({race, racing: 'on'});
    assert.equal(get('race').hidden, false);
    assert.equal(get('aside').dataset.racing, 'on');
    assert.equal(Number(get('left').value), race);
    assert.equal(get('drain').style.transform, `scaleX(${race/lasts})`);
    assert.equal(String(get('race').dataset.last), race <= 5 ? String(race) : '');
    assert.equal(get('power').value, 100);
  }
  game.update({race: 0, racing: ''});
  assert.ok(get('race').hidden && get('aside').dataset.racing === '' && words === '');
  assert.equal(said.length, 1);
  assert.ok(!get('cue').children.length && !get('notice').textContent);
});

test('the energy number is green from 35, amber from 25 and soft red below', () => {
  const {game, get} = page(), read = () => [get('power').value, get('energy').dataset.level];
  assert.deepEqual(read(), [40, 'good']);
  for (const [energy, ...shown] of [[1, 100, 'good'], [.35, 35, 'good'], [.34, 34, 'fair'], [.25, 25, 'fair'],
    [.24, 24, 'low'], [.2, 20, 'low'], [.45, 45, 'good']]) {
    game.update({energy});
    assert.deepEqual(read(), shown);
  }
});

test('the bar throbs at amber, more at red, keeps still for low oxygen, and never moves with reduced motion', () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  const read = level => {
    const [, text] = css.match(new RegExp(`&\\[data-level=${level}\\] \\{ (--swell[^}]*)\\}`));
    return Object.fromEntries([...text.matchAll(/--(\w+): ([\d.]+)/g)].map(([, name, value]) => [name, Number(value)]));
  };
  const amber = read('fair'), red = read('low');
  for (const name of ['swell', 'glow', 'ring']) assert.ok(red[name] >= amber[name]*2 && amber[name] > 0, name);
  // Amber is easy to see too: it gets bigger and most of it changes colour.
  assert.ok(amber.swell >= .05 && amber.lit > 75 && red.lit === 100);
  // Slower than the heartbeat in the low oxygen warning, and far below three flashes a second.
  assert.ok(red.pace < amber.pace && red.pace > .8);
  assert.match(css, /\[data-warning\]:not\(\[data-warning=''\]\) & \{ animation: none; \}/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*&:is\([^{]*\{ --swell: 0; --ring: 2px; \}/);
});

test('the arrow swells by a third and flashes, and only changes colour with reduced motion', async () => {
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  const [, swell] = css.match(/@keyframes pound \{ 35% \{ scale: ([\d.]+); \} \}/);
  assert.ok(swell > 1.3);
  // The space kept clear round it allows for that.
  assert.equal(readFileSync(new URL('../screen/arrow.js', import.meta.url), 'utf8').match(/const swell = ([\d.]+)/)[1], swell);
  const [, always, moving] = css.match(/&:not\(\[data-way=ahead\]\) \{([^@]*)@media \(prefers-reduced-motion: no-preference\) \{(.*?)\n    \}/s);
  assert.match(always, /flash 1s/);
  assert.doesNotMatch(always, /pound|spread|nudge/);
  for (const name of ['pound', 'spread', 'nudge']) assert.match(moving, new RegExp(name));
});

test('the turtle’s words show in their bubble, and nowhere else', () => {
  const {game, get} = page();
  game.update({phase: 'playing', asking: true});
  assert.equal(get('speech').textContent, asking.words);
  assert.equal(get('hint').textContent, '');
  game.update({asking: false});
  assert.equal(get('speech').textContent, '');
});

test('everything in the top row uses the one pill style, and nothing there sets its own height', () => {
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
  const row = html.match(/<div class="instruments">(.*?)<div id="notice"/s)[1];
  for (const id of ['reserve', 'energy', 'clock', 'pause', 'look']) assert.match(row, new RegExp(`id="${id}" class="pill`), id);
  assert.match(row, /class="pill catch"/);
  assert.equal(css.match(/^\.pill \{/gm).length, 1);
  for (const [, body] of css.matchAll(/^(?:#clock|\.catch|\.pill\.bar|#reserve) \{([^}]*)/gm)) assert.doesNotMatch(body, /\bheight|font-size/);
});

test('a hint shows its words and who they are from, apart from the warning', () => {
  const {game, get} = page();
  game.update({phase: 'playing', hint: 'Follow the arrow to a fish!', hinting: 'guide'});
  assert.equal(get('hint').textContent, 'Follow the arrow to a fish!');
  assert.equal(get('hint').dataset.from, 'guide');
  assert.equal(get('notice').textContent, '');
  game.update({hint: '', hinting: '', warning: 'up'});
  assert.equal(get('hint').textContent, '');
  assert.match(get('notice').textContent, /Swim up/);
});

test('the page starts with the same words for dragging as the game uses', () => {
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  const {get} = page();
  assert.equal(html.match(/<p id="way" class="touch">(.*?)<\/p>/s)[1], get('way').textContent);
});

test('the bars, goals and end screen all say energy and oxygen, and the warning keeps its words', () => {
  const html = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8');
  const goals = html.match(/<ul id="goals">.*?<\/ul>/s)[0], bars = html.match(/<div class="meters">.*?class="pill catch"/s)[0];
  for (const text of [goals, bars]) {
    assert.match(text, /energy/i);
    assert.match(text, /oxygen/i);
    assert.doesNotMatch(text.replace(/<[^>]*>/g, ''), /\bair\b/i);
  }
  const {game, get} = page();
  for (const [warning, words] of [['up', 'Swim up for air'], ['urgent', 'Go up now!']]) {
    game.update({phase: 'playing', warning});
    assert.equal(get('notice').textContent, words);
  }
  game.update({phase: 'over', warning: ''});
  assert.equal(get('h1').textContent, 'Out of oxygen');
  assert.match(get('info').textContent, /your oxygen runs low/);
});

test('the pause screen offers Finish, and the next place only when it is close', () => {
  const {game, get} = page({best: 9}), nearly = get('nearly'), finish = get('finish');
  const pause = next => {
    game.update({phase: 'playing'});
    game.update({phase: 'paused', next});
    assert.equal(get('play').firstChild.textContent, 'Keep swimming ');
    assert.ok(!finish.hidden);
    return nearly.hidden ? '' : nearly.textContent;
  };
  assert.equal(pause(null), '');
  assert.equal(pause({more: 2, place: 4}), '2 more fish for your 4th best dive!');
  assert.equal(pause({more: 1, place: 1}), '1 more fish for a new best!');
  assert.deepEqual([2, 3, 10].map(place => pause({more: 3, place}).match(/\d+\w\w/)[0]), ['2nd', '3rd', '10th']);
  game.update({phase: 'finished'});
  assert.ok(nearly.hidden && finish.hidden);
});

test('finishing is warm, shows the place, and never mentions oxygen', () => {
  const {game, get} = page({best: 9});
  game.update({phase: 'countdown'});
  game.update({phase: 'playing', score: 6});
  game.update({phase: 'paused'});
  document.activeElement = get('finish');
  game.update({phase: 'finished', place: 4});
  assert.deepEqual(get('result').textContent.split(/\s+·\s+/), ['6 fish', '4th best dive', 'Best 9']);
  assert.doesNotMatch(get('h1').textContent + get('info').textContent, /\b(air|oxygen|energy)\b/i);
  assert.equal(document.activeElement, get('play'));
});

test('a shark and a jellyfish each have their own kind end screen, which says what to do next time', () => {
  const seen = new Set();
  for (const reason of ['shark', 'jellyfish']) {
    const {game, get} = page({best: 9});
    game.update({phase: 'countdown'});
    game.update({phase: 'met', reason, score: 6, place: 2});
    const heading = get('h1').textContent, text = get('info').textContent;
    assert.ok(heading.includes(reason));
    assert.match(text, /Next time/);
    assert.doesNotMatch(heading+text, /oxygen|dead|die|hurt|attack|bite|danger/i);
    assert.ok(text.split(' ').length <= 24, text);
    assert.match(get('result').textContent, /6 fish .* 2nd best dive .* Best 9/);
    assert.ok(!get('play').hidden && get('finish').hidden && get('goals').hidden);
    seen.add(text);
  }
  assert.equal(seen.size, 2);
});

test('every control the scripts look up by id is in the page', () => {
  const read = file => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
  const html = read('../turtle-tide.html');
  for (const [, id] of read('screen/hud.js').matchAll(/element\('([\w-]+)'\)/g)) assert.ok(html.includes(`id="${id}"`), id);
});

test('the loading bar expects about as many scripts as the game loads', () => {
  const read = name => readFileSync(new URL(`../${name}`, import.meta.url), 'utf8'), scripts = new Set(['main.js']);
  for (const name of scripts) for (const [, found] of read(name).matchAll(/from '(\.[^']+)'/g)) scripts.add(new URL(found, `file:///${name}`).pathname.slice(1));
  const most = Number(read('../turtle-tide.html').match(/scripts = (\d+)/)[1]), all = scripts.size+2; // Three.js is two more.
  assert.ok(all <= most && all > most*.9, `${all} of ${most}`);
});

test('a whole breath fills the oxygen bar however long the rings have made it, and the start screen shows them only after a ride', () => {
  const {game, get} = page();
  game.update({phase: 'ready', reason: ''});
  assert.ok(get('loops').hidden);
  assert.equal(get('fill').style.transform, 'scaleX(1)');
  game.update({loops: [[15, 15], [9, 19], [0, 22]], extra: 6, stamina: 32, full: 96.4, air: 96.4});
  game.update({phase: 'countdown'});
  assert.ok(!get('reserve').dataset.won, 'nothing is new');
  assert.equal(get('fill').style.transform, 'scaleX(1)');
  game.update({air: 48.2});
  assert.equal(get('fill').style.transform, 'scaleX(0.5)');
  game.update({phase: 'ready'});
  assert.ok(!get('loops').hidden);
  assert.match(get('loops').innerHTML, /training ride 1, 15 of 15; training ride 2, 9 of 19; training ride 3, 0 of 22\. [^]*\+6 seconds of oxygen\n\+32 seconds of energy/);
  game.update({reason: 'sure'});
  assert.ok(get('loops').hidden);
});

test('the words about the map show the picture that’s on its button, and a screen reader only gets the words', () => {
  const {game, get} = page(), hint = get('hint'), find = document.querySelector;
  const button = readFileSync(new URL('../../turtle-tide.html', import.meta.url), 'utf8').match(/<svg class="opens".*<\/svg>/)[0];
  document.querySelector = name => name === '#compass .opens' ? {outerHTML: button} : find(name);
  try { game.update({phase: 'playing', hint: exploring.map, hinting: 'explore'}); } finally { document.querySelector = find; }
  assert.ok(hint.innerHTML.includes(button) && /^<svg [^>]*aria-hidden="true"/.test(button));
  assert.equal(hint.innerHTML.replace(button, '').replace(/\s+/g, ' '), 'Tap the map to see the way to shore');
});

test('words can have small pictures, and what was won stands out', () => {
  const {game, get} = page(), hint = get('hint');
  game.update({hint: 'Swim up'});
  assert.equal(hint.textContent, 'Swim up');
  game.update({hint: ':ring: 3 of 15 rings\n:air: +1 second of oxygen'});
  assert.equal(hint.textContent, '3 of 15 rings\n+1 second of oxygen');
  assert.match(hint.innerHTML, /^<svg class="loop".*3 of 15 rings\n<b class="won"><svg class="bubbles".*<\/svg> \+1 second of oxygen<\/b>$/);
});
