import { exhaleDuration } from './air.js';

export function sounds(game) {
  let context, master, noise, breath;
  function unlock() {
    if (!game.sound || !window.AudioContext) return;
    if (!context) {
      context = new AudioContext();
      master = context.createGain();
      master.connect(context.destination);
      noise = context.createBuffer(1,context.sampleRate,context.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;
    }
    context.resume();
    master.gain.value = .42;
  }
  function mute() {
    if (master) master.gain.value = 0;
    endBreath();
  }
  function play(pitch,end,length,volume,airy=false) {
    if (!context || !game.sound) return;
    const now = context.currentTime;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(volume,now+length*.22);
    gain.gain.exponentialRampToValueAtTime(.0001,now+length);
    gain.connect(master);
    const source = airy ? context.createBufferSource() : context.createOscillator();
    const node = airy ? context.createBiquadFilter() : source;
    if (airy) {
      source.buffer = noise;
      node.type = 'bandpass';
      source.connect(node);
    }
    node.frequency.setValueAtTime(pitch,now);
    node.frequency.exponentialRampToValueAtTime(end,now+length);
    node.connect(gain);
    source.start(now);
    source.stop(now+length);
    return source;
  }
  function endBreath() {
    breath?.stop();
    breath = null;
  }
  return {
    unlock, mute, endBreath,
    fish:()=>play(740,1240,.28,.18),
    count:()=>play(420,460,.17,.15),
    urgent:()=>play(320,180,.45,.26),
    exhale:()=>{ breath = play(1100,410,exhaleDuration,.4,true); },
    inhale:()=>{ breath = play(510,1700,1-exhaleDuration,.26,true); },
    dive:()=>play(350,130,.48,.4,true)
  };
}
