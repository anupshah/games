const sessionKey = 'turtleTideSessionStart';
const pausedAtKey = 'turtleTideSessionPausedAt';
const pausedMsKey = 'turtleTideSessionPausedMs';
const sessionLength = 10 * 60_000;
const breakLength = 60_000;

function readTime(storage, key) {
  const value = storage.getItem(key);
  if (value === null) return null;
  const time = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(time)) throw new Error(`Invalid ${key}`);
  return time;
}

export function createSession({ now = Date.now, storage } = {}) {
  let started = null;
  let pausedAt = null;
  let pausedMs = 0;
  let available = true;
  function read() {
    try {
      storage = storage === undefined ? globalThis.sessionStorage : storage;
      started = readTime(storage, sessionKey);
      pausedAt = readTime(storage, pausedAtKey);
      pausedMs = readTime(storage, pausedMsKey) ?? 0;
    } catch {
      available = false;
    }
  }
  read();

  function statusAt(time) {
    const adjustedStart = started + pausedMs;
    const deadline = adjustedStart + sessionLength;
    if (available) {
      available = Number.isSafeInteger(time) && time >= 0 &&
        Number.isSafeInteger(deadline + breakLength) &&
        (started !== null ? adjustedStart <= time : pausedAt === null && pausedMs === 0) &&
        (pausedAt === null || (pausedAt >= adjustedStart && pausedAt <= time && pausedAt < deadline));
    }

    if (!available) {
      return { remaining: 0, breakRemaining: 0, expired: false, breakComplete: false, available };
    }
    const timeLeft = started === null ? sessionLength : deadline - (pausedAt ?? time);
    const expired = timeLeft <= 0;
    return {
      remaining: Math.max(0, timeLeft),
      breakRemaining: expired ? Math.max(0, timeLeft + breakLength) : 0,
      expired,
      breakComplete: timeLeft <= -breakLength,
      available
    };
  }

  function save(update) {
    try {
      update();
      return true;
    } catch {
      available = false;
      return false;
    }
  }

  function start(afterBreak = false) {
    const time = now();
    const current = statusAt(time);
    if (!current.available || (afterBreak ? !current.breakComplete : current.expired)) return false;
    if (started === null || afterBreak) {
      return save(() => {
        storage.removeItem(pausedAtKey);
        storage.setItem(pausedMsKey, '0');
        storage.setItem(sessionKey, String(time));
        started = time;
        pausedAt = null;
        pausedMs = 0;
      });
    }
    if (pausedAt === null) return true;

    return save(() => {
      const nextPausedMs = pausedMs + (time - pausedAt);
      // Clear the pause first so a partial write cannot credit the same pause twice.
      storage.removeItem(pausedAtKey);
      storage.setItem(pausedMsKey, String(nextPausedMs));
      pausedAt = null;
      pausedMs = nextPausedMs;
    });
  }

  function pause() {
    const time = now();
    const current = statusAt(time);
    if (!current.available || current.expired || started === null) return false;
    if (pausedAt !== null) return true;
    return save(() => {
      storage.setItem(pausedAtKey, String(time));
      pausedAt = time;
    });
  }

  return { duration: sessionLength, status: () => statusAt(now()), start, pause, read };
}
