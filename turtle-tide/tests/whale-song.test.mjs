import assert from 'node:assert/strict';
import test from 'node:test';
import { sounds } from '../sound/audio.js';
import { hz } from '../sound/instruments.js';
import { plans } from '../life/family.js';
import { beside, length, level, phraseOf, phrases, repeats } from '../sound/whale-song.js';
import { Context } from './audio-context.mjs';

// The way it's put together and when it plays. These can't judge how it sounds.
const settle = ()=>new Promise(done=>setTimeout(done));
async function setup() {
  globalThis.fetch = ()=>Promise.resolve({ok:true,arrayBuffer:()=>Promise.resolve()});
  globalThis.window = {AudioContext:Context};
  const game = {watch() {}, sound:true, phase:'playing'}, audio = sounds(game);
  audio.unlock();
  await settle();
  const context = Context.instances.at(-1);
  // `seconds` of play in frames of a tenth of a second.
  const sing = (seconds,{loud=.6,side=0,racing=false,danger=false}={})=>{
    for (let i=0; i<seconds*10; i++) { audio.chorus(loud,side,.1,racing,danger); context.advance(.1); }
  };
  const playing = ()=>context.nodes.filter(n=>n.source && !n.ended && n.connected).length;
  const levels = ()=>context.nodes.flatMap(n=>n.gain.events.filter(([kind,,,after])=>kind==='target' && after===.5).map(([,value])=>value));
  return {audio,game,context,sing,playing,levels};
}

test('phrases last about a quarter of a minute, in the range of a real song, and repeat with small changes', () => {
  for (const phrase of phrases) {
    assert.ok(length(phrase)>10 && length(phrase)<20);
    for (const [,notes,long,next] of phrase) {
      assert.ok(next>=long && long>=.7 && long<=3);
      // Humpbacks sing from about 30 to 4,000 Hz. A phone plays little below 100.
      for (const note of notes) assert.ok(hz(note)>=100 && hz(note)<=1000);
    }
  }
  // Every note belongs to D minor, as the music does, in the repeats too.
  for (let n=0; n<phrases.length*repeats; n++) {
    for (const [,notes] of phraseOf(n)) for (const note of notes) assert.ok([0,2,4,5,7,9,10].includes(note%12), `${note} in phrase ${n}`);
  }
  for (let n=0; n<phrases.length*repeats; n+=repeats) {
    const [first,second] = [phraseOf(n),phraseOf(n+1)];
    assert.deepEqual(first.map(([kind])=>kind),second.map(([kind])=>kind));
    assert.notDeepEqual(first,second);
    assert.notDeepEqual(first,phraseOf(n+repeats));
  }
});

test('it sings one phrase at a time, quieter with distance and in a race, and leaves nothing behind', async () => {
  const {audio,context,sing,playing,levels} = await setup();
  sing(3);
  assert.ok(playing());
  assert.ok(levels().every(v=>v<=level*.6+1e-9));
  sing(2,{loud:.3});
  assert.ok(Math.abs(levels().at(-1)-level*.3)<1e-9);
  sing(2,{racing:true});
  assert.ok(Math.abs(levels().at(-1)-level*.3)<1e-9);
  sing(60);
  assert.ok(context.nodes.filter(n=>n.source && !n.ended).length<60);
  sing(3,{loud:0});
  context.advance(6);
  assert.equal(playing(),0);
  audio.mute();
  context.advance(1);
  assert.equal(context.active,2);
});

test('it stops at once for a danger, low oxygen, a pause and the sound setting, and waits before it starts again', async () => {
  for (const stop of ['danger','warning','pause','sound']) {
    const {audio,game,context,sing,playing} = await setup();
    sing(4);
    assert.ok(playing(),stop);
    if (stop==='danger') sing(1,{danger:true});
    if (stop==='warning') { game.warning = 'low'; sing(1); }
    if (stop==='pause') { game.phase = 'paused'; audio.mute(); sing(1); }
    if (stop==='sound') { game.sound = false; audio.mute(); sing(1); }
    assert.equal(playing(),0,stop);
    sing(20,{danger:stop==='danger'});
    assert.equal(playing(),0,stop);
    Object.assign(game,{warning:'',phase:'playing',sound:true});
    if (stop!=='danger' && stop!=='warning') continue;
    sing(1);
    assert.equal(playing(),0,stop);
    sing(2);
    assert.ok(playing(),stop);
    context.advance(1);
  }
});

test('one humpback is enough, so the call from nowhere waits for the song to end', async () => {
  const {audio,context,sing} = await setup();
  // The song is made of tones, and everything else plays a recording.
  const calls = ()=>context.nodes.filter(n=>n.source && 'buffer' in n).length;
  audio.update(15,0,.1,true);
  sing(5);
  const before = calls();
  for (let i=0; i<300; i++) { audio.chorus(.6,0,.1,false,false); audio.update(15,0,.1,true); context.advance(.1); }
  assert.equal(calls(),before);
});

test('the third whale’s own song starts at once beside the turtle, is low, and stops the far one', async () => {
  for (const [,notes,long,next] of beside) for (const note of notes) assert.ok(next>=long && hz(note)>=100 && hz(note)<360 && [0,2,4,5,7,9,10].includes(note%12));
  assert.ok(length(beside)<plans.escort.sings[1]-plans.escort.sings[0]);
  const {audio,game,context,playing} = await setup();
  const sing = (seconds,close,danger=false)=>{ for (let i=0; i<seconds*10; i++) { audio.chorus(1,0,.1,false,danger,close); context.advance(.1); } };
  sing(4,false);
  assert.ok(playing());
  const before = context.nodes.length;
  sing(.2,true);
  assert.ok(context.nodes.length>before);
  sing(1.8,true);
  const low = playing();
  assert.ok(low>0 && low<=beside.length*7,`${low}`);
  sing(1,true,true);
  assert.equal(playing(),0);
  game.phase = 'paused';
});
