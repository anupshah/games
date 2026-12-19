import * as THREE from 'three';
import { rabbit, entity, sizes, shadow } from './entities.js';
import { landscape, center, heading } from './landscape.js';
import { createAudio } from './audio.js';
import { createPuffs } from './particles.js';
import { createMenu } from './menu.js';

const $ = selector => document.querySelector(selector);
const canvas = $('canvas');
const main = $('main');
const play = $('#play');
const pause = $('#pause');
const pauseLabel = pause.querySelector('span');
const countdown = $('#countdown');
const clock = $('#clock');
const clockLabel = $('#clock-label');
const result = main.querySelector('section');
const resultMessage = result.querySelector('p');
const audio = createAudio($('#mute'), $('#music'), $('#sfx'));
const menu = createMenu({
  onOpen: pauseGame,
  onResume: resumeGame,
  onNewRun: start,
  unlockAudio: audio.unlock
});
const sidePanelLayout = matchMedia('(min-aspect-ratio: 3/2) and (max-height: 500px)');
const sessionKey = 'meadowHopSessionStart';
const pausedAtKey = 'meadowHopSessionPausedAt';
const pausedMsKey = 'meadowHopSessionPausedMs';
const sessionLength = 10 * 60_000;
const breakLength = 60_000;
let started = Number(sessionStorage.getItem(sessionKey));
let pausedAt = Number(sessionStorage.getItem(pausedAtKey));
let pausedMs = Number(sessionStorage.getItem(pausedMsKey));
let state = 'ready';
let pausedRun = false;
let freshSessionOnGo = false;
let countdownLeft = 0;
let goUntil = 0;

function formatTime(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}

function sessionDeadline() {
  return started + sessionLength + pausedMs;
}

function startClock() {
  const now = Date.now();
  if (!started || freshSessionOnGo) {
    started = now;
    pausedMs = 0;
    sessionStorage.setItem(sessionKey, started);
  } else if (pausedAt) {
    pausedMs += now - pausedAt;
  } else {
    return;
  }
  pausedAt = 0;
  sessionStorage.setItem(pausedMsKey, pausedMs);
  sessionStorage.removeItem(pausedAtKey);
}

function pauseClock() {
  const now = Date.now();
  if (now >= sessionDeadline()) return;
  pausedAt = now;
  sessionStorage.setItem(pausedAtKey, pausedAt);
}

