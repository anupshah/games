import { GameState } from './state.js';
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
  camera.position.z = 6 + narrow*3.5;
  camera.rotation.x = -.205 - narrow*.05;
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
let speed = startSpeed;
const gravity = 22;
const launch = 9.4;
const jumpPeak = launch ** 2 / (2 * gravity);
const trackEdge = 3.4;
let x, target, height, velocity, distance;
const course = createCourse(scene, { launch, gravity });

function prepare() {
  course.reset();
  puffs.clear();
  speed = startSpeed;
  x = target = height = velocity = distance = 0;
  game.update({ score: 0, highScore: false });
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

function finish(expired, deerHit = false) {
  if (expired) audio.breakTime();
  else {
    if (!session.pause()) return updateClock();
    game.update({ highScore: menu.record(game.score), recovering: deerHit && !reducedMotion.matches });
    const pose = runningPose();
    fall = { ...pose, time: 0, x, height, duration: .46 + .12*pose.hop };
    audio.collision();
  }
  pausedRun = expired && (game.phase === 'playing' || game.phase === 'paused');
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
  if (height !== 0 || velocity !== 0 || game.phase !== 'playing') return;
  audio.unlock();
  audio.hop();
  velocity = launch;
}

const controls = createControls({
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
  const wasAirborne = height > 0;
  if (dt > 0) {
    height = Math.max(0, height + velocity*dt - gravity*dt*dt/2);
    velocity = height ? velocity-gravity*dt : 0;
  }
  speed = Math.min(maxSpeed, speed + acceleration*dt);
  distance += speed*dt;
  if (wasAirborne && height === 0) {
    const angle = heading(distance);
    puffs.emit(center(distance) + x*Math.cos(angle), .12, -x*Math.sin(angle));
  }
  const { hit, buzz, deerHit } = course.advance(distance, speed, dt, x, height, collect);
  if (hit) return finish(false,deerHit);
  audio.bees(buzz);
}

function animate(time, elapsed = 0) {
  const reduced = reducedMotion.matches;
  scroll(distance, time, reduced);
  rider.position.x = center(distance);
  rider.rotation.y = heading(distance);
  if (fall && game.phase === 'countdown' && (reduced || elapsed >= 2.2)) fall = null;
  // During a quick replay, finish the fall before switching to the new stride.
  const falling = fall && fall.time + elapsed < fall.duration;
  const { phase, hop, pitch, lean } = falling ? fall : runningPose();
  bunny.body.position.set(x, hop, 0);
  bunny.body.rotation.z = lean;
  bunny.body.rotation.x = pitch;
  bunny.pose(time, phase, (falling ? fall.height : height)/2, greeting ? 1-THREE.MathUtils.smoothstep(elapsed,0,.32) : 0);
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
  shade.position.x = bunny.body.position.x;
  shade.position.z = bunny.body.position.z + .56*Math.sin(bunny.body.rotation.x);
  shade.scale.setScalar(shadeRadius * (1-bunny.body.position.y*.18));
  course.animate(distance, time, reduced ? Infinity : fall?.time);
}

function collect(x, y, z) {
  game.update({ score: game.score + 1 });
  puffs.emit(x, y, z, true);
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
  if (game.phase === 'playing') advance(dt);
  audio.music(game.phase === 'playing', (speed - startSpeed) / (maxSpeed - startSpeed));
  if (goUntil && now >= goUntil) {
    goUntil = 0;
    game.update({ cue: '' });
  }
  const elapsed = game.phase === 'countdown' ? 3-countdownLeft : 0;
  if (game.phase === 'playing' || game.phase === 'ready' || game.phase === 'over' ||
      (game.phase === 'countdown' && !pausedRun)) animate(now/1000, elapsed);
  const followX = bunny.body.position.x * Math.min(1-.28*narrow, .85/camera.aspect);
  // Ease into takeoff and landing without tracking the small running hops.
  const lift = fall ? fall.height * (1-THREE.MathUtils.smoothstep(fall.time + elapsed, 0, fall.duration)) : height;
  camera.position.y = 3.3 + narrow*2.3 + (reducedMotion.matches ? 0 : lift ** 2 / jumpPeak);
  const framingResult = game.phase === 'over' || isBreak() || (game.phase === 'countdown' && freshSessionOnGo);
  // Keep the rabbit clear of the panel on the right, even mid-jump in the right lane.
  camera.position.x = framingResult && sidePanelLayout.matches ? Math.max(x, followX) : followX;
  if (game.phase !== 'paused' && !isBreak()) puffs.update(dt, game.phase === 'playing' ? speed : 0);
  renderer.render(scene, camera);
});
