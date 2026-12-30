import * as THREE from 'three';
import { frame } from './paddlers.js';
import { declare, pool, sculpt } from '../sculpt.js';
import { ashore } from '../sea/water.js';

// How the people in paddlers.js are drawn. All the legs are one draw, and so are all the arms, all the bodies and each kind of
// toy. A leg or an arm is one smooth skin that bends at two joints, so there's no gap at a knee. Sizes are in an adult's metres.
const skin = [1,1,1], own = [1,1,1,1]; // The second is for cloth.
const {thigh,shin,ankle} = frame, [upper,lower] = frame.arm;

// Each section is [height, middle, half width, half depth], from the top down.
const limb = (s,sections,sides,colour)=>s.tube(sections.map(([y,z,w,d])=>[[0,y,z],[w,0,0],[0,0,d]]),sides,colour);

// A right leg that hangs straight down from the hip, with its toes to -Z.
function leg() {
  const s = sculpt(), knee = -thigh, sole = -thigh-shin-ankle;
  limb(s,[[.05,.004,.07,.076],[0,.004,.09,.094],[-.06,.003,.092,.096],[-.13,0,.086,.09],[-.22,-.004,.076,.081],[-.31,-.006,.064,.069],[knee+.055,-.007,.055,.059],[knee+.02,-.01,.054,.059],
    [knee-.015,-.008,.052,.057],[knee-.05,.002,.05,.053],[knee-.09,.009,.053,.056],[knee-.14,.014,.0555,.0595],[knee-.2,.013,.051,.054],[knee-.27,.008,.041,.043],[knee-.33,.004,.0335,.037],
    [knee-.375,.003,.031,.0365],[knee-.41,.002,.034,.038],[knee-.435,.001,.035,.04],[knee-.46,0,.033,.042]],16,skin);
  // The foot, from the back of the heel to the ball: how far forward, how high its middle is, half its width and half its height.
  s.tube([[.07,.03,.014,.018],[.06,.034,.028,.031],[.036,.043,.034,.042],[.005,.054,.0345,.053],[-.03,.051,.0355,.05],[-.065,.041,.039,.04],[-.1,.031,.0435,.0305],[-.135,.0235,.0465,.0225],[-.155,.02,.045,.018],[-.168,.018,.036,.011]]
    .map(([z,y,w,h])=>[[z<-.03 ? -.004 : 0,sole+y,z],[w,0,0],[0,h,0]]),14,skin);
  // The big toe is on the inside.
  for (const [x,long,r,turn] of [[-.034,.062,.0145,.05],[-.0115,.055,.0098,0],[.0075,.047,.0092,-.04],[.0245,.038,.0088,-.09],[.0385,.029,.0086,-.16]]) {
    s.tube([[-.012,.9],[.25,1],[.6,.92],[.88,.95],[1,.6]].map(([t,k])=>[[x-turn*long*t,sole+r*(1.02+.35*Math.sin(Math.PI*Math.max(0,t)*.8)),-.148-long*t],[r*k,0,0],[0,r*k*.92,0]]),7,skin);
  }
  // One leg of a pair of shorts. The last ring is inside it, so the hem has an edge.
  limb(s,[[.06,.004,.1,.106],[-.02,.004,.107,.114],[-.12,.002,.108,.116],[-.22,0,.11,.118],[-.3,0,.113,.121],[-.302,0,.106,.114],[-.27,0,.07,.075]],18,own);
  return s.geometry();
}

