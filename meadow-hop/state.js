const startingEnergy = 50;
const restDuration = 4;
export const restCue = '🥕 Collect carrots for more energy!';

// Only discrete game and settings updates belong here. A watcher sees all changes in a
// transition together, including the countdown cue when play begins.
export class GameState {
  #values = {
    phase: 'ready', recovering: false, score: 0, energy: startingEnergy, sick: false, seconds: 600, cue: '', highScore: false,
    boost: 0, windup: 0, musicEnabled: true, sfxEnabled: true
  };
  #watchers = new Map();

  get windup() { return this.#values.windup; }
  get boost() { return this.#values.boost; }
  get seconds() { return this.#values.seconds; }
  get recovering() { return this.#values.recovering; }
  get phase() { return this.#values.phase; }
  get energy() { return this.#values.energy; }
  get sick() { return this.#values.sick; }
  get score() { return this.#values.score; }
  get cue() { return this.#values.cue; }
  get highScore() { return this.#values.highScore; }
  get musicEnabled() { return this.#values.musicEnabled; }
  get sfxEnabled() { return this.#values.sfxEnabled; }

  watch(key, render) {
    if (!this.#watchers.has(key)) this.#watchers.set(key, []);
    this.#watchers.get(key).push(render);
    render(this.#values[key]);
  }

  update(changes) {
    const keys = Object.keys(changes).filter(key => changes[key] !== this.#values[key]);
    Object.assign(this.#values, changes);
    for (const key of keys) {
      for (const render of this.#watchers.get(key) ?? []) render(this.#values[key]);
    }
  }
}

// Fractional changes and effect timers advance only during active play.
export class RunEnergy {
  level = startingEnergy;
  sickness = 0;
  perk = 0;
  slowdown = 0;
  reminder = 0;
  warned = false;
  restLeft = 0;
  rested = false;

  get restAge() { return restDuration-this.restLeft; }

  tryRest(clear) {
    if (!clear || this.rested || this.level > 10 || this.sickness) return;
    this.reminder = 0;
    this.restLeft = restDuration;
  }

  rest(dt, interrupted = false) {
    if (!this.restLeft) return false;
    if (interrupted) {
      this.restLeft = 0;
      return false;
    }
    this.restLeft = this.restLeft-dt < 1e-9 ? 0 : this.restLeft-dt;
    if (!this.restLeft) {
      this.rested = true;
      this.level += 5;
    }
    return true;
  }

  advance(dt) {
    this.level = Math.max(0, this.level - 2*dt);
    this.sickness = Math.max(0, this.sickness - dt);
    this.perk = Math.max(0, this.perk - dt);
    this.reminder = Math.max(0, this.reminder - dt);
    if (this.level < 25 && !this.warned) {
      this.warned = true;
      this.reminder = 2;
    }
    if (this.level >= 25) this.reminder = 0;
    if (this.level >= 30) this.rested = false;
    if (this.level >= 40) this.warned = false;
    // Ease back into the normal pace even when collecting a whole trail.
    const target = Math.max(0, .2*(1-this.level/50));
    this.slowdown += (target-this.slowdown)*(1-Math.exp(-dt/1.5));
  }

  carrot() {
    this.level = Math.min(100, this.level + 8);
    this.perk = .35;
    if (this.level >= 25) this.reminder = 0;
  }

  mushroom() {
    this.level = Math.max(0, this.level - 5);
    this.sickness = 1;
  }

  cue(slide) {
    if (slide) return 'Slide!';
    if (this.restLeft) return restCue;
    return this.reminder ? '🥕 More carrots!' : '';
  }
}

export class GoldenRun {
  constructor(frequent = false) {
    this.frequent = frequent;
    this.reset();
  }

  reset() {
    this.windup = 0;
    this.left = 0;
    this.wait = this.frequent ? 0 : 4 + Math.random()*4;
  }

  advance(dt) {
    if (this.windup) {
      this.windup -= dt;
      if (this.windup > 1e-9) return;
      dt = Math.max(0, -this.windup);
      this.windup = 0;
      this.left = 30;
    }
    if (this.left) {
      this.left = this.left-dt < 1e-9 ? 0 : this.left-dt;
    } else this.wait = Math.max(0, this.wait-dt);
  }

  offer() {
    if (this.windup || this.left || this.wait) return false;
    this.wait = this.frequent ? 6 : 24 + Math.random()*16;
    return true;
  }

  collect() {
    this.windup = 3;
    this.wait = this.frequent ? 2 : 24 + Math.random()*16;
  }

  pickupSize() {
    return this.left ? [2,3,5][Math.floor(Math.random()*3)] : 1;
  }

  get pace() {
    // Ease into the sprint, then coast down with the musical ending.
    const t = Math.min(1, 30-this.left, this.left/5);
    return 1 + t*t*(3-2*t);
  }
}
