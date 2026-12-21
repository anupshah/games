export const forms = ['antler','finger','plate','head'];

// Layout seeds and collision circles belong to the underlying reef.
// Plant only after each circle is complete, using a separate random stream.
export function garden(emit, random, rock, shelves, colours, dominant) {
  for (const {x,y,z,w,l,depth,crest} of shelves) {
    const count = Math.ceil((crest ? 4 : 3)*w*l)+5;
    const phase = random()*6.28;
    const patch = random()<.55 ? dominant : Math.floor(random()*4);
    const hue = Math.floor(random()*colours.length);
    for (let i=0; i<count; i++) {
      const angle = phase+i*2.4;
      const r = .88*Math.sqrt(i/count);
      const cx = x+w*r*Math.cos(angle), cz = z+l*r*Math.sin(angle);
      // Follow the domed surface down to the lip. Sink each root a little.
      const top = y-depth*(1-Math.sqrt(1-r*r))-.04;
      const room = rock.radius-Math.hypot(cx-rock.x,cz-rock.z);
      const size = Math.min(room,-top-.18,w*.84,.52+random()*.79);
      if (size<.23) continue;
      const form = random()<.47 ? patch : Math.floor(random()*4);
      const hex = colours[random()<.61 ? hue : Math.floor(random()*colours.length)];
      emit({kind:forms[form],hex,x:cx,y:top,z:cz,w:size,h:size,l:size,
        yaw:random()*6.28,angle:0,tilt:0});
    }
  }
}

// Each colony is one instance. Build its connected lobes from horizontal
// rings, keeping every vertex within a unit sphere around the root.
export function colony(kind) {
  const points = [], indices = [];
  function lobe(sides, rings, ripple=0) {
    const start = points.length/3;
    for (const [x,y,z,r] of rings) {
      const base = points.length/3;
      for (let i=0; i<sides; i++) {
        const a = i*2*Math.PI/sides;
        const wave = ripple*Math.cos(5*a+x*14);
        const radius = r*(1+wave);
        points.push(x+radius*Math.cos(a),y+wave*r,z+radius*Math.sin(a));
        if (base>start) {
          const j = base+i, k = base+(i+1)%sides;
          indices.push(j-sides,j,k,k,k-sides,j-sides);
        }
      }
    }
    const end = points.length/3-sides;
    for (let i=1; i<sides-1; i++) {
      indices.push(start,start+i,start+i+1,end,end+i+1,end+i);
    }
  }
  if (kind==='plate') {
    // Scalloped tiers joined by a short stalk.
    lobe(6,[[0,-.19,0,.18],[0,.38,0,.11]]);
    for (let i=0; i<3; i++) {
      const x = i===1 ? -.22 : .13, y = i*.135, r = .71-i*.105;
      lobe(12,[[x,y-.11,0,.14],[x,y+.04,0,r],[x,y+.08,0,r*.98],[x,y+.05,0,.17]],.105);
    }
  } else {
    const head = kind==='head', fork = kind==='antler';
    for (let i=0; i<6; i++) {
      const a = i*2.4, r = i ? .32+.09*Math.sin(i*4) : 0;
      const x = Math.sin(a)*r, z = Math.cos(a)*r;
      const h = i ? .54+.15*Math.sin(i*8) : .84;
      if (head) {
        lobe(6,[[x,-.15,z,.19],[x,h*.28,z,.29],[x,h*.58,z,.22],[x,h*.68,z,.1]]);
      } else {
        const w = fork ? .069 : .115;
        lobe(5,[[x*.41,-.16,z*.41,w*1.4],[x,h*.55,z,w],[x*1.26,h,z*1.26,w*.76],
          [x*1.26,h+.055,z*1.26,w*.36]]);
        if (fork) {
          for (const s of [-1,1]) {
            const u = x*1.16+s*.16*Math.cos(a), v = z*1.16-s*.16*Math.sin(a);
            lobe(4,[[x,h*.49,z,w],[u,h*.78,v,.05],[u,h*.99,v,.032]]);
          }
        }
      }
    }
  }
  return {points,indices};
}