// A right arm that hangs straight down from the shoulder. The thumb is to the front.
function arm() {
  const s = sculpt(), elbow = -upper, wrist = -upper-lower;
  limb(s,[[.03,0,.03,.034],[0,0,.046,.05],[-.06,0,.044,.049],[-.13,0,.039,.043],[-.21,0,.035,.037],[elbow+.02,0,.034,.036],[elbow-.03,-.002,.036,.038],[elbow-.07,-.002,.035,.038],[elbow-.14,0,.029,.032],[wrist+.04,0,.022,.027],[wrist,0,.019,.027],[wrist-.03,-.002,.018,.032],[wrist-.065,-.004,.0165,.04],[wrist-.09,-.003,.0145,.0405],[wrist-.1,-.002,.01,.036]],14,skin);
  for (const [z,long,turn] of [[-.031,.068,-.1],[-.01,.077,-.02],[.011,.072,.05],[.03,.056,.13]]) {
    s.tube([0,.35,.7,.92,1].map((t,i)=>[[-.012*t*t,wrist-.088-long*t,z+turn*long*t],[[.0088,.0085,.008,.0068,.003][i],0,0],[0,0,[.0092,.009,.0082,.0068,.003][i]]]),6,skin);
  }
  s.tube([[0,wrist-.03,-.022,.0125],[-.004,wrist-.058,-.046,.0115],[-.007,wrist-.084,-.06,.0095],[-.009,wrist-.103,-.066,.0045]].map(([x,y,z,r])=>[[x,y,z],[r,0,0],[0,0,r]]),6,skin);
  return s.geometry();
}

// From the top of the legs to the neck, about the middle of the hips. The second mark says how high it is, for what they wear.
function trunk() {
  const s = sculpt(), rows = [[-.1,.006,.03,.05],[-.085,.006,.075,.078],[-.06,.006,.135,.093],[-.03,.008,.163,.106],[.01,.012,.174,.114],[.05,.01,.171,.11],[.09,.006,.16,.1],[.13,.002,.149,.092],[.18,-.002,.142,.089],[.24,-.004,.147,.094],[.31,-.004,.159,.102],[.38,-.002,.171,.108],[.44,.002,.178,.102],[.49,.006,.165,.085],[.53,.01,.11,.066],[.56,.008,.06,.058],[.62,0,.052,.054]];
  limb(s,rows,22,(p,v)=>[1,1,1,0,1]);
  return s.geometry();
}

// The head turns with the trunk. Keep the brow, cheeks and chin in silhouette from below.
const chin = .57;
function face() {
  const s = sculpt();
  limb(s,[
    [.786,.008,.02,.026],[.763,.006,.061,.074],[.73,.003,.075,.095],
    [.7,0,.078,.101],[.68,.002,.077,.097],[.66,-.003,.077,.098],
    [.638,-.009,.074,.09],[.622,-.016,.07,.085],[.612,-.018,.067,.085],[.602,-.022,.063,.077],[.59,-.033,.055,.066],
    [.577,-.056,.034,.038],[chin,-.067,.018,.018]
  ],20,(p,v,row)=>{
    if (v<-.8 && Math.abs(p[1]-.68)<.001) return [.81,.75,.73]; // Eye sockets.
    if (v<-.65 && Math.abs(p[1]-.66)<.001) return [1.06,.91,.87];
    return skin;
  });
  // Narrow bridge, rounded tip and shadow underneath.
  limb(s,[[.699,-.093,.008,.008],[.674,-.096,.01,.012],[.651,-.103,.013,.018],
    [.644,-.103,.017,.015],[.637,-.097,.011,.008]],8,(p,v,t)=>t<.75 ? skin : [.8,.64,.59]);
  for (const side of [-1,1]) {
    s.ball([side*.011,.644,-.106],[.008,.007,.009],skin,8,5);
    s.tube([[.699,.004,.006],[.69,.01,.014],[.67,.012,.015],[.65,.009,.012],[.642,.005,.006]]
      .map(([y,w,d])=>[[side*.076,y,.18*(y-.67)],[w,0,0],[0,0,d]]),6,[1,.88,.83]);
  }
  return s.geometry();
}

