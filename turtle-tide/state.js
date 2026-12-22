export class GameState {
  #values = {
    phase:'ready', score:0, best:0, air:30, warning:'', breathing:false,
    seconds:600, cue:'', reason:'', snagged:false, sound:true, music:true
  };
  #watchers = new Map();

  get phase() { return this.#values.phase; }
  get sound() { return this.#values.sound; }
  get music() { return this.#values.music; }
  get breathing() { return this.#values.breathing; }
  get score() { return this.#values.score; }
  get best() { return this.#values.best; }
  get warning() { return this.#values.warning; }
  get seconds() { return this.#values.seconds; }

  watch(key,render) {
    if (!this.#watchers.has(key)) this.#watchers.set(key,[]);
    this.#watchers.get(key).push(render);
    render(this.#values[key]);
  }

  update(changes) {
    const keys = Object.keys(changes).filter(key=>changes[key]!==this.#values[key]);
    Object.assign(this.#values,changes);
    for (const key of keys) {
      for (const render of this.#watchers.get(key) ?? []) render(this.#values[key]);
    }
  }
}
