import { sculpt } from '../sculpt.js';

// A moon jellyfish, which the turtle can eat: a pale, flat saucer with a short fringe and four rings on
// top. It has none of what marks the one that stings, which is a tall violet bell with long pink
// tentacles and running lights. Distances are in metres.
const wide = .46; // From the middle to the rim.

export function moonJelly() {
  const s = sculpt(), top = [.90,.97,1.0], rim = [1.0,1.0,1.0], under = [.62,.80,.90];
  // Down the outside of the saucer, round the rim and up inside it.
  const profile = [[.01,.27],[.22,.262],[.42,.23],[.6,.175],[.76,.10],[.89,.01],[.97,-.07],[1,-.14],[.95,-.15],[.8,-.06],[.5,.03],[.05,.07]];
  s.tube(profile.map(([r,y])=>[[0,y*wide,0],[r*wide,0,0],[0,0,r*wide]]),28,(p,v,t)=>t<.45 ? top : t<.8 ? rim : under);
  for (let i=0; i<44; i++) {
    const a = i*Math.PI/22, x = .97*wide*Math.cos(a), z = .97*wide*Math.sin(a), side = .011, long = .07+.02*(i%3);
    s.patch([[x-side*Math.sin(a),-.055,z+side*Math.cos(a)],[x+side*Math.sin(a),-.055,z-side*Math.cos(a)],[x*.97,-.055-long,z*.97]],rim,[0,1,2]);
  }
  for (let i=0; i<4; i++) {
    const a = i*Math.PI/2+Math.PI/4;
    s.tube([0,.3,.65,1].map((t,k)=>{
      const r = .05+.13*t, w = .05-.034*t+.012*(k%2);
      return [[r*Math.cos(a),.02-.25*t,r*Math.sin(a)],[w*Math.sin(a),0,-w*Math.cos(a)],[.014*Math.cos(a),.008,.014*Math.sin(a)]];
    }),5,under);
  }
  return s.geometry();
}

export const pale = `
  vec2 plan = local.xz/${wide.toFixed(2)};
  float middle = length(plan), above = step(.0,local.y);
  // Four rings, and fine lines from them to the rim.
  vec2 quarter = abs(plan)-.29;
  float ring = smoothstep(.055,.025,abs(length(quarter)-.155))*above*step(middle,.8);
  float line = smoothstep(.10,.0,abs(fract(atan(local.z,local.x)*2.5465)-.5))*smoothstep(.55,.7,middle)*smoothstep(1.,.9,middle)*above;
  float facing = abs(dot(normalize(norm),normalize(cameraPosition-world)));
  colour = lit(tint)*.5+tint*.56;
  colour = mix(colour,vec3(.50,.42,.70),.72*ring);
  colour = mix(colour,vec3(1.),.25*line);
  // The sea shows through it a little, most where it's thin and seen face on.
  colour = mix(colour,blue(normalize(world-cameraPosition)),.26*facing*(1.-.6*ring)*smoothstep(1.,.75,middle));
  // The water would make it look dark from far off, and then nobody could tell that it's a pale one.
  colour *= 1.+1.7*smoothstep(20.,46.,distance(world,cameraPosition));
  glows = .62;
`;
// It squeezes slowly and only at the rim, like a hat being tipped.
export const flap = `
  float go = fract(beat), s = smoothstep(0.,.38,go)*(1.-smoothstep(.42,1.,go));
  float edge = smoothstep(.12,.46,length(p.xz));
  p.xz *= 1.-.17*s*edge;
  p.y += (.06-.13*edge)*s-.03*edge*(1.-s);
`;
