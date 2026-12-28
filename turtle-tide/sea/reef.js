import { colony, forms } from './gardens.js';
import { channels, middle, nearestChannel, nearestPlace } from './areas.js';
import { banks, bankRange, buildBank } from './banks.js';
import { coralBanks } from './coral-bank.js';
import { kelpForest } from './kelp-bodies.js';
import { declare, send, surface } from '../sculpt.js';
import { furthest, surge, surgeShader } from './surge.js';
import * as THREE from 'three';
import { maxDepth, guideOffset, sandHeight, smooth } from '../turtle/swim.js';
import { center, outcrops, randomSource } from './outcrops.js';
import { paddled, waderShadow } from './water.js';

const step = 12, cell = .5, cells = step/cell, across = 10, side = across*cells+1;

function beach(scene, solid) {
  const sand = new THREE.PlaneGeometry(across*step,across*step,side-1,side-1);
  sand.rotateX(-Math.PI/2);
  const bottom = new THREE.Mesh(sand,solid(`
    float grain = texture2D(ripple,world.xz*.58).b;
    float drift = texture2D(ripple,world.xz*.055).b;
    float ridge = sin(18.*world.z+7.*drift+world.x*2.);
    vec3 sand = vec3(.99,.88,.65)*(.81+.16*grain+.09*drift+.038*ridge);
    vec2 delta = (world.xz-turtle.xz)*vec2(1.,.84);
    float height = max(0.,turtle.y-world.y);
    float shadow = exp(-dot(delta,delta)/(.19+.09*height)) * exp(-.22*height);
    // The finest sand slides back and forth over the ridges with the water.
    vec2 at = world.xz-slid.xy;
    float loose = texture2D(ripple,at*vec2(.9,.37)).b*.6+texture2D(ripple,at*1.9).b*.4;
    sand *= 1.+slid.z*.1*(smoothstep(.42,.62,loose)-.45);
    colour = lit(sand)*(1.-.57*shadow);
    // The sun is strong over the sandbanks, and would wash out the sand.
    colour *= 1.-vec3(.27,.26,.17)*smoothstep(-4.6,-1.4,world.y);
    if (waders>0.) colour *= waderShade(world);
  `,{},`slid = vec3(${surge.sand}*surge(position+modelMatrix[3].xyz),surgeStrength(position+modelMatrix[3].xyz));`));
  declare(bottom.material,'varying vec3 slid;','varying vec3 slid;');
  bottom.material.fragmentShader = bottom.material.fragmentShader.replace('void main()',paddled+waderShadow+'void main()');
  bottom.renderOrder = 2;
  bottom.frustumCulled = false; // It's nearly always in view, so don't measure it each time it moves.
  scene.add(bottom);
  return moveSand(bottom);
}

// Keep one extra 12 m patch on every side, including the corners. The mesh
// stays whole. Only the sampled heights and normals are kept in patches.
export function moveSand(bottom, height = sandHeight) {
  const {position,normal} = bottom.geometry.attributes;
  const span = across+2, wide = cells+3; // Both endpoints plus one neighbour at each end.
  const heights = new Float32Array(wide*wide);
  const patches = Array.from({length:span*span},()=>({data:new Float32Array((cells+1)**2*4)}));
  const slot = n => (n%span+span)%span;
  function patch(x,z) {
    // Coordinates are in patches. Only patches a whole window apart share a slot.
    const p = patches[slot(z)*span+slot(x)];
    if (p.x===x && p.z===z) return p.data;
    p.x = x;
    p.z = z;
    for (let j=0,k=0; j<wide; j++) for (let i=0; i<wide; i++,k++) {
      heights[k] = height(x*step+(i-1)*cell,z*step+(j-1)*cell);
    }
    for (let j=0,n=0; j<=cells; j++) for (let i=0; i<=cells; i++) {
      const k = (j+1)*wide+i+1, dx = heights[k-1]-heights[k+1], dz = heights[k-wide]-heights[k+wide];
      const size = Math.hypot(dx,2*cell,dz);
      p.data[n++] = heights[k];
      p.data[n++] = dx/size;
      p.data[n++] = 2*cell/size;
      p.data[n++] = dz/size;
    }
    return p.data;
  }

  const border = [];
  for (let i=-1; i<=across; i++) border.push([i,-1],[i,across]);
  for (let j=0; j<across; j++) border.push([-1,j],[across,j]);
  let lastX, lastZ, next;
  return ({x,z}) => {
    bottom.visible = z > -115;
    if (!bottom.visible) return;
    // Keep the deep end of the grid well below the deepest return view.
    const cx = Math.round(x/step), cz = Math.max(-24/step,Math.round(z/step));
    const left = cx-across/2, back = cz-across/2;
    if (cx===lastX && cz===lastZ) {
      // Four patches per frame cover the 44 neighbours in 11 frames,
      // before a 5 m/s swim from the centre reaches an edge even at 10 fps.
      for (let n=0; n<4 && next<border.length; n++) {
        const [i,j] = border[next++];
        patch(left+i,back+j);
      }
      return;
    }

    // A new dive or a jump can arrive before preparation finishes. Fill
    // any missing patches now, then publish the entire grid together.
    for (let j=0; j<across; j++) for (let i=0; i<across; i++) {
      const data = patch(left+i,back+j);
      for (let row=0,k=0; row<=cells; row++) {
        let n = ((j*cells+row)*side+i*cells)*3;
        for (let col=0; col<=cells; col++,n+=3) {
          position.array[n+1] = data[k++];
          normal.array[n] = data[k++];
          normal.array[n+1] = data[k++];
          normal.array[n+2] = data[k++];
        }
      }
    }
    bottom.position.set(cx*step,0,cz*step);
    position.needsUpdate = normal.needsUpdate = true;
    lastX = cx;
    lastZ = cz;
    next = 0;
  };
}