function hair() {
  const s = sculpt();
  // From the forehead to the nape on each side. A short sideburn sits just in
  // front of the ear, with a notch round its rim and longer hair behind it.
  const hairline = [1.1,1.08,1.1,1.14,1.19,1.26,1.42,1.63,1.88,1.65,1.54,1.56,1.8,2.03,2.13,2.2,2.25,2.29,2.32,2.34,2.35];
  s.loft([.04,.25,.48,.68,.84,.96,1,1].map((t,row)=>Array.from({length:40},(_,i)=>{
    const a = i*Math.PI/20, front = Math.cos(a), side = Math.sin(a);
    const edge = hairline[Math.min(i,40-i)]+.1*Math.sin(3*a+.6)*Math.max(0,front);
    const r = Math.sin(t*edge)*(row===7 ? .76 : 1+.05*Math.sin(7*a+t*3));
    return [.088*r*side-.009*(1-t),.693+.117*Math.cos(t*edge),.006-.114*r*front];
  })),(p,row,i)=>{
    const light = row===7 ? .55 : .94+.13*Math.sin(i*Math.PI*.7+row*.4)+.16*(p[1]-.69)/.12;
    return [light,light,light];
  });
  return s.geometry();
}

// Paint the small features on the skin so they follow the face even when it's only a few pixels wide.
const features = `
  vec3 look = tint;
  float x = abs(local.x), y = local.y, px = clamp(.5*fwidth(y),.0006,.004);
  if (local.z<-.056) {
    // Soft shadows under the brows and nose, and a little warmth over the cheekbones.
    vec2 cheek = (vec2(x,y)-vec2(.044,.652))/vec2(.026,.014);
    look *= mix(vec3(1.),vec3(1.13,.88,.83),exp(-dot(cheek,cheek)));
    vec2 socket = (vec2(x,y)-vec2(.031,.685))/vec2(.023,.012);
    look *= 1.-.22*exp(-dot(socket,socket));
    float nostril = length(vec2(x-.009,(y-.641)*1.6));
    look *= 1.-.54*(1.-smoothstep(.002,.005+px,nostril))*step(local.z,-.105);
    float eye = (x-.031)/.016, lid = y-.68-.0015*eye;
    float opening = .005*(1.-eye*eye);
    float iris = 1.-smoothstep(.005-px,.005+px,length(vec2(x-.031,lid-.001)));
    vec3 gaze = mix(vec3(.62,.58,.52),vec3(.085,.054,.038),iris);
    look = mix(look,gaze,1.-smoothstep(opening-px,opening+px,abs(lid)));
    float lashes = abs(lid-opening)-.0016;
    float arch = (x-.033)/.022;
    float brow = abs(y-.699+.005*arch*arch-.002*arch)-.003*(1.-.55*arch);
    float shade = min(max(lashes,abs(x-.031)-.016),max(brow,abs(x-.033)-.021));
    look = mix(look,tint*vec3(.32,.26,.22),1.-smoothstep(-px,px,shade));
    float lip = x/.025, line = abs(y-.615-.002*lip*lip+.0015*sin(5.*lip));
    look *= mix(vec3(1.),vec3(.94,.66,.64),1.-smoothstep(.003,.009,line+.006*lip*lip));
    look *= .43+.57*smoothstep(.0018-px,.0018+px,max(line,x-.024));
  }
  colour = raised ? sunlit(look)*.84 : mix(lit(look),look,.2);
`;

function swimRing() {
  const s = sculpt(), n = 28;
  // Striped, with the white parts wider at the front.
  s.loft(Array.from({length:n+1},(_,i)=>{
    const a = i*2*Math.PI/n;
    return Array.from({length:12},(_,k)=>{ const b = k*Math.PI/6, r = .31+.095*Math.cos(b); return [r*Math.sin(a),.095*Math.sin(b),-r*Math.cos(a)]; });
  }),(p,i)=>Math.floor(i/3.5)%2 ? [.97,.95,.92] : [.93,.27,.36]);
  return s.geometry();
}
function bucket() {
  const s = sculpt(), red = [.88,.20,.22], pale = [.96,.93,.86];
  s.tube([[-.13,.075],[-.12,.08],[0,.095],[.1,.108],[.105,.116],[.125,.116],[.125,.105],[-.1,.08]].map(([y,r])=>[[0,y,0],[r,0,0],[0,0,r]]),20,(p,v,t)=>p[1]>.095 ? pale : red);
  s.tube(Array.from({length:13},(_,i)=>{ const a = Math.PI*i/12; return [[.112*Math.cos(a),.11+.12*Math.sin(a),0],[.006*Math.cos(a),.006*Math.sin(a),0],[0,0,.006]]; }),5,pale);
  return s.geometry();
}
function beachBall() {
  const s = sculpt(), colours = [[.95,.94,.92],[.88,.22,.28],[.95,.94,.92],[.12,.42,.74]];
  s.loft(Array.from({length:13},(_,i)=>{
    const a = Math.PI*i/12, r = Math.max(.004,.17*Math.sin(a));
    return Array.from({length:24},(_,k)=>[r*Math.cos(k*Math.PI/12),-.17*Math.cos(a),r*Math.sin(k*Math.PI/12)]);
  }),(p,i,k)=>colours[Math.floor(k/3)%4]);
  return s.geometry();
}

