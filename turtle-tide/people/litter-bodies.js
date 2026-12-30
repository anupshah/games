import { from, smooth } from '../turtle/swim.js';
import { bag as carrier } from './rescue.js';
import * as THREE from 'three';
import { declare, pool, sculpt } from '../sculpt.js';

// How the litter in litter.js is drawn. Each piece is turned to show its side to the camera, so that its shape is clear
// however it tumbles. Sizes are in metres, about two or three times
// bigger than life so they read on a phone, as the turtle is nearly twice as big as a real one.
const sizes = {cup:.5, shoe:.55, bag:.9, bottle:.72, can:.56, wrapper:.62, straw:.72, rings:1};
// How far each turns over as it drifts. The ones that only rock stay the way up that they're known by.
const rocks = {shoe:.5, bag:.25, wrapper:.6, can:.55, rings:.4};
const tipped = {can:.55}; // Towards the camera, so that its top shows.
const many = 120; // The most of one kind at once.

// The kinds there can be a lot of are each one shape in one draw. A colour's fourth number is 1 where it's clear plastic, 2 where it's the creased packet and 3 where it's shiny metal. The last two are painted in `look`.
const loop = .17, across = 2*loop+.012; // The rings: from the middle of one to its edge, and from one to the next.
const shapes = {
  bottle() {
    const s = sculpt(), clear = [.80,.93,.97,1], label = [.10,.42,.78], pale = [.93,.96,.97], cap = [.10,.30,.68];
    const round = (rows,paint,sides=18)=>s.tube(rows.map(([y,r])=>[[0,y,0],[r,0,0],[0,0,r]]),sides,paint);
    round([[-.5,.085],[-.49,.135],[-.46,.158],[-.4,.162],[-.375,.146],[-.35,.162],[-.31,.162],[-.285,.146],[-.26,.162],[-.2,.162],[.13,.162],[.17,.16],[.22,.145],[.28,.112],[.33,.075],[.36,.056],[.42,.054]],clear);
    round([[-.2,.16],[-.199,.169],[-.13,.169],[-.129,.169],[.05,.169],[.051,.169],[.12,.169],[.121,.16]],p=>p[1]>-.1295 && p[1]<.0505 ? label : pale);
    round([[.355,.05],[.356,.072],[.372,.072],[.373,.05]],cap,14);
    round([[.392,.05],[.393,.07],[.48,.068],[.495,.055],[.5,.01]],cap,14);
    return s.geometry();
  },
  // A drink can that somebody has opened and squeezed. The hole and the tab are bigger than life, so it's known as a can.
  can() {
    const s = sculpt(), silver = [.78,.81,.83,3], inside = [.34,.39,.43,3], bright = [.93,.95,.97,3], dark = [.04,.05,.07];
    const rows = [[-.5,.19],[-.49,.225],[-.44,.262],[-.3,.265],[-.14,.265],[-.05,.262],[.04,.262],[.13,.265],[.3,.265],[.4,.262],[.455,.24],[.49,.242],[.506,.232],[.5,.218],[.474,.208],[.478,.03]];
    s.tube(rows.map(([y,r])=>{
      const dent = .05*Math.exp(-(((y-.02)/.13)**2));
      return [[dent*.6,y,0],[r-dent,0,0],[0,0,r+dent*.3]];
    }),24,(p,_,t)=>{
      const i = Math.round(t*(rows.length-1));
      return i===11 || i===12 ? bright : i===13 || i===14 ? inside : silver;
    });
    // The open hole, and behind it the tab that opened it, still joined in the middle with its finger hole tipped up.
    s.ball([0,.481,.09],[.1,.007,.085],dark,14,6);
    const sides = 20, round = (n,rx,rz)=>{ const a = n*2*Math.PI/sides; return [rx*Math.cos(a),.497+.022*(1-Math.sin(a)),-.085+rz*Math.sin(a)]; };
    s.tube(Array.from({length:sides+1},(_,k)=>{
      const a = k*2*Math.PI/sides;
      return [round(k,.062,.085),[.02*Math.cos(a),0,.02*Math.sin(a)],[0,.012,0]];
    }),6,bright);
    s.ball([0,.493,.005],[.045,.012,.045],bright,10,6);
    s.ball([0,.482,-.07],[.04,.006,.06],dark,10,4);
    return s.geometry();
  },
  // An empty crisp packet, puffed out in the middle, with crimped ends. One is torn open.
  wrapper() {
    const s = sculpt(), wide = 10, high = 14;
    const crease = (i,j)=>{ const n = Math.sin(i*12.9898+j*78.233)*43758.5453; return n-Math.floor(n)-.5; };
    for (const face of [1,-1]) {
      const corners = [], joins = [];
      for (let j=0; j<=high; j++) for (let i=0; i<=wide; i++) {
        const u = 2*i/wide-1, v = j/high, rim = i===0 || i===wide, end = j<2 || j>high-2;
        const puff = end ? 0 : .11*Math.sqrt(Math.max(0,1-u*u))*Math.sin(Math.PI*(v*.86+.07));
        const x = u*(.35-.035*Math.sin(Math.PI*v))+(rim ? 0 : .02*crease(i,j)), torn = j===high ? .05*crease(i,3)-.05*(1-u*u) : 0;
        corners.push([x+.03*Math.sin(v*4),v-.5+torn,face*(puff+(rim || end ? 0 : .035*crease(i+face,j)))+(end ? .014*(i%2 ? 1 : -1) : 0)+.05*Math.sin(v*3+u)]);
        if (i<wide && j<high) { const a = j*(wide+1)+i, b = a+wide+1; joins.push(...(i+j)%2 ? [a,a+1,b+1,a,b+1,b] : [a,a+1,b,a+1,b+1,b]); }
      }
      s.patch(corners,[1,1,1,2],joins);
    }
    return s.geometry();
  },
  // A bendy straw with red stripes.
  straw() {
    const s = sculpt(), line = new THREE.CatmullRomCurve3([[-.03,-.5,0],[0,-.2,0],[.0,.12,0],[.02,.25,0],[.09,.33,0],[.3,.4,0]].map(p=>new THREE.Vector3(...p))), long = 72, rings = [];
    for (let i=0; i<=long; i++) {
      const t = i/long, {x,y,z} = line.getPointAt(t), way = line.getTangentAt(t), pleats = t>.62 && t<.76 && i%2 ? 1.3 : 1, r = .034*pleats;
      rings.push([[x,y,z],[way.y*r,-way.x*r,0],[0,0,r]]);
    }
    s.tube(rings,8,(p,_,t)=>Math.floor(t*long/6)%2 ? [.90,.14,.16] : [.97,.96,.92]);
    return s.geometry();
  },
  // The six rings that hold a pack of drinks together, pulled out of shape by whoever took the drinks. The top two are flat, because one of those goes
  // round the turtle, and the rest twist away from them and fold over.
  rings() {
    const s = sculpt(), plastic = [.80,.88,.89], sides = 26;
    const bend = (x,y)=>{
      const down = Math.max(0,(across-y)/(2*across)), turn = 1.5*down*down+.25*down, out = x*(1-.12*down);
      return [out*Math.cos(turn)+.13*Math.sin(2.6*down),y+.16*down*down,out*Math.sin(turn)+.30*down*down*down-.13*Math.sin(3.1*down)+.03*down*Math.sin(11*x+7*y)];
    };
    const less = (a,b)=>a.map((n,k)=>n-b[k]), sized = (v,size)=>v.map(n=>n*size/(Math.hypot(...v) || 1)), cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const pulled = {'-0.5,0':[.94,1.1], '0.5,0':[1.12,.88], '-0.5,-1':[1.1,.84], '0.5,-1':[.86,1.14]}; // How wide and how tall each has been pulled.
    for (const i of [-.5,.5]) for (const j of [-1,0,1]) {
      const [cx,cy] = [i*across,j*across], [w,h] = pulled[i+','+j] ?? [1,1];
      s.tube(Array.from({length:sides+1},(_,k)=>{
        // Each is a little square, as they're pressed out of one sheet. It starts where it's joined to the next, which hides the seam.
        const at = (n,far=0)=>{ const a = (i<0 ? 0 : Math.PI)+n*2*Math.PI/sides, r = loop*(1+.05*Math.cos(4*a+Math.PI))+far; return bend(cx+w*r*Math.cos(a),cy+h*r*Math.sin(a)); };
        const out = less(at(k,.01),at(k)), along = less(at(k+.1),at(k-.1));
        return [at(k),sized(out,.021),sized(cross(along,out),.012)];
      }),6,plastic);
    }
    // The webs between them.
    for (const [x,y,w,h] of [...[-.5,.5].map(j=>[0,j*across,.075,.075]),...[-1,0,1].map(j=>[0,j*across,.03,.06]),...[-.5,.5].flatMap(i=>[-.5,.5].map(j=>[i*across,j*across,.06,.03]))]) {
      s.patch([bend(x-w,y),bend(x,y-h),bend(x+w,y),bend(x,y+h)],plastic,[0,1,2,0,2,3]);
    }
    return s.geometry();
  }
};
const look = `
  vec3 eye = normalize(cameraPosition-world), n = normalize(norm);
  float edge = 1.-abs(dot(n,eye)), shine = pow(max(0.,dot(reflect(-eye,n),normalize(sun))),18.);
  float metal = step(2.5,part.x), creased = step(1.5,part.x)*(1.-metal), clear = part.x*(1.-creased)*(1.-metal);
  vec3 face = normalize(cross(dFdx(world),dFdy(world)));
  // Creased foil is flat facets, each with its own shade.
  float middle = length(local.xy*vec2(1.,.92)), crimped = smoothstep(.405,.41,abs(local.y));
  vec3 packet = mix(vec3(.98,.46,.12),mix(vec3(.97,.94,.97),vec3(.52,.16,.68),smoothstep(.185,.19,middle)),smoothstep(.13,.135,middle));
  packet = mix(packet,vec3(.80,.84,.88)*(.8+.2*sin(local.x*150.)),crimped);
  vec3 paint = mix(tint,packet,creased)*mix(1.,.62+.62*abs(dot(face,normalize(vec3(.5,.7,.6)))),creased);
  bool red = false;
  if (metal>.5) {
    // A red flash of lightning on the front and the back.
    vec2 bolt[7] = vec2[](vec2(.01,.34),vec2(.19,.34),vec2(.06,.08),vec2(.19,.08),vec2(-.12,-.36),vec2(-.03,-.04),vec2(-.17,-.04));
    for (int i=0, j=6; i<7; j=i++) {
      vec2 a = bolt[i], b = bolt[j];
      if ((a.y>local.y)!=(b.y>local.y) && local.x<a.x+(b.x-a.x)*(local.y-a.y)/(b.y-a.y)) red = !red;
    }
    red = red && abs(local.z)>.08;
    if (red) paint = vec3(1.,.04,.06);
    // Polished metal is bright where it mirrors the surface and dark where it mirrors the deep, in hard-edged bands.
    float side = dot(n,normalize(cross(vec3(0.,1.,0.),eye)));
    float bands = smoothstep(.16,.04,abs(side+.5))*.45+smoothstep(.09,.02,abs(side-.62))*.3-smoothstep(.2,.06,abs(side-.22))*.3;
    paint *= .9+.4*smoothstep(-.6,.7,reflect(-eye,n).y)+bands;
  }
  // The flash keeps more of its own red, which the light under water would dull.
  colour = mix(lit(paint),paint,red ? .85 : .5)+vec3(.55,.62,.62)*shine*(1.-.8*night);
  colour += clear*vec3(.20,.24,.24)*edge*edge;
  glows = .32;
  float cover = mix(1.,min(1.,.40+.55*edge*edge+.6*shine),clear);`;

