import { createSlide } from './slide.js';
import { GameState, RunEnergy, GoldenRun } from './state.js';
import { aura, rewards } from './gold.js';
import { bindHud } from './hud.js';
import { createControls } from './controls.js';
import { createSession } from './session.js';
import { recoveryTime } from './deer-motion.js';
import { createCourse } from './course.js';
import * as THREE from 'three';
import { rabbit, shadow } from './entities.js';
import { landscape, center, heading } from './landscape.js';
import { createAudio } from './audio.js';
import { createPuffs } from './particles.js';
import { createMenu } from './menu.js';

const $ = selector => document.querySelector(selector);
const canvas = $('canvas');
const play = $('#play');
const pause = $('#pause');
const game = new GameState();
const audio = createAudio(game, $('#music-button'), $('#sfx-button'), $('#music'), $('#sfx'));
const menu = createMenu({
  onOpen: pauseGame,
  onResume: resumeGame,
  onNewRun: start,
  unlockAudio: audio.unlock
});
const sidePanelLayout = matchMedia('(min-aspect-ratio: 3/2) and (max-height: 500px)');
const session = createSession();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let needsRender = true;
let pausedRun = false;
let freshSessionOnGo = false;
let countdownLeft = 0;
let goUntil = 0;

function isBreak() {
  return game.phase === 'break' || game.phase === 'rested';
}

