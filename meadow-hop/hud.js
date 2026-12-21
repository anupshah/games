import { restCue } from './state.js';

export function bindHud(state, menu) {
  const $ = selector => document.querySelector(selector);
  const main = $('main');
  const play = $('#play');
  const newRun = $('#new-run');
  let replayTimer;
  const pause = $('#pause');
  const result = main.querySelector('section');
  const heading = result.querySelector('h2');
  const message = result.querySelector('p');
  const announcer = $('#announcer');
  const countdown = $('#countdown');
  heading.tabIndex = -1;

  for (const button of [play, newRun]) {
    button.addEventListener('keydown', event => {
      // A held jump can start repeating on the newly focused button.
      if (event.repeat && (event.key === ' ' || event.key === 'Enter')) event.preventDefault();
    });
  }

  const boost = $('#boost');
  const tip = $('#boost-tip');
  const timer = $('#boost-time');
  function showBoost() {
    const seconds = state.boost;
    boost.hidden = !(seconds || state.windup) || state.phase !== 'playing';
    tip.hidden = !state.windup;
    timer.textContent = state.windup ? String(state.windup) : 'Gold · ' + seconds + 's';
    boost.classList.toggle('urgent', seconds > 0 && seconds <= 5);
  }
  state.watch('windup', count => {
    showBoost();
    if (count === 3) announcer.textContent = 'Golden carrot! Double speed starts in three seconds. Grab carrot bunches!';
  });
  state.watch('boost', seconds => {
    showBoost();
    if (seconds === 30) announcer.textContent = 'Double speed! Collect bunches for 30 seconds.';
    if (seconds === 5) announcer.textContent = 'Five seconds of gold left!';
    if (!seconds && state.phase === 'playing') announcer.textContent = 'Golden carrot boost finished.';
  });
  state.watch('phase', showBoost);
  state.watch('score', score => { $('#score').textContent = score; });
  const energy = $('#energy');
  state.watch('energy', value => {
    energy.value = value;
    energy.classList.toggle('critical', value <= 10);
    energy.classList.toggle('low', value <= 25);
    energy.classList.toggle('tired', value < 50);
  });
  state.watch('sick', sick => energy.classList.toggle('sick', sick));
  state.watch('seconds', seconds => {
    $('#clock').textContent = [Math.floor(seconds / 60), seconds % 60]
      .map(n => String(n).padStart(2, '0')).join(':');
  });
  state.watch('cue', text => {
    countdown.hidden = !text;
    countdown.classList.toggle('hint', text === 'Slide!' || text === '🥕 More carrots!');
    countdown.classList.toggle('rest', text === restCue);
    if (!text) return;
    const digit = document.createElement('span');
    digit.textContent = text === 'Slide!' ? '↓ Slide!' : text;
    if (text === 'Go!') digit.className = 'go';
    countdown.replaceChildren(digit);
  });
  function enableReplay() {
    play.disabled = newRun.disabled = false;
    if (!menu.open && document.activeElement === heading) play.focus({ preventScroll: true });
  }
  state.watch('recovering', recovering => {
    if (!recovering && state.phase === 'over') enableReplay();
  });
  state.watch('phase', phase => {
    clearTimeout(replayTimer);
    play.disabled = newRun.disabled = phase === 'over';
    if (phase === 'error') {
      window.showGameError('The break timer needs session storage. Check your browser settings and try again.');
      return;
    }
    const ready = phase === 'ready';
    const paused = phase === 'paused';
    const resting = phase === 'break' || phase === 'rested';
    const over = phase === 'over';
    main.hidden = !ready && !over && !resting;
    $('h1').hidden = $('.controls').hidden = !ready;
    result.hidden = !over && !resting;
    $('#clock-label').textContent = resting ? 'Break left' : 'Break in';
    pause.hidden = !paused && phase !== 'playing';
    pause.classList.toggle('is-paused', paused);
    pause.querySelector('span').textContent = paused ? 'Resume' : 'Pause';
    pause.setAttribute('aria-label', paused ? 'Resume game' : 'Pause game');
    menu.update(phase, phase === 'rested');
    play.hidden = phase === 'break';
    play.textContent = ready ? 'Play' : over ? 'Play Again' : 'Resume';
    announcer.textContent = '';
    if (phase === 'playing') $('canvas').focus({ preventScroll: true });
    if (!over && !resting) return;

    heading.textContent = over ? 'Nice run!' : 'Break Time!';
    if (over) {
      const carrots = state.score + (state.score === 1 ? ' carrot' : ' carrots');
      message.textContent = 'You collected ' + carrots + '!' + (state.highScore ? ' Top 10 score!' : '');
    } else {
      message.textContent = phase === 'rested' ? 'Ready to hop again?' : 'Time to stretch!';
    }
    announcer.textContent = (phase === 'rested' ? 'Break complete.' : heading.textContent)
      + ' ' + message.textContent;
    if (over) {
      if (!menu.open) heading.focus({ preventScroll: true });
      if (!state.recovering) replayTimer = setTimeout(enableReplay, 1000);
      return;
    }
    if (menu.open || (phase === 'rested' && document.activeElement !== heading)) return;
    (phase === 'break' ? heading : play).focus({ preventScroll: true });
  });
}
