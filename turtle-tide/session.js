// The ten minutes of play and the minute's break after them. Times are in milliseconds.
const sessionLength = 10 * 60_000;
const breakLength = 60_000;
export const away = 10 * 60_000; // After a rest this long, the next session starts afresh.

// Kept for the whole browser, so that closing the page doesn't skip the break. The second is for when the first is full.
const everywhere = [()=>globalThis.localStorage, ()=>globalThis.sessionStorage];
// Links for trying things keep their own time, in their own tab and under their own name.
export const thisTab = [()=>globalThis.sessionStorage];

function parse(text) {
  try {
    const {used,at,running} = JSON.parse(text);
    if (Number.isSafeInteger(used) && used>=0 && Number.isSafeInteger(at) && at>=0) return {used,at,running:running===true};
  } catch { /* It's damaged, so it doesn't count. */ }
}

// `places` are the storages to use, best first. Without any that work, the time is only kept for this visit.
export function createSession({ now = Date.now, places = everywhere } = {}) {
  const key = places===thisTab ? 'turtleTideTrial' : 'turtleTideSession';
  // How much of the session had been used at a moment, and whether the clock has been running since. Once the
  // ten minutes are used, it runs on through the break.
  let used = 0, at = now(), running = false;

  // Bring it up to date.
  function settle() {
    const time = now();
    // Someone may have changed the device's clock.
    const passed = Math.max(0,time-at);
    if (running) used += passed;
    else if (passed>=away) used = 0;
    if (running || !used || time<at) at = time;
  }

  function save() {
    const value = JSON.stringify({used,at,running});
    let done = false;
    for (const place of places) {
      try {
        if (done) place().removeItem(key);
        else {
          place().setItem(key,value);
          done = true;
        }
      } catch {
        // An old time left here would be read before the new one.
        try { place().removeItem(key); } catch { /* It can't be used at all. */ }
      }
    }
  }

  // Another page may have moved it on. Never call this while the clock is running here.
  function read() {
    for (const place of places) {
      let saved;
      try { saved = parse(place().getItem(key)); } catch { /* Try the next. */ }
      if (!saved) continue;
      ({used,at,running} = saved);
      // The page closed without warning, so the time since wasn't spent playing.
      if (running && used<sessionLength) running = false;
      break;
    }
    settle();
  }
  read();
  // The break was over before the page opened. Save that, or the next read would bring it back.
  if (used>=sessionLength+breakLength) {
    used = 0;
    running = false;
    save();
  }

  function status() {
    settle();
    const left = sessionLength-used, expired = left<=0;
    return {
      remaining: Math.max(0, left),
      breakRemaining: expired ? Math.max(0, left+breakLength) : 0,
      expired,
      breakComplete: left<=-breakLength
    };
  }

  function start(afterBreak = false) {
    const current = status();
    if (afterBreak ? !current.breakComplete : current.expired) return false;
    if (afterBreak) used = 0;
    at = now();
    running = true;
    save();
    return true;
  }

  function pause() {
    if (status().expired) return false;
    running = false;
    save();
    return true;
  }

  // Note how far it has got, in case the page closes without warning.
  function touch() {
    settle();
    save();
  }

  return { duration: sessionLength, status, start, pause, read, touch };
}
