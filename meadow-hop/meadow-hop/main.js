import * as THREE from 'three';
import { rabbit, entity, sizes, shadow } from './entities.js';
import { landscape, center, heading } from './landscape.js';
import { createAudio } from './audio.js';
import { createPuffs } from './particles.js';

const $ = selector => document.querySelector(selector);
const canvas = $('canvas');
const play = $('#play');
const audio = createAudio($('#mute'));
const sessionKey = 'meadowHopSessionStart';
const sessionLength = 10 * 60_000;
const breakLength = 60_000;
let started = Number(sessionStorage.getItem(sessionKey));
let state = 'ready';
let pausedRun = false;

function formatTime(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}

function updateClock() {
  const remaining = started + sessionLength - Date.now();
  const time = formatTime(remaining);
  if ($('#clock').textContent !== time) $('#clock').textContent = time;
  if (remaining > 0) return true;

  if (state !== 'break') finish(true);
  // Anchor the break to the session deadline so reloads and background tabs count.
  const rest = remaining + breakLength;
  const message = rest > 0 ? `Resume in ${formatTime(rest)}` : 'Ready to hop again?';
  if ($('p').textContent !== message) $('p').textContent = message;
  play.hidden = rest > 0;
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
rider.add(bunny.body, shade, camera);
scene.add(rider);

const keys = new Set();
const objects = [];
const pool = new Map();
const speed = 9;
const gravity = 22;
const launch = 9.4;
const jumpLength = speed * 2 * launch / gravity;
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
  for (let i = -2; i <= 2; i++) {
    const lift = arc ? launch**2 / (2*gravity) * (1-(i/2)**2) : 0;
    spawn('carrot', trail, ahead + i*jumpLength/4, .68+lift);
  }
}

function prepare() {
  while (objects.length) recycle(0);
  puffs.clear();
  x = target = height = velocity = distance = score = 0;
  $('#score').textContent = score;
  for (let i = 0; i < 4; i++) spawn('carrot', 0, 3+i*3.4, .68);
  spawn('mushroom', -2.6, 8);
  spawn('rock', 2.6, 13);
  spawn('hedgehog', 0, 19);
  spawn('bees', -2.6, 24, 2.65);
  nextRow = 32;
  animate(performance.now()/1000);
}

function start() {
  audio.unlock();
  if (!updateClock() || state === 'playing') return;
  prepare();
  state = 'playing';
  $('main').hidden = true;
}

function clearControls() {
  keys.clear();
  target = x;
  gesture = null;
}

function finish(expired) {
  audio.bees(0);
  if (expired) audio.breakTime();
  else audio.collision();
  clearControls();
  pausedRun = expired && state === 'playing';
  state = expired ? 'break' : 'over';
  $('main').hidden = false;
  $('h1').hidden = true;
  $('section').hidden = false;
  $('h2').textContent = expired ? 'Break Time!' : 'Nice run!';
  if (!expired) $('p').textContent = `You collected ${score} carrot${score === 1 ? '' : 's'}!`;
  play.hidden = $('footer').hidden = expired;
  play.textContent = expired ? 'Resume' : 'Play Again';
}

function resume() {
  if (Date.now() < started + sessionLength + breakLength) return;
  audio.unlock();
  started = Date.now();
  sessionStorage.setItem(sessionKey, started);
  state = 'playing';
  $('main').hidden = true;
  if (!pausedRun) prepare();
  updateClock();
}

function jump() {
  if (height !== 0 || velocity !== 0 || state !== 'playing') return;
  audio.unlock();
  audio.hop();
  velocity = launch;
}
window.addEventListener('keydown', event => {
  if (state === 'break' || !['ArrowLeft','ArrowRight','KeyA','KeyD','Space','ArrowUp'].includes(event.code)) return;
  if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
  event.preventDefault();
  if (event.repeat) return;
  if (state !== 'playing') {
    if (event.code === 'Space') start();
    return;
  }
  keys.add(event.code);
  if (event.code === 'Space' || event.code === 'ArrowUp') jump();
});
window.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', clearControls);
document.addEventListener('visibilitychange', () => {
  clearControls();
  if (document.hidden) audio.bees(0);
  updateClock();
});

canvas.onpointerdown = event => {
  if (state !== 'playing' || !event.isPrimary) return;
  canvas.setPointerCapture(event.pointerId);
  gesture = { x: event.clientX, y: event.clientY, moved: false, steered: false };
};
canvas.onpointermove = event => {
  if (!gesture || !event.isPrimary) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (gesture.steered) return;
    gesture.steered = true;
    target = THREE.MathUtils.clamp(target + Math.sign(dx)*2.6, -2.6, 2.6);
  } else if (dy < 0) jump();
  gesture.moved = true;
  gesture.x = event.clientX;
  gesture.y = event.clientY;
};
canvas.onpointerup = event => {
  if (!event.isPrimary) return;
  if (gesture && !gesture.moved) jump();
  gesture = null;
};
canvas.onpointercancel = () => gesture = null;

function advance(dt) {
  const right = keys.has('ArrowRight') || keys.has('KeyD');
  const left = keys.has('ArrowLeft') || keys.has('KeyA');
  target = THREE.MathUtils.clamp(target + (right-left)*dt*7, -3.4, 3.4);
  x = THREE.MathUtils.damp(x, target, 16, dt);
  const wasAirborne = height > 0;
  if (dt > 0) {
    height = Math.max(0, height + velocity*dt - gravity*dt*dt/2);
    velocity = height ? velocity-gravity*dt : 0;
  }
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
  bunny.pose(time, phase, height/2);
  shade.position.x = x;
  shade.scale.setScalar(1-hop*.18);
  camera.position.x = x * Math.min(1-.28*narrow, .85/camera.aspect);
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
play.textContent = 'Play';
play.disabled = false;
play.onclick = () => state === 'break' ? resume() : start();
updateClock();
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(.05, (now-last)/1000);
  last = now;
  updateClock();
  if (state === 'playing') advance(dt);
  if (state === 'playing' || state === 'ready') animate(now/1000);
  puffs.update(dt, state === 'playing' ? speed : 0);
  renderer.render(scene, camera);
});