// Anything that would come between the camera and the turtle, or right up to the camera, thins out like a fine mesh.
const thin = `
  float toCamera = distance(world,cameraPosition);
  vec3 toTurtle = turtle-cameraPosition;
  float along = clamp(dot(world-cameraPosition,toTurtle)/dot(toTurtle,toTurtle),0.,1.);
  float beside = distance(world,cameraPosition+along*toTurtle);
  float kept = min(smoothstep(.45,1.3,toCamera),along<.8 && dot(toTurtle,toTurtle)<64. ? max(.22,smoothstep(.3,.85,beside)) : 1.);
  if (!raised && fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005838))))>kept) discard;
`;
// Skin with a little warmth under it, and the pale light from the water that wraps round it.
const flesh = `
  vec3 warm(vec3 c, float red) { return c*mix(vec3(1.),vec3(1.10,.86,.80),red); }
`;
// What an arm or a leg needs besides where it is: which way its front points, and its colours.
const dyes = {front:3, wear:3, trim:3};

// `first` and `second` are how long the two parts are. Its three joints and the way its end points are in the instance's matrix, one
// to a column, with how big and how wide it is, how it's dressed and which side it's on underneath. A phone allows few attributes.
function limbs(scene,solid,geometry,size,first,second,paint) {
  const foot = first>.35, n = v=>v.toFixed(3);
  const made = pool(scene,solid,geometry,size,`${thin}${paint}`,`
    vec3 from = instanceMatrix[0].xyz, joint = instanceMatrix[1].xyz, to = instanceMatrix[2].xyz, end = instanceMatrix[3].xyz;
    vec4 dress = vec4(instanceMatrix[0].w,instanceMatrix[1].w,instanceMatrix[2].w,instanceMatrix[3].w);
    vec3 rest = p, turnedNormal = normal;
    float cloth = marks.x, side = sign(dress.w), scale = dress.x;
    if (cloth>.5) {
      // Loose shorts open out a little as the water moves through them.
      float low = clamp(-rest.y/.3,0.,1.);
      if (dress.z<.5) rest = vec3(0.,-.1,0.);
      else {
        // Lit as one round pair of shorts at the top, and as a leg of its own by the hem.
        turnedNormal = normalize(mix(normalize(vec3((rest.x+.088)/.029,.08,rest.z/.0121)),normal,smoothstep(.35,1.,low)));
        rest.xz *= 1.+low*(.05+.05*sin(time*1.9+from.x*3.+from.z*2.+rest.x*22.));
      }
    }
    // Close the fingers round the strap, keeping the knuckles on the palm.
    ${foot ? '' : `float curl = abs(dress.w)-1.;
    float finger = max(0.,-rest.y-${n(first+second+.088)});
    if (curl>0. && finger>0.) {
      float arc = 36.*finger;
      rest.x -= curl*(1.-cos(arc))/36.;
      rest.y += curl*(finger-sin(arc)/36.);
    }`}
    rest.x *= side;
    turnedNormal.x *= side;
    rest.xz *= dress.y;
    vec3 up1 = normalize(from-joint), up2 = normalize(joint-to), back = -front;
    vec3 x1 = normalize(cross(up1,back)), x2 = normalize(cross(up2,back));
    mat3 one = mat3(x1,up1,cross(x1,up1)), two = mat3(x2,up2,cross(x2,up2));
    ${foot ? 'vec3 x3 = normalize(cross(vec3(0.,1.,0.),-end)); mat3 three = mat3(x3,cross(-end,x3),-end);' : 'vec3 x3 = normalize(cross(-end,back)); mat3 three = mat3(x3,-end,cross(x3,-end));'}
    float a = smoothstep(${n(first-.06)},${n(first+.05)},-rest.y), b = smoothstep(${n(first+second-.035)},${n(first+second+.03)},-rest.y);
    vec3 q1 = one*rest*scale, q2 = two*(rest+vec3(0.,${n(first)},0.))*scale, q3 = three*(rest+vec3(0.,${n(first+second)},0.))*scale;
    p = mix(mix(from+q1,joint+q2,a),to+q3,b);
    turnedNormal = mix(mix(one*turnedNormal,two*turnedNormal,a),three*turnedNormal,b);
    worn = vec4(cloth,dress.y,dress.z,side);
    clothing = wear;
    striped = trim;
  `);
  const {material} = made.mesh;
  material.vertexColors = false;
  material.vertexShader = material.vertexShader.replace('(normal/vec3(','(turnedNormal/vec3(').replace('transform *= instanceMatrix;','');
  declare(material,`${Object.entries(dyes).map(([name,n])=>`attribute vec${n} ${name};`).join('\n')}\nattribute vec2 marks;\nvarying vec4 worn;\nvarying vec3 clothing, striped;`,`varying vec4 worn;\nvarying vec3 clothing, striped;\n${flesh}`);
  const extra = {}, matrix = new THREE.Matrix4();
  for (const [name,n] of Object.entries(dyes)) geometry.setAttribute(name,extra[name] = new THREE.InstancedBufferAttribute(new Float32Array(size*n),n));
  return {
    mesh:made.mesh,
    clear:made.clear,
    add(l,p,dress) {
      const i = made.mesh.count;
      if (i>=size) return;
      matrix.elements = [...l.from,p.size,...l.joint,p.wide,...l.to,dress,...l.end,l.side*(1+(l.curl ?? 0))];
      made.add({matrix,colour:p.skin});
      extra.front.setXYZ(i,...l.front);
      extra.wear.setXYZ(i,...p.cloth);
      extra.trim.setXYZ(i,...p.stripe);
    },
    done() {
      made.done();
      if (made.mesh.visible) for (const name in extra) extra[name].needsUpdate = true;
    }
  };
}

