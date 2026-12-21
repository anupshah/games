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

export function fan(random, add, x,y,z, size, hex, yaw = 0) {
  // Separate the forks and lighten just the ends against shaded rock.
  function grow(x,y,z, angle, length, n) {
    const span = -Math.sin(angle)*length;
    const dx = span*Math.cos(yaw), dy = Math.cos(angle)*length, dz = -span*Math.sin(yaw);
    const r = .043*size*(1+n*.33);
    add('branch',hex,x+dx*.5,y+dy*.5,z+dz*.5,r,length*.63,r,angle,0,n === 0,yaw);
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

export function outcrops(opening, emit = () => {}) {
  const random = randomSource(opening ? 175 : 514);
  let shift = 0, pillar;
  const footprints = [];
  const ledges = [];
  const colours = [0xff785e,0xff416a,0xb881ff,0xef59bc,0x4cf5bf];
  function add(kind, hex, x,y,z, w,h,l, angle = 0, tilt = 0, tip = false) {
    x += shift;
    emit({kind, hex, tip, x, y, z, w, h, l, tilt, yaw:random()*.3, angle});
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
      const x = center(d)-12-random()*3;
      base(x,-d);
      add('rock',0x15455a,x,top-12,-d,3+random()*2,12,4);
    }
  }
  for (const side of [-1,1]) {
    for (let i=0; i<(opening ? 8 : 15); i++) {
      const d = (opening ? 10 : 96)+i*3.35+random()*2;
      const radius = 1.45 + random()*2.6;
      const x = center(d) + side*(originalEdge + 1.42 + radius*(opening ? 1.1 : 1.38) + random()*1.15);
      const top = opening ? -3.6+random()*2.6 : -8+random()*6.4;
      if (!opening && side === 1) {
        // Isolate the tall pink-topped pillar at 133.71 m from the right wall.
        shift = i === 11 ? -3.6 : Math.min(11.8,Math.max(0,i-2)*3);
      }
      base(x,-d);
      const h = opening ? 4 : 14;
      add('rock',0x397d77,x,top-h,-d,radius,h,radius*1.25);
      add('coral',0x448278,x,top-.33,-d,radius*.92,.42,radius*1.12);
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
  return footprints;
}
