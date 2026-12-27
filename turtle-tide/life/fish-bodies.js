import * as THREE from 'three';
import { patterns } from './reef-fish.js';
import { send, surface } from '../sculpt.js';

// The shapes of the small fish, one unit from nose to tail and facing -Z, and the
// batches that draw them. Each shape is one draw, whatever the kinds of fish in it.
// Each ring is [z, middle, half height, half width]. Fins are flat, as [z, y] corners.
const shapes = {
  oval:{rings:[[-.5,0,.012,.01],[-.44,.004,.075,.045],[-.33,.01,.145,.075],[-.16,.012,.19,.088],[.03,.008,.165,.07],[.2,.004,.08,.036],[.3,0,.042,.016]],
    fins:[[[.27,.03],[.5,.17],[.41,.0]],[[.27,-.03],[.41,0],[.5,-.17]],[[-.22,.17],[.02,.27],[.2,.17],[.17,.07]],[[-.02,-.15],[.1,-.25],[.2,-.16],[.17,-.06]]], side:[-.2,-.04,.13]},
  slim:{rings:[[-.5,0,.01,.01],[-.43,.002,.05,.04],[-.3,.004,.085,.062],[-.1,.004,.1,.068],[.1,.002,.078,.05],[.25,0,.04,.024],[.33,0,.026,.012]],
    fins:[[[.3,.02],[.5,.12],[.42,0]],[[.3,-.02],[.42,0],[.5,-.12]],[[-.16,.09],[-.02,.15],[.16,.1],[.12,.05]],[[.02,-.085],[.1,-.14],[.2,-.08],[.15,-.05]]], side:[-.22,-.02,.1]},
  disc:{rings:[[-.5,-.03,.014,.01],[-.42,-.015,.085,.035],[-.3,.01,.21,.056],[-.1,.015,.285,.062],[.1,.01,.245,.05],[.24,.004,.11,.026],[.32,0,.05,.014]],
    fins:[[[.29,.04],[.5,.13],[.46,0]],[[.29,-.04],[.46,0],[.5,-.13]],[[-.24,.25],[.02,.38],[.27,.3],[.22,.08]],[[-.08,-.25],[.08,-.36],[.27,-.28],[.22,-.07]]], side:[-.18,-.03,.13]},
  banner:{rings:[[-.5,-.03,.014,.01],[-.42,-.015,.09,.035],[-.3,.01,.22,.056],[-.12,.015,.29,.062],[.08,.01,.235,.05],[.22,.004,.1,.026],[.3,0,.05,.014]],
    // The front of the top fin trails far back in a long streamer.
    fins:[[[.27,.04],[.46,.12],[.42,0]],[[.27,-.04],[.42,0],[.46,-.12]],[[-.22,.25],[-.02,.5],[.02,.3]],[[-.1,.4],[.5,.62],[-.02,.5]],[[-.02,.28],[.1,.34],[.24,.24],[.2,.07]],[[-.08,-.25],[.06,-.4],[.25,-.24],[.2,-.07]]], side:[-.18,-.03,.12]},
  parrot:{rings:[[-.5,-.01,.05,.035],[-.45,0,.1,.065],[-.33,.01,.155,.09],[-.12,.01,.175,.098],[.1,.006,.145,.078],[.26,0,.075,.036],[.34,0,.06,.018]],
    fins:[[[.31,.055],[.47,.13],[.5,.03],[.5,-.03],[.47,-.13],[.31,-.055]],[[-.24,.15],[-.1,.23],[.22,.18],[.24,.07]],[[-.02,-.15],[.08,-.22],[.22,-.15],[.24,-.06]]], side:[-.2,-.03,.15]}
};
const round = 8; // Corners in each ring.

