import { clamp, smooth } from '../sea/sand.js';

// How the sea otter's body bends. It turns what otter.js says it's doing into one matrix for each part, which otter-body.js draws
// with. Nothing here draws. The otter is one unit long here, faces -Z and has its belly towards -Y. Angles are in radians.
const spine = [-.26,-.16,-.06,.04,.14,.24,.34,.44,.54], gap = .1; // Where each part of its back and tail is, from front to back.
export const parts = {head:9, jaw:10, eyes:11, arms:[12,14], legs:[16,18], urchin:20, stone:21, shell:22}; // The back is the first nine. An arm and a leg are two parts each.
export const count = 23;
export const joints = {
  neck:[0,.004,-.275], jaw:[0,-.030,-.375], eyes:.040, // Its eyes shut towards this height.
  shoulder:[.072,-.040,-.190], upper:.088, lower:.088, // The arms are modelled straight down.
  hip:[.060,-.014,.215], ankle:.305
};
const big = 1.35; // The shell, so that it's easy to see on a phone.
// Where its right front paw goes, across, up and along, while it does each thing. The other paw is the mirror image.
const paws = {
  tuck:[.030,-.112,-.215],
  rub:[.074,-.062,-.448], // This one is on its cheek, so it goes wherever its head does.
  hold:[.044,-.176,-.232],
  offer:[.046,-.196,-.146], // Low enough to leave its face clear.
  pocket:[.030,-.100,-.205]
};
export const doing = ['rub','hold','bang','wave','offer','pocket'];

// Matrices are twelve numbers, the rows of a 3 x 4 one.
const place = ([x,y,z])=>[1,0,0,x,0,1,0,y,0,0,1,z];
const roundX = a=>{ const c = Math.cos(a), s = Math.sin(a); return [1,0,0,0,0,c,-s,0,0,s,c,0]; };
const roundY = a=>{ const c = Math.cos(a), s = Math.sin(a); return [c,0,s,0,0,1,0,0,-s,0,c,0]; };
const roundZ = a=>{ const c = Math.cos(a), s = Math.sin(a); return [c,-s,0,0,s,c,0,0,0,0,1,0]; };
const sized = (x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0];
function times(...all) {
  return all.reduce((a,b)=>{
    const m = [];
    for (let r=0; r<3; r++) for (let c=0; c<4; c++) m.push(a[r*4]*b[c]+a[r*4+1]*b[c+4]+a[r*4+2]*b[c+8]+(c===3 ? a[r*4+3] : 0));
    return m;
  });
}
export const moved = (m,[x,y,z])=>[0,4,8].map(r=>m[r]*x+m[r+1]*y+m[r+2]*z+m[r+3]);
const about = (p,...turns)=>times(place(p),...turns,place(p.map(n=>-n)));
const add = (a,b,n=1)=>a.map((v,k)=>v+b[k]*n);
const dot = (a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a=>{ const n = Math.hypot(...a) || 1; return a.map(v=>v/n); };
// Turns something that points down so that it points along `way`, with its front as near to `front` as it can be.
function pointed(way,front) {
  const y = way.map(n=>-n), z = unit(add(front,y,-dot(front,y))), x = cross(y,z);
  return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0];
}

// How far the back is turned at each place along it, up and down. A wave runs back along it as it swims, and it's biggest at the tail.
export const bent = ({beat=0,effort=0,curl=0},z)=>effort*(.07+.40*smooth(-.32,.45,z))*Math.sin(beat-4.6*z)+2.5*curl*z;

