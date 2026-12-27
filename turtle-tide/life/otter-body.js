import * as THREE from 'three';
import { randomSource } from '../sea/outcrops.js';
import { apart, count, joints, parts, pose } from './otter-pose.js';
import { smooth } from '../sea/sand.js';
import { declare, mix, pool, sculpt, through } from '../sculpt.js';

// What the sea otter looks like. It's about one unit long, faces -Z, has its belly towards -Y and is a single draw. Its parts are joined
// to the bones in otter-pose.js. A colour's fourth number is how it's painted: 0 is fur, 1 is left as it is and 2 is wet and shiny.
// The fifth is the part it belongs to.
const of = {back:0, head:1, jaw:2, eyes:3, right:4, left:5, rightLeg:6, leftLeg:7, rightFoot:8, leftFoot:9, urchin:10, stone:11, shell:12};
const brown = [.370,.190,.098], dark = [.210,.112,.066], cream = [.84,.70,.52], tan = [.60,.42,.27], black = [.030,.026,.032];
const add = (a,b,n=1)=>a.map((v,k)=>v+b[k]*n), dot = (a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a=>{ const n = Math.hypot(...a) || 1; return a.map(v=>v/n); };

// Its head is broad and round, a little wider than its body in front. `up` and `round` say which way out from its middle a point is.
const middle = [0,.016,-.375], size = [.102,.088,.086];
const bumps = [ // Which way each one is, how far it sticks out and how wide it is.
  [[0,-.20,-1],.030,.50], // Its short muzzle,
  [[.27,-.34,-.95],.012,.26], [[-.27,-.34,-.95],.012,.26], // the pads that its whiskers grow from,
  [[.72,-.42,-.55],.013,.45], [[-.72,-.42,-.55],.013,.45], // its fluffy cheeks,
  [[0,-.80,-.62],.008,.34], // its chin,
  [[0,.75,-.62],-.006,.45], // and its flat forehead.
  [[.50,.27,-.82],-.006,.17], [[-.50,.27,-.82],-.006,.17]
].map(([way,far,wide])=>[unit(way),far,wide]);
function onHead(up,round) {
  const way = [Math.cos(up)*Math.sin(round),Math.sin(up),-Math.cos(up)*Math.cos(round)];
  const far = bumps.reduce((sum,[to,by,wide])=>sum+by*Math.exp(-((Math.acos(Math.min(1,dot(way,to)))/wide)**2)),0);
  return way.map((n,k)=>middle[k]+n*(size[k]+far));
}
const lips = {wide:.66, at:-.47, smile:.20}; // Its mouth goes this far round to each side, this far down, and turns up at the ends.
const mouthAt = round=>lips.at+lips.smile*Math.min(1,Math.abs(round)/lips.wide)**2;

function headFur(p) {
  const {0:x,1:y,2:z} = p, back = smooth(-.395,-.300,z-.10*(y-.02)), top = smooth(.030,.100,y);
  const near = Math.hypot(x*1.1,y-.018,(z+.475)*.8), face = mix(mix(cream,[.60,.46,.32],.80*top),tan,.62*smooth(.075,.025,near));
  return mix(face,mix([.50,.37,.26],brown,smooth(-.03,.05,y)),.92*back);
}

function face(s) {
  const around = 44, paint = (p,part,kind=0)=>[...headFur(p),kind,part];
  // Rows from the top of its head to its upper lip, and from its lower lip to its chin. The mouth between them opens with its jaw.
  const rows = [], most = Math.PI/2-.03, above = 15, below = 9;
  const column = k=>-Math.PI+2*Math.PI*k/around;
  for (let i=0; i<=above; i++) rows.push({part:of.head,up:r=>most+(mouthAt(r)-most)*(i/above)**.92});
  rows.push({part:of.head,up:mouthAt,inside:.90},{part:of.jaw,up:mouthAt,inside:.86});
  for (let i=0; i<=below; i++) rows.push({part:of.jaw,up:r=>mouthAt(r)+(-most-mouthAt(r))*(i/below)});
  s.loft(rows.map(({up,inside})=>Array.from({length:around},(_,k)=>{
    const round = column(k), p = onHead(up(round),round), open = inside && Math.abs(round)<lips.wide;
    return open ? [p[0]*.9,p[1],middle[2]+(p[2]-middle[2])*inside] : p;
  })),(p,row,k)=>{
    const {part,inside} = rows[row], open = inside && Math.abs(column(k))<lips.wide;
    if (inside===undefined && Math.abs(column(k))<lips.wide && (row===above || row===above+3)) return [.24,.13,.10,1,part];
    return open ? [...(part===of.jaw ? [.62,.24,.24] : [.16,.05,.06]),1,part] : paint(p,part);
  });
  // A big dark nose, wide at the top and narrow at the bottom, with a line from it down to its mouth.
  const tip = onHead(-.02,0), nose = through([[0,.010,.004],[1,.0235,.011],[2,.0255,.015],[3,.020,.0145],[4,.0115,.010],[5,.004,.004]]);
  s.tube(Array.from({length:11},(_,i)=>{ const t = i/10, [w,d] = nose(5*t); return [[0,tip[1]+.021-.040*t,tip[2]-.003+.005*t],[w,0,0],[0,0,-d]]; }),16,[...black,2,of.head]);
  for (const side of [-1,1]) s.ball([side*.0105,tip[1]-.002,tip[2]-.0145],[.0046,.0034,.003],[.004,.003,.004,1,of.head],7,4);
  s.tube([[-.024,-.004],[-.036,-.0035],[-.048,-.001]].map(([y,z])=>{ const p = onHead((tip[1]+y-middle[1])/.105,0); return [[0,p[1],p[2]+z*.4],[.0016,0,0],[0,0,.0022]]; }),5,[.10,.06,.05,1,of.head]);
  for (const side of [-1,1]) {
    // Small dark eyes, wide apart, with a dark rim and a bright glint.
    const at = onHead(.265,side*.575), out = unit(add(at,middle,-1)), sunk = add(at,out,-.0045);
    s.ball(sunk,[.0172,.0165,.0165],[.17,.105,.075,1,of.eyes],12,8);
    s.ball(add(at,out,-.0010),[.0148,.0148,.0148],[...black,2,of.eyes],14,10);
    s.ball(add(add(at,out,.0115),[-.0030,.0062,0]),[.0038,.0038,.0038],[1.7,1.75,1.8,1,of.eyes],7,5);
    s.ball(add(add(at,out,.0120),[.0036,-.0044,0]),[.0018,.0018,.0018],[1.1,1.15,1.2,1,of.eyes],6,4);
    // Ears like little curled leaves, low on the sides of its head.
    const ear = onHead(.36,side*1.42);
    s.tube([[0,.015],[.35,.0185],[.7,.015],[1,.005]].map(([t,w])=>[add(ear,[side*(-.006+.030*t),.002+.014*t,.004*t]),[0,w*.35,w],[side*.0035,.0045,0]]),9,(p,v)=>[...mix(dark,[.36,.23,.16],v>.2 ? .8 : 0),0,of.head]);
    // Long pale whiskers that droop.
    for (let i=0; i<13; i++) {
      const row = i%3, along = Math.floor(i/3), root = onHead(-.30-.11*row,side*(.20+.085*along+.03*row)), long = .072+.010*along-.006*row;
      const way = unit([side*(.75+.12*along),-.42-.22*row,-.52+.17*along]), bend = t=>add(add(root,way,long*t),[0,-.026*t*t,.010*t*t]);
      s.tube([0,.35,.7,1].map((t,k)=>[bend(t),[0,[.0011,.0009,.0007,.0002][k],0],[0,0,[.0011,.0009,.0007,.0002][k]]]),3,[1.05,1.0,.90,1,of.head]);
    }
    for (let i=0; i<3; i++) {
      const root = onHead(.46+.05*i,side*(.50+.07*i)), end = add(root,unit([side*.7,.8,-.35+.2*i]),.030);
      s.tube([[root,[.0009,0,0],[0,0,.0009]],[end,[.0002,0,0],[0,0,.0002]]],3,[1.0,.95,.85,1,of.head]);
    }
  }
}

function body(s) {
  // Loose and thick, broadest at its hips, with a short flat tail.
  const at = through([[-.345,.012,.070,.064],[-.30,.008,.084,.078],[-.24,.004,.095,.088],[-.17,.002,.110,.101],[-.08,.002,.126,.113],[.02,.002,.139,.122],[.11,.002,.140,.119],[.19,.003,.121,.103],[.255,.005,.086,.076],[.31,.007,.055,.046],[.37,.008,.039,.026],[.45,.008,.033,.018],[.52,.007,.022,.012],[.565,.006,.006,.004]]);
  const rings = 44, start = -.345, end = .565;
  s.body(Array.from({length:rings+1},(_,i)=>{ const z = start+(end-start)*i/rings, [y,w,h] = at(Math.min(end-1e-6,z)); return [z,y,w,h]; }),28,(p,v)=>{
    // Pale fur runs down from its face over its throat and chest.
    const chest = smooth(-.02,-.26,p[2])*(.10+.74*smooth(.35,-.5,v)), belly = .26*smooth(-.1,-.9,v)*smooth(.25,.0,p[2]);
    return [...mix(mix(brown,dark,.55*smooth(.22,.42,p[2])),[.66,.48,.32],Math.min(.85,chest+belly)),0,of.back];
  });
}

function limbs(s) {
  const {shoulder:[sx,sy,sz],upper,lower,hip:[hx,hy,hz],ankle} = joints;
  for (const side of [1,-1]) {
    const arm = side>0 ? of.right : of.left, x = side*sx;
    // Short arms that end in round mittens, with bare pads and small claws.
    s.tube([[.030,.026,.030],[0,.032,.036],[-.03,.031,.034],[-upper,.026,.028],[-upper-.04,.0235,.025],[-upper-lower+.012,.022,.0235]].map(([y,w,l],i)=>[[x-side*(i===0 ? .018 : 0),sy+y,sz],[w,0,0],[0,0,l]]),12,p=>[...mix(brown,dark,smooth(-.10,-.17,p[1])),0,arm]);
    const wrist = sy-upper-lower;
    s.ball([x,wrist-.008,sz],[.0265,.030,.021],[...dark,0,arm],12,9);
    s.ball([x,wrist-.012,sz-.0125],[.0185,.020,.0115],[.085,.060,.058,2,arm],9,6);
    for (let i=0; i<4; i++) {
      const a = (i-1.5)*.42, root = [x+.018*Math.sin(a)*1.25,wrist-.010-.0235*Math.cos(a),sz-.004];
      s.ball(root,[.0078,.0098,.0088],[...dark,0,arm],7,5);
      s.tube([[add(root,[0,-.006,-.006]),[.0016,0,0],[0,0,.0016]],[add(root,[0,-.0135,-.0125]),[.0003,0,0],[0,0,.0003]]],4,[.62,.52,.42,1,arm]);
    }
    // Strong back legs, and feet like long flippers. The outside toe is the longest.
    const leg = side>0 ? of.rightLeg : of.leftLeg, foot = side>0 ? of.rightFoot : of.leftFoot, h = side*hx;
    s.tube([[-.055,.036,.040],[-.01,.046,.046],[.035,.040,.036],[ankle-hz-.012,.029,.022],[ankle-hz+.012,.026,.014],[ankle-hz+.040,.017,.008]].map(([z,w,t],i)=>[[h+side*.006*i,hy,hz+z],[w,0,0],[0,t,0]]),12,p=>[...mix(brown,dark,smooth(hz,ankle,p[2])),0,leg]);
    const toes = 5, root = [h+side*.022,hy,ankle-.006], long = i=>[.150,.166,.180,.192,.204][i], angle = i=>-.34+.185*i;
    const end = (i,share=1)=>{ const a = angle(i); return [root[0]+side*long(i)*share*Math.sin(a),hy,root[2]+long(i)*share*Math.cos(a)]; };
    for (let i=0; i<toes; i++) s.tube([[.02,.0105,.0085],[.35,.0095,.0075],[.7,.0082,.0062],[.94,.0074,.0052],[1.02,.0022,.002]].map(([t,w,h])=>[end(i,t),[w,0,0],[0,h,0]]),7,(p,v,t)=>[...mix(dark,[.105,.075,.070],t),t>.55 ? 2 : 0,foot]);
    for (let i=0; i<toes-1; i++) {
      const steps = [.05,.35,.65,.92], one = steps.map(t=>end(i,t)), two = steps.map(t=>end(i+1,t)), mid = steps.map((t,k)=>add(one[k].map((n,j)=>(n+two[k][j])/2),[0,-.002,k===3 ? -.014 : 0]));
      const web = [.125,.085,.078,2,foot], joins = [];
      for (let k=0; k<3; k++) for (const [a,b] of [[0,4],[4,8]]) joins.push(a+k,a+k+1,b+k,b+k,a+k+1,b+k+1);
      s.patch([...one,...mid,...two],web,joins);
    }
  }
}

// What it holds. Each is modelled about its own middle.
function things(s) {
  s.ball([0,0,0],[.030,.025,.030],[.36,.15,.50,1,of.urchin],9,6);
  for (let i=0; i<80; i++) {
    const y = 1-2*(i+.5)/80, a = i*2.39996, r = Math.sqrt(1-y*y), out = [r*Math.cos(a),y,r*Math.sin(a)], side = unit(cross(out,[.3,1,.2])).map(n=>n*.0036);
    s.patch([add(out.map(n=>n*.024),side),add(out.map(n=>n*.024),side,-1),out.map(n=>n*(.054+.007*(i%3)))],[[.30,.11,.44,1,of.urchin],[.30,.11,.44,1,of.urchin],[.70,.42,.86,1,of.urchin]],[0,1,2]);
  }
  s.tube([[-.022,.012],[-.014,.026],[0,.031],[.013,.025],[.020,.010]].map(([y,r],i)=>[[.002*i,y,0],[r*1.15,0,.004],[0,.003,r*.9]]),9,p=>[...mix([.44,.45,.46],[.60,.60,.58],.5+.5*Math.sin(p[0]*140+p[2]*90)),1,of.stone]);
  // A scallop with ribs that fan out from its hinge, pink at the edge and pearly in the middle.
  const ribs = 22, rows = 7, corners = [], colours = [], joins = [];
  for (let j=0; j<=rows; j++) for (let i=0; i<=ribs; i++) {
    const t = j/rows, a = -1.25+2.5*i/ribs, rib = i%2 ? 1 : 0, r = .098*t*(1+.045*rib*t)*(1-.10*(a/1.25)**4);
    corners.push([r*Math.sin(a),.026*Math.sin(Math.PI*Math.min(1,t*.86+.05))*Math.cos(a*.8)+.0055*rib*t,.040-r*Math.cos(a)]);
    colours.push([...mix(mix([1.25,1.12,.98],[1.32,.62,.60],smooth(.25,.95,t+.12*Math.sin(t*21))),[1.3,1.2,1.05],rib*.35),1,of.shell]);
    if (i && j) { const k = j*(ribs+1)+i; joins.push(k-ribs-2,k-1,k-ribs-1,k-ribs-1,k-1,k); }
  }
  s.patch(corners,colours,joins);
  for (const side of [-1,1]) s.patch([[0,.004,.044],[side*.030,.004,.040],[side*.024,.004,.020],[0,.006,.018]],[1.3,.80,.72,1,of.shell],[0,1,2,0,2,3]);
}

// Which bones move a point, as two of them and how much of the second.
const spine = z=>{ const at = Math.min(7.999,Math.max(0,(z+.26)/.1)), k = Math.floor(at); return [k,k+1,at-k]; };
function bones(part,[x,y,z]) {
  const {head,jaw,eyes,arms:[right,left],legs:[rightLeg,leftLeg]} = parts, {shoulder:[,sy],upper,hip:[,,hz],ankle} = joints;
  if (part===of.head) return [0,head,smooth(-.255,-.325,z)];
  if (part===of.jaw) return [head,jaw,smooth(-.335,-.42,z)];
  if (part===of.eyes) return [eyes,eyes,0];
  if (part===of.right || part===of.left) {
    const arm = part===of.right ? right : left, down = sy-y;
    return down<.03 ? [1,arm,smooth(-.03,.03,down)] : [arm,arm+1,smooth(upper-.028,upper+.028,down)];
  }
  if (part===of.rightLeg || part===of.leftLeg) {
    const leg = part===of.rightLeg ? rightLeg : leftLeg;
    return z<hz+.03 ? [5,leg,smooth(hz-.05,hz+.03,z)] : [leg,leg+1,smooth(ankle-.02,ankle+.02,z)];
  }
  if (part===of.rightFoot || part===of.leftFoot) { const foot = part===of.rightFoot ? rightLeg : leftLeg; return [foot,foot+1,smooth(ankle-.02,ankle+.02,z)]; }
  if (part>=of.urchin) { const thing = [parts.urchin,parts.stone,parts.shell][part-of.urchin]; return [thing,thing,0]; }
  const [a,b,share] = spine(z);
  return z<-.26 ? [0,head,.9*smooth(-.265,-.335,z)] : [a,b,share];
}

// Points of thick fur that stand up a little all over it, which break up its outline. Each is one triangle, lit as the skin below it is.
const tufts = {head:1500, back:2300, right:110, left:110, rightLeg:70, leftLeg:70, jaw:260};
function furred(made) {
  const from = made.attributes, index = made.index.array, random = randomSource(811), at = (a,i,n=3)=>Array.from(a.array.subarray(i*n,i*n+n));
  const out = {position:[...from.position.array],normal:[...from.normal.array],color:[...from.color.array],kind:[],skin:[]}, faces = [...index];
  const groups = Object.fromEntries(Object.keys(tufts).map(name=>[of[name],[]]));
  for (let i=0; i<from.position.count; i++) {
    const [kind,part] = at(from.marks,i,2);
    out.kind.push(kind,0);
    out.skin.push(...bones(part,at(from.position,i)));
  }
  for (let i=0; i<index.length; i+=3) {
    const [kind,part] = at(from.marks,index[i],2);
    if (kind || !groups[part]) continue;
    const [a,b,c] = [0,1,2].map(k=>at(from.position,index[i+k])), area = Math.hypot(...cross(add(b,a,-1),add(c,a,-1)));
    // None on its throat, which its own head covers, or right round its nose and eyes.
    if (area>1e-9 && !(part===of.back && a[2]<-.315)) groups[part].push([i,area]);
  }
  for (const [name,many] of Object.entries(tufts)) {
    const part = of[name], list = groups[part], whole = list.reduce((sum,[,area])=>sum+area,0);
    let k = 0, passed = 0;
    for (let n=0; n<many; n++) {
      const goal = whole*(n+random())/many;
      while (k<list.length-1 && passed+list[k][1]<goal) passed += list[k++][1];
      const [face] = list[k], u = Math.sqrt(random()), v = random(), w = [1-u,u*(1-v),u*v], blend = a=>[0,1,2].map(j=>[0,1,2].reduce((sum,c)=>sum+w[c]*a.array[index[face+c]*3+j],0));
      const p = blend(from.position), normal = unit(blend(from.normal)), colour = blend(from.color), onFace = part===of.head || part===of.jaw;
      const nose = Math.hypot(p[0],p[1]-.016,p[2]+.480), eye = Math.hypot(Math.abs(p[0])-.053,p[1]-.040,(p[2]+.445)*.6);
      const ear = Math.hypot((Math.abs(p[0])-.098)*.6,p[1]-.050,p[2]+.365);
      if (onFace && (nose<.040 || eye<.022 || ear<.020)) continue;
      // It lies back along its body and down its arms, and out from its nose on its face.
      const flow = onFace ? unit([p[0]*1.1,p[1]-.03,p[2]+.52]) : part===of.right || part===of.left ? [0,-1,.2] : [0,0,1];
      const along = unit(add(flow,normal,-dot(flow,normal))), fluffy = onFace ? smooth(.045,.11,nose) : part===of.back ? .38+.62*smooth(-.12,-.26,p[2]) : .25;
      const way = unit(add(add(along,normal,.22+.42*fluffy+.2*random()),cross(normal,along),.5*(random()-.5))), across = unit(cross(normal,way));
      const long = (.012+.017*fluffy)*(.7+.6*random()), wide = .0034+.0022*random(), root = add(p,normal,-.0025), first = out.position.length/3;
      const shade = .80+.35*random(), tip = mix(colour,!onFace || p[2]>-.33 ? add(colour,[.17,.13,.10]) : [1.02,.90,.72],.20+.22*random());
      const skin = bones(part,p);
      for (const [q,c,t] of [[add(root,across,wide),colour.map(n=>n*shade),0],[add(root,across,-wide),colour.map(n=>n*shade),0],[add(root,way,long),tip,1]]) {
        out.position.push(...q);
        out.normal.push(...normal);
        out.color.push(...c);
        out.kind.push(0,t);
        out.skin.push(...skin);
      }
      faces.push(first,first+1,first+2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  for (const [name,size] of [['position',3],['normal',3],['color',3],['kind',2],['skin',3]]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(out[name],size));
  geometry.setIndex(faces);
  return geometry;
}
export function otterShape() {
  const s = sculpt();
  body(s);
  face(s);
  limbs(s);
  things(s);
  return furred(s.geometry());
}

const joined = `
  uniform vec4 bones[${count*3}];
  attribute vec2 kind;
  attribute vec3 skin;
  varying vec2 part;
  mat4x3 bone(float i) {
    int k = int(i+.5)*3;
    vec4 a = bones[k], b = bones[k+1], c = bones[k+2];
    return mat4x3(a.x,b.x,c.x,a.y,b.y,c.y,a.z,b.z,c.z,a.w,b.w,c.w);
  }
  vec3 turned;`;
const paint = `
  vec3 skin = tint;
  if (part.x<.5) {
    // Locks of fur that run back along it, darker between them.
    vec2 q = vec2(atan(local.y,local.x)*1.7+.3*sin(local.z*11.),local.z*2.6);
    if (local.z<-.31) q = vec2(atan(local.y-.02,local.x)*1.5,length(local.xy)*3.1);
    float near = smoothstep(9.,2.5,distance(world,cameraPosition)), locks = texture2D(ripple,q*vec2(1.3,.7)).b, fine = texture2D(ripple,q*vec2(5.2,1.7)).b;
    skin *= .74+.34*locks+near*.55*(fine-.36);
    skin *= mix(.90,1.16,part.y);
    vec3 n = normalize(norm), eye = normalize(cameraPosition-world);
    // The air in its coat shows silver round its edges under the water.
    float edge = pow(1.-abs(dot(n,eye)),2.6);
    colour = lit(skin)*1.12+skin*.30+vec3(.17,.19,.17)*edge*(.35+.75*fine)*(.55+.45*n.y);
  } else {
    colour = mix(lit(skin),skin,.42);
    if (part.x>1.5) {
      vec3 n = normalize(norm), eye = normalize(cameraPosition-world);
      colour += vec3(.55,.66,.68)*pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.25,1.,.2)))),7.)*.55;
    }
  }`;

// Draws one otter. `pose` in otter-pose.js lists what it can be told besides where it is.
export function otterBody(scene,solid) {
  const bones = {value:new Float32Array(count*12)};
  const p = pool(scene,solid,otterShape(),1,paint,`
    mat4x3 one = bone(skin.x), two = bone(skin.y);
    p = mix(one*vec4(position,1.),two*vec4(position,1.),skin.z);
    turned = mix(mat3(one)*normal,mat3(two)*normal,skin.z);
    part = kind;`,false), {material} = p.mesh;
  material.uniforms.bones = bones;
  declare(material,joined,'varying vec2 part;');
  material.vertexShader = material.vertexShader.replace('(normal/','(turned/');
  material.defines.REEF = 1;
  p.mesh.layers.set(1);
  p.mesh.renderOrder = 1;
  return {
    clear:p.clear, done:p.done, mesh:p.mesh,
    add(m,size) {
      pose(m.gift ? {...m,loose:apart(m,m.gift,size)} : m,bones.value);
      p.add({x:m.x,y:-m.depth,z:m.z,yaw:m.yaw,pitch:m.pitch,roll:m.roll,scale:size});
    }
  };
}
