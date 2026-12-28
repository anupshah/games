import { coming } from './race.js';
import { pool, sculpt } from '../sculpt.js';
import { smooth } from '../turtle/swim.js';

// A tall, round body with long trailing fins, so it looks nothing like a small
// gold fish. It's about 1.7 m long and faces -Z. The colours are in the shader.
function fish() {
  const s = sculpt(), body = [1,1,1], fin = [.5,1,1];
  s.body([[-.62,-.02,.015,.02],[-.56,-.015,.055,.075],[-.44,0,.105,.17],[-.26,.015,.14,.27],[-.04,.02,.145,.315],
    [.16,.015,.115,.27],[.32,.01,.07,.17],[.44,0,.038,.085],[.52,0,.02,.07]],20,body);
  // A sail along the back, one below, and a wide forked tail.
  s.fin([0,.24,-.12],[0,.64,.42],.52,.10,.016,fin,.30,7);
  s.fin([0,-.22,-.02],[0,-.60,.46],.42,.08,.016,fin,.30,7);
  s.fin([0,.03,.48],[0,.50,1.0],.24,.10,.014,fin,.22,7);
  s.fin([0,-.03,.48],[0,-.50,1.0],.24,.10,.014,fin,.22,7);
  s.fin([0,0,.48],[0,.02,.82],.30,.24,.012,fin,.04,5);
  for (const side of [-1,1]) {
    s.fin([side*.12,-.05,-.22],[side*.44,-.20,.12],.20,.07,.012,fin,.14,5);
    s.ball([side*.088,.045,-.43],[.034,.058,.058],[0,0,1],12,8);
    s.ball([side*.112,.045,-.436],[.018,.036,.036],[0,0,0],10,7);
    s.ball([side*.126,.064,-.45],[.007,.013,.013],[0,1,0],6,4);
  }
  return s.geometry();
}

// The body and fins are bands of every colour that slide along it, brighter than
// the water at any depth. The first number of the vertex colour marks the body.
const paint = `
  float flow = STILL > .5 ? 0. : time*.16;
  float scales = .5+.5*sin(local.z*58.+local.y*20.)*sin(local.y*52.-local.z*12.);
  float band = local.z*.62+local.y*.30-flow;
  vec3 rainbow = .60+.46*cos(6.283*(band+vec3(0.,.35,.67)));
  float edge = 1.-abs(dot(normalize(norm),normalize(cameraPosition-world)));
  vec3 shine = .62+.38*cos(6.283*(band*1.9+edge*.8+vec3(.1,.43,.77)));
  vec3 skin = mix(rainbow,shine,.35*edge+.18*scales);
  // A bright gleam passes along it every couple of seconds.
  float gleam = smoothstep(.16,0.,abs(fract(local.z*.42+local.y*.12-flow*2.6)-.5));
  skin += (.20+.45*scales)*gleam;
  if (tint.r<.75) skin = mix(skin,vec3(1.),.22)*(.88+.22*sin(local.y*46.+local.z*9.));
  colour = mix(lit(skin),skin,.70);
  if (tint.r<.3) colour = tint.g>.5 ? vec3(1.4) : tint.b>.5 ? vec3(1.,.97,.86) : vec3(.03,.05,.10);
  glows = .9;
`;
const sway = `
  float back = smoothstep(-.2,1.,p.z);
  p.x += (.05+.20*back)*back*sin(beat-4.2*p.z)*effort;
  // The fins ripple more than the body.
  p.x += .06*smoothstep(.26,.62,abs(p.y))*sin(beat*.8-6.*p.z+p.y*4.)*effort;
`;

export function rainbowFish(scene,solid) {
  const school = pool(scene,solid,fish(),1,paint,sway), {material} = school.mesh;
  material.defines.STILL = '0.';
  let was = 0, beat = 0;
  // `f` is the fish, waiting or leading. Returns a soft light to draw behind it.
  return function(f,time,still) {
    school.clear();
    const dt = Math.min(.1,Math.max(0,time-was));
    was = time;
    const flow = still ? '1.' : '0.';
    if (material.defines.STILL!==flow) {
      material.defines.STILL = flow;
      material.needsUpdate = true;
    }
    if (!f) return [];
    const go = smooth(1,0,f.leaving/coming.leaving);
    const come = f.home ? smooth(0,1.2,f.age) : 1, size = come*go;
    beat += dt*(f.home ? 4.4 : 9);
    if (size<.02) return [];
    const y = -f.depth+(f.home && !still ? .10*Math.sin(time*1.1) : 0);
    // From straight behind it's only a thin line, so the one ahead keeps turning
    // a little to show its colours.
    const yaw = f.yaw+(f.home || still ? 0 : .5*Math.sin(time*2.3));
    school.add({x:f.x,y,z:f.z,yaw,scale:(f.home ? 1.7 : 1.4)*size,phase:beat,effort:still ? .4 : 1});
    school.done();
    return [{x:f.x,y,z:f.z,size:2.3*size,alpha:.42*size}];
  };
}
