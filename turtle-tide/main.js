import * as THREE from 'three';
import { water } from './water.js';
import { reef } from './reef.js';
import { turtle } from './turtle.js';
import { advance, bodyHeight, cameraReach, cameraRise, center, clamp, drag, heading, smooth, speed, step, swimmer } from './swim.js';

const canvas = document.querySelector('canvas');
const menu = document.querySelector('main');
const hud = document.querySelector('aside');
const play = document.querySelector('#play');
const depth = document.querySelector('#depth');
const look = document.querySelector('#look');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
const camera = new THREE.PerspectiveCamera(60,1,.045,80);
camera.rotation.order = 'YXZ';
camera.layers.enable(1);
const scene = new THREE.Scene();
const sea = water(scene);
const params = new URLSearchParams(location.search);
const wide = params.get('passage') !== 'old';
const landscape = reef(scene,sea,wide);
const player = turtle(scene,sea.solid);

// Study controls. A fixed time locks both the pose and the ocean. Holding
// position instead leaves the ripples, strokes and currents running.
const seconds = clamp(Number(params.get('at')) || 0, 0, 600);
const swim = swimmer(seconds*speed, Number(params.get('x')) || 0,
  params.has('depth') ? Number(params.get('depth')) || 0 : 1.65, wide);
let ready = !params.has('at');
let held = params.has('hold');
// Stop a bend trial before the camera gives away the turn. The water
// continues to move while the player considers the approaching route.
let stopAt = Number(params.get('until'))*speed || Infinity;
let frozen = params.has('still');
let time = clamp(Number(params.get('time') ?? seconds) || 0,0,3600);
let guides = params.get('particles') !== '0';
let economy = params.get('quality') === 'low';
let looking = params.has('up');
let tilt = Number(looking);
let greeting = Number(ready);
let narrow;
const intervals = [];
function resize() {
  intervals.length = 0;
  camera.aspect = innerWidth/innerHeight;
  narrow = smooth(1.08,.43,camera.aspect);
  camera.fov = 59+22*narrow;
  camera.updateProjectionMatrix();
  const budget = Math.sqrt((economy ? 900000 : 2000000)/(innerWidth*innerHeight));
  renderer.setPixelRatio(Math.min(devicePixelRatio,economy ? 1 : 1.65,budget));
  renderer.setSize(innerWidth,innerHeight,false);
}
resize();
window.addEventListener('resize',resize);

const keys = new Set();
let pointer;
let axes = [0,0];
function clear() {
  pointer = null;
  axes = [0,0];
  keys.clear();
}
function start() {
  ready = false;
  menu.hidden = true;
  hud.hidden = false;
}
function inspect() {
  looking = !looking;
  look.setAttribute('aria-pressed',looking);
}
if (!ready) start();
look.setAttribute('aria-pressed',looking);
look.onclick = inspect;
play.onclick = start;
play.disabled = false;
window.addEventListener('keydown',event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key.startsWith('Arrow')) {
    event.preventDefault();
    if (ready) start();
    keys.add(event.key);
  } else if (!event.repeat) {
    if (ready && ['Enter',' '].includes(event.key)) start();
    if (event.code === 'KeyU' && !ready) inspect();
    if (event.code === 'KeyP') guides = !guides;
    if (event.code === 'KeyH') held = !held;
    if (event.code === 'KeyF') frozen = !frozen;
  }
});
window.addEventListener('keyup',event => keys.delete(event.key));
canvas.addEventListener('pointerdown',event => {
  if (pointer || ready || event.button !== 0) return;
  pointer = event;
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove',event => {
  if (event.pointerId !== pointer?.pointerId) return;
  axes = drag(event.clientX-pointer.clientX,event.clientY-pointer.clientY,
    Math.min(64,innerWidth*.13,innerHeight*.13));
});
for (const name of ['pointerup','pointercancel','lostpointercapture']) {
  canvas.addEventListener(name,event => {
    if (event.pointerId === pointer?.pointerId) clear();
  });
}
window.addEventListener('blur',clear);
let last, remainder = 0;
// Optional phone benchmark. Keep frame intervals out of the normal HUD.
const timings = params.has('stats') ? document.createElement('span') : null;
if (timings) hud.insertBefore(timings,look);
function measure(interval) {
  const adaptive = !economy && !params.has('quality');
  if (!interval || (!adaptive && !timings)) return;
  intervals.push(interval*1000);
  if (intervals.length < 180) return;
  const mean = intervals.reduce((sum,ms) => sum+ms,0)/intervals.length;
  if (timings) {
    intervals.sort((a,b) => a-b);
    const p95 = intervals[Math.ceil(intervals.length*.95)-1];
    timings.textContent = `${economy ? 'Low' : 'High'} · ${Math.round(1000/mean)} fps · ${mean.toFixed(1)} ms · p95 ${p95.toFixed(1)}`;
  }
  intervals.length = 0;
  if (adaptive && mean > 24.5) {
    economy = true;
    resize();
  }
}
document.addEventListener('visibilitychange',() => {
  clear();
  last = undefined;
  remainder = 0;
  intervals.length = 0;
});

function place() {
  const {distance, offset, yaw} = swim;
  const body = player.body;
  const x = center(distance) + offset;
  body.position.set(x,0,-distance);
  player.pose(swim,time,greeting);
  const y = bodyHeight(swim.depth,time,player.nose);
  body.position.y = y;
  const rear = 2.32+(cameraReach-2.32)*narrow;
  const back = rear - greeting*(.47+.31*narrow);
  const angle = -.41 + .64*tilt;
  const above = -Math.sin(angle)*back;
  const rise = cameraRise(distance,y,above);
  const trail = back*Math.cos(angle);
  camera.position.set(x-Math.sin(yaw)*trail,y+rise,-distance+Math.cos(yaw)*trail);
  camera.rotation.y = -yaw;
  camera.rotation.x = Math.atan2(-rise,trail) + (.19+.103*narrow)*(1-greeting)-.038*greeting + (.60+.22*narrow)*tilt;
}

function draw() {
  place();
  const {distance} = swim;
  landscape(distance,time,canvas.height,guides,economy);
  sea.update(renderer,camera,player,swim,heading(distance,22),time,economy);
  renderer.render(scene,camera);
  const label = (Math.round(swim.depth*10)/10).toFixed(1)+' m';
  if (depth.value !== label) depth.value = label;
}

function frame(now) {
  requestAnimationFrame(frame);
  if (document.hidden) return;
  const interval = last === undefined ? 0 : (now-last)/1000;
  last = now;
  if (!frozen) {
    const dt = Math.min(.1,interval);
    time += dt;
    tilt += (Number(looking)-tilt)*(1-Math.exp(-4*dt));
    if (!ready) {
      greeting = Math.max(0,greeting - dt*1.18);
      if (!held) {
        const horizontal = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft')) || axes[0];
        const vertical = Number(keys.has('ArrowDown')) - Number(keys.has('ArrowUp')) || axes[1];
        remainder += dt;
        while (remainder >= step) {
          advance(swim,horizontal,vertical,step);
          remainder -= step;
          if (swim.distance >= stopAt) {
            held = true;
            stopAt = Infinity;
            remainder = 0;
            break;
          }
        }
      }
    }
  }
  draw();
  measure(interval);
}
requestAnimationFrame(frame);
