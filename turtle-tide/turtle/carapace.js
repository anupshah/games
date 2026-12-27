import * as THREE from 'three';

// How each shell in shells.js is painted. `plate` gives the colours of one plate from its middle to its edge, `seam` the wide and
// thin lines between plates, and `over` paints a pattern on top of the plates and under the thin lines. `finish` is how much of the
// olive shell's mottling it has, how much it glows and how much it shines. `edge` is the colour of the underside of its rim.
const olive = {
  rim:'#e7d796', plate:i=>[['#99a849','#afad51','#8e9b41','#adb352'][i%4],'#74853b','#435f39'],
  lip:'rgba(47,61,23,.32)', lines:'rgba(245,217,123,.25)', seam:['#babe68','#465d36'], finish:[1,0,0], edge:[.97,.88,.58]
};
const golden = {
  rim:'#ffc93e', plate:i=>[['#ffd23e','#ffc422','#ffcb30'][i%3],'#ee8a00','#a84c00'],
  lip:'rgba(130,56,0,.36)', lines:'rgba(255,246,170,.5)', seam:['#fff0a0','#8a4300'], finish:[0,.26,.7], edge:[1,.66,.12]
};
// Points of a star, for a path.
const star = (x,y,size)=>Array.from({length:10},(_,i)=>{
  const a = i*Math.PI/5, r = size*(i%2 ? .46 : 1);
  return [x+r*Math.sin(a),y-r*Math.cos(a)];
});
function trace(c,points) {
  c.beginPath();
  for (const p of points) c.lineTo(...p);
  c.closePath();
}
const designs = {
  olive,
  clown:{
    rim:'#fff1dc', plate:i=>[['#ff9a3c','#ff8a2a','#ff9433'][i%3],'#ff6d12','#d94a06'],
    lip:'rgba(120,30,0,.26)', lines:'rgba(255,226,150,.28)', seam:['#ffb066','#7a2a08'], finish:[0,.22,.2], edge:[1,.93,.84],
    // White bands with black edges, bent like a clownfish's.
    over(c) {
      for (const [y,wide] of [[-.6,.13],[.02,.2],[.64,.15]]) for (const [more,colour] of [[.075,'#1a1512'],[0,'#fffaf0']]) {
        c.beginPath();
        c.moveTo(-1.1,y-.12);
        c.quadraticCurveTo(0,y+.16,1.1,y-.12);
        c.lineWidth = wide+more;
        c.strokeStyle = colour;
        c.stroke();
      }
    }
  },
  night:{
    rim:'#4be3e6', plate:i=>[['#2b3f9c','#31359a','#26489a'][i%3],'#1b2468','#0d1140'],
    lip:'rgba(2,4,34,.5)', lines:'rgba(90,190,255,0)', seam:['#1fb6d8','#0a1038'], finish:[0,.95,.2], edge:[.16,.52,.78],
    // A bright ring in the middle of each plate.
    each(c,x,y,size) {
      for (const [r,wide,colour] of [[.6,.34,'rgba(38,190,240,.35)'],[.6,.17,'#4ff5ee'],[.12,.26,'#d9fff2']]) {
        c.beginPath();
        c.arc(x,y,r*size,0,Math.PI*2);
        c.lineWidth = wide*size;
        c.strokeStyle = colour;
        c.stroke();
      }
    }
  },
  rainbow:{
    rim:'#ffffff', plate:()=>['#ffffff','#f4f4f4','#c4c4c4'],
    lip:'rgba(30,10,60,.16)', lines:'rgba(255,255,255,.5)', seam:['#ffffff','#ffffff'], finish:[0,.3,.4], edge:[1,.94,.9],
    // One rainbow from side to side, so all of it shows from behind.
    over(c) {
      const all = c.createLinearGradient(-.86,0,.86,0);
      ['#ff1f3d','#ff8a00','#ffe600','#1fd84a','#12b4ff','#4a4dff','#c02bff'].forEach((colour,i)=>all.addColorStop(i/6,colour));
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = all;
      c.fillRect(-1.1,-1.1,2.2,2.2);
      c.globalCompositeOperation = 'source-over';
    }
  },
  gold:golden,
  star:{...golden,
    over(c) {
      c.lineJoin = 'round';
      for (const [size,colour,wide] of [[.47,'#fff6b8',.17],[.47,'#3a7a50',.05]]) {
        trace(c,star(0,.16,size));
        c.lineWidth = wide;
        c.strokeStyle = c.fillStyle = colour;
        c.stroke();
        c.fill();
      }
    }
  }
};

