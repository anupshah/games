import { sounds } from '../sound/audio.js';
import * as tune from '../sound/tune.js';
import * as firstVersion from './golden-trail-first.js';
import * as littleFins from './little-fins.js';
import * as bigBlue from './big-blue.js';

const element = id => document.getElementById(id);
const clock = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
const tunes = [
  {theme: tune, note: 'In the game now'},
  {theme: firstVersion},
  {theme: littleFins},
  {theme: bigBlue},
  {theme: {name: 'No tune', about: 'Just the ocean and the game sounds, to compare.'}, silent: true}
];
let current, last = performance.now(), left = 0, breath = 0, trip = 0;

// Each tune has its own copy of the game's sound code, so the mix is the same.
for (const item of tunes) {
  const {name, about, sections, tempo} = item.theme, row = document.createElement('li');
  const heading = document.createElement('h2'), text = document.createElement('p'), info = document.createElement('small');
  item.game = {phase: 'playing', sound: true, music: false, warning: '', breathing: false, watch() {}};
  item.audio = sounds(item.game, item.silent ? undefined : item.theme);
  item.row = row;
  item.button = document.createElement('button');
  heading.textContent = name;
  text.textContent = about;
  if (!item.silent) {
    const eighths = sections.flatMap(s => s.bars).reduce((sum, [, line]) => sum + line.split(' ').length, 0);
    info.textContent = `Repeats after ${clock(eighths * 30 / tempo)}${item.note ? ` · ${item.note}` : ''}`;
  }
  const words = document.createElement('div');
  words.append(heading, text, info);
  row.append(words, item.button);
  element('tunes').append(row);
  item.button.onclick = () => current === item ? stop() : start(item);
  label(item);
}
function label(item) {
  const on = item === current;
  item.button.textContent = on ? 'Stop' : 'Play';
  item.button.setAttribute('aria-label', `${on ? 'Stop' : 'Play'} ${item.theme.name}`);
  item.row.classList.toggle('playing', on);
}
function sink(depth) {
  element('depth').value = depth;
  element('metres').value = `${Math.round(depth)} m`;
}
// The turtle takes about seven seconds to reach 30 m and three to come back up.
function travel(dt) {
  if (!trip) return;
  trip = Math.max(0, trip - dt);
  const spent = 24 - trip;
  sink(spent < 7 ? 2 + 4 * spent : spent < 17 ? 30 : Math.max(2, 30 - 9 * (spent - 17)));
}
function show() {
  tunes.forEach(label);
  element('fish').disabled = element('low').disabled = !current || !element('ocean').checked;
  element('dive').disabled = !current;
  element('status').textContent = !current ? 'Play something first.' : `Playing: ${current.theme.name}`;
}
function settle() {
  left = breath = trip = 0;
  if (current) Object.assign(current.game, {warning: '', breathing: false});
}
function stop() {
  if (!current) return;
  settle();
  current.audio.mute();
  current.audio.restartMusic();
  current = undefined;
  show();
}
function start(item) {
  stop();
  current = item;
  Object.assign(item.game, {sound: element('ocean').checked, music: !item.silent});
  item.audio.unlock();
  show();
}
element('ocean').onchange = () => {
  settle();
  if (current) {
    current.audio.calm();
    current.game.sound = element('ocean').checked;
    current.audio.unlock();
  }
  show();
};
element('depth').oninput = () => {
  trip = 0;
  sink(Number(element('depth').value));
};
element('dive').onclick = () => { trip = 24; };
element('fish').onclick = () => current.audio.fish();
element('low').onclick = () => { if (!left && !breath) left = 10; };
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

function air(dt) {
  const {audio, game} = current;
  if (left) {
    left = Math.max(0, left - dt);
    if (left > .8) {
      game.warning = left > 6 ? 'up' : 'urgent';
      audio.urgent(left);
      element('status').textContent = `Air left: ${Math.ceil(left)}`;
    } else {
      left = 0;
      breath = 1;
      game.warning = '';
      game.breathing = true;
      audio.calm();
      audio.breath();
      element('status').textContent = 'Taking a breath';
    }
  } else if (breath) {
    breath = Math.max(0, breath - dt);
    if (!breath) {
      game.breathing = false;
      show();
    }
  }
}
setInterval(() => {
  const now = performance.now(), dt = (now - last) / 1000;
  last = now;
  if (!current) return;
  travel(dt);
  air(dt);
  current.audio.update(breath ? .5 : Number(element('depth').value), 0, dt, false);
}, 40);