function body({rings,fins,side:[root,low,long]}) {
  const points = [], faces = [], skin = []; // How far up the body each corner is, from -1 to 1, and 1 on a fin or 2 on a side fin.
  rings.forEach(([z,middle,high,wide],s)=>{
    for (let i=0; i<round; i++) {
      const a = i*2*Math.PI/round, y = Math.sin(a), x = Math.cos(a);
      // Leaner towards the top and bottom, like a real fish.
      points.push(wide*x*(.55+.45*Math.abs(x)),middle+high*y,z);
      skin.push(y,0);
      if (!s) continue;
      const j = (s-1)*round+i, k = (s-1)*round+(i+1)%round;
      faces.push(j,k,j+round,k,k+round,j+round);
    }
  });
  function flat(corners,kind) {
    const first = points.length/3;
    for (const [x,y,z] of corners) {
      points.push(x,y,z);
      skin.push(Math.sign(y)*1.1,kind);
    }
    for (let i=2; i<corners.length; i++) faces.push(first,first+i-1,first+i);
  }
  for (const fin of fins) flat(fin.map(([z,y])=>[0,y,z]),1);
  for (const s of [-1,1]) flat([[s*.06,low+.02,root],[s*(.06+long*.75),low-.03,root+long*.8],[s*.055,low-.035,root+.05]],2);
  const geometry = surface(points,faces);
  geometry.setAttribute('skin',new THREE.Float32BufferAttribute(skin,2));
  return geometry;
}

const id = name=>patterns.indexOf(name)+'.';
const paint = `
  float up = skinned.x, fin = step(.5,skinned.y), z = local.z, y = local.y;
  vec3 skin = tint;
  if (design<${id('bands')}) skin = mix(tint,second,smoothstep(.1,-.75,up)*(1.-.7*fin));
  else if (design<${id('lines')}) skin = mix(tint,second,smoothstep(.62,.8,cos((z+.05)*17.)));
  else if (design<${id('halves')}) skin = mix(tint,second,.95*smoothstep(.25,.7,cos(y*62.+z*3.)));
  else if (design<${id('mask')}) skin = mix(tint,second,smoothstep(-.12,.12,z+.1*up));
  else if (design<${id('stripe')}) {
    skin = mix(tint,second,max(smoothstep(.055,.03,abs(z+.36)),smoothstep(.05,.03,abs(z-.2-.08*up))));
    skin = mix(skin,second,.5*smoothstep(.75,.9,cos((z-y*.7)*60.))*(1.-fin));
  } else if (design<${id('cape')}) {
    skin = mix(tint*mix(.8,1.1,step(0.,up)),second,smoothstep(.12,-.5,up)*(1.-.8*fin));
    skin = mix(skin,second*1.05,smoothstep(.16,.08,abs(up-.05))*(1.-fin)*.75);
  } else if (design<${id('scales')}) {
    skin = mix(tint,vec3(.02,.03,.16),smoothstep(.12,.05,abs(up-.62+.7*smoothstep(-.1,.25,z)))*step(-.3,z)*(1.-fin));
    skin = mix(skin,second,smoothstep(.27,.32,z));
  } else {
    float net = abs(sin(z*46.+up*5.))*abs(sin(z*46.-up*5.));
    skin = mix(tint*(.78+.35*net),second,max(fin*.8*step(skinned.y,1.5),smoothstep(-.34,-.4,z)*.7));
  }
  skin *= mix(1.,.86+.14*sin(z*90.+y*60.),fin);
  // Bright enough to stand out in the shade of the coral.
  colour = mix(lit(skin),skin,.62)*(.9+.2*smoothstep(-1.,.6,up));
  vec2 eye = vec2(z+.36,y-.035);
  float seen = length(eye);
  if (skinned.y<.5 && seen<.052) colour = seen<.032 ? (length(eye-vec2(-.01,.011))<.011 ? vec3(1.) : vec3(.03,.04,.08)) : vec3(.97,.98,.94);
`;
const sway = `
  float s = clamp(p.z+.5,0.,1.);
  // Hardly any movement at the head and the most at the tip of the tail.
  p.x += swim.y*smoothstep(.12,1.,s)*(.35+.65*s)*sin(swim.x-5.6*s)+swim.z*s*s;
  if (skin.y>1.5) p.z += .4*(abs(position.x)-.05)*sin(swim.x*.9+1.);
  // The camera follows the turtle through a school, so shrink one that's about to fill the screen, unless it's what the camera is looking at.
  if (swim.w<100.) p *= smoothstep(1.,2.8,distance(cameraPosition,instanceMatrix[3].xyz));
  skinned = skin;
  second = other;
  design = mod(swim.w,100.);
`;

