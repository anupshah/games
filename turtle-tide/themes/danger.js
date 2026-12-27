import { sounds } from '../sound/audio.js';
import { lasts, windup } from '../rides/race.js';

const element = id => document.getElementById(id);
const versions = [
  {name: 'Shark', kind: 'shark', about: 'Two low notes, taking turns in one even pulse. It starts slowly and quietly, then gets faster, louder and heavier, but stays on the same two notes. This is the one in the game.'},
  {name: 'Shark, creeping upwards', kind: 'creeping', about: 'The same, but the pair climbs by two semitones on the way from far to near. This one is only here, to compare.'},
  {name: 'Jellyfish', kind: 'jellyfish', about: 'Real electricity, with the shark\'s two notes further back. Far off it\'s a faint fizz with a snap now and then. Very near, it crackles, and arcs jump from side to side. Now and then there\'s a clear "bzzzt", like a faulty neon light, and more often the nearer it is. This is the one in the game.'},
  {name: 'Jellyfish, electricity only', kind: 'electricity', about: 'The same electricity on its own, without the two notes. This one is only here, to compare.'},
  {name: 'Shark in a race', kind: 'shark', race: true, about: 'The two low notes and their drums join the race music, taking turns evenly on its beat. They get heavier as it gets nearer, but not faster. The race starts again when it ends.'},
  {name: 'Jellyfish in a race', kind: 'jellyfish', race: true, about: 'The same two notes, further back, with the electricity over them. The electricity doesn\'t follow the beat.'}
];
// Only a shark is heard before its warning, and not in a race.
const stalks = item => !item?.race && !['jellyfish', 'electricity'].includes(item?.kind);
const approach = 6, inRace = 4; // Seconds for an animal to reach the turtle.
const lead = 4; // A shark is heard coming for this long first.
const game = {phase: 'playing', sound: true, music: true, warning: '', breathing: false, watch() {}};
const audio = sounds(game);
let current, last = performance.now(), near = 0, coming = 0, raced = 0, passing = -1, left = 0, breath = 0;

for (const item of versions) {
  const row = document.createElement('li'), words = document.createElement('div');
  const heading = document.createElement('h2'), text = document.createElement('p');
  heading.textContent = item.name;
  text.textContent = item.about;
  words.append(heading, text);
  item.row = row;
  item.button = document.createElement('button');
  item.button.onclick = () => current === item ? stop() : start(item);
  row.append(words, item.button);
  element('versions').append(row);
}
function show() {
  for (const item of versions) {
    const on = item === current;
    item.button.textContent = on ? 'Stop' : 'Play';
    item.button.setAttribute('aria-label', `${on ? 'Stop' : 'Play'} ${item.name}`);
    item.row.classList.toggle('playing', on);
  }
  element('pass').disabled = !current;
  element('fish').disabled = element('low').disabled = !current || !element('ocean').checked;
  element('status').textContent = current ? `Playing: ${current.name}` : 'Play something first.';
}
function move(value) {
  near = value;
  coming = near ? 1 : 0;
  element('near').value = Math.round(100 * near);
}
function settle() {
  left = breath = 0;
  Object.assign(game, {warning: '', breathing: false});
}
function stop() {
  settle();
  audio.mute();
  audio.restartMusic();
  current = undefined;
  passing = -1;
  show();
}
function start(item) {
  stop();
  current = item;
  raced = 0;
  audio.unlock();
  show();
}
element('near').oninput = () => {
  passing = -1;
  near = Number(element('near').value) / 100;
  coming = near || stalks(current) ? 1 : 0;
};
for (const button of document.querySelectorAll('[data-near]')) button.onclick = () => {
  passing = -1;
  move(Number(button.dataset.near) / 100);
};
element('pass').onclick = () => { passing = 0; };
element('ocean').onchange = () => {
  settle();
  audio.calm();
  game.sound = element('ocean').checked;
  if (current) audio.unlock();
  show();
};
element('fish').onclick = () => audio.fish();
element('low').onclick = () => { if (!left && !breath) left = 10; };
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

// The same rise and fall as a turtle that only just misses the animal.
function pass(dt) {
  if (passing < 0) return;
  passing += dt;
  const early = stalks(current) ? lead : 0;
  if (passing < early) {
    move(0);
    coming = passing / lead;
    return;
  }
  const reach = early + (current.race ? inRace : approach);
  move(passing < reach ? .95 * (passing - early) / (reach - early) : .95 * Math.exp((reach - passing) / .7));
  if (passing > reach && near < .004) {
    move(0);
    passing = -1;
  }
}
function air(dt) {
  if (left) {
    left = Math.max(0, left - dt);
    if (left > .8) {
      game.warning = left > 6 ? 'up' : 'urgent';
      audio.urgent(left);
      element('status').textContent = `Oxygen left: ${Math.ceil(left)}`;
      return;
    }
    left = 0;
    breath = 1;
    Object.assign(game, {warning: '', breathing: true});
    audio.calm();
    audio.breath();
    element('status').textContent = 'Taking a breath';
  } else if (breath && !(breath = Math.max(0, breath - dt))) {
    game.breathing = false;
    show();
  }
}
setInterval(() => {
  const now = performance.now(), dt = (now - last) / 1000;
  last = now;
  if (!current) return;
  pass(dt);
  air(dt);
  // A few seconds of Golden trail between races.
  raced = (raced + dt) % (windup + lasts + 6);
  const since = current.race && raced < windup + lasts ? raced : -1;
  audio.update(breath ? .5 : 6, 0, dt, false, .5, since, element('tired').checked ? 1 : 0, {near, kind: near ? current.kind : '', coming});
}, 40);
show();
