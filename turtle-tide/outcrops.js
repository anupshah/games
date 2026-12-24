import { garden } from './gardens.js';
// Integrate a changing slope. Straight approaches give the eye time to see
// the following arc before the chase camera starts turning.
function ramp(x) {
  return x <= 0 ? 0 : x >= 24 ? x - 12 : x * x / 48;
}
export function center(d) {
  if (d < 75) return .46 * ramp(d - 51);
  const p = (d - 75) % 108;
  return .46 * (12 + p - 2 * ramp(p - 30) + 2 * ramp(p - 84));
}
export function heading(d, ahead = .5) {
  return Math.atan((center(d + ahead) - center(d - .5)) / (ahead + .5));
}

// Keep the Phase 1.1 seed and grow every fan in its original position.
// Translate a whole pillar, including its exposed fan, as a single unit.
const originalEdge = 4.4;
export function randomSource(seed) {
  return () => (seed = seed * 16807 % 2147483647) / 2147483647;
}
// Random numbers that depend only on a place, so whatever is there stays there.
export function chance(seed, ...parts) {
  let n = seed;
  for (const part of parts) n = Math.imul(n^part,16777619)^(n>>>13);
  const random = randomSource(1+(n>>>1)%2147483646);
  random();
  return random;
}

// A smooth random number from 0 to 1 at every point of a plane.
export function noise(seed) {
  const at = (i,j)=>{
    let n = Math.imul(i^seed,374761393)+Math.imul(j,668265263);
    n = Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  };
  return (x,z)=>{
    const i = Math.floor(x), j = Math.floor(z), u = x-i, v = z-j;
    const s = u*u*(3-2*u), t = v*v*(3-2*v), a = at(i,j), b = at(i,j+1);
    return a+(at(i+1,j)-a)*s+(b+(at(i+1,j+1)-b)*s-a-(at(i+1,j)-a)*s)*t;
  };
}

export function fan(random, add, x,y,z, size, hex, yaw = 0) {
  // Separate the forks and lighten just the ends against shaded rock.
  const foot = y; // Where its root is, so that the whole fan bends from there.
  function grow(x,y,z, angle, length, n) {
    const span = -Math.sin(angle)*length;
    const dx = span*Math.cos(yaw), dy = Math.cos(angle)*length, dz = -span*Math.sin(yaw);
    const r = .043*size*(1+n*.33);
    add('branch',hex,x+dx*.5,y+dy*.5,z+dz*.5,r,length*.63,r,angle,0,n === 0,yaw,foot);
    if (n > 0) {
      for (const s of [-1,1]) {
        grow(x+dx,y+dy,z+dz+random()*.036*size,angle*.71+s*(.40+random()*.51),length*.80,n-1);
      }
    }
  }
  grow(x,y,z,(random()-.5)*.72,.38*size,3);
}

// Bound tilted ledges and branches in plan view. The deformed cliff
// radius is at most .94*(.94+.09+.064).
export function pieceRadius(kind,w,h,l) {
  return kind === 'rock' ? 1.03*Math.max(w,l) : Math.max(w,h,l);
}