function material(solid) {
  const m = solid(paint,{},sway);
  m.vertexShader = 'attribute vec2 skin;\nattribute vec3 other;\nattribute vec4 swim;\nvarying vec2 skinned;\nvarying vec3 second;\nvarying float design;\n'+m.vertexShader;
  m.fragmentShader = m.fragmentShader.replace('void main() {','varying vec2 skinned;\nvarying vec3 second;\nvarying float design;\nvoid main() {');
  m.side = THREE.DoubleSide;
  m.defines.REEF = 1; // As easy to see as the coral around them.
  return m;
}

// Batches of every shape. `most` is how many of one shape there can be.
export function fishBodies(scene,solid,kinds,most) {
  const skin = material(solid), number = Object.fromEntries(patterns.map((p,i)=>[p,i+.5]));
  const batches = Object.fromEntries(Object.entries(shapes).map(([name,shape])=>{
    const geometry = body(shape), mesh = new THREE.InstancedMesh(geometry,skin,most);
    mesh.setColorAt(0,new THREE.Color(1,1,1));
    const other = new THREE.InstancedBufferAttribute(new Float32Array(most*3),3), swim = new THREE.InstancedBufferAttribute(new Float32Array(most*4),4);
    geometry.setAttribute('other',other);
    geometry.setAttribute('swim',swim);
    const all = [mesh.instanceMatrix,mesh.instanceColor,other,swim];
    for (const a of all) a.setUsage(THREE.DynamicDrawUsage);
    mesh.layers.set(1); // Too small to look for in the reflection.
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    mesh.count = 0;
    mesh.visible = false;
    scene.add(mesh);
    return [name,{mesh,all}];
  }));
  const looks = Object.fromEntries(Object.entries(kinds).map(([name,{shape,main,other,pattern}])=>[name,{batch:batches[shape],main,other,design:number[pattern]}]));
  const view = new THREE.Frustum(), projection = new THREE.Matrix4(), ball = new THREE.Sphere();
  return {
    clear(camera) {
      for (const {mesh} of Object.values(batches)) mesh.count = 0;
      camera.updateMatrixWorld();
      view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    },
    add(f,size) {
      // There are too many to draw the ones that are out of view.
      ball.center.set(f.x,-f.depth,f.z);
      ball.radius = f.long;
      if (!view.intersectsSphere(ball)) return;
      const {batch:{mesh,all:[matrix,colour,second,swim]},main,other,design} = looks[f.kind];
      if (mesh.count>=most) return;
      const i = mesh.count++, scale = f.long*size, m = matrix.array, o = i*16;
      // Turned by yaw, then tipped by pitch, written out because there are so many.
      const sy = Math.sin(-f.yaw), cy = Math.cos(f.yaw), sp = Math.sin(f.pitch), cp = Math.cos(f.pitch);
      m[o] = cy*scale; m[o+1] = 0; m[o+2] = -sy*scale; m[o+3] = 0;
      m[o+4] = sy*sp*scale; m[o+5] = cp*scale; m[o+6] = cy*sp*scale; m[o+7] = 0;
      m[o+8] = sy*cp*scale; m[o+9] = -sp*scale; m[o+10] = cy*cp*scale; m[o+11] = 0;
      m[o+12] = f.x; m[o+13] = -f.depth; m[o+14] = f.z; m[o+15] = 1;
      for (let k=0; k<3; k++) {
        colour.array[i*3+k] = main[k]*f.shade;
        second.array[i*3+k] = other[k];
      }
      swim.array[i*4] = f.beat;
      swim.array[i*4+1] = f.swing;
      swim.array[i*4+2] = f.bend;
      swim.array[i*4+3] = design+(f.whole ? 100 : 0);
    },
    done() {
      for (const {mesh,all} of Object.values(batches)) {
        mesh.visible = mesh.count>0;
        send(mesh.count,...all);
      }
    }
  };
}
