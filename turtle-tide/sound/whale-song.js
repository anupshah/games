import { hz } from './instruments.js';

// An original song for the humpbacks that are far off, made from what's known about real
// ones: long moans, sweeps upwards, high cries and creaks, a second or three each, in a
// phrase of about a quarter of a minute. A phrase is sung three times, a little differently
// each time, before the next one. Every value that sets how it sounds is here. The notes are
// ones from Golden trail's key, so it can be sung over the music at any time.
export const level = .30; // The loudest it gets, right beside the singer.
export const rests = [1.6, 3]; // Seconds between phrases.
export const repeats = 3;
// Each call is [kind, the notes it slides through, seconds long, seconds until the next].
export const phrases = [
  [['moan',[50,53,50],2.7,3.1],['moan',[57,60,55],2.3,2.7],['sweep',[50,62],1.1,1.4],['sweep',[50,65],1.1,1.6],['cry',[69,65,69],2,2.6],['moan',[53,48],2.4,2.8]],
  [['sweep',[53,72],.8,1.15],['sweep',[53,72],.8,1.15],['sweep',[53,74],.9,1.5],['cry',[69,62],2.8,3.3],['cry',[72,69,65],2.3,2.8],['creak',[45,48],1.3,1.7]],
  [['creak',[48,45],1.2,1.5],['creak',[48,50],1.2,1.6],['moan',[62,57,60],2.6,3],['cry',[65,74],1.5,1.9],['cry',[74,65],2.1,2.6],['moan',[57,50],2.8,3.1]]
];
// What the third whale of a family sings beside the turtle: low, slow moans, and only once.
export const beside = [['moan',[50,45],3,3.2],['moan',[52,57,50],2.8,3],['moan',[48,45],2.9,3.1]];
// How strong each overtone is, how loud the call is, and how quickly it comes in, as a share of its length.
const kinds = {
  moan:{overtones:[1,.7,.45,.25,.14,.08],loud:1,rise:.3},
  sweep:{overtones:[1,.5,.28,.12,.06],loud:.8,rise:.45},
  cry:{overtones:[1,.32,.12,.05],loud:.62,rise:.22},
  creak:{overtones:[.7,.8,1,.9,.7,.5,.35,.22,.12],loud:.7,rise:.15,rough:19} // Beats this many times a second.
};
const echo = {after:.46,back:.34,dull:900}; // The sea's own echo, which only has the low part of it.

export const length = phrase=>phrase.reduce((sum,[,,,next])=>sum+next,0);

// Golden trail's key. A call that moves has to stay on these notes.
const scale = [50,52,53,55,57,58,60];
function along(note,steps) {
  const octave = Math.floor((note-scale[0])/12), k = scale.indexOf(note-12*octave)+steps;
  return scale[(k+7)%7]+12*(octave+Math.floor(k/7));
}

// The nth phrase of a song. A repeat has its last high calls a third lower or higher than before.
export function phraseOf(n) {
  const phrase = phrases[Math.floor(n/repeats)%phrases.length], again = n%repeats;
  return phrase.map(([kind,notes,long,next],i)=>
    [kind,kind==='cry' && again && i>2 ? notes.map((note,k)=>k ? along(note,[0,-2,2][again]) : note) : notes,long*(1+.06*again*(i%2 ? -1 : 1)),next]);
}

// Schedule a phrase. `begin` starts a source and keeps it until it ends, and `nodes` is where to
// put the rest. Returns the filter to turn down as the singer gets further away.
export function sing(context,output,phrase,when,begin,nodes) {
  const tone = context.createBiquadFilter(), delay = context.createDelay(1), back = context.createGain(), dull = context.createBiquadFilter();
  tone.type = dull.type = 'lowpass';
  dull.frequency.value = echo.dull;
  delay.delayTime.value = echo.after;
  back.gain.value = echo.back;
  tone.connect(output);
  tone.connect(delay).connect(dull).connect(back).connect(output);
  back.connect(delay);
  nodes.push(tone,delay,back,dull);
  phrase.forEach(([kind,notes,long,next],i)=>{
    const {overtones,loud,rise,rough} = kinds[kind], gain = context.createGain(), end = when+long;
    const last = i===phrase.length-1;
    overtones.forEach((strength,k)=>{
      const source = context.createOscillator(), part = context.createGain(), {frequency} = source;
      frequency.setValueAtTime(hz(notes[0])*(k+1),when);
      notes.slice(1).forEach((note,j)=>frequency.exponentialRampToValueAtTime(hz(note)*(k+1),when+long*(j+1)/(notes.length-1)));
      part.gain.value = strength/overtones.reduce((a,b)=>a+b);
      source.connect(part).connect(gain);
      nodes.push(part);
      // The last one runs on in silence, so the echo has time to fade.
      begin(source,when,last && !k ? long+1.8 : long+.05);
    });
    gain.gain.setValueAtTime(0,when);
    if (rough) {
      // Short pulses, like a slow creaking door.
      for (let t=0, n=Math.floor(long*rough); t<n; t++) {
        const swell = Math.sin(Math.PI*(t+.5)/n)**.6*loud, at = when+t/rough;
        gain.gain.linearRampToValueAtTime(swell,at+.3/rough);
        gain.gain.linearRampToValueAtTime(swell*.15,at+.95/rough);
      }
    } else {
      gain.gain.linearRampToValueAtTime(loud,when+long*rise);
      gain.gain.linearRampToValueAtTime(loud*.75,when+long*.7);
    }
    gain.gain.linearRampToValueAtTime(0,end);
    gain.connect(tone);
    nodes.push(gain);
    when += next;
  });
  return tone;
}
