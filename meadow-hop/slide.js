// Six metres past the bend gives a clear view of the fall on approach.
export function nextTree(previous, speed) {
  if (!previous) return 198;
  const min = Math.ceil(30*speed/96);
  const max = Math.floor(50*speed/96);
  return previous + 96*(min + Math.floor(Math.random()*(max-min+1)));
}

export function separateDeer(row, tree) {
  while (Math.abs(row-tree) < 80) row += 96;
  return row;
}

const recoveryTime = .32;
export function createSlide() {
  let remaining = 0;
  let age = 0;
  return {
    get active() { return remaining > 0; },
    get age() { return age; },
    get recovery() { return Math.max(0,1-remaining/recoveryTime); },
    get blend() { return Math.min(1, age/.15, 1-this.recovery); },
    get cameraBlend() { return Math.min(1, age/.38, remaining/.38); },
    get grounded() { return remaining > .26 && age >= .17; },
    start() {
      if (remaining) return;
      remaining = 1.08;
      age = 0;
    },
    advance(dt, secondsToTree) {
      if (!remaining) return;
      age += dt;
      remaining = Math.max(0, remaining-dt);
      // Keep an early slide low until the ears have cleared the trunk.
      if (remaining >= recoveryTime-dt && secondsToTree <= 1.55 && secondsToTree > -.19) {
        remaining = Math.max(.38,remaining);
      }
    },
    reset() { remaining = 0; }
  };
}

// A kicked mushroom can no longer collide, even if the rabbit changes lanes.
export function slideImpact(kind, sliding) {
  if (kind === 'rock') return sliding ? 'recoil' : 'flip';
  if (!sliding) return 'hit';
  if (kind === 'mushroom') return 'kick';
  if (kind === 'hedgehog') return 'flip';
  return 'hit';
}

// Spin around the cap, land on the verge and bounce once.
export function mushroomFlight(lane, side, t) {
  const flight = Math.min(1,t/.62);
  const bounce = Math.min(1,Math.max(0,(t-.62)/.22));
  const spin = flight + .08*bounce*(1-bounce);
  const angle = -side*2*Math.PI*spin;
  const center = lane + (side*4.85-lane)*flight + side*.34*bounce;
  return {
    angle, center,
    x: center+.55*Math.sin(angle),
    y: .55*(1-Math.cos(angle))+6.4*flight*(1-flight)+.76*bounce*(1-bounce)
  };
}
