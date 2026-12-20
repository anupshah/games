// Only discrete game and settings updates belong here. A watcher sees all changes in a
// transition together, including the countdown cue when play begins.
export class GameState {
  #values = {
    phase: 'ready', recovering: false, score: 0, seconds: 600, cue: '', highScore: false,
    musicEnabled: true, sfxEnabled: true
  };
  #watchers = new Map();

  get seconds() { return this.#values.seconds; }
  get recovering() { return this.#values.recovering; }
  get phase() { return this.#values.phase; }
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