// Pieces are emitted in groups along a ledge. Reject whole stretches
// before testing individual pieces. Keep their original drawing order.
function stretches(batch,bounds) {
  const blocks = [];
  for (let i=0; i<batch.length; i+=16) {
    const pieces = batch.slice(i,i+16), box = new THREE.Box3();
    for (const piece of pieces) box.union(bounds(piece));
    blocks.push({pieces,box});
  }
  return blocks;
}

// The map reads the complete meshes before the first swim. Pack nearby
// instances together, then copy only visible runs into the same draw.
// A fan has 15 branches. Keep its roots with the matching colours and poses.
export function reefPieces(mesh,batch) {
  const {geometry,instanceMatrix,instanceColor} = mesh, foot = geometry.attributes.foot;
  const attributes = foot ? [instanceMatrix,instanceColor,foot] : [instanceMatrix,instanceColor];
  const size = mesh.name==='branch' ? 15 : mesh.name==='coral' ? 5 : 1;
  const blocks = [], piece = new THREE.Box3();
  geometry.computeBoundingBox();
  mesh.computeBoundingSphere(); // Keep the original sort centre even when few are visible.
  mesh.frustumCulled = false;
  for (const a of attributes) a.setUsage(THREE.DynamicDrawUsage);
  for (let first=0; first<batch.length; first+=size) {
    const end = Math.min(first+size,batch.length), box = new THREE.Box3();
    for (let i=first; i<end; i++) {
      piece.copy(geometry.boundingBox).applyMatrix4(batch[i].matrix);
      if (foot) {
        // surgeBend moves a tip sideways by push*height and down by half
        // push squared times height. Bound every wave phase, even mid-turn.
        const high = Math.max(0,piece.max.y-batch[i].foot), push = furthest*surge.gives.fan;
        piece.expandByScalar(high*Math.hypot(push,.5*push*push));
      }
      box.union(piece);
    }
    const data = attributes.map(a=>a.array.slice(first*a.itemSize,end*a.itemSize));
    blocks.push({box:box.expandByScalar(.01),data,count:end-first});
  }
  return frustum=>{
    let count = 0;
    for (const block of blocks) {
      if (!frustum.intersectsBox(block.box)) continue;
      for (let i=0; i<attributes.length; i++) {
        const a = attributes[i];
        a.array.set(block.data[i],count*a.itemSize);
      }
      count += block.count;
    }
    mesh.visible = count>0;
    mesh.count = count;
    send(count,...attributes);
  };
}

