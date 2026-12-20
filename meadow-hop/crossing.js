import * as THREE from 'three';
import { deerModel } from './meadow-models.js';
import { center, heading } from './landscape.js';
import { shadow } from './entities.js';
import { travel, step, scale, strideTime, touchesDeer, groundPause, recoveryTime } from './deer-motion.js';

const { smoothstep: smooth, lerp } = THREE.MathUtils;
const oval = new THREE.SphereGeometry(1,14,10);
const bone = new THREE.CylinderGeometry(1,.65,1,8);
const coat = new THREE.MeshLambertMaterial({color:0xc5703d});
const cinnamon = new THREE.MeshLambertMaterial({color:0x974729});
const dark = new THREE.MeshLambertMaterial({color:0x392426});

function makeLeg(parent, end, side) {
  const thigh = new THREE.Mesh(oval,coat);
  const joint = new THREE.Mesh(oval,cinnamon);
  joint.scale.setScalar(.073);
  const shin = new THREE.Mesh(bone,cinnamon);
  const hoof = new THREE.Mesh(oval,dark);
  parent.add(thigh,joint,shin,hoof);
  const front = end > 0;
  const offset = (side > 0 ? .5 : 0) + (front ? 0 : .21);
  const hip = end*.51;
  const z = side*.2;

  function link(mesh,x,y,u,v,width) {
    mesh.position.set((x+u)/2,(y+v)/2,z);
    mesh.rotation.z = Math.atan2(u-x,y-v);
    mesh.scale.set(width,Math.hypot(u-x,v-y)+.06,width*.88);
  }

  return (t,bob,fold,drop) => {
    const {reach,lift} = step(t,offset);
    const x = hip + lerp(reach,-end*.18,fold);
    const y = .073 + lift*(1-fold);
    const top = 1.09+bob-drop;
    // Solve the triangle between shoulder/hip and hoof. The carpus
    // bends forward, while the hock points back.
    const dx = x-hip, dy = top-y;
    const length = Math.hypot(dx,dy);
    const bend = end*Math.sqrt(Math.max(0,.56**2-length**2/4))/length;
    const kneeX = hip+dx/2 + dy*bend;
    const kneeY = (top+y)/2 + dx*bend;
    link(thigh,hip,top,kneeX,kneeY,.158);
    thigh.scale.y *= .64;
    joint.position.set(kneeX,kneeY,z);
    link(shin,kneeX,kneeY,x,y,.07);
    hoof.position.set(x+.026,y,z);
    hoof.scale.set(.105,.078,.082);
    hoof.rotation.z = -lift*2*(1-fold);
  };
}

export function createCrossing(scene) {
  const frame = new THREE.Group(), model = new THREE.Group();
  const {body,neck,skull,tail} = deerModel({walking:true});
  const spot = shadow(.8);
  spot.scale.y = .42;
  frame.add(spot,model);
  model.scale.setScalar(scale);
  model.add(body);
  const legs = [-1,1].flatMap(end => [-1,1].map(side => makeLeg(model,end,side)));
  let direction, row, t, hit;

  function start(at) {
    direction = Math.random() < .5 ? -1 : 1;
    row = at;
    frame.visible = true;
    frame.rotation.y = heading(at);
    model.rotation.order = 'YXZ';
    model.rotation.y = direction === 1 ? 0 : Math.PI;
    hit = false;
    scene.add(frame);
  }

  function advance(distance,speed,x,height) {
    const ahead = row-distance;
    frame.position.set(center(row),0,-ahead);
    t = -ahead/speed;
    hit = touchesDeer(ahead,x*direction-travel(t),height);
    return hit;
  }

  function pose(elapsed,reduced) {
    const impact = hit ? Math.min(elapsed,recoveryTime) : 0;
    // Let the roll settle while delaying the head shake and rise together.
    const a = impact-groundPause;
    // Switch gait clocks while the legs are tucked. Reuse the acceleration
    // out of the roadside pause so the first step starts from a standstill.
    const leaving = a >= 2.03;
    const gait = leaving ? -2.1 + (reduced ? -.4 : Math.max(-.4,elapsed-recoveryTime)) : t;
    const onward = leaving ? travel(gait)-travel(-2.1) : 0;
    if (onward > 14) {
      frame.visible = false;
      return;
    }
    const beat = gait*2*Math.PI/strideTime;
    const walk = reduced ? 0 : (travel(gait+.05)-travel(gait-.05))/.192
      * (leaving ? 1 : 1-smooth(impact,0,.5));
    const weight = .031*Math.cos(2*beat)*walk;
    const look = smooth(t,-2.99,-2.67)-smooth(t,-2.3,-1.92);
    const scan = look*Math.sin((t+3)*5);
    const duck = smooth(t,-.88,-.26)-smooth(t,.12,.48);

    // Tip about the far hooves, carry forward momentum into the grass,
    // then rock back onto the brisket before pushing up on all fours.
    const tip = smooth(impact,.04,.65);
    const settle = Math.max(0,impact-.61);
    const rock = .24*Math.exp(-5*settle)*Math.sin(13*settle);
    const upright = smooth(a,1.52,2.19);
    const roll = -direction*(1.48*tip + rock - 1.48*upright);
    const gather = smooth(a,1.35,2.03);
    const rise = smooth(a,2.32,2.91);
    const crouch = gather-rise;
    const spring = smooth(a,2.75,2.97)-smooth(a,2.97,3.23);
    const shake = (smooth(a,1,1.23)-smooth(a,1.56,1.89))*Math.sin((a-1)*21);
    const drop = .59*crouch-.045*spring;
    const sway = .036*walk*Math.sin(beat);
    const pitch = .02*walk*Math.sin(2*beat)
      - .12*(smooth(a,2.17,2.47)-smooth(a,2.47,2.83));
    body.position.set(1.09*Math.sin(pitch),weight-drop,sway);
    body.rotation.z = pitch;
    for (const leg of legs) leg(gait,weight,crouch,drop);

    const height = 1.09+weight-drop;
    const tilt = Math.abs(roll);
    const support = Math.max(height*Math.cos(tilt)+.2*Math.sin(tilt),.4);
    model.rotation.x = roll;
    model.position.set(direction*(travel(t)+onward+.83*(1-Math.exp(-3*impact))),
      scale*(support-height*Math.cos(tilt)),
      -1.46*(1-Math.exp(-3*impact))-.32*tip-.24*rock);
    spot.position.x = model.position.x;
    spot.position.z = model.position.z-scale*height*Math.sin(tilt);
    spot.scale.y = .42+.29*Math.sin(tilt);

    const lift = .98+.05*walk*Math.sin(2*beat-.7)+.16*look-.34*duck*(1-tip)
      -.32*tip+.32*upright-.18*crouch+.09*spring;
    neck.rotation.x = -roll*(.23*tip+.52*smooth(a,.95,1.58));
    neck.rotation.z = lift;
    skull.rotation.order = 'ZYX';
    skull.rotation.z = -lift-.07*duck*(1-tip)+.07*shake;
    skull.rotation.y = direction*((reduced ? 0 : -.96*scan)+.53*shake-.66*rise*(1-smooth(onward,0,1.1)));
    tail.rotation.z = reduced ? 0 : .09*walk*Math.sin(beat)+.42*look+.48*spring;
  }

  return {start,advance,pose,remove: () => scene.remove(frame)};
}
