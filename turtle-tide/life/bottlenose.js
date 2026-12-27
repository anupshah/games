import { smooth } from '../sea/sand.js';
import { mix, sculpt, through } from '../sculpt.js';

// A bottlenose dolphin, 2.5 m long, facing -Z. Its proportions are from marine science sources,
// and its outline was checked against photographs from the side, the front and above. Its
// colours are on the corners, and creatures.js paints its mouth, its blowhole and its scratches.
const back = [.20,.255,.32], flank = [.40,.475,.55], belly = [1.0,.965,.93], fins = [.18,.23,.29];

// The body as [z, top, bottom, half width]. A crease divides the short beak from the forehead,
// and the tail is deep from the side and thin from above.
const shape = through([
  [-1.25,-.060,-.092,.014],[-1.235,-.043,-.112,.036],[-1.20,-.031,-.127,.052],[-1.15,-.022,-.138,.061],[-1.10,-.012,-.147,.070],[-1.07,.006,-.153,.082],
  [-1.035,.066,-.160,.106],[-.99,.116,-.169,.130],[-.92,.155,-.184,.153],[-.82,.182,-.203,.173],[-.65,.211,-.234,.200],[-.42,.238,-.262,.219],
  [-.22,.252,-.270,.224],[.02,.243,-.254,.208],[.28,.208,-.212,.165],[.5,.166,-.160,.118],[.7,.127,-.114,.075],[.88,.090,-.078,.043],
  [1.03,.054,-.046,.030],[1.16,.026,-.022,.026],[1.24,.010,-.008,.012]
]);
export const eye = {z:-.86, y:-.036};
// Above and below its widest line it's a little fuller than an ellipse.
const round = 2.25;
function skin(z,a) {
  const [top,bottom,wide] = shape(z), middle = (top+bottom)/2-.015*smooth(1,0,z), u = Math.cos(a), v = Math.sin(a), k = (Math.abs(u)**round+Math.abs(v)**round)**(-1/round);
  return [wide*k*u,middle+(v>0 ? top-middle : middle-bottom)*k*v,z];
}

// Dark along the back, grey on the sides and pale underneath, with a lighter streak that sweeps
// up behind the fin on its back.
function paint([x,y,z]) {
  const [top,bottom] = shape(z), v = 2*(y-bottom)/Math.max(.02,top-bottom)-1;
  const low = -.50+.20*smooth(-.95,-1.15,z)+.10*smooth(-.7,-.2,z)-.35*smooth(.2,.9,z)+.03*Math.sin(z*5.1+x*3);
  const cape = .30-.22*smooth(-.9,-.3,z)+.24*smooth(.05,.6,z);
  const dark = mix(flank,back,smooth(cape-.12,cape+.38,v)), streak = smooth(.1,.4,z)*smooth(.95,.5,z)*smooth(.0,.35,v)*smooth(.95,.55,v);
  return mix(belly,mix(dark,mix(flank,belly,.22),.55*streak),smooth(low-.16,low+.24,v));
}

export function bottlenose() {
  const s = sculpt(), sides = 28, stations = [-1.25,-1.242,-1.225,-1.20,-1.16,-1.12,-1.09,-1.07,-1.05,-1.03,-1.0,-.96,-.91,-.85,-.78];
  for (let z=-.70; z<1.2; z+=.095) stations.push(z);
  stations.push(1.20,1.24);
  s.loft(stations.map(z=>Array.from({length:sides},(_,i)=>skin(z,i*2*Math.PI/sides))),paint);

  // A fin with a curved front edge and a hollow back one: rings of points along it, each at
  // [how far out, front, back, thickness]. `at` turns that into a place.
  function blade(rings,at,look) {
    const round = 10;
    s.loft(rings.map(([out,front,behind,thick])=>Array.from({length:round},(_,k)=>{
      const a = k*2*Math.PI/round, u = Math.cos(a), v = Math.sin(a);
      // Thickest a third of the way back, with a sharp back edge.
      return at(out,(front+behind)/2+u*(behind-front)/2,v*thick*(1-.45*u)/2);
    })),(p,i,k)=>look(p,i/(rings.length-1),Math.sin(k*2*Math.PI/round)));
  }
  // The fin on its back is tall and hooked.
  const hook = through([[0,-.20,.24],[.25,-.105,.195],[.5,-.005,.175],[.75,.105,.195],[.92,.19,.228],[1,.245,.258]]);
  blade([0,.12,.25,.4,.55,.7,.82,.92,1].map(t=>[.20+.275*t,...hook(t),.055*(1-.8*t)]),(out,z,x)=>[x,out,z+.03],()=>fins);
  // Flippers hang down and out from low on the chest, and sweep back to a point.
  const paddle = through([[0,-.085,.085],[.2,-.082,.080],[.45,-.035,.092],[.7,.050,.118],[.9,.135,.160],[1,.190,.198]]);
  const tail = through([[0,-.15,.085],[.2,-.105,.070],[.45,-.030,.082],[.7,.055,.112],[.9,.130,.150],[1,.172,.180]]);
  for (const side of [-1,1]) {
    blade([0,.1,.22,.36,.5,.64,.78,.9,1].map(t=>[t,...paddle(t),.05*(1-.75*t)]),(t,z,y)=>[side*(.135+.30*t+.4*y),-.125-.245*t-.08*t*t+.8*y,-.60+z+.12*t],
      (p,t)=>[...mix(fins,flank,.35*(1-t)),Math.max(.01,t),0]);
    blade([0,.1,.22,.36,.5,.64,.78,.9,1].map(t=>[t,...tail(t),.044*(1-.75*t)]),(t,z,y)=>[side*(.004+.292*t),y+.004,1.155+z],
      (p,t,v)=>v*side<-.2 ? mix(fins,flank,.4) : fins);
    // The eye is just behind the corner of the mouth and a little above it.
    const at = Array.from({length:61},(_,i)=>skin(eye.z,-.9+i*.03)).reduce((a,b)=>Math.abs(a[1]-eye.y)<Math.abs(b[1]-eye.y) ? a : b), x = at[0];
    s.ball([side*(x-.017),eye.y,eye.z],[.022,.026,.036],mix(back,flank,.3),10,8);
    s.ball([side*(x-.003),eye.y-.001,eye.z-.001],[.013,.0165,.0205],[.035,.035,.045,0,1],10,8);
    s.ball([side*(x+.008),eye.y+.007,eye.z-.008],[.003,.0045,.0045],[1.5,1.5,1.5,0,1],6,4);
  }
  return s.geometry();
}
