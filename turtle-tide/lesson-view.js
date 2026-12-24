import * as THREE from 'three';
import { other, teaching, words } from './lesson.js';
import { screen } from './screen.js';
import { afloat } from './surge.js';
import { clamp, smooth } from './swim.js';
import { turtle } from './turtle.js';

const margin = 10; // Pixels to leave clear on every side.
const praised = .8; // How long the tick shows once a step is done.
const bubbles = 22; // In a ring.
const lively = {stroke:{sweep:1.15,glide:.25},look:0,lids:0,tired:0,perk:0,side:1};

// The picture is a phone or some keys lying flat, so that pushing forward looks like forward and not like up. Beside it,
// a small turtle does what that makes it do.
const picture = `<div class="flat"><i class="path"></i>${['up','left','down','right'].map((way,i)=>`<kbd class="${way}">${'↑←↓→'[i]}</kbd>`).join('')}<i class="thumb"></i></div>
<svg class="fish" viewBox="0 0 48 48"><path d="M15 24Q27 11 41 24Q27 37 15 24L6 32Q9 24 6 16Z"/><circle cx="33" cy="22" r="2"/></svg>
<svg class="tick" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11"/><path d="m6.5 12.5 4 4 7.5-8.5"/></svg>`;
const small = `<svg class="turtle side" viewBox="0 0 64 44"><path class="skin" d="M44 20q4-9 12-7 6 3 3 8-5 5-14 5zM10 24 3 30q5 1 10-2z"/><path class="shell" d="M8 25Q12 8 28 8q15 0 20 16-20 7-40 1z"/><path class="skin fin" d="M36 24Q33 38 22 41q3-8 5-16z"/><circle cx="54" cy="17" r="1.6"/></svg>
<svg class="turtle top" viewBox="0 0 64 64"><path class="skin" d="M26 14q0-11 6-11t6 11zM20 24Q8 20 3 34q9 0 16-3zM44 24q12-4 17 10-9 0-16-3zM22 50l-7 9 11-5zM42 50l7 9-11-5z"/><ellipse class="shell" cx="32" cy="35" rx="15" ry="20"/></svg>`;

// Draws a lesson: its picture and words, the baby turtle and the ring. Nothing here is made unless a link asks for a lesson.
export function lessonView(camera,scene,water,gentle) {
  const sheet = document.createElement('link');
  sheet.rel = 'stylesheet';
  sheet.href = new URL('./lesson.css',import.meta.url);
  document.head.append(sheet);
  const card = document.createElement('div'), bubble = document.createElement('div');
  card.id = 'lesson';
  card.innerHTML = `<div class="scene" aria-hidden="true">${picture}${small}</div><p role="status"></p>`;
  bubble.id = 'follow';
  bubble.setAttribute('role','status');
  document.querySelector('aside').append(card,bubble);
  const label = card.querySelector('p'), bars = document.querySelector('.instruments'), project = screen(camera);
  let baby, hoop, alpha = 0, last = '', done = 0, shown = 0, told = '';

  function tell(step,how,wrong) {
    const text = (wrong ? '<b>'+other+'</b> ' : '')+words[step][how].replace(/[←→↑↓]/g,'<kbd>$&</kbd>');
    if (text===told) return;
    told = label.innerHTML = text;
  }

  // Under the turtle on an upright screen, and beside it on a wide one, so the way ahead stays clear.
  function put(swim,body) {
    const {x,y,scale} = project(body.x,body.y,body.z), {offsetWidth:width,offsetHeight:height} = card, upright = innerHeight>innerWidth;
    const left = upright ? x-width/2 : x+.95*scale, top = upright ? y+.52*scale : y-height/2;
    const ceiling = bars.getBoundingClientRect().bottom+margin;
    card.style.translate = clamp(left,margin,innerWidth-width-margin).toFixed(1)+'px '+clamp(top,ceiling,innerHeight-height-margin).toFixed(1)+'px';
  }

  function follow(lesson,body,time,playing) {
    const {friend:f,says} = lesson;
    if (f) baby ??= turtle(scene,water);
    if (baby) baby.body.visible = !!f;
    const talks = !!f && !!says && playing;
    if (bubble.textContent!==(talks ? says : '')) bubble.textContent = talks ? says : '';
    if (!f) return;
    const bob = baby.pose(f,time,0,0,lively);
    baby.body.position.set(f.x,Math.min(-.12,bob*f.size-f.depth),f.z);
    baby.body.scale.setScalar(Math.max(.001,f.size));
    if (!talks) return;
    // Above it and to the outside, so it covers neither turtle, or below it when it's near the top
    // of the screen or lower than the player's.
    const over = project(f.x,.6*f.size+.1-f.depth,f.z), {offsetWidth:width,offsetHeight:height} = bubble;
    const {x} = project(body.x,body.y,body.z), left = over.x<x ? over.x-.75*width : over.x-.25*width;
    const ceiling = bars.getBoundingClientRect().bottom+margin, top = over.y-height;
    bubble.style.translate = clamp(left,margin,innerWidth-width-margin).toFixed(1)+'px '
      +clamp(top<ceiling || body.y+f.depth>.3 ? project(f.x,-.4*f.size-f.depth,f.z).y+margin : top,ceiling,innerHeight-height-margin).toFixed(1)+'px';
  }

  function build() {
    const group = new THREE.Group(), look = {color:'#fff6c4',transparent:true};
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial(look),bubbles), at = new THREE.Object3D();
    for (let i=0; i<bubbles; i++) {
      const a = i*2*Math.PI/bubbles;
      at.position.set(teaching.ring*Math.cos(a),teaching.ring*Math.sin(a),0);
      at.scale.setScalar([.13,.08][i%2]);
      at.updateMatrix();
      dots.setMatrixAt(i,at.matrix);
    }
    dots.frustumCulled = false;
    group.add(dots,new THREE.Mesh(new THREE.TorusGeometry(teaching.ring,.035,6,64),new THREE.MeshBasicMaterial({...look,color:'#ffd34f'})));
    scene.add(group);
    return group;
  }
  function circle(ring,time,dt) {
    if (ring) hoop ??= build();
    if (!hoop) return;
    shown = ring ? Math.min(1,shown+dt*3) : 0;
    hoop.visible = !!ring;
    if (!ring) return;
    const {x,z} = afloat(ring,time);
    hoop.position.set(x,-ring.depth,z);
    hoop.rotation.set(0,-ring.yaw,gentle.matches ? 0 : time*.35);
    hoop.scale.setScalar(gentle.matches ? 1 : .6+.4*smooth(0,1,shown)+.04*Math.sin(time*4));
    for (const {material} of hoop.children) material.opacity = shown;
  }

  return function(lesson,swim,body,playing,how,time,dt) {
    follow(lesson,body,time,playing);
    circle(lesson.ring,time,dt);
    if (last && lesson.step!==last && alpha>0) done = praised;
    done = Math.max(0,done-dt);
    const help = playing && lesson.help;
    if (help) {
      done = 0;
      tell(lesson.step,how,lesson.wrong);
      card.dataset.step = lesson.step;
      card.dataset.how = how;
    }
    last = help ? lesson.step : '';
    card.dataset.done = done>0;
    alpha = playing ? clamp(alpha+(help || done ? dt : -dt)/.2,0,1) : 0;
    card.style.opacity = alpha.toFixed(2);
    card.style.visibility = alpha ? '' : 'hidden';
    if (alpha) put(swim,body);
    else if (told) label.textContent = told = '';
  };
}
