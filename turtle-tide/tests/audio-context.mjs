// A stand-in for Web Audio that records what was asked of it. Firefox has no
// cancelAndHoldAtTime, so this doesn't either.
class Param {
  events = [];
  setValueAtTime(...args) { this.events.push(['set', ...args]); }
  linearRampToValueAtTime(...args) { this.events.push(['linear', ...args]); }
  exponentialRampToValueAtTime(...args) { this.events.push(['exponential', ...args]); }
  setTargetAtTime(...args) { this.events.push(['target', ...args]); }
  cancelScheduledValues(...args) { this.events.push(['cancel', ...args]); }
}
export class Context {
  static instances = [];
  currentTime = 0;
  sampleRate = 1000;
  state = 'running';
  nodes = [];
  buffers = 0;
  constructor() { Context.instances.push(this); }
  destination = {};
  resume() { return Promise.resolve(); }
  suspend() {
    this.state = 'suspended';
    return Promise.resolve();
  }
  close() { return Promise.resolve(); }
  createBuffer(channels, length, sampleRate) {
    this.buffers++;
    const samples = Array.from({length: channels}, () => new Float32Array(length));
    return {sampleRate, getChannelData: channel => samples[channel]};
  }
  decodeAudioData() {
    this.decoded = (this.decoded ?? 0) + 1;
    return Promise.resolve({duration: 11, sampleRate: 1000, getChannelData: () => new Float32Array([0, 1, 0])});
  }
  node(source = false) {
    const node = {
      gain: new Param(), frequency: new Param(), detune: new Param(), Q: new Param(), pan: new Param(), delayTime: new Param(),
      connected: false, source, setPeriodicWave() {},
      connect: target => {
        node.connected = true;
        if (target instanceof Param) (node.targets ??= new Set()).add(target);
        return target;
      },
      disconnect: target => {
        if (target) node.targets?.delete(target);
        else node.connected = false;
      },
      start: (when, offset) => { node.started = when ?? this.currentTime; node.offset = offset; },
      stop: when => { node.ends = when ?? this.currentTime; }
    };
    this.nodes.push(node);
    return node;
  }
  createGain() { return this.node(); }
  createStereoPanner() { return this.node(); }
  createBiquadFilter() { return this.node(); }
  createBufferSource() { return this.node(true); }
  createDelay() { return this.node(); }
  createConstantSource() { return Object.assign(this.node(), {offset: new Param(), start() {}}); }
  createConvolver() { return this.node(); }
  createPeriodicWave() { return {}; }
  createOscillator() { return this.node(true); }
  advance(seconds) {
    this.currentTime += seconds;
    for (const n of this.nodes) {
      if (n.ends <= this.currentTime && !n.ended) {
        n.ended = true;
        n.onended?.();
      }
    }
  }
  get active() { return this.nodes.filter(n => n.connected).length; }
}