export function litterBodies(scene,solid) {
  // Dull colours, shaded by the same light as everything else in the sea.
  const paint = hex=>{
    // A little of its own colour in the shade, so it's clear from behind the sun too.
    const material = solid('colour = mix(lit(pigment),pigment,.35); glows = .3;',{pigment:{value:new THREE.Color(hex).convertLinearToSRGB()}});
    material.side = THREE.DoubleSide;
    return material;
  };
  // Thin, creased plastic that the sea shows through. Its creases are flat facets, each with its own shade.
  const film = (hex,thick)=>{
    const material = solid(`
      vec3 face = normalize(cross(dFdx(world),dFdy(world)));
      float light = abs(dot(face,normalize(vec3(.5,.7,.6)))), edge = 1.-abs(dot(face,normalize(cameraPosition-world)));
      colour = pigment*(.55+.65*light)*(.8+.2*exp(min(0.,world.y)*.11));
      glows = .3;
      float cover = smoothstep(.55,1.7,distance(cameraPosition,world))*min(1.,${thick.toFixed(2)}+.28*edge+.18*step(.82,light));
    `,{pigment:{value:new THREE.Color(hex).convertLinearToSRGB()}},'p.z += .035*(1.-smoothstep(.3,.55,p.y))*sin(time*1.3+p.y*7.+p.x*5.);');
    material.fragmentShader = material.fragmentShader.replace('vec4(immerse(colour),1.)','vec4(immerse(colour),cover)');
    Object.assign(material,{transparent:true,depthWrite:false,side:THREE.DoubleSide});
    return material;
  };
  const mesh = (group,geometry,material,x=0,y=0,z=0)=>{
    const m = new THREE.Mesh(geometry,material);
    m.position.set(x,y,z);
    group.add(m);
    return m;
  };
  const tube = (points,radius,closed=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed),32,radius,6,closed);

  function cup() {
    const g = new THREE.Group(), white = paint('#d9d5c6'), band = paint('#94564a'), lid = paint('#4a5058'), straw = paint('#c9b9a2');
    const wide = y=>.15+.085*(y+.33)/.62; // It's wider at the top.
    mesh(g,new THREE.CylinderGeometry(wide(.29),wide(-.33),.62,20),white,0,-.02);
    mesh(g,new THREE.CylinderGeometry(wide(.1)+.006,wide(-.14)+.006,.24,20,1,true),band,0,-.04);
    mesh(g,new THREE.CylinderGeometry(.262,.262,.07,20),lid,0,.31);
    mesh(g,new THREE.CylinderGeometry(.17,.19,.07,20),lid,0,.37);
    mesh(g,tube([[.03,.36,0],[.09,.56,0],[.13,.63,0],[.27,.68,0]],.028),straw);
    return g;
  }

  // Seen from the side, with its toe to the right.
  function shoe() {
    const g = new THREE.Group(), cloth = paint('#604a3c'), dark = paint('#1f1b1a'), sole = paint('#cfc8b2'), lace = paint('#ece7d6');
    const slab = (outline,deep,material)=>{
      const shape = new THREE.Shape();
      outline(shape);
      const geometry = new THREE.ExtrudeGeometry(shape,{depth:deep,bevelEnabled:true,bevelSize:.025,bevelThickness:.04,bevelSegments:2,curveSegments:12});
      geometry.translate(0,0,-deep/2);
      mesh(g,geometry,material);
    };
    slab(s=>{
      s.moveTo(-.46,-.2);
      s.lineTo(.36,-.2);
      s.quadraticCurveTo(.52,-.18,.5,-.08);
      s.lineTo(-.46,-.08);
    },.3,sole);
    slab(s=>{
      s.moveTo(-.44,-.08);
      s.lineTo(.46,-.08);
      s.quadraticCurveTo(.47,.06,.24,.08); // The toe.
      s.quadraticCurveTo(.08,.11,-.04,.26); // Up the laces.
      s.lineTo(-.14,.27);
      s.quadraticCurveTo(-.24,.1,-.36,.25); // The hole for a foot.
      s.lineTo(-.43,.24);
      s.quadraticCurveTo(-.49,.08,-.44,-.08);
    },.24,cloth);
    mesh(g,new THREE.SphereGeometry(1,16,10),dark,-.245,.2).scale.set(.13,.055,.11);
    for (const [x,y] of [[.14,.095],[.06,.14],[-.01,.2]]) for (const z of [-.165,.165]) mesh(g,tube([[x-.05,y-.06,z],[x+.04,y+.015,z]],.018),lace);
    mesh(g,tube([[-.02,.27,0],[.07,.36,.08],[.13,.28,.12],[.04,.25,.17],[.02,.1,.18]],.015),lace);
    mesh(g,tube([[-.4,.02,.166],[-.1,-.02,.166],[.3,0,.166]],.016),lace);
    mesh(g,tube([[-.4,.02,-.166],[-.1,-.02,-.166],[.3,0,-.166]],.016),lace);
    g.scale.setScalar(1.15);
    for (const m of g.children) { m.position.multiplyScalar(1.15); m.scale.multiplyScalar(1.15); }
    g.scale.setScalar(1);
    return g;
  }

  // A carrier bag: a creased pouch. Its sides run up into two flat straps, each folded over at the top from the front to the back.
  function bag() {
    const g = new THREE.Group(), skin = film('#dfe6df',.46), strap = film('#e6ece6',.62);
    const opening = g.userData.opening = {value:0};
    // The two sheets billow apart as the open bag fills with water. The straps are sewn to both lips.
    for (const material of [skin,strap]) {
      material.uniforms.opening = opening;
      declare(material,'uniform float opening; attribute vec3 spread;','uniform float opening;');
      material.vertexShader = material.vertexShader.replace('vec3 p = position;', 'vec3 p = position; p = mix(p,spread,opening);');
    }
    skin.fragmentShader = skin.fragmentShader.replace('immerse(colour),cover','immerse(colour),min(1.,cover+.16*opening)');
    // The same creases every time.
    const crease = (i,j)=>Math.sin(i*12.9898+j*78.233)*43758.5453%1;
    const across = 8, up = 10;
    for (const face of [1,-1]) {
      const at = (i,j)=>{
        const u = i/across*2-1, v = j/up, rim = i===0 || i===across || j===0;
        const x = u*(.36+.07*Math.sin(v*3.4+.4)-.04*v)+.028*crease(i,j);
        const y = -.56+.8*v+.045*crease(j,i)+(j===0 ? .07*Math.abs(Math.sin(i*2.1)) : 0)-(j===up ? .15*(1-u**4) : 0);
        const z = rim ? 0 : face*(.13*(1-u*u)*Math.sin(Math.PI*(.12+.8*v))+.04*crease(i+j,i*3+face));
        return [x,y,z];
      };
      const points = [];
      for (let j=0; j<up; j++) for (let i=0; i<across; i++) {
        const a = at(i,j), b = at(i+1,j), c = at(i+1,j+1), d = at(i,j+1);
        points.push(...(i+j)%2 ? [...a,...b,...c,...a,...c,...d] : [...a,...b,...d,...b,...c,...d]);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geometry.computeVertexNormals();
      const spread = [];
      for (let i=0;i<points.length;i+=3) {
        const [x,y,z] = points.slice(i,i+3);
        const wide = Math.sqrt(Math.max(0,1-(x/.4)**2));
        const swell = smooth(.12,-.48,y);
        spread.push(x*1.22,y+.1*smooth(-.33,.12,y),(z ? face*.38*wide*smooth(-.54,-.2,y)+z*.22 : 0)-.19*swell);
      }
      geometry.setAttribute('spread',new THREE.Float32BufferAttribute(spread,3));
      mesh(g,geometry,skin);
    }
    for (const side of [-1,1]) {
      // From the middle of the strap in front, over the top and down behind. Both are as wide as the corner of the bag at
      // the bottom, and gathered at the top. They spread apart, so that the loop shows.
      const line = new THREE.CatmullRomCurve3([[.19,.1,.045],[.235,.28,.07],[.27,.45,.08],[.225,.57,.02],[.15,.49,-.06],[.14,.3,-.07],[.18,.1,-.045]].map(([x,y,z])=>new THREE.Vector3(x*side,y,z)));
      const long = 18, points = [], at = (i,edge)=>{
        const t = i/long, way = line.getTangent(t), wide = .042+.034*Math.abs(2*t-1)**1.5;
        // Straight across the strap, as near level as it can be.
        const across = new THREE.Vector3(1,0,0).addScaledVector(way,-way.x).normalize();
        const {x,y,z} = line.getPoint(t).addScaledVector(across,edge*wide);
        return [x+.012*crease(i,edge+2),y,z+.02*crease(i,edge*3+7)];
      };
      for (let i=0; i<long; i++) for (const e of [-1,0]) {
        const [a,b,c,d] = [at(i,e),at(i,e+1),at(i+1,e+1),at(i+1,e)];
        points.push(...a,...b,...c,...a,...c,...d);
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      geometry.computeVertexNormals();
      // Both sides of each loop rise back towards the player, with clear space between them.
      const open = new THREE.CatmullRomCurve3([[.34,.24,-.26],[.36,.34,-.39],[.34,.51,-.57],[.225,.57,-.62],[.14,.48,-.56],[.13,.31,-.42],[.13,.20,-.36]].map(([x,y,z])=>new THREE.Vector3(side*x,y,z)));
      const spread = [], ribbon = (i,e)=>{
        const t = i/long, point = open.getPoint(t), tangent = open.getTangent(t);
        const width = .043+.018*Math.abs(2*t-1);
        const across = new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
        spread.push(...point.addScaledVector(across,e*width).toArray());
      };
      for (let i=0;i<long;i++) for (const e of [-1,0]) {
        ribbon(i,e); ribbon(i,e+1); ribbon(i+1,e+1);
        ribbon(i,e); ribbon(i+1,e+1); ribbon(i+1,e);
      }
      geometry.setAttribute('spread',new THREE.Float32BufferAttribute(spread,3));
      mesh(g,geometry,strap);
    }
    for (const m of g.children) {
      m.renderOrder = 2;
      m.scale.multiplyScalar(carrier.scale);
    }
    return g;
  }

  const pools = Object.fromEntries(Object.entries(shapes).map(([kind,shape])=>{
    const geometry = shape();
    if (!geometry.attributes.marks) geometry.setAttribute('marks',new THREE.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count*2),2));
    const p = pool(scene,solid,geometry,many,look,'part = marks;',false), {material} = p.mesh;
    declare(material,'attribute vec2 marks;\nvarying vec2 part;','varying vec2 part;');
    if (kind==='bottle') {
      material.fragmentShader = material.fragmentShader.replace('vec4(immerse(colour),1.)','vec4(immerse(colour),cover)');
      Object.assign(material,{transparent:true,side:THREE.FrontSide});
      p.mesh.renderOrder = 2;
    }
    p.mesh.layers.set(1); // Too small to look for in the reflection.
    return [kind,p];
  }));
  const makers = {cup,shoe,bag}, spare = {cup:[],shoe:[],bag:[]}, shown = new Map();
  // How big what has caught the turtle is, so that it doesn't hide the turtle, and the point of it that's on the turtle.
  const caught = {bag:carrier.size, rings:.9}, holds = {bag:side=>[-.225*side,.57,.02].map(v=>v*carrier.scale), rings:side=>[-across/2*side,across,0]};
  const hook = new THREE.Vector3(), held = new THREE.Vector3(), round = new THREE.Object3D(), leans = new THREE.Quaternion(), lean = new THREE.Euler();
  function take(kind) {
    if (pools[kind]) return new THREE.Object3D(); // Only where it is.
    const group = spare[kind].pop() ?? makers[kind]();
    group.rotation.order = 'YXZ';
    scene.add(group);
    group.visible = true;
    return group;
  }
  function put(kind,group) {
    if (!pools[kind]) return;
    group.updateMatrix();
    pools[kind].add({matrix:group.matrix});
  }
  function clear() { for (const p of Object.values(pools)) p.clear(); }
  function done() { for (const p of Object.values(pools)) p.done(); }
  for (const kind in makers) spare[kind].push(makers[kind]()); // Ready before the first one is needed.

  return {
    // `snag` is litter.js's, and `player` finds a point near the end of a flipper, and its neck. `still` is for reduced motion.
    draw(pieces,snag,camera,swim,player,time,still) {
      clear();
      for (const [piece,group] of shown) if (!pieces.includes(piece)) {
        group.visible = false;
        scene.remove(group);
        spare[group.userData.kind]?.push(group);
        shown.delete(piece);
      }
      for (const p of pieces) {
        let group = shown.get(p);
        if (!group) {
          shown.set(p,group = take(p.kind));
          group.userData.kind = p.kind;
          group.rotation.order = 'YXZ';
        }
        // One that has slipped off stays the size it was on the turtle.
        group.scale.setScalar(p.slipped ? p.size*caught[p.kind]/sizes[p.kind] : p.size);
        const opening = group.userData.opening;
        if (opening) opening.value = 0;
        if (p.grip) {
          opening.value = 1-p.lift;
          const [x,y,z] = carrier.grip;
          group.scale.setScalar(carrier.size);
          group.rotation.set(carrier.tilt*(1-p.lift*p.lift),-p.yaw-p.grip*p.lift*1.35,0);
          group.position.set(p.at.x,-p.at.depth,p.at.z).sub(hook.set(x*p.grip,y,z+(.02-z)*p.lift).multiplyScalar(carrier.size*carrier.scale).applyQuaternion(group.quaternion));
          continue;
        }
        if (p===snag?.piece) {
          const grow = caught[p.kind], flap = still ? 0 : .08*Math.sin(time*2.1), {side} = snag;
          const inside = snag.round==='neck' && p.kind==='bag';
          if (inside) {
            opening.value = 1;
            // The head turns inside the pouch. As the hand comes down, the turtle faces forward again.
            const steady = snag.steady ?? 0;
            group.rotation.set(carrier.tilt,-swim.yaw,0);
            held.set(swim.x+carrier.ahead*Math.sin(swim.yaw),carrier.height-swim.depth,swim.z-carrier.ahead*Math.cos(swim.yaw));
            player.joints.head.localToWorld(hook.set(0,.035,-.075));
            held.lerp(hook,1-steady);
          } else if (snag.round==='neck') {
            // One ring is round the neck. The rest stand up behind the head and to one side, where they show from behind.
            player.neck(round);
            lean.set(.5+flap,.12*side,-.62*side+Math.PI);
            group.quaternion.copy(round.quaternion).multiply(leans.setFromEuler(lean));
            held.copy(round.position);
          } else {
            // A handle or a ring is over the flipper's tip, and the rest hangs outward and behind, so the flipper shows.
            const at = player.tip(side);
            group.rotation.set(-.75,-swim.yaw-.35*side+flap,.3*side);
            held.set(at.x,at.y,at.z);
          }
          if (!inside) held.sub(hook.set(...holds[p.kind](side)).multiplyScalar(grow).applyQuaternion(group.quaternion));
          // It slides there from where it was touched.
          if (group.userData.snag!==snag) {
            group.userData.snag = snag;
            group.userData.from = group.position.clone().sub(held);
          }
          const left = Math.max(0,1-snag.age/.35)**2;
          group.scale.setScalar(grow+(p.size*sizes[p.kind]-grow)*left);
          group.position.copy(held).addScaledVector(group.userData.from,left);
          put(p.kind,group);
          continue;
        }
        group.scale.multiplyScalar(sizes[p.kind]);
        const {x,depth,z} = p.at, turned = p.turned*(still ? .25 : 1);
        group.position.set(x,-depth,z);
        group.rotation.set((tipped[p.kind] ?? 0)+.22*Math.sin(turned*.6),Math.atan2(camera.position.x-x,camera.position.z-z)+.4*Math.sin(turned*.45+p.phase),
          rocks[p.kind] ? rocks[p.kind]*Math.sin(turned*.55) : turned*.42);
        if (opening && !p.spent) {
          const {ahead,side,down} = from(swim,p.at);
          const face = smooth(7,2,ahead)*smooth(0,.75,ahead)*smooth(1.6,.45,Math.hypot(side,down));
          opening.value = face;
          lean.set(carrier.tilt,-swim.yaw,0,'YXZ');
          group.quaternion.slerp(leans.setFromEuler(lean),face);
        }
        put(p.kind,group);
      }
      done();
    },
    // Alone, for its picture in "What is this?".
    portrait(kind,y) {
      const group = shown.get(kind) ?? take(kind), [size,lift,turn,roll] = {bag:[.9,.1,0,.08], bottle:[1.2,0,0,-.5], can:[1,0,.08,-.3], wrapper:[1.1,0,.35,-.2], straw:[1.2,0,0,-.35], rings:[1.1,0,.45,-.5]}[kind] ?? [1,0,0,.2];
      shown.set(kind,group);
      group.position.set(0,y+lift,0);
      group.scale.setScalar(size);
      group.rotation.set(tipped[kind] ?? .1,turn,roll);
      clear();
      put(kind,group);
      done();
    }
  };
}
