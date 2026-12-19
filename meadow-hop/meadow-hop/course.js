import * as THREE from 'three';
import { entity, sizes, shadow } from './entities.js';
import { center, heading } from './landscape.js';

const laneWidth = 2.6;
const carrotHeight = .68;
const beeHeight = 2.65;

export function createCourse(scene, { launch, gravity }) {
  const objects = [];
  const pool = new Map();
  let nextRow;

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

  function row(ahead, speed) {
    const lane = (Math.floor(Math.random()*3)-1)*laneWidth;
    const kind = ['rock', 'mushroom', 'hedgehog', 'bees'][Math.floor(Math.random()*4)];
    spawn(kind, lane, ahead, kind === 'bees' ? beeHeight : 0);
    const arc = kind !== 'bees' && Math.random() < .55;
    const trail = arc ? lane : lane === 0 ? laneWidth : 0;
    const jumpLength = speed * 2 * launch / gravity;
    for (let i = -2; i <= 2; i++) {
      const lift = arc ? launch**2 / (2*gravity) * (1-(i/2)**2) : 0;
      spawn('carrot', trail, ahead + i*jumpLength/4, carrotHeight+lift);
    }
  }

  function reset() {
    while (objects.length) recycle(0);
    for (let i = 0; i < 4; i++) spawn('carrot', 0, 3+i*3.4, carrotHeight);
    spawn('mushroom', -laneWidth, 8);
    spawn('rock', laneWidth, 13);
    spawn('hedgehog', 0, 19);
    spawn('bees', -laneWidth, 24, beeHeight);
    nextRow = 32;
  }

  function advance(distance, speed, dt, x, height, collect) {
    if (nextRow-distance < 38) {
      row(nextRow-distance, speed);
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
      if (kind !== 'carrot') return { hit: true, buzz: 0 };
      const s = distance-pos.z;
      const angle = heading(s);
      collect(center(s) + pos.x*Math.cos(angle), pos.y, pos.z - pos.x*Math.sin(angle));
      recycle(i);
    }
    return { hit: false, buzz };
  }

  function animate(distance, time) {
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

  return { reset, advance, animate };
}
