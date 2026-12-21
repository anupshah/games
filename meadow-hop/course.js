import { createTree } from './tree.js';
import { nextTree, separateDeer, slideImpact, mushroomFlight } from './slide.js';
import * as THREE from 'three';
import { entity, sizes, shadow } from './entities.js';
import { center, heading } from './landscape.js';
import { createCrossing } from './crossing.js';
import { nextCrossing } from './deer-motion.js';

const laneWidth = 2.6;
const carrotHeight = .68;
const beeHeight = 2.65;

export function createCourse(scene, { launch, gravity, audio, puffs, slide, reducedMotion, gold }) {
  const objects = [];
  const pool = new Map();
  let nextRow, crossingAt, deer;
  let treeAt, tree, shake = 0;
  let crossing = false;
  let impact = null;

  // Keep one collision target per bunch. Change visible fruit even on rows
  // already in view when the boost starts or ends.
  function arrange(item) {
    const boosted = gold.left > 0;
    if (item.boosted === boosted) return;
    item.boosted = boosted;
    const count = gold.pickupSize();
    item.value = count;
    const group = item.model;
    while (group.children.length < count) group.add(entity('carrot'));
    group.children.forEach((fruit,i) => {
      fruit.visible = i < count;
      if (!fruit.visible) return;
      const side = i-(count-1)/2;
      fruit.position.set(side*.32, -.035*side*side, 0);
      fruit.rotation.z = boosted ? -side*.19 : .36;
      fruit.scale.setScalar(boosted ? .74 : 1);
    });
    if (boosted) group.rotation.y = 0;
  }

  function spawn(kind, lane, ahead, altitude = 0) {
    if (!pool.has(kind)) pool.set(kind, []);
    let item = pool.get(kind).pop();
    if (!item) {
      const model = kind === 'carrot' ? new THREE.Group() : entity(kind);
      const spot = shadow(sizes[kind][0]);
      const frame = new THREE.Group();
      frame.add(model, spot);
      item = { kind, model, spot, frame };
    }
    if (kind === 'carrot') {
      item.boosted = null;
      arrange(item);
    }
    item.base = altitude;
    item.model.position.set(lane, altitude, -ahead);
    item.spot.position.set(lane, .014, -ahead);
    scene.add(item.frame);
    objects.push(item);
  }

  function recycle(index) {
    const [item] = objects.splice(index, 1);
    if (item.kick) {
      item.model.rotation.z = 0;
      item.kick = null;
    }
    scene.remove(item.frame);
    pool.get(item.kind).push(item);
  }

  function row(ahead, speed) {
    if (gold.frequent && nextRow === 48) {
      for (let i = -2; i <= 2; i++) spawn('carrot', 0, ahead+i*3, carrotHeight);
      return;
    }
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
    deer?.remove();
    crossing = false;
    tree?.remove();
    shake = 0;
    treeAt = nextTree(0);
    crossingAt = separateDeer(nextCrossing(), treeAt);
    if (impact) {
      const { model, kind } = impact.item;
      model.rotation.z = 0;
      impact.item.spot.visible = true;
      if (kind === 'bees') model.userData.buzz(0);
      impact = null;
    }
    while (objects.length) recycle(0);
    if (gold.frequent) {
      gold.offer();
      spawn('golden', 0, 10, .83);
    } else {
      for (let i = 0; i < 4; i++) spawn('carrot', 0, 3+i*3.4, carrotHeight);
    }
    spawn('mushroom', -laneWidth, 8);
    spawn('rock', laneWidth, 13);
    spawn('hedgehog', gold.frequent ? laneWidth : 0, 19);
    spawn('bees', -laneWidth, 24, beeHeight);
    nextRow = gold.frequent ? 48 : 32;
  }

  function advance(distance, speed, dt, x, height, collect, energy) {
    const ahead = treeAt-distance;
    const seconds = ahead/speed;
    slide.advance(dt, seconds);
    if (ahead < -10) {
      tree.remove();
      treeAt = nextTree(treeAt, speed);
      crossingAt = separateDeer(crossingAt, treeAt);
    } else if (seconds <= 5) {
      tree ??= createTree(scene,audio,puffs);
      shake = tree.advance(treeAt,distance,seconds,reducedMotion.matches);
      if (Math.abs(ahead) <= .85 && !slide.active) return {hit:true,buzz:0};
    }
    // Reserve the approach before the regular rows are generated.
    if (nextRow-distance < 38 && nextRow >= treeAt-4.5*speed && nextRow < treeAt+22) {
      for (let i=-2; i<=2; i++) spawn('carrot',0,ahead+i*2.1,.5);
      nextRow = treeAt+22;
    }
    if (nextRow >= crossingAt-22 && nextRow < crossingAt+22) nextRow = crossingAt+22;
    if (!crossing && crossingAt-distance <= speed*3.8) {
      deer ??= createCrossing(scene);
      deer.start(crossingAt);
      crossing = true;
    }
    if (crossing) {
      if (deer.advance(distance,speed,x,height)) return {hit:true,buzz:0,deerHit:true};
      if (distance > crossingAt+6) {
        deer.remove();
        crossing = false;
        crossingAt = separateDeer(nextCrossing(crossingAt), treeAt);
      }
    }
    if (nextRow-distance < 38) {
      // Leave a clear runway for the countdown, away from mandatory moves.
      const room = (at, seconds) => at < nextRow || at-nextRow > speed*seconds;
      if (room(treeAt, 7) && room(crossingAt, 5) && gold.offer()) {
        spawn('golden', 0, nextRow-distance, .83);
        nextRow += speed*4.5;
      } else {
        row(nextRow-distance, speed);
        nextRow += Math.max(14, speed*1.12) + Math.random()*4;
      }
    }
    let clear = !crossing && seconds > 1.6;
    let buzz = 0;
    for (let i = objects.length-1; i >= 0; i--) {
      const item = objects[i];
      const { model, spot, kind, kick } = item;
      const pos = model.position;
      if (kick) {
        // Carry the mushroom forward during flight so the player sees it spin away.
        const step = Math.min(dt,Math.max(0,.62-kick.time));
        pos.z -= speed*step;
        kick.time += dt;
        const flight = mushroomFlight(kick.lane,kick.side,kick.time);
        pos.x = flight.x;
        pos.y = flight.y;
        model.rotation.z = flight.angle;
        spot.position.x = flight.center;
      }
      spot.position.z = pos.z += speed*dt;
      if (pos.z > 5) {
        recycle(i);
        continue;
      }
      if (kick) continue;
      const fruit = kind === 'carrot' || kind === 'golden';
      if (kind === 'carrot') arrange(item);
      if (!fruit && pos.z > -speed && pos.z < 1) clear = false;
      if (kind === 'bees' && pos.z > -9) {
        const proximity = 1 - Math.hypot(pos.z, pos.x-x, pos.y-height-.8)/9;
        buzz = Math.max(buzz, proximity);
      }
      const [radius, size] = sizes[kind];
      const reach = item.boosted ? .16*(item.value-1) : 0;
      if (Math.abs(pos.z) > radius+.32 || Math.abs(pos.x-x) > radius+.32+reach) continue;
      const bottom = kind === 'bees' || fruit ? pos.y-size : 0;
      if (height >= pos.y+size || height+1.3 <= bottom) continue;
      if (!fruit) {
        const action = slideImpact(kind, slide.active);
        if (action === 'kick') {
          energy.mushroom();
          audio.mushroom();
          if (reducedMotion.matches) recycle(i);
          else {
            item.kick = { lane: pos.x, side: Math.sign(pos.x) || Math.sign(pos.x-x) || 1, time: 0 };
            const s = distance-pos.z;
            const angle = heading(s);
            puffs.emit(center(s)+pos.x*Math.cos(angle),.28,pos.z-pos.x*Math.sin(angle));
          }
          continue;
        }
        if (kind !== 'rock') {
          const side = Math.sign(pos.x-x) || (pos.x > 0 ? -1 : 1);
          impact = { item, x: pos.x, side };
        }
        return { hit: true, buzz: 0, action };
      }
      const s = distance-pos.z;
      const angle = heading(s);
      collect(center(s) + pos.x*Math.cos(angle), pos.y, pos.z - pos.x*Math.sin(angle), kind === 'golden', item.value);
      recycle(i);
    }
    return { hit: false, buzz, clear, hint: seconds > 0 && seconds <= 1.4 && !slide.active };
  }

  function react(time, elapsed) {
    const { item: { model, spot, kind }, x, side } = impact;
    if (kind === 'bees') {
      const scatter = THREE.MathUtils.smoothstep(elapsed, 0, .48);
      const regroup = THREE.MathUtils.smoothstep(elapsed, .95, 2);
      const spread = scatter - regroup;
      model.userData.buzz(time, spread);
      spot.visible = spread < .5;
      return;
    }

    const roll = kind === 'hedgehog';
    const duration = roll ? .65 : .48;
    const p = Math.min(1, elapsed/duration);
    const u = p*p*(3-2*p);
    const t = Math.max(0, elapsed-duration);
    const speed = roll ? 3.6 : 2.7;
    const frequency = roll ? 14 : 19;
    // Carry the incoming angular velocity into a damped oscillation.
    const offset = t >= 1.2 ? 0 : speed * (duration*p*p*(p-1)
      + Math.exp(-4*t)*Math.sin(frequency*t)/frequency);
    if (roll) {
      // Roll on the quills once the belly has turned over.
      const angle = Math.PI*u + offset;
      model.rotation.z = -side*angle;
      spot.position.x = x + side*(1.65*u + .58*offset);
      model.position.x = spot.position.x - side*.31*Math.sin(angle);
      model.position.y = .31*(1-Math.cos(angle)) + .27*u + .24*Math.sin(Math.PI*u);
    } else {
      // Rock alternately on the rim of the cap and the edge of the stem.
      const rest = Math.atan2(.55, .614-.203);
      const angle = rest*u + offset;
      const onCap = angle > rest;
      const r = onCap ? .614 : .203;
      const h = onCap ? .55 : 0;
      const pivot = a => r*Math.cos(a) + h*Math.sin(a);
      model.rotation.z = -side*angle;
      model.position.x = x + side*(.68*u + pivot(rest*u)-pivot(angle));
      model.position.y = r*Math.sin(angle) - h*Math.cos(angle);
      spot.position.x = model.position.x + side*.48*Math.sin(angle);
    }
  }

  function animate(distance, time, elapsed = 0) {
    if (crossing) deer.pose(elapsed,elapsed === Infinity);
    for (const item of objects) {
      const { kind, model, base, frame } = item;
      // Rotate about the row center while keeping local x/z intact for collisions.
      const z = model.position.z;
      const s = distance-z;
      const angle = heading(s);
      frame.rotation.y = angle;
      frame.position.set(center(s)-z*Math.sin(angle), 0, z*(1-Math.cos(angle)));
      if (item === impact?.item) {
        react(time, elapsed);
        continue;
      }
      if (kind === 'bees') model.userData.buzz(time);
      if (!base) continue;
      model.position.y = base+.09*Math.sin(time*3+model.position.z*.4);
      if (kind === 'golden') {
        model.children[0].rotation.y = time*2;
        model.userData.shine(0,.1,time,false,reducedMotion.matches);
      }
      if (kind === 'carrot' && !item.boosted) model.rotation.y = time*2 + model.position.z*.2;
    }
  }

  return { reset, advance, animate, get shake() { return shake; } };
}
