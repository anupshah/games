// Whether it's a night dive: 0 by day and 1 after dark. Everything that's drawn uses this one number.
export const night = {value:0};

// The pictures in the book and the map stay as they are by day.
export function byDay(draw) {
  const was = night.value;
  night.value = 0;
  try { return draw(); } finally { night.value = was; }
}

// The colours after dark of whatever isn't made with `solid` in water.js, and of foam that is.
export const afterDark = `
  vec3 dusky(vec3 day) { return mix(day,day*vec3(.20,.35,.50),night); }
  // Tiny living things light up blue where the water is stirred, so foam glows.
  vec3 stirred(vec3 foam) { return mix(foam,foam*foam*vec3(.16,.60,.80),night); }
`;
export const nightfall = 'uniform float night;'+afterDark;
