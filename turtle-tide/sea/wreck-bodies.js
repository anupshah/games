import * as THREE from 'three';
import { randomSource } from './outcrops.js';
import { between, clamp, smooth } from './sand.js';
import { declare, mix, surface } from '../sculpt.js';
import { shipwreck } from './wrecks.js';

// How the wooden ships in wrecks.js are built and painted: planks over curved ribs, with whatever has
// come loose lying round them. A whole ship is one mesh. Its `grain` has how far along a plank or a
// beam each corner is, how far across, and a number of its own for each one. Below 0 that number
// means iron, and above 2 fired clay.
const plank = {wide:.34, thick:.06, step:.8};
const iron = -1, clay = 3;

export function shipBody(kind) {
  const {ground,hull,settle,stem:bowed,left,beam,rail,heap,torn} = shipwreck(kind), {ship,pieces,loose,sand,seed} = kind, {long,tall,ribs,colour} = ship;
  const random = randomSource(seed*31+7), points = [], tints = [], grains = [], faces = [];
  const pale = mix(colour,[.80,.76,.68],.35), dark = colour.map(n=>n*.42), rust = [.42,.25,.17], pot = [.80,.44,.27];
  const at = ([x,up,z])=>[x,up-sand,z];
  // Each face has corners of its own, so its edges stay sharp.
  function corner(p,tint,grain) {
    points.push(...p);
    tints.push(...tint);
    grains.push(...grain);
    return points.length/3-1;
  }
  // A strip between two lines of points.
  function strip(a,b,tint,own,wide=plank.wide,shade=()=>1) {
    let run = 0, last;
    a.forEach((p,i)=>{
      if (i) run += Math.hypot(...p.map((n,k)=>n-a[i-1][k]));
      const light = shade(i), now = [corner(at(p),tint.map(n=>n*light),[run,0,own]),corner(at(b[i]),tint.map(n=>n*light),[run,wide,own])];
      if (last) faces.push(last[0],now[0],last[1],last[1],now[0],now[1]);
      last = now;
    });
  }
  // A square beam along some points. `across` and `up` are half its sides, and `taper` its end.
  function timber(line,across,up,tint,own=random(),taper=1) {
    const sides = [0,1,2,3].map(()=>[]);
    line.forEach((p,i)=>{
      const a = line[Math.max(0,i-1)], b = line[Math.min(line.length-1,i+1)], way = unit(b.map((n,k)=>n-a[k]));
      const right = unit(cross(way,Math.abs(way[1])>.9 ? [0,0,1] : [0,1,0])), over = cross(right,way), size = between([1,taper],i/(line.length-1));
      [[1,1],[-1,1],[-1,-1],[1,-1]].forEach(([u,v],k)=>sides[k].push(p.map((n,m)=>n+(right[m]*u*across+over[m]*v*up)*size)));
    });
    for (let k=0; k<4; k++) strip(sides[k],sides[(k+1)%4],tint,own,k%2 ? 2*across : 2*up);
    for (const i of [0,line.length-1]) strip([sides[0][i],sides[1][i]],[sides[3][i],sides[2][i]],mix(tint,pale,.4),own,2*up);
  }
  // Rings of `sides` points, for anything round. Each ring is [middle, radius], and `turned` has the two ways across it.
  function round(rings,[u,v],sides,tint,own=random()) {
    let last;
    rings.forEach(([c,r,light=1],j)=>{
      const now = Array.from({length:sides+1},(_,i)=>{
        const a = i*2*Math.PI/sides;
        return corner(at(c.map((n,k)=>n+r*(u[k]*Math.cos(a)+v[k]*Math.sin(a)))),tint.map(n=>n*light),[j*.3,i/sides,own]);
      });
      if (last) for (let i=0; i<sides; i++) faces.push(last[i],last[i+1],now[i],last[i+1],now[i+1],now[i]);
      last = now;
    });
  }
  const spar = (from,to,r,tint=colour,end=.6)=>{
    const way = unit(to.map((n,k)=>n-from[k])), u = unit(cross(way,Math.abs(way[1])>.9 ? [1,0,0] : [0,1,0])), v = cross(u,way);
    round([[from,.02,.8],[from,r],...[.3,.6].map(t=>[from.map((n,k)=>between([n,to[k]],t)),r*(1-(1-end)*t)]),[to,r*end],[to,.02,.8]],[u,v],9,tint);
  };
  // It's darker low down inside, where little light gets in.
  const inside = h=>.42+.58*smooth(.1,.85,h);

  for (const piece of pieces) {
    const {from,to,deck,stem,spar:out,stern,bare,ledge} = piece, whole = Math.round((to-from)*long/plank.step), when = i=>from+(to-from)*i/whole;
    for (const side of [-1,1]) {
      const rows = Math.round(tall*1.05/plank.wide);
      for (let j=0; j<rows; j++) {
        const low = j/rows, high = (j+1)/rows, own = random(), bulge = .035*random(), tint = mix(colour,random()<.35 ? pale : dark,.12+.4*random()).map(n=>n*(.9+.2*random()));
        // A plank is there where the side is tall enough, but some have a stretch missing.
        const gone = random()<.34 ? random() : -9, hole = .05+.09*random();
        const there = i=>{
          const t = when(i), most = bare ? Math.min(bare+.12*torn(t*30,j),left(piece,t,side)) : left(piece,t,side);
          return high<most-.03+.05*torn(i*.9,j*3) && (low<.3 || Math.abs((i/whole)-gone)>hole);
        };
        for (let i=0; i<=whole; i++) {
          if (!there(i)) continue;
          const run = [];
          for (; i<=whole && there(i); i++) run.push(when(i));
          // Broken ends are uneven.
          if (run[0]>from) run.unshift(run[0]-.5*random()/long);
          run.push(run.at(-1)+(.1+.6*random())/long);
          const line = (h,out)=>run.map(t=>hull(piece,Math.min(.999,t),h,side,out)), a = low, b = high;
          const outer = [line(a,plank.thick+bulge),line(b,plank.thick+bulge)], inner = [line(a,-plank.thick),line(b,-plank.thick)];
          strip(...outer,tint,own,plank.wide,()=>.62+.38*smooth(.12,.5,low));
          strip(...inner.toReversed(),tint.map(n=>n*.86),own,plank.wide,()=>inside(low));
          strip(outer[1],inner[1],mix(tint,dark,.2),own,.12);
          strip(inner[0],outer[0],dark,own,.12);
          for (const end of [0,run.length-1]) strip([outer[0][end],outer[1][end]],[inner[0][end],inner[1][end]],mix(tint,pale,.6),own,.12);
        }
      }
      // The ribs stand on past the planks.
      const count = Math.round((to-from)*long/ribs);
      for (let i=0; i<=count; i++) {
        const t = clamp(from+(to-from)*(i+.12*(random()-.5))/count,from+.003,Math.min(to,.972)), top = left(piece,t,side)+(bare ?? .08)*(.35+.65*random())+(bare ? 0 : .04), steps = 9;
        const line = Array.from({length:steps+1},(_,k)=>hull(piece,t,.06+(top-.06)*k/steps,side,-plank.thick-.11));
        timber(line,.13,.12,mix(colour,dark,.25*random()),random(),.72);
      }
    }
    if (ledge) {
      // The edge of the deck, still held up along one side.
      const own = random(), run = [];
      for (let i=0; i<=whole; i++) {
        const t = when(i);
        if (left(piece,t,ledge)<.74) continue;
        run.push(t);
        timber([.02,-.5,-1.1-.5*random()].map(out=>hull(piece,t,.66,ledge,out)),.09,.10,mix(colour,dark,.3));
      }
      for (const out of [0,.36,.72]) {
        const line = x=>run.slice(0,out>.5 ? -3 : undefined).map(t=>hull(piece,t,.69,ledge,-x-.2));
        if (run.length>4) strip(line(out),line(out+.33),mix(colour,pale,.3+.3*random()),own+out,.34);
      }
    }
    // The keel, with a smaller beam on top of it that shows above the sand here and there.
    timber([from,(from+to)/2,to].map(t=>settle(piece,[0,piece.sunk*.8,(.5-t)*long])),.17,.15,colour);
    if (deck) {
      // Boards across the ship, on beams that show where it has broken, and a wall further in that
      // keeps the hold dark.
      const wall = stern ? to-.13 : from+.13, break_ = stern ? to : from, height = t=>rail(t)*deck;
      for (let u=-11; u<=11; u++) {
        const run = [], own = random(), ragged = .5*random()/long;
        for (let i=0; i<=whole; i++) {
          const t = clamp(when(i),stern ? from : from+ragged,stern ? to-ragged : to);
          if (Math.abs(u*.46)<beam(t)*.965-.16) run.push(t);
        }
        if (run.length<2) continue;
        const line = x=>run.map(t=>settle(piece,[x,height(t),(.5-t)*long])), tint = mix(colour,pale,.25+.5*random());
        strip(line(u*.46-.21),line(u*.46+.21),tint,own,.42);
        strip(run.map(t=>settle(piece,[u*.46+.21,height(t)-.09,(.5-t)*long])),run.map(t=>settle(piece,[u*.46-.21,height(t)-.09,(.5-t)*long])),dark,own,.42);
      }
      for (let k=0; k<4; k++) {
        const t = break_+(stern ? -1 : 1)*(.006+k*.034);
        for (const h of [deck-.035,.36]) if (h>.36 || k%2===0) {
          const w = beam(t)*.93, line = [-1,-.5,0,.5,1].map(u=>settle(piece,[u*w,rail(t)*h-.12*u*u,(.5-t)*long]));
          timber(line,.13,.14,mix(colour,dark,.3));
        }
      }
      for (let u=-7; u<7; u++) {
        const w = beam(wall)*.93/7;
        strip([[u*w,.2],[u*w,height(wall)]].map(([x,y])=>settle(piece,[x,y,(.5-wall)*long])),[[(u+1)*w-.03,.2],[(u+1)*w-.03,height(wall)]].map(([x,y])=>settle(piece,[x,y,(.5-wall)*long])),dark.map(n=>n*(.7+.3*random())),random());
      }
    }
    if (stern) {
      // A flat back with two rows of windows, which are only holes now.
      const y = h=>rail(0)*h, half = h=>beam(0)*.93*(h<.4 ? Math.sqrt(Math.max(0,1-(1-h/.4)**2)) : 1-.1*(h-.4)), put = (x,h)=>settle(piece,[x,y(h),.5*long+.05]);
      const windows = [[.55,.68],[.78,.90]], columns = [-2.4,-.85,.85,2.4], open = .46;
      for (let h=.12; h<.99; h+=.05) {
        const middle = h+.025, holes = windows.some(([a,b])=>middle>a && middle<b), cuts = holes ? columns.flatMap(c=>[c-open,c+open]) : [], w = half(middle), edges = [-w,...cuts.filter(c=>Math.abs(c)<w),w];
        const tint = mix(colour,random()<.4 ? pale : dark,.4*random()), own = random();
        for (let i=0; i<edges.length; i+=2) {
          const run = [edges[i],(edges[i]+edges[i+1])/2,edges[i+1]];
          strip(run.map(x=>put(x,h)),run.map(x=>put(x,h+.05)),tint,own);
        }
      }
      for (const [a,b] of windows) for (const c of columns) {
        const ring = [[c-open,a],[c+open,a],[c+open,b],[c-open,b]].map(([x,h])=>put(x,h));
        ring.forEach((p,i)=>timber([p,ring[(i+1)%4]],.07,.09,pale));
        timber([put(c,a),put(c,b)],.035,.04,pale);
      }
      for (const h of [.49,.73,.97]) timber([-1,0,1].map(u=>put(u*half(h)*1.05,h)),.13,.12,pale);
    }
    if (stem) {
      // The post at the front, and what's left of the long spar that stuck out over it.
      const post = [.05,.25,.5,.75,1.12].map(h=>settle(piece,bowed(h)));
      timber(post,.17,.2,colour);
      if (out) spar(settle(piece,[0,rail(1)*.93,-.5*long+1.2]),settle(piece,[.1,rail(1)*1.2,-.5*long-3]),.2,mix(colour,pale,.3),.8);
    }
  }

  const floor = (x,z)=>sand-ground(x,z)[0];
  for (const {kind:what,from,to,at:where,r=.12,yaw=0,up=0,wide,many,yard,large=1} of loose) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    // From a thing's own axes: right, up and back.
    const put = ([x,y,z])=>[where[0]+x*c+z*s,floor(...where)+up+y,where[1]-x*s+z*c], along = v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];
    const line = ([x,z,high])=>[x,Math.max(high,floor(x,z)+.05),z];
    if (what==='mast') {
      spar(line(from),line(to),r,mix(colour,pale,.35));
      for (const t of [.2,.5,.82]) {
        // Iron bands.
        const a = line(from), b = line(to), p = a.map((n,k)=>between([n,b[k]],t)), q = a.map((n,k)=>between([n,b[k]],t+.02));
        spar(p,q,r*(1.09-.4*t),rust,1);
      }
    } else if (what==='standing') {
      // A mast that's still up, with a broken top and what's left of the cross piece that held a sail.
      const [a,b] = [from,to].map(([x,z,high])=>[x,high,z]), way = unit(b.map((n,k)=>n-a[k])), tint = mix(colour,pale,.35);
      spar(a,b,r,tint,.72);
      for (let i=0; i<5; i++) {
        const w = i*1.26, on = (high,out)=>b.map((n,k)=>n+way[k]*high+[Math.cos(w),0,Math.sin(w)][k]*out*r);
        timber([on(-.1,.4),on(.2+.3*random(),.5)],.07,.06,pale,random(),.3);
      }
      if (yard) {
        const [high,out] = yard, on = (high-from[2])/(to[2]-from[2]), p = a.map((n,k)=>between([n,b[k]],on));
        spar([p[0]-out,p[1]-.25,p[2]+.3],[p[0]+out*.8,p[1]+.3,p[2]+.3],.11,tint,.8);
      }
    } else if (what==='oar') {
      const a = line(from), b = line(to), way = unit(b.map((n,k)=>n-a[k])), side = unit(cross(way,[0,1,0])), blade = t=>b.map((n,k)=>n-way[k]*t);
      spar(a,b,.07,pale,1);
      strip([1.5,1.2,.4,0].map((t,i)=>blade(t).map((n,k)=>n+side[k]*[.06,.2,.24,.16][i])),[1.5,1.2,.4,0].map((t,i)=>blade(t).map((n,k)=>n-side[k]*[.06,.2,.24,.16][i]+(k===1 ? .05 : 0))),pale,random(),.4);
    } else if (what==='anchor') {
      // Lying over on one arm, with its ring and its wooden bar.
      const a = [0,.25,1.5], b = [.1,.62,-1.4];
      spar(put(a),put(b),.11,rust,.85);
      const arm = i=>{ const u = i/8*2-1; return [1.15*u,.2+.55*(u>0 ? u : .1*-u),1.5-.62*u*u-.08]; };
      for (let i=0; i<8; i++) spar(put(arm(i)),put(arm(i+1)),.1+.05*(1-Math.abs(i-3.5)/4),rust,1);
      for (const u of [0,8]) {
        const [x,y,z] = arm(u), w = u ? 1 : -1;
        strip([[x-.3*w,y-.05,z-.28],[x+.12*w,y+.1,z-.42]].map(put),[[x-.1*w,y+.12,z+.26],[x+.2*w,y+.12,z-.05]].map(put),rust,iron,.4);
      }
      timber([[-.95,.35,-1.2],[.95,.75,-1.2]].map(put),.11,.11,colour);
      let last = null;
      for (let i=0; i<=10; i++) {
        const w = i*Math.PI/5, p = put([.1+.24*Math.cos(w),.66+.1*Math.sin(w),-1.62+.24*Math.sin(w)]);
        if (last) spar(last,p,.04,rust,1);
        last = p;
      }
    } else if (what==='barrel') {
      // Lying on its side, half sunk.
      const rings = [[-.52,.05,.5],[-.52,.29,.5],[-.55,.31],[-.3,.38],[0,.41],[.3,.38],[.55,.31],[.52,.29,.5],[.52,.05,.5]].map(([z,r2,light])=>[put([0,.22,z]),r2,light]);
      round(rings,[along([1,0,0]),[0,1,0]],12,mix(colour,pale,.2));
      for (const z of [-.4,-.16,.16,.4]) round([[put([0,.22,z-.035]),.40-.32*z*z+.012],[put([0,.22,z+.035]),.40-.32*z*z+.012]],[along([1,0,0]),[0,1,0]],12,rust,iron);
    } else if (what==='nest') {
      // The round lookout from the top of a mast, tipped over.
      const lean = .5, u = along([1,0,0]), v = along([0,Math.sin(lean),Math.cos(lean)]), n = along([0,Math.cos(lean),-Math.sin(lean)]), middle = put([0,.35,0]);
      const ring = (h,r2)=>[middle.map((m,k)=>m+n[k]*h),r2];
      round([ring(0,.05),ring(0,.72)],[u,v],14,dark);
      for (let i=0; i<14; i++) if (i%7!==3) {
        const a = i*2*Math.PI/14, p = r2=>u.map((m,k)=>r2*(m*Math.cos(a)+v[k]*Math.sin(a)));
        timber([0,.45,.95].map((h,k)=>middle.map((m,q)=>m+n[q]*h+p([.7,.78,.88][k])[q])),.13,.03,mix(colour,pale,.5*random()));
      }
      for (const [h,r2] of [[.12,.75],[.9,.9]]) round([ring(h-.05,r2),ring(h+.05,r2+.02)],[u,v],14,rust,iron);
    } else if (what==='rudder') {
      const spots = [[-.7,.12,1.6],[.75,.22,1.5],[.62,.34,-.2],[.3,.4,-1.9],[-.35,.3,-1.9],[-.5,.2,-.2]].map(put), thick = p=>[p[0],p[1]+.14,p[2]];
      for (let i=0; i<3; i++) {
        const a = [spots[0],spots[5],spots[4]], b = [spots[1],spots[2],spots[3]], cut = (t,lift)=>a.map((p,j)=>p.map((m,k)=>between([m,b[j][k]],t)+(k===1 ? lift : 0)));
        strip(cut(i/3+.01,.14),cut((i+1)/3-.01,.14),mix(colour,pale,.4*random()),random(),.5);
      }
      spots.forEach((p,i)=>strip([p,spots[(i+1)%6]],[thick(p),thick(spots[(i+1)%6])],dark,random(),.14));
    } else if (what==='wheel') {
      // The ship's wheel, still on its stand. Its round face looks along the ship.
      const middle = [where[0],up+.95,where[1]], ring = (r2,z,n=20)=>Array.from({length:n+1},(_,i)=>[middle[0]+r2*Math.cos(i*2*Math.PI/n),middle[1]+r2*Math.sin(i*2*Math.PI/n),middle[2]+z]);
      timber(ring(.62,0),.06,.07,pale);
      timber(ring(.3,0,14),.045,.05,pale);
      for (let i=0; i<8; i++) {
        const w = i*Math.PI/4+.2, p = r2=>[middle[0]+r2*Math.cos(w),middle[1]+r2*Math.sin(w),middle[2]];
        spar(p(0),p(.92),.035,pale,1.1);
      }
      spar([middle[0],middle[1],middle[2]-.35],[middle[0],middle[1],middle[2]+.12],.12,rust,1);
      for (const z of [-.32,.1]) timber([[middle[0],up-.35,middle[2]+z],[middle[0],up+.9,middle[2]+z]],.13,.05,colour);
    } else if (what==='planks') {
      // Boards and broken ribs that have fallen in, half covered by the sand.
      for (const [x,z] of heap(where,wide,many)) {
        const w = random()*6.28, half = .5+1.1*random(), px = x+random()-.5, pz = z+random()-.5, tilt = .06*random(), tint = mix(colour,random()<.5 ? pale : dark,.5*random());
        timber([-1,0,1].map(t=>[px+Math.sin(w)*half*t,floor(px+Math.sin(w)*half*t,pz+Math.cos(w)*half*t)+.02+tilt*t,pz+Math.cos(w)*half*t]),.09+.08*random(),.05,tint);
      }
    } else if (what==='jars') {
      for (const [x,z,r2] of heap(where,wide,many)) {
        // Tall jars with two handles and a pointed foot, as ships carried oil and wine in. They lie where they rolled.
        const over = random()<.2 ? .5+.3*random() : 1.15+.35*random(), w = random()*6.28, size = large*(.85+.4*random()), sin = Math.sin(over), cos = Math.cos(over);
        const n = [sin*Math.cos(w),cos,sin*Math.sin(w)], u = unit(cross(n,[Math.cos(w+1),.1,Math.sin(w+1)])), v = cross(n,u), low = floor(x,z)+.10+.30*(1-r2);
        const on = (h,a=0)=>n.map((m,k)=>[x,low,z][k]+size*(m*h+u[k]*a)), tint = mix(pot,[.62,.50,.40],.7*random()).map(m=>m*(.8+.3*random())), own = clay+random();
        round([[-.32,.03],[-.2,.06],[0,.17],[.22,.245],[.42,.235],[.56,.14],[.64,.085],[.82,.08],[.86,.115],[.86,.07,.3],[.7,.05,.2]].map(([h,r3,light])=>[on(h),r3*size,light]),[u,v],10,tint,own);
        for (const a of [-1,1]) {
          const bend = [[.78,.09],[.80,.2],[.7,.23],[.52,.2]].map(([h,q])=>on(h,q*a));
          for (let i=0; i<3; i++) spar(bend[i],bend[i+1],.025*size,tint,1);
        }
      }
    }
  }
  const geometry = surface(points,faces,tints);
  geometry.setAttribute('grain',new THREE.Float32BufferAttribute(grains,3));
  return geometry;
}