// A later visit can have a wider channel, lower walls and its pillar on the
// other side. `side` is 1 for the pillar on the right.
export function outcrops(opening, emit, {seed=514, side:open=1, wide=0, lower=0} = {}) {
  const random = randomSource(opening ? 175 : seed);
  let shift = 0, pillar;
  const footprints = [];
  const ledges = [];
  const gardens = [];
  const colours = [0xff785e,0xff416a,0xb881ff,0xef59bc,0x4cf5bf];
  function add(kind, hex, x,y,z, w,h,l, angle = 0, tilt = 0, tip = false, _, foot) {
    x += shift;
    // Consume the original yaw sample even on the collision-only pass.
    const yaw = random()*.3;
    emit?.({kind, hex, tip, x, y, z, w, h, l, tilt, yaw:kind==='branch' ? 0 : yaw, angle, foot});
    const radius = pieceRadius(kind,w,h,l);
    pillar.radius = Math.max(pillar.radius, Math.hypot(x-pillar.x,z-pillar.z)+radius);
  }
  function base(x,z) {
    pillar = { x:x+shift, z, radius:0 };
    footprints.push(pillar);
  }
  if (!opening) {
    // A distant shoulder outside the right bend, leaving a lit gap to its right.
    for (let i=0; i<7; i++) {
      const d = 65+i*2.6;
      const top = -5 - 5*random();
      const x = center(d)-open*(12+random()*3);
      base(x,-d);
      add('rock',0x15455a,x,top-12,-d,3+random()*2,12,4);
    }
  }
  for (const side of [-1,1]) {
    shift = 0;
    for (let i=0; i<(opening ? 8 : 15); i++) {
      const d = (opening ? 10 : 96)+i*3.35+random()*2;
      const radius = 1.45 + random()*2.6;
      const x = center(d) + side*(originalEdge + wide + 1.42 + radius*(opening ? 1.1 : 1.38) + random()*1.15);
      const top = opening ? -3.6+random()*2.6 : -8+random()*6.4-lower;
      if (!opening && side === open) {
        // Isolate the tall pink-topped pillar at 133.71 m from the right wall.
        shift = open*(i === 11 ? -3.6 : Math.min(11.8,Math.max(0,i-2)*3));
      }
      base(x,-d);
      const h = opening ? 4 : 14;
      add('rock',0x397d77,x,top-h,-d,radius,h,radius*1.25);
      add('coral',0x448278,x,top-.33,-d,radius*.92,.42,radius*1.12);
      const shelves = [{x:x+shift,y:top+.09,z:-d,w:radius*.92,l:radius*1.12,depth:.42,crest:true}];
      const pink = !opening && side===open && i===11;
      gardens.push({pillar,shelves,pink});
      fan(random,add,x,top,-d,.83,0xff5971);
      for (let k=0; k<6; k++) {
        const angle = k*2.4;
        const r = .31+random()*.37;
        add('coral',k%2 ? 0xff957f : 0xf45976,x+radius*.41*Math.cos(angle),top-.04,
          -d+radius*.48*Math.sin(angle),r,.13+random()*.27,r);
      }
      let inner;
      for (let j=0; j<10; j++) {
        const a = random()*Math.PI*2;
        const dx = radius*.63*Math.sin(a);
        const z = -d+radius*.72*Math.cos(a);
        const y = top-.25-random()*(opening ? 1.35 : 5.5);
        const w = radius*(.35+random()*.32);
        add('rock',j%2 ? 0x508572 : 0x326163,x+dx,y-h*.72,z,w,h*.72,w*1.2);
        // A squat ledge joins the cliff to each cluster of coral.
        add('coral',0x589176,x+dx,y-.29,z,w,.35,w*1.14);
        shelves.push({x:x+dx+shift,y:y+.06,z,w,l:w*1.14,depth:.35});
        const hue = colours[j%colours.length];
        const lip = x+dx-side*w*.78;
        if (!inner || side*(lip-inner.x)<0) inner = {x:lip,y:y-.19,z,w,hue,shift,pillar};
        if (j%3 === 0) fan(random,add,x+dx,y-.18,z,.64+random(),hue);
        else {
          for (let k=0; k<5; k++) {
            const r = (.17+random()*.42)*Math.min(1,w);
            add('coral',hue,x+dx+(random()-.5)*w,y-.055+random()*.12,z+(random()-.5)*w,
              r,j%2 ? r*.29 : r*.90,r,(random()-.5)*.65,random()*.35);
          }
        }
      }
      ledges.push(inner);
    }
  }
  // Grow on the exposed lip after placing the rocks so the seed still
  // gives exactly the same channel, even when the fans change.
  for (const {x,y,z,w,hue,shift: move, pillar: parent} of ledges) {
    shift = move;
    pillar = parent;
    // Leave flipper room where a wide ledge reaches into the bend.
    const room = Math.abs(x-center(-z))-originalEdge-1.05;
    if (room > 0) fan(random,add,x,y,z,Math.min(opening ? 1.25 : 1.85,.9+w*.6,room),hue);
  }
  if (emit) gardens.forEach(({pillar,shelves,pink},i) => {
    const random = randomSource(731+i*193);
    // Continue the exposed buttresses down to diving depth. Each smaller
    // terrace overlaps its parent shaft and fits inside its original radius.
    if (!opening) {
      for (const shelf of shelves.slice(1)) {
        const angle = Math.atan2(shelf.z-pillar.z,shelf.x-pillar.x);
        const x = shelf.x+.56*shelf.w*Math.cos(angle);
        const z = shelf.z+.56*shelf.w*Math.sin(angle);
        const w = .65*shelf.w;
        for (let y=shelf.y-2-random()*5; y>-33; y-=5+random()*6) {
          emit({kind:'coral',hex:0x356866,x,y,z,w,h:.44,l:w,tilt:0,yaw:0,angle:0});
          shelves.push({x,y:y+.44,z,w,l:w,depth:.44});
        }
      }
    }
    const palette = pink ? [0xff416a,0xff5971,0xff9780] : colours;
    garden(emit,random,pillar,shelves,palette,pink ? 0 : i%4);
  });
  return footprints;
}
