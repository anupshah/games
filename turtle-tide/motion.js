import { clamp, sandDepth, smooth } from './swim.js';

export const strokeSeconds = 2.5;

// Stagger the reversals so the shoulder traces an oval. The blade is
// already turning edge-on while the shoulder finishes sweeping back.
function elevationAt(phase) {
  phase -= Math.floor(phase);
  return .035 + .185*smooth(0,.145,phase) - .52*smooth(.145,.41,phase)
    + .335*smooth(.41,.70,phase);
}

export function motion({heading, turn, pitch, depth, z}, phase, greeting, time) {
  phase -= Math.floor(phase);
  const elevation = elevationAt(phase);
  const delayed = elevationAt(phase-.07);
  const sweep = .1 + .26*smooth(0,.20,phase) - .72*smooth(.20,.48,phase)
    + .46*smooth(.48,.76,phase);
  const twist = -.07 - .15*smooth(.08,.32,phase) + .42*smooth(.32,.56,phase)
    - .27*smooth(.56,.76,phase);
  const lift = smooth(.9,0,depth);
  const climb = clamp(pitch/.425,-1,1)*(1-lift);
  const room = smooth(.76,1.21,sandDepth(-z-1)-depth);
  const effort = (1+.24*Math.max(0,climb))*(1-.52*greeting)*(1-.87*lift)*(.7+.3*room);
  // The head and rudders take the filtered steering signal immediately.
  // Ease the heavier shell in behind them, including on reversal.
  const bank = turn*(.28+.72*Math.abs(turn));
  const heave = (.035-delayed)*effort;
  const glance = Math.sin(time*1.55);
  return {
    yaw: -heading + greeting*2.48,
    pitch: pitch + .055*heave + .045*greeting,
    roll: -.32*bank,
    bob: .055*heave + .014*greeting*Math.sin(phase*2*Math.PI),
    headYaw: -.28*turn + greeting*(.43+.19*glance),
    headPitch: .08 + .27*lift + .15*climb + .072*heave,
    headRoll: greeting*.105*glance,
    sweep: .1 + effort*(sweep-.1),
    elevation: .035 + effort*(elevation-.035) + .16*climb,
    twist: -.07 + effort*(twist+.07),
    // Tip offset in metres, converted to mesh units at the shoulder.
    flex: .28*effort*(delayed-elevation),
    rudder: -.13 - pitch - .16*heave,
    steer: turn*(1-.55*lift),
  };
}