// Every part's matrix, one after another, for an otter that's doing what `m` says. All of it can be left out.
export function pose(m,into=new Float32Array(count*12)) {
  const {beat=0,effort=0,curl=0,sway=0,look=[0,0],tilt=0,blink=0,mouth=0,paws:does={},feet=0,urchin=0,stone=0,shell=0} = m;
  const set = (i,values)=>into.set(values,i*12), turnAt = z=>times(roundY(2.2*sway*z),roundX(bent({beat,effort,curl},z)));
  // Its middle stays where it is, and the rest is worked out from there both ways.
  const middle = 3, back = [], at = [];
  at[middle] = [0,0,spine[middle]];
  for (let i=middle; i<spine.length-1; i++) at[i+1] = moved(times(place(at[i]),turnAt((spine[i]+spine[i+1])/2)),[0,0,gap]);
  for (let i=middle; i>0; i--) at[i-1] = moved(times(place(at[i]),turnAt((spine[i]+spine[i-1])/2)),[0,0,-gap]);
  spine.forEach((z,i)=>set(i,back[i] = times(place(at[i]),turnAt(z),place([0,0,-z]))));

  const head = times(back[0],about(joints.neck,roundX(look[1]),roundY(-look[0]),roundZ(tilt)));
  set(parts.head,head);
  set(parts.jaw,times(head,about(joints.jaw,roundX(-.42*mouth))));
  set(parts.eyes,times(head,about([0,joints.eyes,0],sized(1,1-.9*blink,1))));

  const chest = back[1], rubs = Math.sin(beat*1.7), hits = Math.max(0,Math.sin(beat*2.2))**.7, turnedBy = v=>add(moved(chest,v),moved(chest,[0,0,0]),-1);
  for (const [i,side] of [[0,1],[1,-1]]) {
    const {shoulder:[sx,sy,sz],upper,lower} = joints, turn = side>0 ? rubs : Math.sin(beat*1.7+.7), mine = ([x,y,z])=>moved(chest,[side*x,y,z]);
    const goals = {
      hold:paws.hold, offer:paws.offer,
      bang:side>0 ? add([.020,-.206,-.226],[.014,-.062,-.012],hits) : paws.hold,
      wave:side>0 ? [.150+.042*Math.sin(beat*2),-.088,-.318+.012*Math.cos(beat*2)] : paws.tuck,
      pocket:side>0 ? add([-.052,-.092,-.190],[.02,0,.012],rubs) : [.075,-.130,-.262]
    };
    let to = mine(add(paws.tuck,[0,.006*effort*Math.sin(beat+1),0]));
    for (const name of doing) if (does[name]) {
      const goal = name==='rub' ? moved(head,[side*(paws.rub[0]+.010*turn),paws.rub[1]+.030*turn,paws.rub[2]+.012*Math.cos(beat*1.7)]) : mine(goals[name]);
      to = add(to,add(goal,to,-1),does[name]);
    }
    // Two bones that reach for it, with the elbow out to the side and back.
    const from = mine([sx,sy,sz]), way = add(to,from,-1), far = clamp(Math.hypot(...way),.05,(upper+lower)*.985), along = unit(way);
    const near = (far*far+upper*upper-lower*lower)/(2*far), out = turnedBy([side*.9,.75,.6]), over = unit(add(out,along,-dot(out,along)));
    const elbow = add(add(from,along,near),over,Math.sqrt(Math.max(0,upper*upper-near*near))), end = add(from,along,far), front = turnedBy([-side*.5,-.2,-1]);
    set(parts.arms[i],times(place(from),pointed(unit(add(elbow,from,-1)),front),place([-side*sx,-sy,-sz])));
    set(parts.arms[i]+1,times(place(elbow),pointed(unit(add(end,elbow,-1)),front),place([-side*sx,upper-sy,-sz])));
  }

  // Its feet push together with its back. When it rests, they stick up out of the water with the toes spread.
  for (const [i,side] of [[0,1],[1,-1]]) {
    const {hip:[hx,hy,hz],ankle} = joints, hips = back[5], late = side*.25*(1-effort);
    const leg = times(hips,about([side*hx,hy,hz],roundY(side*(.10+.26*feet)),roundX(effort*.34*Math.sin(beat-2.0+late)+.45*feet)));
    set(parts.legs[i],leg);
    set(parts.legs[i]+1,times(leg,about([side*hx,hy,ankle],roundX(effort*.52*Math.sin(beat-2.9+late)+feet*(.80+.14*Math.sin(beat*.9+side))))));
  }

  // What it holds is between its paws. Once it has let go of the shell, `loose` says where that is.
  const held = add([0,-.186,-.246],[0,-.046,.104],does.offer ?? 0);
  set(parts.urchin,times(chest,place(held),roundX(beat*.15),sized(urchin)));
  set(parts.stone,times(chest,place(add([.018,-.232,-.240],[.014,-.062,-.012],hits)),sized(stone)));
  set(parts.shell,m.loose ?? times(chest,place(held),roundX(.15),roundZ(Math.PI),sized(big*shell)));
  return into;
}

// Where a point on it is in the world, for an otter whose middle is at `m`. `size` is how long it is.
export function worldly(m,p,size) {
  const turn = times(roundY(-m.yaw),roundX(m.pitch),roundZ(m.roll)), [x,y,z] = moved(turn,p);
  return {x:m.x+size*x,z:m.z+size*z,depth:m.depth-size*y};
}
// The matrix of something that's somewhere else in the world, such as the shell, as if it was a part of the otter.
export function apart(m,g,size) {
  const back = times(roundZ(-m.roll),roundX(-m.pitch),roundY(m.yaw)), spot = moved(back,[(g.x-m.x)/size,(m.depth-g.depth)/size,(g.z-m.z)/size]);
  return times(place(spot),back,roundY(-g.yaw),roundX(g.turn),sized(big*g.size));
}
// Which way its head has to turn to face a point in the world: to the side, and up or down.
export function towards(m,p,size) {
  const dx = p.x-m.x, dy = m.depth-p.depth, dz = p.z-m.z;
  const [x,y,z] = moved(times(roundZ(-m.roll),roundX(-m.pitch),roundY(m.yaw)),[dx,dy,dz]), lean = bent({curl:m.curl},joints.neck[2]);
  const up = y+.05*size, ahead = -z-.3*size;
  return [Math.atan2(x,Math.hypot(up,ahead)),Math.atan2(up,ahead)-lean];
}
