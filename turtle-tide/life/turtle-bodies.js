import * as THREE from 'three';
import { motion } from '../turtle/motion.js';
import { row, trail } from '../turtle/turtle.js';

// How the other turtles are drawn: the player's own turtle put together as one mesh with fewer corners, so each of them is a
// single draw. Its shapes and paints come from turtle.js, and its strokes from motion.js. It never opens its mouth or shuts its eyes.
// The colours that each one's shell and skin are multiplied by. The player's own is the brightest and greenest, so these are
// greyer, browner or darker.
const looks = [
  {shell:[.48,.64,.92],skin:[.70,.84,1.10]},
  {shell:[.90,.66,.50],skin:[.94,.84,.74]},
  {shell:[.50,.60,.52],skin:[.68,.80,.72]},
  {shell:[.78,.74,1.04],skin:[.84,.88,1.12]},
  {shell:[.74,.56,.56],skin:[.86,.76,.82]}
];
export const most = looks.length;
// How finely each shape is divided, by how big it is.
const detail = size => size>.3 ? [36,22] : size>.12 ? [26,16] : size>.045 ? [16,10] : [8,6];

// All the parts in one shape. `position` is each point on its own part, which is where it's painted, and `seat` is where it is
// beside the joint that turns it. `part` is that joint and which paint it has.
function together({body,joints:{head,fins},hidden}) {
  const groups = [body,head,...fins.map(f=>f.fin)], paints = [], points = [], seats = [], normals = [], parts = [], dyes = [], faces = [];
  const seat = new THREE.Matrix4(), turn = new THREE.Matrix3(), p = new THREE.Vector3(), scale = new THREE.Vector3();
  body.traverse(mesh=>{
    if (!mesh.geometry?.userData.light || hidden.includes(mesh)) return;
    seat.identity();
    let at = mesh;
    for (; !groups.includes(at); at = at.parent) {
      at.updateMatrix();
      seat.premultiply(at.matrix);
    }
    scale.setFromMatrixScale(seat);
    const {userData:{shader,wears=''},uniforms:{pigment}} = mesh.material, own = mesh.geometry, geometry = own.userData.light(...detail(own.type==='SphereGeometry' ? Math.max(scale.x,scale.y,scale.z) : .2));
    let paint = paints.findIndex(q=>q.shader===shader && q.wears===wears);
    if (paint<0) paint = paints.push({shader,wears})-1;
    const {position,normal} = geometry.attributes, first = points.length/3, joint = groups.indexOf(at), dye = pigment?.value.toArray() ?? [1,1,1];
    turn.getNormalMatrix(seat);
    for (let i=0; i<position.count; i++) {
      points.push(position.getX(i),position.getY(i),position.getZ(i));
      seats.push(...p.fromBufferAttribute(position,i).applyMatrix4(seat));
      normals.push(...p.fromBufferAttribute(normal,i).applyMatrix3(turn).normalize());
      parts.push(joint,paint);
      dyes.push(...dye);
    }
    // One that's turned inside out by its scale has its corners the other way round.
    const flip = seat.determinant()<0, index = geometry.index.array;
    for (let i=0; i<index.length; i+=3) faces.push(first+index[i],first+index[i+(flip ? 2 : 1)],first+index[i+(flip ? 1 : 2)]);
    geometry.dispose();
  });
  const geometry = new THREE.BufferGeometry();
  for (const [name,values,size] of [['position',points,3],['seat',seats,3],['normal',normals,3],['part',parts,2],['dye',dyes,3]]) geometry.setAttribute(name,new THREE.Float32BufferAttribute(values,size));
  geometry.setIndex(faces);
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(),1.3);
  return {geometry,paints};
}

// A ghost is pale and see-through, and brightest round its edges, so that its shape shows and so does what's behind it.
const spectral = `
            vec3 toEye = normalize(cameraPosition-world);
            float edged = pow(1.-abs(dot(normalize(norm),toEye)),2.);
            gl_FragColor = vec4(mix(immerse(colour),vec3(.85,.98,1.),.75),faint*(.5+.4*edged));`;
