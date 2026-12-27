import { pace } from '../rides/race.js';
import { bottom, clamp, sandDepth, smooth } from './swim.js';

export const strokeSeconds = 2.5;
export const gliding = .76; // The flippers hold still from this point in a stroke.
const rested = {tired:0,perk:0,look:0,side:1};
const alone = {nuzzle:0,toward:0,side:1,wave:0,flipper:1,gaze:0};

// Stagger the reversals so the shoulder traces an oval. The blade is
// already turning edge-on while the shoulder finishes sweeping back.
function elevationAt(phase) {
  phase -= Math.floor(phase);
  return .035 + .185*smooth(0,.145,phase) - .52*smooth(.145,.41,phase)
    + .335*smooth(.41,.70,phase);
}

// A front flipper with a bag on it sweeps a little less, by `hold` from 0 to 1. It keeps the same rhythm, so it
// goes smoothly back to its usual sweep as `hold` goes back to 0.
export function held({twist,sweep,elevation},hold) {
  const less = 1-.6*hold;
  return {twist:-.07+(twist+.07)*less, sweep:.1+(sweep-.1)*less-.12*hold, elevation:.035+(elevation-.035)*less-.05*hold};
}

export function motion({heading, turn, pitch, depth, x, z}, phase, greeting, time, {tired,perk,look,side,rush=0} = rested, friend = alone) {
  phase -= Math.floor(phase);
  // Rubbing its head on a diver's hand, slowly from side to side, and calm flippers. `friend`
  // is a Meeting, and `toward` is which way the hand is. It may wave on the other side.
  const {nuzzle,toward,wave,flipper,gaze} = friend, rub = Math.sin(time*2.7), still = 1-.75*nuzzle;
  const elevation = elevationAt(phase);
  const delayed = elevationAt(phase-.07);
  const sweep = .1 + .26*smooth(0,.20,phase) - .72*smooth(.20,.48,phase)
    + .46*smooth(.48,.76,phase);
  const twist = -.07 - .15*smooth(.08,.32,phase) + .42*smooth(.32,.56,phase)
    - .27*smooth(.56,.76,phase);
  const lift = smooth(.9,0,depth);
  const climb = clamp(pitch/.425,-1,1)*(1-lift);
  const room = smooth(.76,1.21,Math.min(sandDepth(-z-1),bottom(x,z))-depth);
  // Leave the way it floats and breathes at the surface alone.
  const under = smooth(1,1.4,depth), droop = tired*(1-perk)*under, lively = perk*under;
  const effort = (1+.24*Math.max(0,climb))*(1-.52*greeting)*(1-.87*lift)*(.7+.3*room)
    *(1-.34*droop+.16*lively)*still;
  // The flippers reach further in a race, both ways and up and down.
  const reach = effort*(1+(pace.wider-1)*rush*under);
  // The head and rudders take the filtered steering signal immediately.
  // Ease the heavier shell in behind them, including on reversal.
  const bank = turn*(.28+.72*Math.abs(turn));
  const heave = (.035-delayed)*effort;
  const glance = Math.sin(time*1.55);
  return {
    yaw: -heading + greeting*2.48 - side*.7*look,
    pitch: pitch + .055*heave + .045*greeting,
    roll: -.32*bank - .16*nuzzle*(friend.side+.5*rub) + .12*wave*flipper,
    bob: .055*heave + .014*greeting*Math.sin(phase*2*Math.PI),
    headYaw: -.28*turn*(1-look) + greeting*(.43+.19*glance) - side*2.4*look
      - nuzzle*(toward+friend.side*(.5+.3*rub)) - wave*gaze,
    headPitch: .08 + .27*lift + .15*climb + .072*heave - .18*droop*(1-look) + .2*lively - .45*look + .13*greeting + nuzzle*(.16+.1*Math.sin(time*2.7+1.2)) + .12*wave,
    // Look back over the shell rather than through it.
    headLift: -.025*droop*(1-look) + .045*lively + .15*look,
    headOut: side*.13*look,
    headRoll: greeting*.105*glance - side*.05*look - nuzzle*friend.side*(.42+.16*rub),
    // Tired flippers trail back and hang a little lower between strokes.
    sweep: .1 + reach*(sweep-.1) - .26*droop,
    elevation: .035 + reach*(elevation-.035) + .16*climb - .1*droop,
    twist: -.07 + effort*(twist+.07),
    // Tip offset in metres, converted to mesh units at the shoulder.
    flex: .28*effort*(delayed-elevation),
    rudder: -.13 - pitch - .16*heave,
    steer: turn*(1-.55*lift),
    // A flipper lifted and waved, from 0 to 1, and how far through the wave it is.
    wave, waved: wave*Math.sin(time*7.4),
  };
}
