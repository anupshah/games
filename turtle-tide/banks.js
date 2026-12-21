import { garden } from './gardens.js';
import { fan, pieceRadius, randomSource } from './outcrops.js';

// Each bank has its own crest profile (depths in metres), bend and palette.
// Reuse it in both directions across the ocean, never back onto the shelf.
const rose = [0xff567d,0xff926e,0xe578db];
const mint = [0x58efbc,0x78cfe1,0xcb86ff];
const violet = [0xbd84ff,0xef65b8,0x76ecca];
export const banks = [
  {x:  80,z: -68,seed:153, bend: 3, colours:violet, depths:[9,6,3,5,8]},
  {x: -79,z: -69,seed:873, bend:-2, colours:rose,   depths:[7,4,5,8]},
  {x: -48,z:-105,seed:591, bend: 4, colours:mint,   depths:[8,5,6,4,3,7]},
  {x: 115,z:-110,seed:345, bend:-4, colours:rose,   depths:[9,6,5,4,5,7]},
  {x: -67,z:-147,seed:631, bend: 3, colours:violet, depths:[7,4,6,8,5,6]},
  {x:  84,z:-165,seed:274, bend:-2, colours:rose,   depths:[8,5,3,4,6,7,9]},
  {x: 128,z:-195,seed:923, bend:-4, colours:mint,   depths:[6,4,3,6,9]},
  {x: -16,z:-218,seed:452, bend: 4, colours:mint,   depths:[8,5,3,5,7,6,4,7]},
  {x:  69,z:-227,seed:364, bend: 2, colours:violet, depths:[7,4,3,4,7]},
  {x: -59,z:-236,seed:712, bend:-3, colours:rose,   depths:[9,7,5,5,3,6]},
];

export const reefPeriod = 216;
// The widest bank fits within 24 m. Cull in full haze, before the
// nearest copy can change at half a period.
export const bankRange = 80;
export function bankOrigin({x,z}, body) {
  return {
    x:x+reefPeriod*Math.round((body.x-x)/reefPeriod),
    z:z+reefPeriod*Math.min(0,Math.round((body.z-z)/reefPeriod))
  };
}

export function buildBank({seed,depths,bend,colours}, emit) {
  const random = randomSource(seed);
  return depths.map((depth,i) => {
    const u = 2*i/(depths.length-1)-1;
    const x = (i-(depths.length-1)/2)*4.2;
    const z = bend*u*u+random()-.5;
    const rock = {x,z,radius:0};
    const shelves = [];
    function add(kind,hex,x,y,z,w,h,l,angle=0,tilt=0,tip=false,yaw=0) {
      emit?.({kind,hex,x,y,z,w,h,l,angle,tilt,tip,yaw});
      const r = pieceRadius(kind,w,h,l);
      rock.radius = Math.max(rock.radius,Math.hypot(x-rock.x,z-rock.z)+r);
    }

    // Overlapping crests step down to buttresses. Grow colonies on
    // both faces, with wider, thinner plates below the sunlit crowns.
    const radius = 3.2+random()*.8;
    add('rock',0x34686b,x,-depth-14,z,radius,14,radius);
    add('coral',0x488474,x,-depth-.35,z,radius*.84,.51,radius*.84);
    shelves.push({x,y:-depth+.16,z,w:radius*.84,l:radius*.84,depth:.51,crest:true});
    for (let j=0; j<16; j++) {
      const a = j*2.4, r = Math.sqrt(j/16)*radius*.76;
      const size = .36+random()*.45;
      add('coral',colours[j%3],x+r*Math.sin(a),-depth,z+r*Math.cos(a),size,size*.58,size);
    }
    for (const side of [-1,1]) {
      for (let j=0; j<9; j++) {
        const y = -depth-(j<4 ? random()*4 : 6+(j-4)*4.8+random()*2);
        const dx = (random()-.5)*3.6;
        const cx = x+dx, cz = z+side*(radius*.72+random()*.48);
        const w = 1.25+random()*.8;
        if (j<2) add('rock',0x417670,cx,y-15,cz-side*.55,w,15,w*.8);
        // Rounded shoulders join the plates to the reef and break up
        // the long vertical rock faces below the crest.
        add('coral',j%2 ? 0x387570 : 0x316265,cx,y-1.3,cz-side*.64,w*1.28,1.36,w);
        add('coral',0x508978,cx,y-.33,cz,w,.44,w*.86);
        shelves.push({x:cx,y:y+.11,z:cz,w,l:w*.86,depth:.44});
        const hue = colours[j%3];
        for (let k=0; k<7; k++) {
          const r = .38+random()*.45;
          add('coral',k===3 ? colours[(j+1)%3] : hue,
            cx+(random()-.5)*w*1.32,y-.04-random()*.28,cz+side*random()*w*.65,
            r,r*(j<4 && k%2 ? .76 : .18),r,(random()-.5)*.4);
        }
        if (j<5 || j===7) fan(random,add,cx,y-.18,cz+side*w*.61,1.1+random(),hue,(random()-.5)*2);
      }
    }
    if (emit) garden(emit,randomSource(seed*31+i),rock,shelves,colours,seed%4);
    return rock;
  });
}
