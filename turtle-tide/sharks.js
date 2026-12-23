import { smooth } from './sand.js';
import { mix, sculpt } from './sculpt.js';

// Three sharks, facing -Z, from measured proportions where there are any. The great white
// and the tiger shark end a dive. The blacktip reef shark is harmless, and has to look
// it: small and slim, sandy brown, with black tips to its fins. The big two have a simple
// version, without `fine`, for one that's only ever seen from far off.
const dark = [.035,.05,.07], shine = [1.5,1.5,1.5];

export function eyes(s,x,y,z,size) {
  for (const side of [-1,1]) {
    s.ball([side*x,y,z],[size*.55,size,size],dark);
    s.ball([side*(x+size*.42),y+size*.36,z-size*.3],[size*.26,size*.28,size*.28],shine,6,4);
  }
}

// A thick, heavy body, 4.8 m long, with a cone for a nose, an upright fin and a tail like a
// half moon. Its fins are small next to its body, which is most of what makes it look bulky.
export function whiteShark(fine=true) {
  const s = sculpt(), grey = [.23,.28,.33], tip = [.09,.12,.16], white = [.95,.97,.96], sides = fine ? 30 : 10;
  s.body([
    [-2.4,.03,.02,.02],[-2.35,.025,.085,.075],[-2.24,.015,.16,.14],[-2.08,.0,.245,.215],[-1.86,-.015,.33,.31],[-1.55,-.03,.42,.41],
    [-1.2,-.04,.485,.50],[-.85,-.045,.52,.55],[-.45,-.04,.525,.555],[-.05,-.03,.505,.535],[.35,-.01,.44,.475],[.75,.02,.335,.37],
    [1.1,.045,.225,.25],[1.4,.06,.15,.145],[1.62,.07,.125,.085],[1.8,.075,.085,.07],[1.95,.08,.04,.05]
  ],sides,fine ? grey : (p,v)=>v<-.15 ? white : grey);
  s.fin([0,.40,-.40],[0,1.01,.06],.66,.13,.075,grey,.12,fine ? 8 : 3);
  s.fin([0,.26,1.0],[0,.40,1.14],.17,.05,.02,grey,.02,3);
  s.fin([0,-.17,1.06],[0,-.30,1.2],.16,.05,.02,grey,.02,3);
  s.fin([0,.08,1.80],[0,.87,2.24],.46,.075,.04,grey,.18,fine ? 8 : 3);
  s.fin([0,.07,1.80],[0,-.60,2.10],.42,.07,.04,grey,.14,fine ? 8 : 3);
  for (const side of [-1,1]) {
    if (fine) s.ball([side*.115,.07,1.62],[.075,.016,.3],grey,8,6); // The keel on each side of its tail.
    s.fin([side*.38,-.24,-1.0],[side*1.28,-.76,-.58],.60,.11,.055,(p,v)=>v*side<0 ? mix(white,tip,smooth(1.0,1.16,Math.abs(p[0]))) : mix(grey,tip,.4*smooth(1.0,1.2,Math.abs(p[0]))),.20,fine ? 9 : 3);
    s.fin([side*.2,-.33,.72],[side*.40,-.47,.94],.26,.06,.022,(p,v)=>v*side<0 ? white : grey,.05,3);
  }
  if (fine) eyes(s,.292,.09,-1.90,.036);
  return s.geometry();
}