// `player` is what `turtle` returns. The first use of this has to be before that turtle has moved, because the shape is made from how it stands.
// With `ghost`, each one is a ghost, and `shown` in each member is how much of it there is.
export function turtleBodies(scene,solid,player,size=most,ghost=false) {
  const {geometry,paints} = player.together ??= together(player), {head,fins} = player.joints, roots = {value:fins.map(f=>f.fin.position.clone())};
  const paint = paints.map(({shader,wears},i)=>`${i ? 'else ' : ''}if (kind<${i}.5) {
    ${shader.replaceAll('pigment','dyed')}
    ${wears ? `colour *= ${wears};` : ''}
  }`).join('\n');
  const sway = `
    int joint = int(part.x+.5);
    vec3 facing = normal;
    p = seat;
    if (joint==1) {
      p = turns[0]*p+headAt;
      facing = turns[0]*facing;
    } else if (joint>1) {
      if (joint%2==0) p.y += position.x*position.x*bent;
      p = turns[joint-1]*p+roots[joint-2];
      facing = turns[joint-1]*facing;
    }
    dyed = dye;
    kind = part.y;
  `;
  const bodies = Array.from({length:size},()=>{
    const uniforms = {pattern:player.pattern, finish:{value:new THREE.Vector3(1,0,0)}, edge:{value:new THREE.Vector3(.97,.88,.58)}, turns:{value:Array.from({length:5},()=>new THREE.Matrix3())}, headAt:{value:new THREE.Vector3()}, roots, bent:{value:0},
      shell:{value:new THREE.Vector3(1,1,1)}, skin:{value:new THREE.Vector3(1,1,1)}, faint:{value:0}};
    const dressed = ()=>{
      const material = solid(paint,uniforms,sway);
      material.defines.CREATURE = 1;
      material.vertexShader = 'attribute vec3 seat, dye; attribute vec2 part; uniform mat3 turns[5]; uniform vec3 headAt, roots[4]; uniform float bent; varying vec3 dyed; varying float kind;\n'
        +material.vertexShader.replace('normal/vec3(','facing/vec3(');
      material.fragmentShader = 'varying vec3 dyed; varying float kind; uniform vec3 shell, skin, finish, edge; uniform float faint; const float flush = 0., shut = 1.;\n'+material.fragmentShader;
      if (ghost) {
        material.transparent = true;
        material.fragmentShader = material.fragmentShader.replace('gl_FragColor = vec4(immerse(colour),1.);',spectral);
      }
      return material;
    };
    const mesh = new THREE.Mesh(geometry,dressed());
    mesh.rotation.order = 'YXZ';
    mesh.visible = false;
    scene.add(mesh);
    if (ghost) {
      // It goes on after the rings, so they show through it. Its depth goes first, so that only its near side is drawn and not its insides.
      // It isn't in the mirror.
      const first = new THREE.Mesh(geometry,dressed());
      first.material.colorWrite = false;
      first.renderOrder = 5;
      mesh.renderOrder = 6;
      mesh.material.depthWrite = false;
      mesh.add(first);
      for (const part of [mesh,first]) part.layers.set(1);
    }
    return {mesh,uniforms};
  });
  const angle = new THREE.Euler(), matrix = new THREE.Matrix4(), rest = head.position.clone();
  let shown = 0;
  // `members` are made by `swimming` in turtles.js. Any with a `wave` lifts its `flipper` and looks at its friend.
  return function(members,time) {
    for (let i=members.length; i<shown; i++) bodies[i].mesh.visible = false;
    shown = Math.min(size,members.length);
    for (let i=0; i<shown; i++) {
      const m = members[i], {mesh,uniforms} = bodies[i], {turns,headAt,bent,shell,skin} = uniforms, look = looks[m.own%looks.length];
      const p = motion(m,m.beat,0,time+.31*m.own,undefined,m);
      mesh.visible = true;
      mesh.position.set(m.x,-m.depth+p.bob*m.scale,m.z);
      mesh.rotation.set(p.pitch,p.yaw,p.roll+m.roll);
      mesh.scale.setScalar(m.scale);
      headAt.value.set(rest.x+p.headOut,rest.y+p.headLift,rest.z);
      angle.set(p.headPitch,p.headYaw,p.headRoll,'XYZ');
      turns.value[0].setFromMatrix4(matrix.makeRotationFromEuler(angle));
      fins.forEach(({side,rear},k)=>{
        angle.order = 'XYZ';
        if (rear) trail(angle,p,side);
        else row(angle,p,side,side===m.flipper ? p.wave : 0);
        turns.value[k+1].setFromMatrix4(matrix.makeRotationFromEuler(angle));
      });
      bent.value = p.flex;
      uniforms.faint.value = m.shown ?? 1;
      shell.value.fromArray(look.shell);
      skin.value.fromArray(look.skin);
    }
  };
}
