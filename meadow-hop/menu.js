const scoresKey = 'meadowHopHighScores';
const limit = 10;

function readScores() {
  try {
    const saved = JSON.parse(localStorage.getItem(scoresKey));
    if (Array.isArray(saved)) {
      return saved.filter(score => Number.isSafeInteger(score) && score > 0)
        .sort((a, b) => b - a).slice(0, limit);
    }
  } catch {
    // The leaderboard remains available in memory.
  }
  return null;
}

const carrots = score => `${score} carrot${score === 1 ? '' : 's'}`;

export function createMenu({ onOpen, onResume, onNewRun, unlockAudio }) {
  const dialog = document.querySelector('#game-menu');
  const select = selector => dialog.querySelector(selector);
  const trigger = document.querySelector('#menu');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const title = select('#menu-title');
  const options = select('#menu-options');
  const leaderboard = select('#menu-scores');
  const resume = select('#menu-resume');
  const newRun = select('#new-run');
  const viewScores = select('#view-scores');
  const back = select('#back-to-menu');
  const share = select('#share-scores');
  const shareStatus = select('#share-status');
  const shareText = select('#share-text');
  let scores = readScores() ?? [];
  let savedLocally = true;
  let entrance;
  let closing = false;

  function refreshScores() {
    if (savedLocally) scores = readScores() ?? scores;
  }

  function renderScores() {
    select('#empty-scores').hidden = scores.length > 0;
    share.hidden = scores.length === 0;
    select('#score-list').replaceChildren(...scores.map(score => {
      const row = document.createElement('li');
      row.textContent = carrots(score);
      return row;
    }));
  }

  function showOptions() {
    leaderboard.hidden = true;
    options.hidden = false;
    title.textContent = 'Game menu';
    shareStatus.textContent = '';
    shareText.hidden = true;
  }

  // Move the whole card from the gear, with a small rebound as it lands.
  function flyoutFrames() {
    const gear = trigger.getBoundingClientRect();
    const panel = dialog.getBoundingClientRect();
    const dx = gear.left + gear.width / 2 - (panel.left + panel.width / 2);
    const dy = gear.top + gear.height / 2 - (panel.top + panel.height / 2);
    const small = gear.width / panel.width;
    const pose = (x, y, scale, tilt, twist) =>
      `translate(${x}px, ${y}px) scale(${scale}) perspective(800px) rotateX(${tilt}deg) rotateZ(${twist}deg)`;

    return [
      {
        transform: pose(dx, dy, small, -58, -16),
        opacity: 0,
        easing: 'cubic-bezier(.24, .66, .36, 1)'
      },
      { offset: .16, opacity: 1 },
      {
        offset: .68,
        transform: pose(0, 4, 1.035, 4, 1.5),
        easing: 'ease-in-out'
      },
      { transform: pose(0, 0, 1, 0, 0), opacity: 1 }
    ];
  }

  trigger.onclick = () => {
    onOpen();
    if (trigger.disabled) return;
    showOptions();
    dialog.showModal();
    if (reducedMotion.matches) return;

    entrance = dialog.animate(flyoutFrames(), {
      duration: 380, fill: 'both'
    });
  };

  async function closeMenu(afterClose) {
    if (closing) return;
    closing = true;
    if (afterClose) unlockAudio();
    if (entrance?.currentTime > 0 && !reducedMotion.matches) {
      // Reverse from the current frame so a quick dismissal stays continuous.
      if (entrance.playState === 'finished') entrance.effect.setKeyframes(flyoutFrames());
      dialog.classList.add('is-closing');
      entrance.updatePlaybackRate(-1.5);
      entrance.play();
      await entrance.finished.catch(() => {});
    }
    dialog.close();
    dialog.classList.remove('is-closing');
    entrance?.cancel();
    entrance = null;
    closing = false;
    afterClose?.();
  }

  function dismiss(event) {
    event.preventDefault();
    closeMenu();
  }

  select('form').onsubmit = dismiss;
  dialog.oncancel = dismiss;
  viewScores.onclick = () => {
    refreshScores();
    renderScores();
    title.textContent = 'High scores';
    options.hidden = true;
    leaderboard.hidden = false;
    (share.hidden ? back : share).focus();
  };
  back.onclick = () => {
    showOptions();
    viewScores.focus();
  };
  resume.onclick = () => closeMenu(onResume);
  newRun.onclick = () => closeMenu(onNewRun);
  share.onclick = async () => {
    const topScores = scores.map((score, index) => `${index + 1}. ${carrots(score)}`).join('\n');
    const text = `I just played Meadow Hop and these are my top scores!\n\n${topScores}\n\nGive it a go:\n${window.location.href}`;
    shareStatus.textContent = '';
    shareText.hidden = true;
    try {
      if (navigator.share && (!navigator.canShare || navigator.canShare({ text }))) {
        await navigator.share({ text });
        return;
      }
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(text);
      shareStatus.textContent = 'High scores copied!';
    } catch {
      shareStatus.textContent = 'Copy the selected high scores to share them.';
      shareText.value = text;
      shareText.hidden = false;
      if (dialog.open && !leaderboard.hidden) {
        shareText.focus();
        shareText.select();
      }
    }
  };

  return {
    get open() { return dialog.open; },
    enable() { trigger.disabled = false; },
    update(state, breakComplete) {
      resume.hidden = state !== 'paused' && !breakComplete;
      newRun.hidden = !['ready', 'paused', 'over'].includes(state);
      newRun.textContent = state === 'ready' ? 'Start game' : 'Start new run';
    },
    record(score) {
      if (score <= 0) return false;
      refreshScores();
      const rank = scores.findIndex(saved => saved < score);
      const index = rank === -1 ? scores.length : rank;
      if (index >= limit) return false;
      scores.splice(index, 0, score);
      scores.length = Math.min(scores.length, limit);
      try {
        localStorage.setItem(scoresKey, JSON.stringify(scores));
        savedLocally = true;
      } catch {
        savedLocally = false;
      }
      if (dialog.open && !leaderboard.hidden) renderScores();
      return true;
    }
  };
}