// Paint the vertebral, side and marginal scutes in plan view. A pale growth
// line inside each seam keeps the pattern legible when the shell is small.
function paint(design) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const c = canvas.getContext('2d');
  c.translate(384,384);
  c.scale(380,380);
  c.fillStyle = design.rim;
  c.fillRect(-1.1,-1.1,2.2,2.2);
  c.lineJoin = 'round';
  let index = 0;
  const seams = [];
  function scute(points) {
    const x = points.reduce((sum,p) => sum+p[0],0)/points.length;
    const y = points.reduce((sum,p) => sum+p[1],0)/points.length;
    const g = c.createRadialGradient(x-.04,y-.04,.01,x,y,.44);
    design.plate(index++,x).forEach((colour,i)=>g.addColorStop([0,.63,1][i],colour));
    const path = new Path2D();
    for (const [u,v] of points) path.lineTo(u,v);
    path.closePath();
    c.fillStyle = g;
    c.fill(path);
    c.save();
    c.clip(path);
    // A soft shadow just inside the raised lip of each plate.
    c.strokeStyle = design.lip;
    c.lineWidth = .08;
    c.stroke(path);
    design.each?.(c,x,y,Math.min(...points.map(p => Math.hypot(p[0]-x,p[1]-y))));
    c.translate(x,y);
    for (const scale of [.78,.57,.38]) {
      c.save();
      c.scale(scale,scale);
      c.translate(-x,-y);
      c.strokeStyle = design.lines;
      c.lineWidth = .012/scale;
      c.stroke(path);
      c.restore();
    }
    c.restore();
    const lines = () => {
      for (const [width,col] of [[.045,design.seam[0]],[.023,design.seam[1]]]) {
        c.lineWidth = width;
        c.strokeStyle = col;
        c.stroke(path);
      }
    };
    lines();
    seams.push(path);
  }
  const ring = (a,r) => [r*Math.sin(a),-r*Math.cos(a)];
  for (let i=0; i<24; i++) {
    const a = i*Math.PI/12, b = (i+1)*Math.PI/12;
    scute([ring(a,.77),ring(a,.949),ring(b,.949),ring(b,.77)]);
  }
  const rows = [-.83,-.54,-.19,.17,.52,.83];
  const widths = [0,.235,.29,.275,.21,0];
  for (let i=0; i<5; i++) {
    const y = rows[i], next = rows[i+1], mid = (y+next)*.5;
    const w = widths[i], v = widths[i+1], corner = (w+v)*.5+.107;
    for (const side of [-1,1]) {
      const a = Math.acos(-y/.83), b = Math.acos(-next/.83);
      const arc = Array.from({length: 9}, (_,k) => ring(side*(a+(b-a)*k/8),.83));
      scute([[w*side,y], ...arc, [v*side,next], [corner*side,mid]]);
    }
    scute([[-w,y],[w,y],[corner,mid],[v,next],[-v,next],[-corner,mid]]);
  }
  if (design.over) {
    design.over(c);
    // The plates still show through what's painted over them.
    c.globalAlpha = design===designs.rainbow ? .8 : .4;
    c.strokeStyle = design.seam[1];
    c.lineWidth = .018;
    for (const path of seams) c.stroke(path);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.flipY = false;
  map.anisotropy = 4;
  return map;
}

const painted = new Map();
// The picture, the finish and the edge of a shell. Each is painted the first time it's worn.
export function carapace(name) {
  const design = designs[name] ?? olive;
  if (!painted.has(design)) painted.set(design,paint(design));
  return {map:painted.get(design),finish:design.finish,edge:design.edge};
}
