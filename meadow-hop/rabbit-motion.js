import { Color, Box3, MathUtils } from 'three';

const sickGreen = new Color(0x83dc70);
const { smoothstep: smooth, lerp, clamp } = MathUtils;
const pulse = (t, start, peak, end) => smooth(t,start,peak)*(1-smooth(t,peak,end));
function arc(t, start, end) {
  const u = clamp((t-start)/(end-start),0,1);
  return 4*u*(1-u);
}

// Bend the fur, skin and pink lining along the same arc in ear-local space.
// Two poses keep the tips from shrinking as they swing through horizontal.
function prepareEar(ear, side) {
  for (const mesh of ear.children) {
    mesh.updateMatrix();
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrix);
    mesh.position.setScalar(0);
    mesh.scale.setScalar(1);
    mesh.geometry = geometry;
    const { position, normal } = geometry.attributes;
    const morph = geometry.morphAttributes;
    morph.position = [];
    morph.normal = [];
    for (const bend of [1.44, 2.88]) {
      const points = position.clone(), normals = normal.clone();
      const arcLength = .48;
      const radius = arcLength/bend;
      for (let i=0; i<position.count; i++) {
        const length = position.getY(i)-.015;
        if (length <= 0) continue;
        const angle = Math.min(length/radius, bend);
        const c = Math.cos(angle), s = Math.sin(angle);
        const tip = Math.max(0,length-arcLength)*(1+.15*bend);
        const x = position.getX(i);
        points.setXY(i, x*c+side*(radius*(1-c)+tip*s), .015+(radius-side*x)*s+tip*c);
        const nx = normal.getX(i), ny = normal.getY(i);
        normals.setXY(i, nx*c+side*ny*s, ny*c-side*nx*s);
      }
      morph.position.push(points);
      morph.normal.push(normals);
    }
    mesh.updateMorphTargets();
  }
}