// A slimmer body with a wide, blunt head, a small fin and a long top to its tail.
export function tigerShark(fine=true) {
  const s = sculpt(), olive = [.43,.49,.40];
  s.body([
    [-2.06,.0,.15,.07],[-2.02,.0,.27,.13],[-1.9,.0,.36,.205],[-1.68,.0,.405,.275],[-1.35,.0,.415,.335],
    [-.95,.0,.41,.385],[-.45,.0,.385,.39],[.05,.01,.33,.345],[.55,.03,.245,.265],[1.0,.05,.17,.19],
    [1.4,.07,.11,.13],[1.75,.09,.08,.095],[2.05,.12,.045,.065]
  ],fine ? 26 : 10,fine ? olive : (p,v)=>v<-.35 ? [.95,.93,.82] : Math.sin(p[2]*13.2)>.3 ? [.2,.24,.2] : olive);
  s.fin([0,.31,-.28],[0,.74,.12],.62,.15,.045,olive,.10,fine ? 5 : 3);
  s.fin([0,.17,1.0],[0,.36,1.2],.3,.08,.02,olive,.04,3);
  s.fin([0,-.08,1.06],[0,-.26,1.26],.26,.07,.02,olive,.04,3);
  s.fin([0,.12,1.74],[0,1.08,3.0],.44,.10,.032,olive,.16,fine ? 7 : 3);
  s.fin([0,.06,1.78],[0,-.42,2.1],.36,.08,.028,olive,.06,fine ? 5 : 3);
  for (const side of [-1,1]) {
    s.fin([side*.3,-.16,-.82],[side*1.24,-.66,-.08],.64,.13,.045,olive,.18,fine ? 6 : 3);
    s.fin([side*.15,-.24,.52],[side*.38,-.38,.8],.3,.07,.022,olive,.05,3);
  }
  if (fine) eyes(s,.372,.075,-1.74,.05);
  return s.geometry();
}

// A small, slim one, 1.7 m long. Everything about it is in the colours of its corners.
export function reefShark() {
  const s = sculpt(), tan = [.66,.53,.37], pale = [.93,.87,.74], white = [1.0,.99,.94], black = [.045,.04,.045];
  s.body([
    [-.86,.0,.018,.014],[-.845,.0,.05,.034],[-.80,.0,.078,.055],[-.70,.0,.098,.08],[-.56,-.002,.108,.105],[-.38,-.002,.112,.128],
    [-.18,.0,.110,.135],[.02,.004,.096,.118],[.20,.01,.074,.092],[.36,.018,.05,.064],[.50,.024,.034,.042],[.60,.03,.026,.032],[.66,.034,.012,.018]
  ],20,(p,v)=>{
    // White below, a pale band along the side that runs up at the back, and tan above.
    const band = smooth(-.35,.35,p[2])*smooth(.62,.3,p[2]);
    return v<-.18 ? white : v<.12+.30*band ? mix(white,pale,smooth(-.18,.05,v)*(1-band)) : mix(pale,tan,smooth(.1+.3*band,.36+.3*band,v));
  });
  // Every fin ends in black, with a pale patch below it.
  const tipped = (root,tip,black1=.62)=>p=>{
    const long = Math.hypot(...tip.map((n,k)=>n-root[k])), t = Math.hypot(...p.map((n,k)=>n-root[k]))/long;
    return t>black1 ? black : mix(tan,white,smooth(.12,black1-.12,t));
  };
  const fin = (root,tip,from,to,thick,sweep,steps,black1)=>s.fin(root,tip,from,to,thick,tipped(root,tip,black1),sweep,steps);
  fin([0,.10,-.16],[0,.315,.03],.23,.045,.016,.05,12,.60);
  fin([0,.055,.36],[0,.155,.46],.12,.03,.009,.02,8,.60);
  fin([0,-.045,.36],[0,-.14,.46],.11,.03,.009,.02,8,.60);
  fin([0,.035,.60],[0,.275,.88],.15,.03,.012,.05,12,.74);
  fin([0,.03,.60],[0,-.15,.70],.14,.03,.012,.03,9,.52);
  for (const side of [-1,1]) {
    fin([side*.085,-.045,-.36],[side*.345,-.155,-.17],.17,.032,.014,.05,12,.70);
    fin([side*.045,-.085,.14],[side*.115,-.135,.23],.085,.02,.008,.01,6,.66);
  }
  eyes(s,.095,.018,-.70,.019);
  return s.geometry();
}