function updateClock() {
  if (game.phase === 'error') return false;
  const { available, remaining, expired, breakRemaining, breakComplete } = session.status();
  if (!available) {
    changePhase('error');
    return false;
  }
  if (game.phase === 'countdown' && freshSessionOnGo) return true;
  const seconds = Math.ceil((expired ? breakRemaining : remaining) / 1000);
  if (seconds !== game.seconds) game.update({ seconds });
  if (!expired) return true;
  if (!isBreak()) finish(true);
  if (breakComplete && game.phase === 'break') changePhase('rested');
  return false;
}

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
const scene = new THREE.Scene();
const puffs = createPuffs(scene);
scene.fog = new THREE.FogExp2(0xd6faff, .016);
const camera = new THREE.PerspectiveCamera(58, 1, .1, 100);
camera.rotation.order = 'YXZ';
let narrow;
function resize() {
  needsRender = true;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  // Pull back on portrait screens so upcoming bends and side lanes stay visible.
  narrow = THREE.MathUtils.clamp((.9-camera.aspect)/.45, 0, 1);
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener('resize', resize);
scene.add(new THREE.HemisphereLight(0xfffbff, 0xffdac9, 1.68));
const sun = new THREE.DirectionalLight(0xfff5dc, 2.14);
sun.position.set(-6, 9, 4);
scene.add(sun);
const scroll = landscape(scene);
const bunny = rabbit();
const shadeRadius = .54;
const shade = shadow(shadeRadius);
const rider = new THREE.Group();
rider.add(bunny.body, bunny.stars, shade, camera);
let fall = null;
let greeting = true;
scene.add(rider);

const startSpeed = 9;
const maxSpeed = 13.5;
const acceleration = (maxSpeed - startSpeed) / 300;
let baseSpeed, speed, energy;
const gravity = 22;
const launch = 9.4;
const jumpPeak = launch ** 2 / (2 * gravity);
const trackEdge = 3.4;
let x, target, height, velocity, distance;
const slide = createSlide();
const gold = new GoldenRun(new URLSearchParams(location.search).get('golden') === '1');
const boostPanel = $('#boost');
const glow = new THREE.Group();
rider.add(glow);
const shine = aura(glow, 3.45);
const labels = rewards(rider);
const course = createCourse(scene, { launch, gravity, slide, audio, puffs, reducedMotion, gold });
let skidDelay = 0;

function prepare() {
  slide.reset();
  skidDelay = 0;
  gold.reset();
  labels.clear();
  course.reset();
  puffs.clear();
  energy = new RunEnergy();
  baseSpeed = speed = startSpeed;
  x = target = height = velocity = distance = 0;
  game.update({ score: 0, boost: 0, windup: 0, energy: energy.level, sick: false, highScore: false });
}

function start() {
  if (!['ready', 'over', 'paused'].includes(game.phase) || !updateClock()) return;
  if (game.phase === 'paused') menu.record(game.score);
  greeting = game.phase === 'ready';
  pausedRun = false;
  if (game.phase !== 'over' || reducedMotion.matches) fall = null;
  prepare();
  startCountdown();
}

function startCountdown(afterBreak = false) {
  audio.unlock();
  freshSessionOnGo = afterBreak;
  countdownLeft = 3;
  changePhase('countdown', String(countdownLeft));
  audio.countdown();
}

function advanceCountdown(dt) {
  countdownLeft = Math.max(0, countdownLeft - dt);
  if (!countdownLeft) {
    if (!enterPlay()) return;
    audio.go();
    goUntil = performance.now() + 650;
    return;
  }

  const step = String(Math.ceil(countdownLeft));
  if (game.cue === step) return;
  game.update({ cue: step });
  audio.countdown();
}

function clearControls() {
  controls.clear(x);
  target = x;
}

function runningPose() {
  const phase = distance * 3.5;
  return { phase, lean: (x-target)*.09, hop: height || (1-Math.cos(phase))*.084,
    pitch: velocity*.025 + .05*Math.sin(phase) };
}

function finish(expired, deerHit = false, action = 'hit') {
  if (expired) audio.breakTime();
  else {
    if (!session.pause()) return updateClock();
    game.update({ highScore: menu.record(game.score), recovering: deerHit && !reducedMotion.matches });
    const pose = runningPose();
    fall = { ...pose, time: 0, x, height, duration: .46 + .12*pose.hop };
    if (!reducedMotion.matches && (action === 'flip' || action === 'recoil')) {
      fall.flip = action === 'flip';
      fall.duration = fall.flip ? (slide.active ? .83 : .45) : .55;
      fall.travel = fall.flip ? -2.75 : .72;
      if (slide.active) {
        fall.slide = { blend: slide.blend, age: slide.age, recovery: slide.recovery, cameraBlend: slide.cameraBlend };
      }
    }
    audio.collision();
  }
  pausedRun = expired && (game.phase === 'playing' || game.phase === 'paused');
  labels.clear();
  changePhase(expired ? 'break' : 'over');
}

function resumeAfterBreak() {
  if (!session.status().breakComplete) return;
  game.update({ seconds: session.duration / 1000 });
  if (!pausedRun) prepare();
  startCountdown(true);
}

function pauseGame() {
  if (game.phase !== 'playing' || !updateClock()) return;
  if (!session.pause()) return updateClock();
  changePhase('paused');
}

function resumeGame() {
  if (game.phase === 'rested') resumeAfterBreak();
  else if (game.phase === 'paused') {
    audio.unlock();
    enterPlay();
  }
}

pause.onclick = () => {
  if (game.phase === 'playing') pauseGame();
  else resumeGame();
};

function enterPlay() {
  if (!session.start(freshSessionOnGo)) {
    freshSessionOnGo = false;
    updateClock();
    return false;
  }
  fall = null;
  greeting = false;
  freshSessionOnGo = false;
  changePhase('playing', game.phase === 'countdown' ? 'Go!' : '');
  return true;
}

function changePhase(phase, cue = '') {
  game.update({ phase, cue });
}

function jump() {
  if (slide.active || height !== 0 || velocity !== 0 || game.phase !== 'playing') return;
  audio.unlock();
  audio.hop();
  velocity = launch;
}

const controls = createControls({
  onSlide() {
    if (height || velocity || slide.active) return;
    slide.start();
    audio.swoosh();
  },
  canvas, trackEdge, onJump: jump, onStart: () => play.click(),
  isPlaying: () => game.phase === 'playing' && !menu.open,
  isBlocked: () => menu.open || isBreak(),
  canStart: () => game.phase === 'ready' || game.phase === 'over'
});
window.addEventListener('blur', clearControls);
document.addEventListener('visibilitychange', () => {
  clearControls();
  // Hidden time still counts during active play. Only an explicit pause stops the timer.
  if (document.hidden) {
    audio.bees(0);
    audio.music(false);
  }
  updateClock();
});

function advance(dt) {
  target = controls.move(dt);
  x = THREE.MathUtils.damp(x, target, 16, dt);
  // Steering stays live while the course waits. Jumping or sliding defers the rest.
  if (energy.rest(dt, velocity !== 0 || slide.active)) {
    // Restore the tip after a manual pause and clear it before running again.
    const cue = energy.cue(false);
    if (cue !== game.cue || !energy.restLeft) game.update({ energy: Math.ceil(energy.level), cue });
    return;
  }
  const wasAirborne = height > 0;
  if (dt > 0) {
    height = Math.max(0, height + velocity*dt - gravity*dt*dt/2);
    velocity = height ? velocity-gravity*dt : 0;
  }
  gold.advance(dt);
  labels.update(dt);
  const windup = Math.ceil(gold.windup);
  const boost = Math.ceil(gold.left);
  if (windup !== game.windup || boost !== game.boost) {
    if (windup) audio.countdown();
    else if (boost === 30) audio.go();
    game.update({ windup, boost });
  }
  energy.advance(dt);
  baseSpeed = Math.min(maxSpeed, baseSpeed + acceleration*dt);
  speed = baseSpeed * gold.pace * (1-energy.slowdown);
  distance += speed*dt;
  if (wasAirborne && height === 0) {
    const angle = heading(distance);
    puffs.emit(center(distance) + x*Math.cos(angle), .12, -x*Math.sin(angle));
  }
  const grounded = slide.grounded;
  const { hit, buzz, deerHit, clear, hint, action } = course.advance(distance, speed, dt, x, height, collect, energy);
  const level = Math.ceil(energy.level);
  if (level !== game.energy || game.sick !== !!energy.sickness) {
    game.update({ energy: level, sick: !!energy.sickness });
  }
  if (hit) return finish(false,deerHit,action);
  energy.tryRest(clear && !height && !slide.active);
  const cue = energy.cue(hint);
  if (game.cue !== 'Go!' && cue !== game.cue) game.update({ cue });
  if (slide.grounded && !grounded) {
    audio.skid();
    skidDelay = 0;
  }
  if (grounded && !slide.grounded) audio.spring();
  if (slide.grounded && !reducedMotion.matches && (skidDelay -= dt) <= 0) {
    const angle = heading(distance);
    const px = center(distance)+x*Math.cos(angle), pz = -x*Math.sin(angle);
    if (!grounded) puffs.emit(px,.12,pz);
    puffs.skid(px,pz,angle);
    skidDelay = slide.age < .36 ? .036 : .075;
  }
  audio.bees(buzz);
}

function animate(time, elapsed = 0) {
  const reduced = reducedMotion.matches;
  scroll(distance, time, reduced);
  rider.position.set(center(distance),0,0);
  rider.rotation.y = heading(distance);
  if (fall && game.phase === 'countdown' && (reduced || elapsed >= 2.2)) fall = null;
  // During a quick replay, finish the fall before switching to the new stride.
  const falling = fall && fall.time + elapsed < fall.duration;
  // Follow the trail tangent over the obstacle or bounce back from it.
  if (fall?.travel && !reduced && game.phase === 'over') {
    const u = Math.min(1,fall.time/fall.duration);
    // Start near running speed and carry some momentum all the way to contact.
    const travel = fall.slide ? THREE.MathUtils.smoothstep(u,0,1) : u*(1.5-.5*u);
    rider.translateZ(fall.travel*travel);
  }
  const { phase, hop, pitch, lean } = falling ? fall : runningPose();
  bunny.body.position.set(x, hop, 0);
  bunny.body.rotation.z = lean;
  bunny.body.rotation.x = pitch;
  bunny.pose(time, phase, (falling ? fall.height : height)/2, greeting ? 1-THREE.MathUtils.smoothstep(elapsed,0,.32) : 0);
  bunny.expression(energy, time, reduced, !fall && !slide.active);
  if (slide.active && !fall) bunny.slide(slide, reduced);
  if (!reduced && greeting && elapsed) bunny.turnAround(elapsed);
  if (fall) {
    const cues = bunny.tumble(fall, elapsed, reduced);
    if (cues?.sparkle && !fall.twinkled) {
      audio.twinkle();
      fall.twinkled = true;
    }
    if (cues?.pushing && !fall.sprang) {
      audio.boing();
      fall.sprang = true;
    }
  }
  const sliding = slide.active && !fall;
  shade.position.x = sliding ? x : bunny.body.position.x;
  shade.position.z = sliding ? 0 : bunny.body.position.z + .56*Math.sin(bunny.body.rotation.x);
  shade.scale.setScalar(shadeRadius * (1-bunny.body.position.y*.18));
  if (sliding) shade.scale.multiplyScalar(1+.55*slide.blend);
  if (fall?.flip && !fall.slide && !falling && !fall.landed && !reduced) {
    fall.landed = true;
    const contact = shade.getWorldPosition(new THREE.Vector3());
    puffs.landing(contact.x,contact.z,rider.rotation.y);
  }
  glow.visible = (game.windup || game.boost) > 0 && !fall;
  if (glow.visible) {
    // One shared beat per digit, including after pausing mid-countdown.
    const age = game.windup - gold.windup;
    const beat = reduced ? 0 : Math.sin(Math.PI * Math.min(1, age/.65)) ** 2;
    if (game.windup) boostPanel.style.setProperty('--beat', beat);
    const intensity = game.windup ? 1 : Math.min(1, gold.left/1.5);
    shine(x, hop + 1 - .55*slide.blend, time, reduced, {
      urgent: !game.windup && game.boost <= 5, intensity, pale: gold.windup/3, beat
    });
  }
  course.animate(distance, time, reduced ? Infinity : fall?.time);
}

function collect(px, y, z, golden, value = 1) {
  if (golden) {
    gold.collect();
    game.update({ windup: gold.windup });
    audio.twinkle();
  } else if (value > 1 && !reducedMotion.matches) labels.show(value,x,height);
  energy.carrot();
  game.update({ score: game.score + value });
  puffs.emit(px, y, z, true);
  audio.carrot();
}

prepare();
animate(performance.now()/1000);
play.onclick = () => game.phase === 'rested' ? resumeAfterBreak() : start();
game.watch('phase', phase => {
  needsRender = true;
  goUntil = 0;
  if (phase !== 'playing') {
    clearControls();
    audio.bees(0);
    audio.music(false);
  }
});
bindHud(game, menu);
menu.enable();
updateClock();
let last = performance.now();
renderer.setAnimationLoop(now => {
  const dt = Math.min(.05, (now-last)/1000);
  last = now;
  updateClock();
  if (game.phase === 'error') return;
  if ((game.phase === 'paused' || isBreak()) && !needsRender) return;
  needsRender = false;
  if (game.phase === 'countdown' && !menu.open && !document.hidden) advanceCountdown(dt);
  if (game.phase === 'over') {
    fall.time += dt;
    if (game.recovering && fall.time >= recoveryTime) game.update({ recovering: false });
  }
  if (game.phase === 'playing') {
    // At double speed a long frame can cross a whole carrot between checks.
    if (speed*dt > 1) {
      advance(dt/2);
      if (game.phase === 'playing') advance(dt/2);
    } else advance(dt);
  }
  audio.music(game.phase === 'playing', (baseSpeed - startSpeed) / (maxSpeed - startSpeed));
  if (goUntil && now >= goUntil) {
    goUntil = 0;
    game.update({ cue: '' });
  }
  const elapsed = game.phase === 'countdown' ? 3-countdownLeft : 0;
  if (game.phase === 'playing' || game.phase === 'ready' || game.phase === 'over' ||
      (game.phase === 'countdown' && !pausedRun)) animate(now/1000, elapsed);
  frameCamera(elapsed);
  if (!energy.restLeft && game.phase !== 'paused' && !isBreak()) puffs.update(dt, game.phase === 'playing' ? speed : 0);
  renderer.render(scene, camera);
});

function frameCamera(elapsed) {
  const sliding = slide.active && !fall;
  const blend = fall?.slide ? fall.slide.cameraBlend*(1-THREE.MathUtils.smoothstep(fall.time,0,.38))
    : sliding ? slide.cameraBlend : 0;
  const dip = reducedMotion.matches ? 0 : THREE.MathUtils.smoothstep(blend,0,1);
  // Track the lane more closely as the camera drops behind the rabbit.
  const follow = Math.min(1-.28*narrow, .85/camera.aspect);
  const followX = (sliding ? x : bunny.body.position.x)*THREE.MathUtils.lerp(follow,1,dip*(.78+.15*narrow));
  const portraitMargin = Math.max(0,.45-camera.aspect)*10;
  camera.position.z = 6+narrow*3.5-dip*(1.1+narrow*1.45-portraitMargin);
  camera.rotation.x = -.205-narrow*.05+dip*(.19+narrow*.015);
  // Ease into takeoff and landing without tracking the small running hops.
  const lift = fall ? fall.height * (1-THREE.MathUtils.smoothstep(fall.time + elapsed, 0, fall.duration)) : height;
  camera.position.y = 3.3 + narrow*2.3 - dip*(1.48+narrow*1.25) + (reducedMotion.matches ? 0 : lift ** 2 / jumpPeak);
  if (!reducedMotion.matches && game.phase === 'playing') camera.position.y += course.shake;
  const framingResult = game.phase === 'over' || isBreak() || (game.phase === 'countdown' && freshSessionOnGo);
  // Keep the rabbit clear of the panel on the right, even mid-jump in the right lane.
  camera.position.x = framingResult && sidePanelLayout.matches ? Math.max(x, followX) : followX;
}
