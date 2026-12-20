import * as THREE from 'three';
import { crown, bud, leaf, trunk, planter } from './meadow-models.js';
import { center, heading, flower } from './landscape.js';
import { shadow } from './entities.js';

const { smoothstep } = THREE.MathUtils;

export function createTree(scene, audio, puffs) {
  const frame = new THREE.Group();
  const tree = new THREE.Group();
  const canopy = new THREE.Group();
  const stumpX = -5.15;
  const breakHeight = 1.42;
  const stump = new THREE.Group();
  stump.position.x = stumpX;
  frame.add(stump);
  const base = planter(stump);
  const splinter = new THREE.ConeGeometry(1,1,5);
  const cut = new THREE.CylinderGeometry(.5,.5,.1,10);
  base.add(trunk,0x804126,0,.71,0,.89,breakHeight,.89);
  const fracture = new THREE.Group();
  stump.add(fracture);
  const tips = planter(fracture);
  tips.add(cut,0xffc57b,0,breakHeight,0,1,1,1);
  for (let i=0; i<9; i++) {
    const a = i*2.4;
    const h = .22+.42*Math.abs(Math.cos(i*1.6));
    tips.add(splinter,i%2 ? 0xffcf82 : 0xd68b44,
      .42*Math.cos(a),breakHeight+h*.38,.42*Math.sin(a),.15,h,.13,.23*Math.sin(a));
    base.add(trunk,0x753b24,.59*Math.cos(a),.29,.59*Math.sin(a),
      .29,.94,.29,.86,0,-a);
  }
  base.finish();
  tips.finish();
  const splinters = new THREE.Group();
  stump.add(splinters);
  const chips = planter(splinters);
  for (let i=0; i<12; i++) {
    chips.add(splinter,i%2 ? 0xfac472 : 0xb45e2c,Math.cos(i*2.4),.45*Math.sin(i*3.7),
      Math.sin(i*2.4),.042,.19,.057,i);
  }
  chips.finish();
  tree.add(canopy);
  frame.add(tree);
  const material = new THREE.MeshLambertMaterial({flatShading:true, transparent:true});
  const bark = new THREE.MeshLambertMaterial({color:0x905130, flatShading:true, transparent:true});
  // Model in the resting pose, with the hinge at the broken stump.
  const path = new THREE.CatmullRomCurve3([
    [0,0], [2,.08], [5,.24], [8,.09], [10.7,-.17], [12,-.48]
  ].map(([x,y]) => new THREE.Vector3(x,y,0)));
  tree.add(new THREE.Mesh(new THREE.TubeGeometry(path,32,.47,10),bark));
  const wood = planter(tree,material);
  const brokenEnd = new THREE.Group();
  tree.add(brokenEnd);
  const shards = planter(brokenEnd,material);
  shards.add(cut,0xffc57b,0,0,0,.95,1,.95,Math.PI/2);
  for (let i=0; i<6; i++) {
    shards.add(splinter,0xf7b15c,-.1,.33*Math.cos(i),.33*Math.sin(i),.12,.42,.12,1.4);
  }
  shards.finish();
  for (let i=0; i<24; i++) {
    const p = path.getPointAt(.12+i*.034);
    const a = i*2.4;
    wood.add(bud,i%2 ? 0x713e2c : 0xb36a3d,p.x,p.y+.45*Math.sin(a),.45*Math.cos(a),
      .18+.26*Math.sin(i)**2,.052,.055);
  }
  wood.add(trunk,0x834328,4,.68,0,.23,1.12,.23,-.59);
  wood.add(trunk,0x834328,10.8,.68,0,.29,2.45,.29,-.52);
  // The downward fork bears the weight on the opposite verge.
  wood.add(trunk,0x804126,10.54,-1.01,0,.43,2.13,.43,Math.PI+.6);
  wood.finish();
  const leaves = planter(canopy,material);
  for (const [x,y,r] of [[4.4,1.32,.59],[11.6,1.63,1.42],[12.6,-.42,1.54],[13.7,1.34,1.52],[11.45,-1.33,.74]]) {
    leaves.add(crown,0x338543,x,y,0,r,r,r);
    for (let i=0;i<9;i++) {
      const a = i*2.4;
      leaves.add(crown,[0x54ae36,0x93ce39,0x6ac140][i%3],
        x+r*.73*Math.cos(a),y+r*.7*Math.sin(a),r*(i%2 ? .52 : -.37),r*.61,r*.57,r*.64,a);
    }
  }
  leaves.finish();
  const shade = shadow(1);
  frame.add(shade);
  const verge = createVerge(frame);
  let previous = Infinity;

  function advance(row, distance, seconds, reduced) {
    if (!frame.parent) scene.add(frame);
    frame.position.set(center(row),0,distance-row);
    frame.rotation.y = heading(row);
    if (previous > 4 && seconds <= 4) audio.creak();
    if (previous > 3.3 && seconds <= 3.3) audio.crack();
    const t = 2.25-seconds;
    if (previous > 2.25 && t >= 0) {
      audio.thud();
      if (!reduced) for (const x of [-5.4,6]) {
        puffs.emit(center(row)+x*Math.cos(heading(row)),.14,distance-row-x*Math.sin(heading(row)));
      }
    }
    previous = seconds;
    const drop = THREE.MathUtils.clamp((3.3-seconds)/1.05,0,1);
    const bounce = Math.max(0,1-t/.36);
    const tremble = reduced ? 0 : smoothstep(4-seconds,0,.45)*(1-drop);
    // The severed butt slips onto the right lip of the stump as the crown drops.
    const slip = reduced ? 1 : smoothstep(drop,0,.92);
    tree.position.set(stumpX+.36*slip,breakHeight+.51*slip,0);
    fracture.visible = brokenEnd.visible = slip > 0;
    const burst = (3.3-seconds)/.64;
    splinters.visible = !reduced && burst>0 && burst<1;
    if (splinters.visible) {
      splinters.position.y = breakHeight+3.8*burst-5.3*burst*burst;
      splinters.scale.setScalar(1.7*Math.sqrt(burst));
      splinters.rotation.y = burst*2;
    }
    tree.rotation.z = reduced ? 0 : t < 0
      ? 1.44*(1-drop*drop)+.014*tremble*Math.sin(seconds*28)
      : .039*bounce*bounce*Math.abs(Math.sin(t*18));
    // The leafy crown compresses on landing and keeps moving after the wood stops.
    const decay = reduced || t<0 ? 0 : Math.exp(-4.6*t);
    const recoil = decay*Math.sin(27*t);
    canopy.scale.y = 1-.26*recoil;
    canopy.position.set(.048*tremble*Math.sin(seconds*42)+.26*recoil,
      -.39*recoil,.34*decay*Math.sin(32*t));
    const spread = reduced ? 1 : smoothstep(drop,.65,1);
    shade.position.x = stumpX+5.7*spread;
    shade.scale.set(.7+5.6*spread,.61,1);
    // Fade as the camera passes through the arch.
    const opacity = 1-smoothstep(distance-row,0,2.1);
    tree.visible = opacity > 0;
    material.opacity = bark.opacity = opacity;
    verge(t,reduced);
    return !reduced && t>0 ? .07*bounce*Math.sin(t*39) : 0;
  }

  return { advance, remove() { scene.remove(frame); previous = Infinity; } };
}

