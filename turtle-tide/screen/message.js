import { stage, timing } from './reading.js';
import { headroom, screen } from './screen.js';
import { clamp } from '../turtle/swim.js';

const margin = 10; // Pixels to leave clear on every side, like the bars.
const wary = [.05,.015]; // Extra room round everything but the head, as a share of the screen's height, when it arrives and after that.
const gap = 6; // Pixels between the message and whatever is next to it.
const away = 25; // The way ahead is kept clear from this many metres on.
const slides = [0,.25,-.25,.5,-.5,.75,-.75,1,-1,1.25,-1.25,1.5,-1.5,1.75,-1.75,2,-2,2.25,-2.25]; // How far across it can go, in its own half widths.
const lifts = [0,.5,1,1.5,2]; // How far up, in its own heights, for a screen too narrow to slide across.
const glide = 420; // How fast it slides either way, in pixels a second.

// Shows an element just above the turtle's head for as long as it takes to
// read, then shrinks it up to wherever the page's styles put it.
export function message(camera,element) {
  const bars = document.querySelector('.instruments'), project = screen(camera);
  let last = '', before = Infinity, slide = 0, lift = 0, grown = 1;

  // `age` is how long the text has been up. `mouth` is the turtle's, and `body`
  // is the turtle. `keep` has spheres the message must not cover, in metres.
  // `still` is for reduced motion, and `up` is 'left' or 'right' for one that
  // must leave the way ahead clear. It stays up there, and the styles may put it on that side.
  return function(text,age,mouth,body,keep,still,dt,up='') {
    element.dataset.up = up;
    if (!text) return void (last = '');
    const {home,alpha,size} = stage(text,age,still,!!up);
    element.style.opacity = alpha.toFixed(2);
    // Its usual place, which the styles can move while it's on its way.
    const {offsetLeft:left,offsetTop:top,offsetWidth:width,offsetHeight:height} = element;
    if (home===1) {
      last = text;
      element.style.transform = '';
      return;
    }
    const head = project(mouth.x,mouth.y,mouth.z), above = project(mouth.x,mouth.y+headroom,mouth.z);
    const ceiling = bars.getBoundingClientRect().bottom+margin;
    const fresh = text!==last || age<before;
    last = text;
    before = age;
    if (fresh) {
      const ahead = project(body.x+away*Math.sin(body.yaw),mouth.y,body.z-away*Math.cos(body.yaw));
      grown = clamp(Math.min((above.y-gap-ahead.y)/height,(innerWidth-2*margin)/width),1,timing.bigger);
    }
    const wide = width*grown, tall = height*grown;
    const spots = [{x:head.x,y:head.y,size:.24*head.scale}];
    for (const {x,y,z,radius} of keep) {
      const p = project(x,y,z);
      if (p.near>.5 && p.near<60) spots.push({x:p.x,y:p.y,size:radius*p.scale});
    }
    const at = (across,up)=>({x:clamp(above.x+across-wide/2,margin,Math.max(margin,innerWidth-wide-margin)),
      y:clamp(above.y-gap-tall-up,ceiling,Math.max(ceiling,innerHeight-tall-margin))});
    // How much of anything it would cover there. It leaves more room as it
    // arrives, because an animal comes closer while the words are being read.
    const extra = wary[fresh ? 0 : 1]*innerHeight;
    const covering = ({x,y})=>spots.reduce((sum,s,i)=>{
      const over = s.size+(i ? extra : gap/2)-Math.hypot(s.x-clamp(s.x,x,x+wide),s.y-clamp(s.y,y,y+tall));
      return over>0 ? sum+10+over/10 : sum;
    },0);
    let goal = [0,0], least = Infinity;
    for (const rise of lifts) for (const step of slides) {
      const across = step*wide/2, up = rise*tall;
      // Once it's up it stays where it is, unless it would cover something there,
      // and it goes round things and not over them.
      const move = fresh ? Math.abs(step)+rise : Math.hypot(across-slide,up-lift)/tall;
      if (move>=least) continue; // Whatever it covers there would only add to this.
      const cost = covering(at(across,up))+(fresh ? move : move+.5*covering(at((across+slide)/2,(up+lift)/2)));
      if (cost<least) [goal,least] = [[across,up],cost];
    }
    const most = fresh ? Infinity : glide*dt;
    slide += clamp(goal[0]-slide,-most,most);
    lift += clamp(goal[1]-lift,-most,most);
    const from = at(slide,lift), scale = (grown+(1-grown)*home)*size;
    // It grows from the middle of its lower edge, next to the head.
    const x = from.x+(1-size)*wide/2, y = from.y+(1-size)*tall;
    element.style.transform = `translate(${((x-left)*(1-home)).toFixed(1)}px,${((y-top)*(1-home)).toFixed(1)}px) scale(${scale.toFixed(3)})`;
  };
}