const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = v=>{ const n = Math.hypot(...v) || 1; return v.map(a=>a/n); };

// Old wood: grain along each plank, dark seams, and a crust of pink, green and orange growth that is
// thickest on whatever faces up.
export function shipPaint(solid) {
  const material = solid(`
    float own = fibre.z, metal = step(own,-.5), jar = step(2.,own), seed = fract(own)*7.3;
    float line = texture2D(ripple,vec2(fibre.x*.09+seed,fibre.y*1.7+seed*3.)).b, fine = texture2D(ripple,vec2(fibre.x*.31+seed,fibre.y*5.1)).b;
    float away = distance(world,cameraPosition), close = smoothstep(16.,5.,away);
    vec3 n = normalize(norm);
    if (!gl_FrontFacing) n = -n;
    vec2 flat_ = abs(n.y)>.6 ? world.xz : abs(n.x)>abs(n.z) ? world.zy : world.xy;
    vec3 wood = tint*(.62+.55*line+.34*(fine-.5)*close);
    wood *= 1.-.45*close*smoothstep(.56,.70,texture2D(ripple,vec2(fibre.x*.05+seed*2.,fibre.y*3.3)).b);
    // Tar and shadow in the seams between planks.
    wood *= mix(.80,.42+.58*smoothstep(.0,.05,fibre.y)*smoothstep(.0,.05,.34-fibre.y),smoothstep(26.,9.,away)*step(fibre.y,.341));
    vec3 skin = mix(wood,tint*(.7+.6*texture2D(ripple,flat_*.6).b),max(metal,jar));
    // The crust. Its colours change slowly from place to place.
    float patches = texture2D(ripple,flat_*.41+.13).b*.6+texture2D(ripple,flat_*1.3).b*.4, hue = texture2D(ripple,flat_*.034+.4).b;
    float grown = smoothstep(.52,.70,patches+.12*n.y+.04*metal-.05*jar);
    vec3 crust = mix(vec3(.86,.38,.60),vec3(.96,.50,.34),smoothstep(.40,.52,hue));
    crust = mix(crust,vec3(.42,.72,.44),smoothstep(.52,.62,hue));
    crust = mix(crust,vec3(.60,.42,.86),smoothstep(.40,.30,hue));
    crust *= .62+.75*texture2D(ripple,flat_*1.9).b;
    float weed = smoothstep(.35,.75,n.y)*smoothstep(.40,.62,texture2D(ripple,flat_*.37).b);
    skin = mix(skin,vec3(.44,.52,.26)*(.6+.8*fine),.4*weed);
    skin = mix(skin,crust,.6*grown);
    // As lit() does it, but both sides of a plank face the light. There's a little from every side too,
    // so the inside of the hull is never a black hole.
    float diffuse = max(0.,dot(n,normalize(sun))), net = caustic(world);
    vec3 fill = vec3(.68,.70,.68)+.13*n.y+vec3(.0,.08,.17)*smoothstep(10.,30.,-world.y);
    colour = skin*(fill+vec3(.71,.58,.39)*exp(min(0.,world.y)*.09)*diffuse+vec3(.91,1.,.81)*net*(diffuse+.6*max(0.,n.y)));
    colour += vec3(.21,.23,.19)*net*diffuse+vec3(.04,.11,.11)*pow(1.-abs(dot(n,normalize(cameraPosition-world))),3.);
  `,{},'fibre = grain;');
  declare(material,'attribute vec3 grain;\nvarying vec3 fibre;','varying vec3 fibre;');
  material.vertexColors = true;
  material.side = THREE.DoubleSide;
  material.defines.REEF = 1;
  return material;
}