// Share the geometry and material across all deep formations. Only
// the opening needs a shorter cliff mesh beneath the sand.
function cliffs(scene, solid, opening = false) {
  const paint = `
    float algae = texture2D(ripple,world.xz*.14+world.y*.07).b;
    float layers = texture2D(ripple, world.zy*vec2(.2,.57)+world.x*.16).b;
    // Only living coral uses saturated pigments. Give it some diffuse
    // fill even on the shaded side of a ledge.
    #ifdef GARDEN
      float living = 1.;
    #else
      float living = step(.65,max(tint.r,tint.g));
    #endif
    colour = lit(tint*(.44+.44*algae+.32*layers));
    float light = smoothstep(-.14,.74,local.y);
    colour += living*tint*vec3(.55,.25,.32)*max(vec3(0.),1.-colour);
    colour *= mix(.58,1.15,light);
    colour += living*smoothstep(.54,.87,local.y)*vec3(.24,.22,.18);
  `;
  const material = solid(paint);
  const growth = solid(paint);
  material.defines.REEF = growth.defines.REEF = 1;
  growth.defines.GARDEN = 1;
  growth.vertexColors = true;
  // The sea fans by the beach bend with the water, each from its own root. The rest are too far out for it to reach them.
  const swaying = opening && solid(paint,{},`
    vec3 at = (modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
    vec3 bend = surgeBend(vec3(at.x,foot,at.z),max(0.,at.y-foot),${surge.gives.fan});
    p += (bend*mat3(instanceMatrix))/vec3(dot(instanceMatrix[0],instanceMatrix[0]),dot(instanceMatrix[1],instanceMatrix[1]),dot(instanceMatrix[2],instanceMatrix[2]));
  `);
  if (swaying) {
    swaying.defines.REEF = 1;
    declare(swaying,'attribute float foot;','');
  }
  const cliff = new THREE.CylinderGeometry(.76,.94,2,12,12);
  const vertex = cliff.attributes.position;
  for (let i=0; i<vertex.count; i++) {
    const x = vertex.getX(i), y = vertex.getY(i), z = vertex.getZ(i);
    const ledge = .94 + .09*Math.cos(y*14+x*4-z) + .064*Math.sin(5*z+7*x+y);
    // Bury shelf bases in sand and carry the outer walls beyond visibility.
    // Keep every top, ledge and horizontal collision bound intact.
    const base = y < 0 ? y*(opening ? 5 : 10) : y;
    vertex.setXYZ(i,x*ledge,base-.085*(x*x+z*z),z*ledge);
  }
  cliff.computeVertexNormals();
  const geometries = {rock:cliff, coral:new THREE.SphereGeometry(1,9,6), branch:new THREE.SphereGeometry(1,6,4)};
  for (const kind of forms) for (const distant of [false,true]) {
    const {points,indices,shades} = colony(kind,distant);
    geometries[distant ? kind+'Far' : kind] = surface(points,indices,shades);
  }
  return build => {
    const group = new THREE.Group();
    const batches = new Map();
    const tipColour = new THREE.Color(0xfff4ef);
    const temp = new THREE.Object3D();
    build(({kind,hex,tip,x,y,z,w,h,l,tilt,yaw,angle,foot}) => {
      temp.position.set(x,y,z);
      temp.scale.set(w,h,l);
      const planted = forms.includes(kind);
      // Derive variation from the existing seed without advancing it.
      if (planted) temp.scale.y *= .94+.06*Math.sin(x*13+z*9);
      temp.rotation.set(tilt,yaw,angle);
      temp.updateMatrix();
      const colour = new THREE.Color(hex);
      if (tip) colour.lerp(tipColour,.17);
      colour.convertLinearToSRGB();
      if (planted) {
        const accent = Math.sin(x*31+y*13+z*7);
        // Keep salmon on the red side of the palette, away from pickup gold.
        const warm = colour.r>colour.b && colour.r>colour.g;
        colour.offsetHSL(warm ? .027*accent-.016 : .044*accent,0,.075*Math.cos(z*16-y));
        if (accent>.975) colour.lerp(tipColour,.33);
      }
      if (!batches.has(kind)) batches.set(kind,[]);
      batches.get(kind).push({matrix:temp.matrix.clone(),colour,radius:w,foot});
    });
    group.userData.gardens = [];
    group.userData.pieces = [];
    for (const [kind,batch] of batches) {
      const planted = forms.includes(kind);
      function instances(geometry) {
        const mesh = new THREE.InstancedMesh(geometry,planted ? growth : kind==='branch' && swaying || material,batch.length);
        mesh.name = kind;
        mesh.renderOrder = 1;
        group.add(mesh);
        return mesh;
      }
      const near = instances(geometries[kind]);
      if (planted) {
        const far = instances(geometries[kind+'Far']);
        for (const mesh of [near,far]) {
          mesh.frustumCulled = false;
          mesh.setColorAt(0,batch[0].colour);
          mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
        }
        const bounds = new THREE.Box3(), centre = new THREE.Vector3();
        const blocks = stretches(batch,({matrix,radius})=>{
          centre.setFromMatrixPosition(matrix);
          return bounds.set(centre,centre).expandByScalar(radius+.01);
        });
        group.userData.gardens.push({kind,near,far,batch,blocks});
      } else {
        batch.forEach(({matrix,colour},i) => {
          near.setMatrixAt(i,matrix);
          near.setColorAt(i,colour);
        });
        if (kind==='branch' && swaying) near.geometry.setAttribute('foot',new THREE.InstancedBufferAttribute(new Float32Array(batch.map(b=>b.foot)),1));
        group.userData.pieces.push(reefPieces(near,batch));
      }
    }
    scene.add(group);
    return group;
  };
}