function updateClock() {
  if (!started || (state === 'countdown' && freshSessionOnGo)) return true;
  const remaining = sessionDeadline() - (pausedAt || Date.now());
  // Anchor the break to the adjusted deadline so its minute keeps counting during reloads.
  const rest = remaining + breakLength;
  const time = formatTime(remaining > 0 ? remaining : rest);
  if (clock.textContent !== time) clock.textContent = time;
  if (remaining > 0) return true;

  if (state !== 'break') finish(true);
  const message = rest > 0 ? 'Time to stretch!' : 'Ready to hop again?';
  if (resultMessage.textContent !== message) resultMessage.textContent = message;
  const breakComplete = rest <= 0;
  if (play.hidden === breakComplete) {
    play.hidden = !breakComplete;
    menu.update(state, breakComplete);
  }
  return false;
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
const scene = new THREE.Scene();
const puffs = createPuffs(scene);
scene.fog = new THREE.FogExp2(0xd6faff, .016);
const camera = new THREE.PerspectiveCamera(58, 1, .1, 100);
camera.rotation.order = 'YXZ';
let narrow;
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  // Pull back on portrait screens so upcoming bends and side lanes stay visible.
  narrow = THREE.MathUtils.clamp((.9-camera.aspect)/.45, 0, 1);
  camera.position.y = 3.3 + narrow*2.3;
  camera.position.z = 6 + narrow*3.5;
  camera.rotation.x = -.205 - narrow*.05;
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener('resize', resize);
scene.add(new THREE.HemisphereLight(0xfffbff, 0xffdac9, 1.68));
const sun = new THREE.DirectionalLight(0xfff5dc, 2.14);
sun.position.set(-6, 9, 4);
scene.add(sun);
const scroll = landscape(scene);
const bunny = rabbit();
const shade = shadow(.54);
const rider = new THREE.Group();
rider.add(bunny.body, bunny.stars, shade, camera);
let fall = null;
let greeting = true;
scene.add(rider);

const keys = new Set();
const objects = [];
const pool = new Map();
const startSpeed = 9;
const maxSpeed = startSpeed * 1.2;
const acceleration = (maxSpeed - startSpeed) / 120;
let speed = startSpeed;
const gravity = 22;
const launch = 9.4;
const trackEdge = 3.4;
let x, target, height, velocity, distance, nextRow, score;
let gesture = null;

function spawn(kind, lane, ahead, altitude = 0) {
  if (!pool.has(kind)) pool.set(kind, []);
  let item = pool.get(kind).pop();
  if (!item) {
    const model = entity(kind);
    const spot = shadow(sizes[kind][0]);
    const frame = new THREE.Group();
    frame.add(model, spot);
    item = { kind, model, spot, frame };
  }
  item.base = altitude;
  item.model.position.set(lane, altitude, -ahead);
  item.spot.position.set(lane, .014, -ahead);
  scene.add(item.frame);
  objects.push(item);
}

function recycle(index) {
  const [item] = objects.splice(index, 1);
  scene.remove(item.frame);
  pool.get(item.kind).push(item);
}

function row(ahead) {
  const lane = (Math.floor(Math.random()*3)-1)*2.6;
  const kind = ['rock', 'mushroom', 'hedgehog', 'bees'][Math.floor(Math.random()*4)];
  spawn(kind, lane, ahead, kind === 'bees' ? 2.65 : 0);
  const arc = kind !== 'bees' && Math.random() < .55;
  const trail = arc ? lane : lane === 0 ? 2.6 : 0;
  const jumpLength = speed * 2 * launch / gravity;
  for (let i = -2; i <= 2; i++) {
    const lift = arc ? launch**2 / (2*gravity) * (1-(i/2)**2) : 0;
    spawn('carrot', trail, ahead + i*jumpLength/4, .68+lift);
  }
}

function prepare() {
  while (objects.length) recycle(0);
  puffs.clear();
  speed = startSpeed;
  x = target = height = velocity = distance = score = 0;
  $('#score').textContent = score;
  for (let i = 0; i < 4; i++) spawn('carrot', 0, 3+i*3.4, .68);
  spawn('mushroom', -2.6, 8);
  spawn('rock', 2.6, 13);
  spawn('hedgehog', 0, 19);
  spawn('bees', -2.6, 24, 2.65);
  nextRow = 32;
}

function start() {
  if (!['ready', 'over', 'paused'].includes(state) || !updateClock()) return;
  if (state === 'paused') menu.record(score);
  greeting = state === 'ready';
  pausedRun = false;
  fall = null;
  prepare();
  startCountdown();
}

function startCountdown(afterBreak = false) {
  audio.unlock();
  freshSessionOnGo = afterBreak;
  state = 'countdown';
  updatePauseButton();
  main.hidden = true;
  countdownLeft = 3;
  countdown.replaceChildren();
  countdown.hidden = false;
  advanceCountdown(0);
}

function advanceCountdown(dt) {
  countdownLeft = Math.max(0, countdownLeft - dt);
  if (!countdownLeft) {
    enterPlay();
    showCountdown('Go!');
    audio.go();
    goUntil = performance.now() + 650;
    return;
  }

  const step = String(Math.ceil(countdownLeft));
  if (countdown.textContent === step) return;
  showCountdown(step);
  audio.countdown();
}

function showCountdown(text) {
  const digit = document.createElement('span');
  digit.textContent = text;
  if (text === 'Go!') digit.className = 'go';
  countdown.replaceChildren(digit);
}

function clearControls() {
  keys.clear();
  target = x;
  gesture = null;
}

function finish(expired) {
  audio.bees(0);
  if (expired) audio.breakTime();
  else {
    const highScore = menu.record(score);
    const collected = `You collected ${score} carrot${score === 1 ? '' : 's'}!`;
    resultMessage.textContent = highScore ? `${collected} Top 10 score!` : collected;
    const phase = distance*3.5;
    const hop = height || (1-Math.cos(phase))*.084;
    fall = { time:0, x, hop, duration:.46+.12*hop,
      pitch:velocity*.025 + .05*Math.sin(phase) };
    audio.collision();
    pauseClock();
  }
  clearControls();
  pausedRun = expired && (state === 'playing' || state === 'paused');
  state = expired ? 'break' : 'over';
  updatePauseButton();
  goUntil = 0;
  countdown.hidden = true;
  main.hidden = false;
  $('h1').hidden = true;
  result.hidden = false;
  result.querySelector('h2').textContent = expired ? 'Break Time!' : 'Nice run!';
  if (expired) clockLabel.textContent = 'Break left';
  $('.controls').hidden = true;
  play.hidden = expired;
  play.textContent = expired ? 'Resume' : 'Play Again';
}

function resume() {
  if (Date.now() < sessionDeadline() + breakLength) return;
  clockLabel.textContent = 'Break in';
  clock.textContent = formatTime(sessionLength);
  if (!pausedRun) prepare();
  startCountdown(true);
}

function pauseGame() {
  if (state !== 'playing' || !updateClock()) return;
  pauseClock();
  clearControls();
  audio.bees(0);
  audio.music(false);
  goUntil = 0;
  countdown.hidden = true;
  state = 'paused';
  updatePauseButton();
}

function resumeGame() {
  if (state === 'break') resume();
  else if (state === 'paused') {
    audio.unlock();
    enterPlay();
  }
}

pause.onclick = () => {
  if (state === 'playing') pauseGame();
  else resumeGame();
};

function enterPlay() {
  fall = null;
  greeting = false;
  startClock();
  freshSessionOnGo = false;
  state = 'playing';
  updatePauseButton();
  canvas.focus({ preventScroll: true });
}

function updatePauseButton() {
  const paused = state === 'paused';
  pause.hidden = !paused && state !== 'playing';
  pause.classList.toggle('is-paused', paused);
  pauseLabel.textContent = paused ? 'Resume' : 'Pause';
  pause.setAttribute('aria-label', paused ? 'Resume game' : 'Pause game');
  menu.update(state, false);
}

function jump() {
  if (height !== 0 || velocity !== 0 || state !== 'playing') return;
  audio.unlock();
  audio.hop();
  velocity = launch;
}
window.addEventListener('keydown', event => {
  if (menu.open || state === 'break' || !['ArrowLeft','ArrowRight','KeyA','KeyD','Space','ArrowUp'].includes(event.code)) return;
  if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  if (event.repeat) return;
  if (state !== 'playing') {
    if (event.code === 'Space' && state !== 'paused') start();
    return;
  }
  keys.add(event.code);
  if (event.code === 'Space' || event.code === 'ArrowUp') jump();
});
window.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', clearControls);
document.addEventListener('visibilitychange', () => {
  clearControls();
  if (document.hidden) {
    audio.bees(0);
    audio.music(false);
  }
  updateClock();
});

canvas.onpointerdown = event => {
  if (state !== 'playing' || gesture || !event.isPrimary || event.button !== 0) return;
  canvas.setPointerCapture(event.pointerId);
  gesture = {
    id: event.pointerId, x: event.clientX, y: event.clientY,
    tap: true, mode: null
  };
};

function readGesture(event) {
  if (gesture?.id !== event.pointerId || gesture.mode === 'vertical') return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) > 8) gesture.tap = false;
  if (gesture.mode === 'drag' || (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy))) {
    gesture.mode = 'drag';
    const dragRange = THREE.MathUtils.clamp(canvas.clientWidth * .6, 200, 360);
    target = THREE.MathUtils.clamp(target + dx * 2 * trackEdge / dragRange, -trackEdge, trackEdge);
    gesture.x = event.clientX;
  } else if (Math.abs(dy) >= 24 && Math.abs(dy) >= Math.abs(dx)) {
    gesture.mode = 'vertical';
    if (dy < 0) jump();
  }
}