export function rabbitMotion({face, coats, motes, body, torso, head, tail, ears, eyes, legs, stars}) {
  const tailZ = tail.position.z;
  ears.forEach((ear,i) => prepareEar(ear,i ? 1 : -1));
  function pose(time, phase, airborne, greeting = 0) {
    stars.visible = false;
    torso.scale.z = 1;
    body.rotation.order = 'XYZ';
    torso.position.y = 0;
    torso.rotation.set(0,0,0);
    body.rotation.y = (Math.PI-.18)*greeting;
    head.position.set(0,1.035,-.22);
    head.rotation.order = 'XYZ';
    head.rotation.set(.38*greeting,.18*greeting,(.14+.06*Math.sin(time*3))*greeting);
    const wink = smooth(Math.cos(time*2-2),.86,.98);
    eyes[0].scale.y = 1;
    eyes[1].scale.y = 1-.87*wink*greeting;
    tail.position.z = tailZ;
    tail.rotation.x = -.3 + .38*Math.sin(phase-.7) + .09*Math.sin(time*5);
    ears.forEach((ear, i) => {
      const flick = Math.sin(time*(i ? 2.7 : 3.2)+i*2);
      ear.rotation.z = (i ? -1 : 1)*(.23+.058*Math.sin(phase+i*.55)+airborne*.12+.064*flick);
      ear.rotation.x = .19+.16*Math.sin(phase-.8+i*.42)+airborne*.68+.085*flick;
      const {leg, arm} = legs[i];
      arm.position.y = .54;
      arm.position.z = -.3;
      arm.position.x = i ? .27 : -.27;
      leg.position.set(i ? .35 : -.35,.47,.15);
      leg.scale.y = 1;
      leg.rotation.z = 0;
      leg.rotation.x = -.08-.48*Math.sin(phase)-.65*airborne;
      arm.rotation.z = i ? -.23*greeting : -(2.36+.32*Math.sin(time*9))*greeting;
      arm.rotation.x = .23+.45*Math.sin(phase)+.58*airborne;
    });
  }

  function expression(energy, time, reduced, running) {
    const sick = energy.sickness;
    for (const [material, base] of coats) {
      material.color.copy(base).lerp(sickGreen, .72*smooth(sick,0,.38));
    }
    const rest = running && energy.restLeft
      ? (reduced ? 1 : smooth(energy.restAge,0,.32)*smooth(energy.restLeft,0,.32)) : 0;
    const tired = running ? 1-smooth(energy.level,5,50) : 0;
    const pant = reduced ? 0 : Math.max(0,1-energy.level/30)*Number(running);
    const cycle = rest ? energy.restAge*1.85 : time*1.9;
    const breath = (1+Math.sin(cycle*2*Math.PI))*.5*lerp(pant,reduced ? 0 : 1,rest);
    const perk = reduced || !running ? 0 : Math.sin(Math.PI*energy.perk/.35);
    torso.scale.y = 1+(.065+.09*rest)*breath;
    face.flushed.visible = rest > .4;
    face.cheeks.visible = face.grin.visible = !face.flushed.visible;
    head.position.y += .04*breath-.12*tired+.06*perk;
    head.rotation.x -= .34*tired;
    ears.forEach((ear,i) => {
      const bend = clamp(tired-.18*perk,0,1);
      for (const mesh of ear.children) {
        mesh.morphTargetInfluences[0] = 1-Math.abs(2*bend-1);
        mesh.morphTargetInfluences[1] = Math.max(0,2*bend-1);
      }
      ear.rotation.z *= 1-.75*bend;
      ear.rotation.z += (i ? 1 : -1)*.18*perk;
      ear.rotation.x += .12*bend-.21*perk;
    });
    if (rest) catchBreath(rest, breath, reduced);
    motes.forEach((mote,i) => {
      const t = sick ? (1-sick)*1.6-i*.11 : (cycle+.58-(i>>1)*.09)%1;
      mote.visible = !reduced && t > 0 && t < 1 && (sick > 0 || (running && energy.level < 25));
      if (!mote.visible) return;
      const side = i%2 ? -1 : 1;
      mote.material.color.setHex(sick ? 0x9bec51 : 0xffffff);
      mote.material.opacity = (sick ? .85 : .56)*Math.sin(Math.PI*t);
      mote.scale.setScalar(.035+.085*t);
      if (rest) mote.position.set(side*(.08+.55*t), .94+.25*t, -.8-.55*t);
      else mote.position.set(side*(.3+.55*t), (sick ? .55 : .94)+t*(sick ? 1.35 : .48), -.46);
    });
  }

  function catchBreath(u, breath, reduced) {
    // Hop into the turn, then plant both feet for the heavy breaths.
    body.rotation.order = 'YXZ';
    body.rotation.y = (Math.PI-.08*body.position.x)*u;
    body.position.y = body.position.y*(1-u) + (reduced ? 0 : .18*4*u*(1-u));
    body.rotation.x = lerp(body.rotation.x, -.12+.1*breath, u);
    head.rotation.x = lerp(head.rotation.x,.44+.12*breath,u);
    head.rotation.z = -.09*u;
    head.position.y += .1*u;
    face.mouth.scale.y = .74+.58*breath;
    eyes.forEach(eye => { eye.scale.y = lerp(1,.36+.28*breath,u); });
    body.rotation.z *= 1-u;
    legs.forEach(({leg, arm}, i) => {
      const side = i ? 1 : -1;
      leg.rotation.x *= 1-u;
      leg.position.x += side*.05*u;
      // Draw the short forepaws together over the chest as it rises.
      arm.position.x += side*.08*u;
      arm.position.y += (.125+.03*breath)*u;
      arm.position.z -= .15*u;
      arm.rotation.z = -side*(.68+.055*breath)*u;
      arm.rotation.x = lerp(arm.rotation.x,1.72+.12*breath,u);
    });
  }

  function slide({blend, age, recovery}, reduced) {
    const u = smooth(blend,0,1);
    const kick = reduced ? 0 : pulse(age,.04,.16,.43);
    const skid = reduced ? 0 : pulse(age,.12,.34,.84);
    const plant = reduced ? 0 : pulse(recovery,0,.2,.49);
    const spring = reduced ? 0 : arc(recovery,.18,.9);
    const wind = reduced ? 0 : Math.sin(age*21)*u;

    // Turn broadside and drive one heel forward, with the other knee high.
    body.rotation.order = 'YXZ';
    body.rotation.x = lerp(body.rotation.x,1.32+.1*kick-.18*plant,u)-.29*spring;
    body.rotation.y = -(.97+.19*skid-.22*plant)*u;
    body.rotation.z *= 1-u;
    const lift = reduced ? 0 : .16*arc(age,0,.17)+.33*spring;
    body.position.y = lerp(body.position.y,.55-.56*Math.cos(body.rotation.x),u)+lift;
    const pivot = .56*Math.sin(body.rotation.x)*u;
    body.position.x -= pivot*Math.sin(body.rotation.y);
    body.position.z = -pivot*Math.cos(body.rotation.y);
    torso.rotation.y = -1.42*u;
    torso.scale.z = 1-.14*u;
    head.position.x = -.15*u;
    head.position.y += .09*u;
    head.rotation.set(-.39*u,-.23*u,.88*u+.045*wind,'YXZ');
    tail.position.z -= .24*u;
    tail.rotation.x = lerp(tail.rotation.x,-1.25,u);

    ears.forEach((ear,i) => {
      const side = i ? 1 : -1;
      const lag = reduced ? 0 : pulse(recovery,.34,.75,1);
      ear.rotation.z = lerp(ear.rotation.z,-side*.29+.1+.13*kick,u)+.07*wind;
      ear.rotation.x = lerp(ear.rotation.x,.34,u)+.09*side*wind+.68*lag;
      const {leg, arm} = legs[i];
      leg.position.x -= side*(i ? .19 : .25)*u;
      leg.position.y -= (i ? .51+.04*kick : .17)*u;
      leg.position.z -= (i ? .13+.12*plant : .36)*u;
      if (i) leg.scale.y += .43*u;
      leg.rotation.x = lerp(leg.rotation.x,(i ? .48+.19*kick : 1.88)+.82*plant,u);
      leg.rotation.z = side*(i ? .1 : .61)*u;
      if (i) {
        arm.position.z += .12*u;
        arm.position.x -= (.02+.06*plant)*u;
      }
      arm.rotation.z = lerp(arm.rotation.z,i ? 2.29-.82*plant : .45-.61*kick,u);
      arm.rotation.x = lerp(arm.rotation.x,i ? .64 : 1.12,u)-.6*spring;
    });
  }

  function turnAround(t) {
    // Change heading while the paws are off the ground. Look into each hop first.
    const first = arc(t,.29,.66);
    const second = arc(t,.82,1.24);
    const flight = first+second;
    const bend = pulse(t,.08,.22,.31)+pulse(t,.63,.73,.84)+pulse(t,1.21,1.32,1.55);
    const look = pulse(t,.03,.32,.62)+pulse(t,.64,.85,1.21);
    const lag = pulse(t,.35,.58,.78)+pulse(t,.91,1.14,1.42);
    body.rotation.y = (Math.PI-.18)*(1-.48*smooth(t,.29,.66)-.52*smooth(t,.82,1.24));
    body.position.y = .18*first+.24*second;
    body.position.x = -.16*(smooth(t,.29,.66)-smooth(t,.82,1.24));
    torso.position.y = -.12*bend;
    torso.rotation.y = -.24*look+.12*lag;
    torso.rotation.z = .09*look;
    head.rotation.y -= .5*look;
    head.rotation.x -= .23*bend;
    tail.rotation.x += .45*flight-.24*bend;
    ears.forEach((ear,i) => {
      const side = i ? 1 : -1;
      ear.rotation.x += .52*lag-.21*bend;
      ear.rotation.z += .24*lag;
      legs[i].leg.rotation.x -= (.56+side*.16)*flight;
      legs[i].arm.rotation.x += (.64-side*.21)*flight-.21*bend;
    });
  }

  const bounds = new Box3();
  function tumble(fall, replay, reduced) {
    const t = reduced ? fall.duration + 1 : fall.time + replay;

    const duration = fall.duration;
    // A quick replay still lets the rabbit touch down before it springs up.
    const push = Math.max(.39,duration-fall.time+.18);
    const land = push+.49;
    const tuck = pulse(replay,push-.25,push,push+.26);
    const rise = smooth(replay,push-.07,land);
    const spring = arc(replay,push,land);
    const bend = pulse(replay,land-.04,land+.085,land+.3);
    const bounce = pulse(replay,land+.05,land+.18,land+.4);
    const shake = Math.sin(23*replay)*smooth(replay,1.2,1.4)*(1-smooth(replay,1.8,2.2));
    const scatter = smooth(replay,1.37,2.05);

    const progress = Math.min(1,t/duration);
    const turn = smooth(progress,0,1)*(1-rise);
    const settled = Math.max(0,t-duration);
    const rock = .16*Math.sin(13*settled)*(1-smooth(settled,0,.97));

    const flip = fall.flip && progress < 1;
    const curl = flip ? pulse(progress,0,.4,.94) : 0;
    const sliding = fall.slide && progress < 1;
    let initial = fall.pitch;
    if (sliding) {
      // Let the kick unwind into the flip, or stay low and turn onto the back.
      const release = smooth(progress,0,flip ? .36 : .85);
      slide({...fall.slide, blend:fall.slide.blend*(1-release)},false);
      initial = body.rotation.x;
      if (!flip) initial += (Math.PI/2-fall.pitch)*release;
    }
    // A running impact starts the spin immediately. A slide needs time to unwind.
    const rotation = flip && !sliding ? progress : smooth(progress,0,1);
    const pitch = (lerp(initial,Math.PI/2,rotation)+rock)*(1-rise)
      + .13*tuck-.34*spring*rise - (flip ? 2*Math.PI*rotation : 0);
    // Rotate around the belly and land on the back, even from a jump.
    const kick = flip ? (sliding ? 6.7 : 4.6) : 1.32*(1-smooth(fall.height,0,1));
    const lift = fall.hop*(1-progress*progress)+kick*progress*(1-progress)+.32*spring;
    const initialPitch = initial*(1-smooth(progress,0,1));
    if (!sliding) body.position.x = fall.x*(1-rise);
    body.position.y = sliding ? lift+.56*(1-Math.cos(pitch))+.09*turn
      : lift+.56*(Math.cos(initialPitch)-Math.cos(pitch))+.09*turn;
    body.position.z = sliding ? .53*turn-.56*Math.sin(pitch)*Math.cos(body.rotation.y)
      : .53*turn-.56*(Math.sin(pitch)-Math.sin(initialPitch));
    body.rotation.x = pitch;
    body.rotation.z = fall.lean*(1-smooth(progress,0,.65))+.07*shake;
    torso.position.y = -.14*bend;
    torso.rotation.z = .11*tuck-.09*spring;
    head.rotation.x += 1.02*turn-.58*tuck-.28*bend-.78*curl;
    head.rotation.y += .42*shake;
    head.rotation.z += .15*shake;
    tail.position.z -= .21*turn;
    tail.rotation.x = lerp(tail.rotation.x,-1.25,turn);
    ears.forEach((ear,i) => {
      const side = i ? 1 : -1;
      ear.rotation.z = lerp(ear.rotation.z,-side*1.17,turn)+.32*shake-side*.18*tuck;
      ear.rotation.x = lerp(ear.rotation.x,.56,turn)+.63*spring-.4*bend+.22*bounce;
      legs[i].arm.rotation.z += side*(1.28*turn-.72*tuck+.35*spring);
      legs[i].arm.rotation.x = lerp(legs[i].arm.rotation.x,.9,turn)+.7*tuck-.45*spring+.48*bend;
      legs[i].leg.rotation.x = lerp(legs[i].leg.rotation.x,1.95,turn)+.61*tuck-.73*spring;
      legs[i].leg.rotation.z += side*.55*turn;
      if (flip) {
        ear.rotation.x = lerp(ear.rotation.x,1.1,curl);
        legs[i].arm.rotation.x = lerp(legs[i].arm.rotation.x,1.4,curl);
        legs[i].leg.rotation.x = lerp(legs[i].leg.rotation.x,1.95,curl);
      }
      eyes[i].scale.y = 1-.82*smooth(turn,.5,1)*(1-tuck);
    });
    // The lowest point shifts between paws, tail and coat as the body rotates.
    // Measure only moving poses and reuse the resting height between frames.
    const resting = settled >= .97 && !replay;
    if (!resting || fall.restY === undefined) {
      const bottom = bounds.setFromObject(body, true).min.y;
      const contact = smooth(progress,.85,1)*(1-rise);
      body.position.y -= Math.min(0,bottom) + Math.max(0,bottom)*contact;
      if (resting) fall.restY = body.position.y;
    } else body.position.y = fall.restY;
    if (reduced) return;
    stars.visible = progress > .74 && scatter < 1;
    stars.position.set(body.position.x,1.51+.04*Math.sin(t*5)+.24*rise+lift+.62*scatter,1-rise);
    stars.scale.setScalar(smooth(progress,.74,1)*(1-scatter));
    stars.children.forEach((star,i) => {
      const a = t*3+i*2*Math.PI/3;
      star.position.set((.71+1.2*scatter)*Math.cos(a),.05*Math.cos(a),.37*Math.sin(a));
      star.rotation.set(-.43,0,t*2+i);
    });
    return { sparkle: progress >= .88, pushing: replay >= push-.05 };
  }
  return { pose, expression, slide, turnAround, tumble };
}
