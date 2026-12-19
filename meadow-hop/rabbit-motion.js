import { Box3, MathUtils } from 'three';

const { smoothstep: smooth, lerp, clamp } = MathUtils;
const pulse = (t, start, peak, end) => smooth(t,start,peak)*(1-smooth(t,peak,end));
function arc(t, start, end) {
  const u = clamp((t-start)/(end-start),0,1);
  return 4*u*(1-u);
}

export function rabbitMotion({body, torso, head, tail, ears, eyes, legs, stars}) {
  const tailZ = tail.position.z;
  function pose(time, phase, airborne, greeting = 0) {
    stars.visible = false;
    torso.position.y = 0;
    torso.rotation.set(0,0,0);
    body.rotation.y = (Math.PI-.18)*greeting;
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
      leg.rotation.z = 0;
      leg.rotation.x = -.08-.48*Math.sin(phase)-.65*airborne;
      arm.rotation.z = i ? -.23*greeting : -(2.36+.32*Math.sin(time*9))*greeting;
      arm.rotation.x = .23+.45*Math.sin(phase)+.58*airborne;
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

    const pitch = (lerp(fall.pitch,Math.PI/2,smooth(progress,0,1))+rock)*(1-rise)
      + .13*tuck-.34*spring*rise;
    // Rotate around the belly and land on the back, even from a jump.
    const kick = 1.32*(1-smooth(fall.height,0,1));
    const lift = fall.hop*(1-progress*progress)+kick*progress*(1-progress)+.32*spring;
    const initialPitch = fall.pitch*(1-smooth(progress,0,1));
    body.position.x = fall.x*(1-rise);
    body.position.y = lift+.56*(Math.cos(initialPitch)-Math.cos(pitch))+.09*turn;
    body.position.z = .53*turn-.56*(Math.sin(pitch)-Math.sin(initialPitch));
    body.rotation.x = pitch;
    body.rotation.z = fall.lean*(1-smooth(progress,0,.65))+.07*shake;
    torso.position.y = -.14*bend;
    torso.rotation.z = .11*tuck-.09*spring;
    head.rotation.x = 1.02*turn-.58*tuck-.28*bend;
    head.rotation.y = .42*shake;
    head.rotation.z = .15*shake;
    tail.position.z -= .21*turn;
    tail.rotation.x = lerp(tail.rotation.x,-1.25,turn);
    ears.forEach((ear,i) => {
      const side = i ? 1 : -1;
      ear.rotation.z = lerp(ear.rotation.z,-side*1.17,turn)+.32*shake-side*.18*tuck;
      ear.rotation.x = lerp(ear.rotation.x,.56,turn)+.63*spring-.4*bend+.22*bounce;
      legs[i].arm.rotation.z = side*(1.28*turn-.72*tuck+.35*spring);
      legs[i].arm.rotation.x = lerp(legs[i].arm.rotation.x,.9,turn)+.7*tuck-.45*spring+.48*bend;
      legs[i].leg.rotation.x = lerp(legs[i].leg.rotation.x,1.95,turn)+.61*tuck-.73*spring;
      legs[i].leg.rotation.z = side*.55*turn;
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
  return { pose, turnAround, tumble };
}
