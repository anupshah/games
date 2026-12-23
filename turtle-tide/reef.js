import { colony, forms } from './gardens.js';
import { channels, nearestChannel, nearestPlace } from './areas.js';
import { banks, bankRange, buildBank } from './banks.js';
import { coralBanks } from './coral-bank.js';
import * as THREE from 'three';
import { maxDepth, guideOffset, sandHeight, smooth } from './swim.js';
import { center, outcrops, randomSource } from './outcrops.js';

function beach(scene, solid) {
  // Slide the sample window by whole grid cells, keeping every dune
  // and triangle fixed in world space on long sideways or return swims.
  const side = 241, cell = .5; // Corners along each side, and how far apart they are.
  const sand = new THREE.PlaneGeometry(120,120,side-1,side-1);
  sand.rotateX(-Math.PI/2);
  const heights = new Float32Array((side+2)**2); // With one more all round, for the slope at the edges.
  const bottom = new THREE.Mesh(sand,solid(`
    float grain = texture2D(ripple,world.xz*.58).b;
    float drift = texture2D(ripple,world.xz*.055).b;
    float ridge = sin(18.*world.z+7.*drift+world.x*2.);
    vec3 sand = vec3(.99,.88,.65)*(.81+.16*grain+.09*drift+.038*ridge);
    vec2 delta = (world.xz-turtle.xz)*vec2(1.,.84);
    float height = max(0.,turtle.y-world.y);
    float shadow = exp(-dot(delta,delta)/(.19+.09*height)) * exp(-.22*height);
    colour = lit(sand)*(1.-.57*shadow);
  `));
  bottom.renderOrder = 2;
  bottom.frustumCulled = false; // It's nearly always in view, so don't measure it each time it moves.
  scene.add(bottom);
  let lastX, lastZ;
  return ({x,z}) => {
    bottom.visible = z > -115;
    if (!bottom.visible) return;
    // Keep the deep end of the grid well below the deepest return view.
    const cx = 12*Math.round(x/12), cz = Math.max(-24,12*Math.round(z/12));
    if (cx === lastX && cz === lastZ) return;
    lastX = cx;
    lastZ = cz;
    bottom.position.set(cx,0,cz);
    // This happens in the middle of a swim, so take the light from the slope between
    // neighbours. Working it out from every triangle takes several times as long.
    const wide = side+2, {position,normal} = sand.attributes;
    for (let j=0,k=0; j<wide; j++) for (let i=0; i<wide; i++,k++) heights[k] = sandHeight(cx-60+(i-1)*cell,cz-60+(j-1)*cell);
    for (let j=0,n=0; j<side; j++) for (let i=0; i<side; i++,n+=3) {
      const k = (j+1)*wide+i+1, x = heights[k-1]-heights[k+1], z = heights[k-wide]-heights[k+wide], size = Math.hypot(x,2*cell,z);
      position.array[n+1] = heights[k];
      normal.array[n] = x/size;
      normal.array[n+1] = 2*cell/size;
      normal.array[n+2] = z/size;
    }
    position.needsUpdate = normal.needsUpdate = true;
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
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    geometries[distant ? kind+'Far' : kind] = geometry;
  }
  return build => {
    const group = new THREE.Group();
    const batches = new Map();
    const tipColour = new THREE.Color(0xfff4ef);
    const temp = new THREE.Object3D();
    build(({kind,hex,tip,x,y,z,w,h,l,tilt,yaw,angle}) => {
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
      batches.get(kind).push({matrix:temp.matrix.clone(),colour,radius:w});
    });
    group.userData.gardens = [];
    for (const [kind,batch] of batches) {
      const planted = forms.includes(kind);
      function instances(geometry) {
        const mesh = new THREE.InstancedMesh(geometry,planted ? growth : material,batch.length);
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
        group.userData.gardens.push({near,far,batch});
      } else {
        batch.forEach(({matrix,colour},i) => {
          near.setMatrixAt(i,matrix);
          near.setColorAt(i,colour);
        });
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
  const points = new THREE.Points(geometry,new THREE.ShaderMaterial({
    uniforms: { ...uniforms, scale: {value: 1} },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec2 style;
      varying float alpha;
      uniform sampler2D lightMap;
      uniform float scale;
      void main() {
        vec4 view = viewMatrix*vec4(position,1.);
        float catchLight = texture2D(lightMap,(position.xz+vec2(.32,.46)*position.y)/24.).g;
        alpha = style.y*(.67+catchLight*2.)*(1.-smoothstep(12.,30.,length(view.xyz)))*smoothstep(1.8,4.5,-view.z);
        gl_Position = projectionMatrix*view;
        gl_PointSize = clamp(style.x*scale/max(.1,-view.z),2.1,6.);
      }`,
    fragmentShader: `
      varying float alpha;
      void main(){
        float disc = 1.-smoothstep(.08,.5,length(gl_PointCoord-.5));
        gl_FragColor = vec4(.67,.98,1.,alpha*disc);
      }`
  }));
  points.layers.set(1);
  points.frustumCulled = false;
  scene.add(points);
  // Recycle motes outside the fade radius, whichever way the camera
  // faces. Only the loose guiding streams belong to the suggested route.
  const wrap = v => v-76*Math.round(v/76);
  return (body,time,height,guides,economy) => {
    const active = economy ? sparse : seeds;
    points.material.uniforms.scale.value = height;
    geometry.setDrawRange(0,active.length);
    for (let i=0; i<active.length; i++) {
      const s = active[i];
      const d = wrap(s.d + time*s.rate + body.z) - body.z;
      const a = d*.32+s.band*3.7-time*.56;
      const drift = .36*Math.sin(a*.69);
      const offset = s.x + drift;
      const x = s.guide
        ? center(d)+guideOffset(d,offset+1.54*Math.sin(d*.091+s.band*2.4-time*.22),i%8 < 4)
        : body.x+wrap(offset-body.x);
      const y = s.y - s.depth + (s.guide ? -1.55-s.band*2.89+.52*Math.sin(a*.54) : drift);
      const glow = s.guide ? (guides ? .56*smooth(-.62,.85,Math.cos(a)) : 0) : .39;
      positions.setXYZ(i,x,y,-d);
      style.setXY(i,s.size,glow);
    }
    positions.needsUpdate = style.needsUpdate = true;
  };
}

export function reef(scene, water) {
  const sand = beach(scene,water.solid);
  const shallows = cliffs(scene,water.solid,true)(emit=>outcrops(true,emit));
  const deep = cliffs(scene,water.solid);
  const walls = channels.map(style=>deep(emit=>outcrops(false,emit,style)));
  const offshore = banks.map(bank=>deep(emit=>buildBank(bank,emit)));
  const formations = [shallows,...walls,...offshore];
  const wide = coralBanks(scene,water.solid);
  // Cull separately for the mirror and chase camera. Each colony fits
  // inside its root sphere, including all tips. Compact visible instances
  // into two reusable buffers per form instead of drawing whole patches.
  const frustum = new THREE.Frustum();
  const projection = new THREE.Matrix4();
  const root = new THREE.Sphere();
  scene.onBeforeRender = (renderer,scene,camera) => {
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const mirror = water.uniforms.reflecting.value;
    wide.cull(camera,mirror,water.uniforms.economy.value);
    const detail = mirror ? 0 : water.uniforms.economy.value ? 10 : 20;
    for (const group of formations) {
      if (!group.visible) continue;
      for (const {near,far,batch} of group.userData.gardens) {
        near.count = far.count = 0;
        for (const {matrix,colour,radius} of batch) {
          root.center.setFromMatrixPosition(matrix).applyMatrix4(group.matrixWorld);
          root.radius = radius;
          if (!frustum.intersectsSphere(root)) continue;
          const distance = root.distanceToPoint(camera.position);
          if (distance > (mirror ? 28 : 52)) continue;
          const mesh = distance < detail*radius ? near : far;
          mesh.setMatrixAt(mesh.count,matrix);
          mesh.setColorAt(mesh.count++,colour);
        }
        for (const mesh of [near,far]) {
          mesh.visible = mesh.count > 0;
          if (!mesh.visible) continue;
          for (const attribute of [mesh.instanceMatrix,mesh.instanceColor]) {
            attribute.clearUpdateRanges();
            attribute.addUpdateRange(0,mesh.count*attribute.itemSize);
            attribute.needsUpdate = true;
          }
        }
      }
    }
  };
  const dust = particles(scene,water.uniforms);
  return (body, time, height, guides, economy) => {
    sand(body);
    shallows.visible = Math.abs(body.z+23)<85 && Math.abs(body.x)<85;
    walls.forEach((group,kind) => {
      const {origin} = nearestChannel(-body.z,kind);
      group.position.z = -origin;
      group.visible = Math.abs(body.z+origin+105)<114 && Math.abs(body.x-17)<103;
    });
    offshore.forEach((group,k) => {
      const place = nearestPlace(k,body);
      group.visible = !!place && Math.hypot(body.x-place.x,body.z-place.z)<bankRange;
      if (!group.visible) return;
      group.position.set(place.x,-place.lower,place.z);
      group.rotation.y = place.yaw;
    });
    wide.settle(body);
    dust(body,time,height,guides,economy);
  };
}