function particles(scene, uniforms) {
  const random = randomSource(1538);
  const geometry = new THREE.BufferGeometry();
  // Repeat the original four depth bands down the water column.
  const layerSize = 3200, spacing = 4*2.89;
  const count = layerSize * (1 + Math.ceil(maxDepth/spacing));
  const positions = new THREE.BufferAttribute(new Float32Array(count*3),3);
  const style = new THREE.BufferAttribute(new Float32Array(count*2),2);
  geometry.setAttribute('position',positions);
  geometry.setAttribute('style',style);
  const seeds = Array.from({length:count}, (_,i) => {
    const guide = i%4 !== 0;
    return { guide, depth: Math.floor(i/layerSize)*spacing, d: random()*76, band: Math.floor(random()*4),
      x: guide ? (random()+random()-1)*1.45 : random()*76, y: guide ? random()-.5 : -random()*14,
      size: .018+random()**3*.052, rate: guide ? 4.8+random()*1.8 : .12 };
  });
  const sparse = seeds.filter((_,i) => i%layerSize < layerSize/2);
  const loose = seeds.filter(s=>!s.guide), few = sparse.filter(s=>!s.guide);
  const points = new THREE.Points(geometry,new THREE.ShaderMaterial({
    uniforms: { ...uniforms, scale: {value: 1} },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: surgeShader + `
      attribute vec2 style;
      varying float alpha;
      uniform sampler2D lightMap;
      uniform float scale;
      void main() {
        vec3 at = position;
        at.xz += surge(at);
        vec4 view = viewMatrix*vec4(at,1.);
        float catchLight = texture2D(lightMap,(at.xz+vec2(.32,.46)*at.y)/24.).g;
        alpha = style.y*(.67+catchLight*2.)*(1.-smoothstep(12.,30.,length(view.xyz)))*smoothstep(1.8,4.5,-view.z);
        gl_Position = projectionMatrix*view;
        gl_PointSize = clamp(style.x*scale/max(.1,-view.z),2.1,6.);
      }`,
    fragmentShader: `
      uniform float night;
      varying float alpha;
      void main(){
        float disc = 1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
        gl_FragColor = vec4(mix(vec3(.67,.98,1.),vec3(.14,.62,.80),night),alpha*disc);
      }`
  }));
  points.layers.set(1);
  points.frustumCulled = false;
  scene.add(points);
  // Recycle motes outside the fade radius, whichever way the camera
  // faces. Only the loose guiding streams belong to the suggested route.
  const wrap = v => v-76*Math.round(v/76);
  return (body,time,height,guides,economy,camera) => {
    // In the shallows the guide has not split yet. Its widest offset is
    // 1.45 + .36 + 1.54, plus the surge. All points fade out at 30 m.
    const end = 38-body.z;
    const outside = end<=75 && (camera.position.x < -35 || camera.position.x > center(end)+35);
    const lit = guides && Math.abs(body.x-11)<65 && !outside;
    const active = lit ? (economy ? sparse : seeds) : (economy ? few : loose);
    points.material.uniforms.scale.value = height;
    let count = 0;
    for (let i=0; i<active.length; i++) {
      const s = active[i];
      const d = wrap(s.d + time*s.rate + body.z) - body.z;
      const a = d*.32+s.band*3.7-time*.56;
      const glow = s.guide ? .56*smooth(-.62,.85,Math.cos(a)) : .39;
      if (!glow) continue;
      const drift = .36*Math.sin(a*.69);
      const offset = s.x + drift;
      let x;
      if (s.guide) {
        const across = offset+1.54*Math.sin(d*.091+s.band*2.4-time*.22);
        // The stream first splits at 106 m (guideOffset). In the shallows
        // there is no need to look up the nearest channel for each mote.
        x = center(d)+(d<=106 ? across : guideOffset(d,across,i%8 < 4));
      } else x = body.x+wrap(offset-body.x);
      const y = s.y - s.depth + (s.guide ? -1.55-s.band*2.89+.52*Math.sin(a*.54) : drift);
      style.setXY(count,s.size,glow);
      positions.setXYZ(count++,x,y,-d);
    }
    geometry.setDrawRange(0,count);
    send(count,positions,style);
  };
}

