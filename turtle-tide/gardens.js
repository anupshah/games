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
export function colony(kind, distant=false) {
  const points = [], indices = [], shades = [];
  function lobe(sides, rings, ripple=0) {
    // Keep every fork and tier. At distance spend fewer sides on the
    // cross section and close the tip without a separate bevel ring.
    if (distant) {
      sides = Math.max(3, Math.round(sides*.65));
      if (rings.length===4 && kind!=='plate') rings.splice(2,1);
      if (kind==='antler') {
        rings.splice(1,1);
        // Wider tips compensate for the triangular cross section.
        rings[1][3] *= 1.55;
      }
    }
    const start = points.length/3;
    const phase = rings[0][0]*19+rings[0][2]*13;
    const hue = .14*Math.sin(phase);
    for (const [x,y,z,r,light] of rings) {
      const base = points.length/3;
      for (let i=0; i<sides; i++) {
        const a = i*2*Math.PI/sides;
        const wave = ripple*(.62*Math.cos(3*a+phase)+.38*Math.sin(5*a-phase));
        const radius = r*(1+wave);
        points.push(x+radius*Math.cos(a),y+wave*r*.64,z+radius*Math.sin(a));
        // Root shadow and pale growing margins follow the actual rings,
        // even on the lower tiers and the shorter side branches.
        shades.push(light*(1+hue),light*(1-.6*hue),light*(1-hue));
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
    lobe(6,[[0,-.19,0,.18,.48],[0,.36,0,.11,1]]);
    for (let i=0; i<3; i++) {
      const x = i===1 ? -.22 : .13, y = i*.135, r = .71-i*.105;
      const z = .09*Math.sin(i*4);
      lobe(12,[[x,y-.11,z,.14,.48],[x,y+.025,z,r,.92],
        [x,y+.066,z,r*.98,1.32],[x,y+.03,z,.17,.81]],.11);
    }
  } else {
    const head = kind==='head', fork = kind==='antler';
    for (let i=0; i<6; i++) {
      const a = i*2.4, r = i ? .32+.09*Math.sin(i*4) : 0;
      const x = Math.sin(a)*r, z = Math.cos(a)*r;
      const h = i ? .54+.17*Math.sin(i*8) : .84;
      const width = 1+.16*Math.cos(5*i);
      if (head) {
        lobe(6,[[x,-.15,z,.19,.48],[x,h*.28,z,.29*width,.81],
          [x*1.09,h*.58,z,.22*width,1.09],[x*1.11,h*.68,z,.1,1.24]],.075);
      } else {
        const w = (fork ? .069 : .115)*width;
        lobe(5,[[x*.41,-.16,z*.41,w*1.4,.46],[x,h*.55,z,w,.91],[x*1.26,h,z*1.26,w*.76,1.15],
          [x*1.26,h+.055,z*1.26,w*.36,1.44]]);
        if (fork) {
          for (const s of [-1,1]) {
            const spread = s*(.16+.046*Math.sin(i+s));
            const u = x*1.16+spread*Math.cos(a), v = z*1.16-spread*Math.sin(a);
            lobe(4,[[x,h*.49,z,w,.83],[u,h*.76,v,.05,1.06],
              [u,h*(.97+.09*s*Math.cos(i)),v,.032,1.46]]);
          }
        }
      }
    }
  }
  return {points,indices,shades};
}