canvas.onpointermove = readGesture;
canvas.onpointerup = event => {
  if (gesture?.id !== event.pointerId) return;
  readGesture(event);
  if (gesture.tap) jump();
  cancelGesture(event);
};

function cancelGesture(event) {
  if (gesture?.id === event.pointerId) gesture = null;
}
canvas.onpointercancel = canvas.onlostpointercapture = cancelGesture;

function advance(dt) {
  const right = keys.has('ArrowRight') || keys.has('KeyD');
  const left = keys.has('ArrowLeft') || keys.has('KeyA');
  target = THREE.MathUtils.clamp(target + (right-left)*dt*7, -trackEdge, trackEdge);
  x = THREE.MathUtils.damp(x, target, 16, dt);
  const wasAirborne = height > 0;
  if (dt > 0) {
    height = Math.max(0, height + velocity*dt - gravity*dt*dt/2);
    velocity = height ? velocity-gravity*dt : 0;
  }
  speed = Math.min(maxSpeed, speed + acceleration*dt);
  distance += speed*dt;
  if (wasAirborne && height === 0) {
    const angle = heading(distance);
    puffs.emit(center(distance) + x*Math.cos(angle), .12, -x*Math.sin(angle));
  }
  if (nextRow-distance < 38) {
    row(nextRow-distance);
    nextRow += 14 + Math.random()*4;
  }
  let buzz = 0;
  for (let i = objects.length-1; i >= 0; i--) {
    const { model, spot, kind } = objects[i];
    const pos = model.position;
    spot.position.z = pos.z += speed*dt;
    if (pos.z > 5) {
      recycle(i);
      continue;
    }
    if (kind === 'bees' && pos.z > -9) {
      const proximity = 1 - Math.hypot(pos.z, pos.x-x, pos.y-height-.8)/9;
      buzz = Math.max(buzz, proximity);
    }
    const [radius, size] = sizes[kind];
    if (Math.abs(pos.z) > radius+.32 || Math.abs(pos.x-x) > radius+.32) continue;
    const bottom = kind === 'bees' || kind === 'carrot' ? pos.y-size : 0;
    if (height >= pos.y+size || height+1.3 <= bottom) continue;
    if (kind !== 'carrot') return finish(false);
    $('#score').textContent = ++score;
    const s = distance-pos.z;
    const angle = heading(s);
    puffs.emit(center(s) + pos.x*Math.cos(angle), pos.y, pos.z - pos.x*Math.sin(angle), true);
    audio.carrot();
    recycle(i);
  }
  audio.bees(buzz);
}