export async function reef(scene, water) {
  const sand = beach(scene,water.solid);
  const shallows = cliffs(scene,water.solid,true)(emit=>outcrops(true,emit));
  const deep = cliffs(scene,water.solid);
  const walls = channels.map(style=>deep(emit=>outcrops(false,emit,style)));
  const offshore = banks.map(bank=>deep(emit=>buildBank(bank,emit)));
  const formations = [shallows,...walls,...offshore];
  await globalThis.loadingStep?.('coral');
  const wide = coralBanks(scene,water.solid);
  await globalThis.loadingStep?.('kelp');
  const kelp = kelpForest(scene,water.solid);
  // Cull separately for the mirror and chase camera. Each colony fits
  // inside its root sphere, including all tips. Compact visible instances
  // into two reusable buffers per form instead of drawing whole patches.
  const frustum = new THREE.Frustum();
  const projection = new THREE.Matrix4();
  const local = new THREE.Frustum(), clip = new THREE.Matrix4();
  const root = new THREE.Sphere();
  scene.onBeforeRender = (renderer,scene,camera) => {
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const mirror = water.uniforms.reflecting.value;
    if (!mirror) {
      water.cullSurface(frustum);
      dust(...motes,camera);
    }
    wide.cull(camera,frustum,mirror,water.uniforms.economy.value);
    kelp.cull(camera,frustum,mirror,water.uniforms.economy.value);
    const detail = mirror ? 0 : water.uniforms.economy.value ? 10 : 20;
    for (const group of formations) {
      if (!group.visible) continue;
      local.setFromProjectionMatrix(clip.multiplyMatrices(projection,group.matrixWorld));
      for (const cull of group.userData.pieces) cull(local);
      for (const {near,far,blocks} of group.userData.gardens) {
        near.count = far.count = 0;
        for (const block of blocks) {
          if (!local.intersectsBox(block.box)) continue;
          for (const {matrix,colour,radius} of block.pieces) {
            root.center.setFromMatrixPosition(matrix).applyMatrix4(group.matrixWorld);
            root.radius = radius;
            if (!frustum.intersectsSphere(root)) continue;
            const distance = root.distanceToPoint(camera.position);
            if (distance > (mirror ? 28 : 52)) continue;
            const mesh = distance < detail*radius ? near : far;
            mesh.setMatrixAt(mesh.count,matrix);
            mesh.setColorAt(mesh.count++,colour);
          }
        }
        for (const mesh of [near,far]) {
          mesh.visible = mesh.count > 0;
          send(mesh.count,mesh.instanceMatrix,mesh.instanceColor);
        }
      }
    }
  };
  const dust = particles(scene,water.uniforms);
  let motes;
  function draw(body, time, height, guides, economy) {
    sand(body);
    shallows.visible = Math.abs(body.z+23)<85 && Math.abs(body.x)<85;
    walls.forEach((group,kind) => {
      const {origin} = nearestChannel(-body.z,kind);
      group.position.z = -origin;
      group.visible = Math.abs(body.z+origin+middle)<114 && Math.abs(body.x-17)<103;
    });
    offshore.forEach((group,k) => {
      const place = nearestPlace(k,body);
      group.visible = !!place && Math.hypot(body.x-place.x,body.z-place.z)<bankRange;
      if (!group.visible) return;
      group.position.set(place.x,-place.lower,place.z);
      group.rotation.y = place.yaw;
    });
    wide.settle(body);
    kelp.settle(body);
    motes = [body,time,height,guides,economy];
  }
  return Object.assign(draw,{rows:[shallows,...walls],offshore,wide,kelp});
}