// Ground debris travels in short arcs. Loose leaves flutter down more slowly.
function createVerge(frame) {
  const patch = new THREE.Group();
  patch.position.set(4.86,0,.72);
  frame.add(patch);
  const {add,finish} = planter(patch);
  const petals = [0xfffcdf,0xff5782,0xffca29,0xaf77ff];
  for (let i=0; i<5; i++) flower(add,.22*i,Math.sin(i*2)*.42,petals[i%4]);
  for (let i=0; i<17; i++) {
    add(leaf,0x78bb35,.07*i,.14,Math.sin(i*2.4)*.51,.06,.43,.06,.64*Math.sin(i));
  }
  finish();

  // Put the second plume in front of the crown, clear of the solid leaf clusters.
  const plume = new THREE.InstancedMesh(crown,new THREE.MeshBasicMaterial({
    color:0xffe1af, transparent:true, depthWrite:false
  }),16);
  plume.frustumCulled = false;
  plume.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  frame.add(plume);
  const debris = new THREE.InstancedMesh(bud,new THREE.MeshLambertMaterial(),112);
  debris.frustumCulled = false;
  debris.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  frame.add(debris);
  const particle = new THREE.Object3D();
  const palette = [0x8ecb25,0xffbf29,0x489f37,0x62b52f,0x9ace38,...petals,0xffdc9f,0xffebbb]
    .map(color=>new THREE.Color(color));

  return (t,reduced) => {
    const sway = reduced || t<0 ? 0 : Math.exp(-3.8*t)*Math.sin(t*22);
    patch.rotation.z = 1.1*sway;
    plume.visible = !reduced && t>0 && t<1.35;
    if (plume.visible) {
      plume.material.opacity = .48*(1-smoothstep(t,.22,1.35));
      for (let i=0;i<plume.count;i++) {
        const age = Math.max(0,t-(i%5)*.044);
        const a = i*2.4;
        particle.position.set(7.34+(1.36+age*1.7)*Math.cos(a),
          .09+age*(.36+.17*Math.cos(i*4)),1.62+.51*Math.sin(a)+age*1.2);
        const r = (.42+.16*Math.sin(i))*smoothstep(age,0,.24)+age*.29;
        particle.scale.set(r*1.28,r*.85,r);
        particle.rotation.set(a,age,a+age*.8);
        particle.updateMatrix();
        plume.setMatrixAt(i,particle.matrix);
      }
      plume.instanceMatrix.needsUpdate = true;
    }
    debris.count = 0;
    if (reduced || t>2.72) return;
    for (let i=0;i<debris.instanceMatrix.count;i++) {
      const early = i<5;
      const falling = i<32;
      const fromCrown = i>=72;
      const dust = i>=56 && !fromCrown;
      const grass = i>=32 && i<44;
      const age = early ? t+1.75-i*.1 : t-(i%7)*(falling ? .045 : .012);
      const life = fromCrown ? 2.62 : falling ? 2.5 : dust ? .76 : 1.14;
      if (age<=0 || age>=life) continue;
      const a = i*2.4;
      const dx = Math.sin(a), dz = Math.cos(a);
      let color;
      if (fromCrown) {
        const blade = i%3===0;
        const rise = blade ? 3.6 : 5.7;
        const drift = Math.min(age,1.24);
        const y = (blade ? .17 : .94)+(rise+dz*1.8)*age-5.8*age*age;
        particle.position.set(7.2+dx*(1.48+drift*1.26)+.15*Math.sin(9*drift+a),
          Math.max(.055,y),1.68+drift*(1.55+dz));
        if (blade) particle.scale.set(.055,.23,.055);
        else particle.scale.set(.18,.052,.106);
        color = blade ? 3+i%2 : i%3-1;
      } else if (falling) {
        const x = early ? -4.2 : i%3 ? 6.4 : -.5;
        const y = (early ? 12 : 3.55)+dz+2*age-3.5*age*age;
        particle.position.set(x+dx*(1+age*1.85)+.25*Math.sin(age*7+a),Math.max(.06,y),dz*(1+age));
        particle.scale.set(.16,.055,.097);
        color = i%3;
      } else if (dust) {
        particle.position.set(5.25+dx*.63-age*(2.7+dz),.13+age*(.55+.24*dx),.4+dz*(.4+age));
        particle.scale.setScalar(.12+.39*age);
        color = 9+i%2;
      } else {
        particle.position.set(5.28+dx*.38-age*(2.2+1.75*dx),
          Math.max(.04,.24+(4.3+dz*1.45)*age-6.6*age*age),.55+dz*(.42+2.1*age));
        if (grass) particle.scale.set(.042,.19,.04);
        else particle.scale.set(.115,.073,.047);
        color = grass ? 3+i%2 : 5+i%4;
      }
      const spin = fromCrown && particle.position.y<=.055 ? 0 : age;
      particle.rotation.set(spin*5,a+spin*4,spin ? a+spin*3 : 0);
      particle.scale.multiplyScalar(1-smoothstep(age,life*.62,life));
      particle.updateMatrix();
      debris.setMatrixAt(debris.count,particle.matrix);
      debris.setColorAt(debris.count++,palette[color]);
    }
    if (debris.count) {
      debris.instanceMatrix.needsUpdate = true;
      debris.instanceColor.needsUpdate = true;
    }
  };
}