const suits = {swimsuit:.1, shorts:1, tight:.2, suit:.3}; // How a leg is dressed. From .5 it has loose shorts.

// They all go in one group, `scene`, since they come up out of the water.
export function paddlerBodies(scene,solid,size,uniforms) {
  const legs = limbs(scene,solid,leg(),2*size,thigh,shin,`
    float high = local.y, isCloth = worn.x;
    float knee = exp(-pow((high+${thigh.toFixed(2)})/.035,2.))*step(local.z,0.), sole = smoothstep(${(-thigh-shin-ankle+.022).toFixed(3)},${(-thigh-shin-ankle+.006).toFixed(3)},high);
    vec3 bare = warm(tint,.55*knee+.5*smoothstep(-.16,-.2,local.z)*step(high,-.9));
    bare = mix(bare,bare*1.12+vec3(.10,.07,.06),.55*sole);
    // Toenails.
    bare = mix(bare,bare*.6+vec3(.36,.30,.28),smoothstep(.0,.004,high+.919)*step(high,-.85)*smoothstep(-.183,-.187,local.z));
    // A one-piece swimsuit is cut across the top of the leg, and the others cover it down to the knee or the ankle.
    float hem = worn.z<.15 ? -.045+.55*abs(local.x-.03) : worn.z<.25 ? -.24 : worn.z<.35 ? -.82 : 1.;
    float px = fwidth(high)+.001, covered = max(isCloth,smoothstep(hem-px,hem+px,high));
    vec3 suit = mix(clothing,striped,worn.z>.5 ? smoothstep(.016,.012,abs(abs(local.x)-.1))*step(0.,local.x)+smoothstep(-.284,-.288,high) : worn.z>.15 && worn.z<.25 ? smoothstep(hem+.03+px,hem+.03,high) : 0.);
    vec3 look = mix(bare,suit,covered);
    colour = raised ? sunlit(look)*.84 : mix(lit(look),look,.2);
  `);
  const arms = limbs(scene,solid,arm(),2*size,upper,lower,`
    float high = local.y, px = fwidth(high)+.001, elbow = exp(-pow((high+${upper.toFixed(2)})/.03,2.))*step(0.,local.z);
    vec3 bare = warm(tint,.4*elbow+.45*smoothstep(-.6,-.69,high));
    float hem = worn.z>.25 && worn.z<.35 ? -.5 : worn.z>.15 && worn.z<.25 ? -.15 : 1.;
    vec3 look = mix(bare,clothing,smoothstep(hem-px,hem+px,high));
    colour = raised ? sunlit(look)*.84 : mix(lit(look),look,.2);
  `);
  const body = pool(scene,solid,trunk(),size,`${thin}
    float high = local.y, px = fwidth(high)+.001;
    // How stout they are, and what they wear: shorts up to the hips, or a top as well.
    float shorts = smoothstep(.10+px,.10-px,high), top = worn.x, band = smoothstep(.006,.002,abs(high-.088));
    float neck = .47-.09*smoothstep(.10,.02,abs(local.x))*worn.y;
    vec3 look = mix(tint,clothing,max(shorts*(1.-worn.y),max(top*smoothstep(neck+px,neck-px,high),worn.y*smoothstep(neck+px,neck-px,high))));
    look = mix(look,striped,(1.-worn.y)*band);
    if (worn.z>.5 && high>.10) look = mix(look,striped,step(.5,fract(high*11.))*top*step(high,neck));
    look *= 1.-.25*exp(-dot(local.xy-vec2(0.,.155),local.xy-vec2(0.,.155))/.00012)*step(local.z,0.)*(1.-max(top,worn.y));
    colour = raised ? sunlit(look)*.84 : mix(lit(look),look,.2);
  `,`
    vec3 turnedNormal = dress.y<.5 && p.y<.09 ? normalize(vec3(p.x/.029,.08,p.z/.0121)) : normal;
    float hipped = shape.x, belly = shape.y, wide = shape.z;
    float lowDown = exp(-pow((p.y-.01)/.07,2.)), middle = exp(-pow((p.y-.17)/.1,2.));
    p.x *= wide*(1.+.09*hipped*lowDown-.05*hipped*middle+.14*belly*middle);
    p.z *= wide*(1.+.10*hipped*lowDown*step(0.,p.z)+belly*middle*(p.z<0. ? .85 : .1));
    worn = dress;
    clothing = wear;
    striped = trim;
  `);
  body.mesh.material.vertexShader = body.mesh.material.vertexShader.replace('(normal/vec3(','(turnedNormal/vec3(');
  const own = {shape:3, dress:4, wear:3, trim:3}, extra = {};
  for (const [name,n] of Object.entries(own)) body.mesh.geometry.setAttribute(name,extra[name] = new THREE.InstancedBufferAttribute(new Float32Array(size*n),n));
  declare(body.mesh.material,`${Object.entries(own).map(([name,n])=>`attribute vec${n} ${name};`).join('\n')}\nvarying vec4 worn;\nvarying vec3 clothing, striped;`,'varying vec4 worn;\nvarying vec3 clothing, striped;');
  const grown = `p.y = ${chin}+(p.y-${chin})*beat; p.xz *= beat;`; // A child's head is bigger for its body.
  const tops = `${thin}colour = raised ? sunlit(tint)*.84 : mix(lit(tint),tint,.2);`;
  const heads = pool(scene,solid,face(),size,thin+features,grown);
  const hairs = pool(scene,solid,hair(),size,tops,`
    if (effort>.5) {
      if (p.y<.69 && p.z>-.03) p.y -= .17*(1.-smoothstep(.61,.69,p.y));
    } else {
      // Crop the back close to the skull, tapering in towards the neck behind the ears.
      float back = smoothstep(.024,.073,p.z);
      float nape = 1.-smoothstep(.606,.692,p.y);
      p.z -= back*(.034*nape+.014*(1.-smoothstep(.675,.76,p.y)));
      p.x *= 1.-.09*back*nape;
      p.y -= .012*back*nape;
    }
    ${grown}
  `);
  const toy = geometry=>pool(scene,solid,geometry,Math.max(4,Math.ceil(size/2)),`${thin}colour = raised ? sunlit(tint)*.84 : mix(lit(tint),tint,.25);`);
  const toys = {ring:toy(swimRing()), bucket:toy(bucket()), ball:toy(beachBall())};
  const all = [legs,arms,body,heads,hairs,...Object.values(toys)], place = new THREE.Object3D();
  for (const {mesh} of all) {
    mesh.material.defines.RISES = 1;
    mesh.layers.set(1); // Their legs in the reflection would look like more people, over the heads of these.
  }
  place.rotation.order = 'YXZ';
  const put = (toy,[x,y,z],yaw,scale,pitch=0,roll=0)=>toys[toy].add({x,y,z,yaw,pitch,roll,scale});
  return {
    // `level` finds the top of the water at a place. `lone` is for a picture of one of them with no sea.
    draw(people,time,level,lone=false) {
      for (const p of all) p.clear();
      people.forEach((p,i)=>{
        const {hip,lean,sway,legs:two,arms:both,float} = p.pose(time), {size,suit,top,hips=0,belly=0} = p;
        if (p.job?.does==='rescue' && p.job.held) {
          const {to,end} = both[Number(p.hand>0)];
          const [x,y,z] = to.map((v,k)=>v+end[k]*frame.palm*size);
          Object.assign(p.job.piece.at,{x,depth:-y,z});
        }
        for (const l of two) legs.add(l,p,suits[suit]);
        for (const l of both) arms.add(l,p,top ? suits[suit]===1 ? .2 : suits[suit] : .1);
        const n = body.mesh.count, child = p.child ? 1.2 : 1;
        place.position.set(...hip);
        place.rotation.set(-lean,-p.yaw,sway);
        place.scale.setScalar(size);
        place.updateMatrix();
        body.add({matrix:place.matrix,colour:p.skin});
        if (!lone) {
          heads.add({matrix:place.matrix,colour:p.skin,phase:child});
          hairs.add({matrix:place.matrix,colour:p.hair,phase:child,effort:Number(!!p.long)});
        }
        extra.shape.setXYZ(n,hips,belly,p.wide);
        extra.dress.setXYZW(n,Number(!!top),Number(suit!=='shorts'),Number(suit==='shorts'),0);
        extra.wear.setXYZ(n,...p.cloth);
        extra.trim.setXYZ(n,...p.stripe);
        const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
        if (float) put('ring',[float.x,level(float.x,float.z)+.03,float.z],p.yaw,size,.06*Math.sin(time*1.3),.05*Math.sin(time*1.7));
        else if (p.holds==='ring') put('ring',[hip[0],level(hip[0],hip[2])+.02,hip[2]],p.yaw,size,.04*Math.sin(time*1.3),.04*Math.sin(time*1.7));
        if (p.holds==='bucket' && both[1]) {
          const {to,end} = both[1];
          put('bucket',to.map((v,k)=>v+end[k]*.09*size-(k===1 ? .23*size : 0)),p.yaw+.6,size,.08*Math.sin(time*2.1),.08*Math.sin(time*1.6));
        }
        if (p.holds==='ball') {
          const x = p.x+sin*.62*size+cos*.12*size, z = p.z-cos*.62*size+sin*.12*size;
          put('ball',[x,level(x,z)+.05*size,z],p.yaw+time*.3,size,time*.4);
        }
      });
      for (const p of all) p.done();
      if (body.mesh.visible) for (const name in extra) extra[name].needsUpdate = true;
      if (!lone) ashore(uniforms,people);
    }
  };
}