function animate(time) {
  scroll(distance, time);
  rider.position.x = center(distance);
  rider.rotation.y = heading(distance);
  const phase = distance*3.5;
  const hop = height || (1-Math.cos(phase))*.084;
  bunny.body.position.set(x, hop, 0);
  bunny.body.rotation.z = (x-target)*.09;
  bunny.body.rotation.x = velocity*.025 + .05*Math.sin(phase);
  const elapsed = state === 'countdown' ? 3-countdownLeft : 0;
  bunny.pose(time, phase, height/2, greeting ? 1-THREE.MathUtils.smoothstep(elapsed,0,.32) : 0);
  if (greeting && elapsed) bunny.turnAround(elapsed);
  if (fall) {
    const cues = bunny.tumble(fall, elapsed);
    if (cues?.sparkle && !fall.twinkled) {
      audio.twinkle();
      fall.twinkled = true;
    }
    if (cues?.pushing && !fall.sprang) {
      audio.boing();
      fall.sprang = true;
    }
  }
  shade.position.x = bunny.body.position.x;
  shade.position.z = bunny.body.position.z + .56*Math.sin(bunny.body.rotation.x);
  shade.scale.setScalar(1-bunny.body.position.y*.18);
  for (const { kind, model, base, frame } of objects) {
    // Rotate about the row center while keeping local x/z intact for collisions.
    const z = model.position.z;
    const s = distance-z;
    const angle = heading(s);
    frame.rotation.y = angle;
    frame.position.set(center(s)-z*Math.sin(angle), 0, z*(1-Math.cos(angle)));
    if (kind === 'bees') model.userData.buzz(time);
    if (!base) continue;
    model.position.y = base+.09*Math.sin(time*3+model.position.z*.4);
    if (kind === 'carrot') model.rotation.y = time*2 + model.position.z*.2;
  }
}

prepare();
animate(performance.now()/1000);
play.textContent = 'Play';
play.disabled = false;
play.onclick = () => state === 'break' ? resume() : start();
updatePauseButton();
menu.enable();
updateClock();
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(.05, (now-last)/1000);
  last = now;
  updateClock();
  if (state === 'countdown' && !menu.open && !document.hidden) advanceCountdown(dt);
  if (state === 'playing') advance(dt);
  audio.music(state === 'playing');
  if (goUntil && now >= goUntil) {
    goUntil = 0;
    countdown.hidden = true;
  }
  if (state === 'over') fall.time += dt;
  if (state === 'playing' || state === 'ready' || state === 'over' ||
      (state === 'countdown' && !pausedRun)) animate(now/1000);
  const followX = bunny.body.position.x * Math.min(1-.28*narrow, .85/camera.aspect);
  const framingResult = state === 'over' || state === 'break' || (state === 'countdown' && freshSessionOnGo);
  // Keep the rabbit clear of the panel on the right, even mid-jump in the right lane.
  camera.position.x = framingResult && sidePanelLayout.matches ? Math.max(x, followX) : followX;
  if (state !== 'paused') puffs.update(dt, state === 'playing' ? speed : 0);
  renderer.render(scene, camera);
});
