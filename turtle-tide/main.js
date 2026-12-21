import * as THREE from 'three';
import { water } from './water.js';
import { heading } from './outcrops.js';
import { reef } from './reef.js';
import { turtle } from './turtle.js';
import { advance, bodyHeight, cameraReach, cameraRise, cameraTrail, clamp, drag, smooth, speed, step, swimmer } from './swim.js';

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
const landscape = reef(scene,sea);
const player = turtle(scene,sea.solid);

// Study controls. A fixed time locks both the pose and the ocean. Holding
// position instead leaves the ripples, strokes and currents running.
const seconds = clamp(Number(params.get('at')) || 0, -600, 600);
const bearing = params.has('heading') ? (Number(params.get('heading'))%360 || 0)*Math.PI/180 : undefined;
const swim = swimmer(seconds*speed, Number(params.get('x')) || 0,
  params.has('depth') ? Number(params.get('depth')) || 0 : 1.65, bearing);
let ready = !params.has('at');
let held = params.has('hold');
// Stop a trial by elapsed swim time, even when travelling back up the shelf.
let remaining = params.has('until') ? Math.round((Number(params.get('until'))-seconds)/step) : Infinity;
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
  const {x, z, yaw} = swim;
  const body = player.body;
  body.position.set(x,0,z);
  const bob = player.pose(swim,time,greeting);
  const y = bodyHeight(swim.depth,time,player.nose,bob);
  body.position.y = y;
  const rear = 2.32+(cameraReach-2.32)*narrow;
  const back = rear - greeting*(.47+.31*narrow);
  const angle = -.41 + 1.18*tilt;
  const reach = back*Math.cos(angle);
  const trail = cameraTrail(swim,reach);
  const cameraZ = z+Math.cos(yaw)*trail;
  const rise = cameraRise(cameraZ,y,-Math.tan(angle)*trail);
  // Maintain the shell's apparent size as the camera clears a ledge.
  const zoom = Math.min(1,camera.aspect/.46) * Math.min(trail/reach,Math.hypot(trail,rise)/back);
  if (camera.zoom !== zoom) {
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
  }
  camera.position.set(x-Math.sin(yaw)*trail,y+rise,cameraZ);
  camera.rotation.y = -yaw;
  // Looking up during a steep dive brings the nose close to the bottom edge.
  const dive = smooth(0,-.4,swim.pitch);
  camera.rotation.x = Math.atan2(-rise,trail) + (.19+.103*narrow)*(1-greeting)-.038*greeting
    + (.046+.075*narrow-.11*dive)*tilt;
}

function draw() {
  place();
  landscape(swim,time,canvas.height,guides,economy);
  sea.update(renderer,camera,player,swim,heading(-swim.z,22),time,economy);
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
          if (--remaining <= 0) {
            held = true;
            remaining = Infinity;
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
