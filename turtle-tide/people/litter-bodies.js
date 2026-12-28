import * as THREE from 'three';

// The cup, the shoe and the plastic bag. Each is turned to show its side to the camera, so that its shape is clear
// however it tumbles. Sizes are in metres, about two or three times
// bigger than life so they read on a phone, as the turtle is nearly twice as big as a real one.
const sizes = {cup:.5, shoe:.55, bag:.9};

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
      float cover = min(1.,${thick.toFixed(2)}+.28*edge+.18*step(.82,light));
    `,{pigment:{value:new THREE.Color(hex).convertLinearToSRGB()}},'p.z += .035*sin(time*1.3+p.y*7.+p.x*5.);');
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
      mesh(g,geometry,strap);
    }
    for (const m of g.children) {
      m.renderOrder = 2;
      m.position.multiplyScalar(1.2);
      m.scale.multiplyScalar(1.2);
    }
    return g;
  }

  const makers = {cup,shoe,bag}, spare = {cup:[],shoe:[],bag:[]}, shown = new Map();
  const caught = .62; // How big the bag is on a flipper, so that it doesn't hide the turtle.
  const hook = new THREE.Vector3(), held = new THREE.Vector3();
  function take(kind) {
    const group = spare[kind].pop() ?? makers[kind]();
    group.rotation.order = 'YXZ';
    scene.add(group);
    group.visible = true;
    return group;
  }
  for (const kind in makers) spare[kind].push(makers[kind]()); // Ready before the first one is needed.

  return {
    // `snag` is litter.js's, and `tip` finds a point near the end of a flipper. `still` is for reduced motion.
    draw(pieces,snag,camera,swim,tip,time,still) {
      for (const [piece,group] of shown) if (!pieces.includes(piece)) {
        group.visible = false;
        scene.remove(group);
        spare[group.userData.kind].push(group);
        shown.delete(piece);
      }
      for (const p of pieces) {
        let group = shown.get(p);
        if (!group) {
          shown.set(p,group = take(p.kind));
          group.userData.kind = p.kind;
        }
        // A bag that has slipped off stays the size it was on the flipper.
        group.scale.setScalar(p.slipped ? p.size*caught/sizes.bag : p.size);
        if (p===snag?.piece) {
          // Caught: a handle is over the flipper's tip, and the bag hangs outward and behind, so the flipper shows.
          const at = tip(snag.side), grow = caught, flap = still ? 0 : .08*Math.sin(time*2.1);
          group.rotation.set(-.75,-swim.yaw-.35*snag.side+flap,.3*snag.side);
          hook.set(-.24*snag.side,.58,0).multiplyScalar(grow).applyEuler(group.rotation);
          held.set(at.x,at.y,at.z).sub(hook);
          // It slides there from where it was touched.
          if (group.userData.snag!==snag) {
            group.userData.snag = snag;
            group.userData.from = group.position.clone().sub(held);
          }
          const left = Math.max(0,1-snag.age/.35)**2;
          group.scale.setScalar(grow+(p.size*sizes.bag-grow)*left);
          group.position.copy(held).addScaledVector(group.userData.from,left);
          continue;
        }
        group.scale.multiplyScalar(sizes[p.kind]);
        const {x,depth,z} = p.at, turned = p.turned*(still ? .25 : 1);
        group.position.set(x,-depth,z);
        // A cup turns right over. A shoe and a bag only rock, so they stay the way up that they're known by.
        group.rotation.set(.22*Math.sin(turned*.6),Math.atan2(camera.position.x-x,camera.position.z-z)+.4*Math.sin(turned*.45+p.phase),
          p.kind==='cup' ? turned*.42 : (p.kind==='shoe' ? .5 : .25)*Math.sin(turned*.55));
      }
    },
    // Alone, for its picture in "What is this?".
    portrait(kind,y) {
      const group = shown.get(kind) ?? take(kind);
      shown.set(kind,group);
      group.position.set(0,kind==='bag' ? y+.1 : y,0);
      group.scale.setScalar(kind==='bag' ? .9 : 1);
      group.rotation.set(.1,0,kind==='bag' ? .08 : .2);
    }
  };
}
