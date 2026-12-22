import { capacity } from './air.js';
import { asking } from './effort.js';
import { plenty, short } from './energy.js';
import { alarm, throb } from './heartbeat.js';
import { lasts } from './race.js';

const element = id=>document.getElementById(id);
const ordinal = n=>n+({1:'st',2:'nd',3:'rd'}[n] ?? 'th');
const format = seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');

export function bindHUD(game,study) {
  const menu = document.querySelector('main');
  const hud = document.querySelector('aside');
  const title = document.querySelector('h1');
  const result = element('result');
  const play = element('play');
  const finish = element('finish');
  const nearly = element('nearly');
  const goals = element('goals');
  const controls = element('controls');
  const info = element('info');
  const score = element('score');
  const caught = document.querySelector('.catch');
  const cues = element('cue');
  const notice = element('notice');
  // Screens without a message show the goals and controls instead.
  const screens = {
    ready:['Turtle Tide','Swim'],
    paused:['Paused','Keep swimming'],
    finished:['Lovely dive!','Dive again','Thank you for swimming with the turtle. Come back any time!'],
    over:['Out of oxygen','Dive again','Good swim! When your oxygen runs low, swim up and stay for one big breath.'],
    met:{
      shark:['Oops, a shark!','Dive again','You bumped into each other, but you’re both fine. Next time, swim deeper or pass behind its tail.'],
      whale:['Oops, a whale!','Dive again','You bumped into a gentle giant, but you’re both fine. Next time, swim around its tail or underneath.'],
      dolphin:['Oops, a dolphin!','Dive again','You bumped into each other, but you’re both fine. Next time, let the dolphins pass or duck underneath.'],
      jellyfish:['Oops, a jellyfish!','Dive again','Its tentacles sting, so your turtle swam off for a rest. Next time, steer all the way around them.']
    },
    break:['Time for a break','',''],
    rested:['Ready to swim?','Swim'],
    error:['Clock unavailable','','Allow tab storage and reload to play.']
  };
  // Low oxygen, by how the player is steering. An arrow up would make a finger go
  // up too, which dives, so a drag is shown its own way instead.
  const warnings = {up:'Swim up for air',urgent:'Go up now!'}, arrows = {up:'↑ ',urgent:'↑↑ '};
  const moves = {
    drag:'<svg viewBox="0 0 24 34" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M12 14v16m-7-7 7 7 7-7"/></svg> Drag down',
    tilt:'<svg viewBox="0 0 44 32" aria-hidden="true"><path d="M3 28 12 9h15l-8 19z"/><path d="M27 3q15 3 9 21m-7-6 7 6 5-8"/></svg> Tilt towards you'
  };
  // Why tilting isn't on, for a player who asked for it.
  const reasons = {
    insecure:'Tilting needs an address that starts with https. Drag to steer instead.',
    none:'This device can’t feel tilting. Drag to steer instead.',
    refused:'Tilting isn’t allowed here. Drag to steer instead.'
  };
  const rest = seconds=>'Rest your flippers. Swim again in '+format(seconds);
  let target = 0, pop;
  element('look').hidden = !study;
  element('pause').hidden = study;
  element('energy').hidden = study;
  document.querySelector('.audio').hidden = study;

  for (const [name,label] of [['music','Music'],['sound','Sound']]) game.watch(name,on=>{
    element(name).setAttribute('aria-pressed',on);
    element(name).textContent = label+(on ? ' on' : ' off');
  });
  const way = element('way'), untilted = element('untilted');
  function explain() {
    way.textContent = !game.tilt ? 'Drag to steer. Up dives, down rises.'
      : 'Tilt to steer. Away dives, towards you rises.\nHold it how you like, then '+(game.phase==='paused' ? 'carry on.' : 'swim.');
  }
  game.watch('tilt',on=>{
    element('tilt').setAttribute('aria-pressed',on);
    element('tilting').textContent = on ? 'on' : 'off';
    explain();
  });
  game.watch('untilted',why=>{
    untilted.textContent = reasons[why] ?? '';
    untilted.hidden = !why;
  });
  game.watch('phase',phase=>{
    explain();
    if (phase==='countdown') target = game.best;
    menu.dataset.phase = phase;
    menu.hidden = !screens[phase];
    hud.hidden = !menu.hidden;
    if (menu.hidden) return;
    cues.replaceChildren();
    element('news').textContent = ''; // Or it's read out again after a pause.
    const [heading,action,message] = screens[phase][game.reason] ?? screens[phase];
    title.textContent = heading;
    play.hidden = !action;
    play.firstChild.textContent = action+' ';
    finish.hidden = phase!=='paused';
    const {next} = game;
    nearly.hidden = phase!=='paused' || !next;
    nearly.textContent = nearly.hidden ? '' : next.more+' more fish for '+
      (next.place===1 ? 'a new best!' : 'your '+ordinal(next.place)+' best dive!');
    goals.hidden = controls.hidden = message!==undefined;
    info.hidden = message===undefined;
    info.textContent = phase==='break' ? rest(game.seconds) : message ?? '';
    result.textContent = phase==='error' ? '' : [
      game.score && game.score+' fish',
      !['paused','rested'].includes(phase) && game.place>1 && ordinal(game.place)+' best dive',
      game.score>target && phase!=='paused' ? 'New best!' : game.best && 'Best '+game.best
    ].filter(Boolean).join('   ·   ');
    result.hidden = !result.textContent;
    if (action && [document.body,element('pause'),finish].includes(document.activeElement)) play.focus({preventScroll:true});
  });
  game.watch('score',value=>{
    const award = value>Number(score.value);
    score.value = value;
    if (!award) return;
    pop?.cancel();
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    pop = caught.animate([
      {borderColor:'#ffd34f',boxShadow:'0 0 0 4px #ffd34f, 0 0 22px 6px #ffd34fb3',
        scale:still ? 1 : 1.24,rotate:still ? '0deg' : '-5deg'},
      {scale:still ? 1 : .96,rotate:still ? '0deg' : '2deg',offset:.55},
      {}
    ],{duration:480,easing:'ease-out'});
  });
  game.watch('air',value=>{
    element('air').value = Math.ceil(value)+'s';
    element('fill').style.transform = 'scaleX('+value/capacity+')';
  });
  game.watch('energy',value=>{
    const shown = Math.round(value*100);
    element('power').value = shown;
    element('energy').setAttribute('aria-valuenow',shown);
    element('energy').dataset.level = shown>=plenty ? 'good' : shown>=short ? 'fair' : 'low';
    element('charge').style.transform = 'scaleX('+value+')';
  });
  // The seconds left are said only at the start, for players who can't see them.
  game.watch('racing',state=>{
    hud.dataset.racing = state;
    element('race').hidden = state!=='on';
    element('news').textContent = state==='on' ? 'Go! '+lasts+' seconds to catch as many fish as you can.' : '';
  });
  game.watch('race',seconds=>{
    element('left').value = seconds;
    element('race').dataset.last = seconds<=5 ? seconds : '';
    element('drain').style.transform = 'scaleX('+seconds/lasts+')';
  });
  function warnOf(value) {
    hud.dataset.warning = value;
    const move = value && moves[game.steering];
    notice.textContent = value && (game.steering==='drag' ? '' : arrows[value])+warnings[value];
    if (!move) return;
    const show = document.createElement('small');
    show.innerHTML = move;
    show.dataset.way = game.steering;
    notice.append(show);
  }
  game.watch('warning',warnOf);
  game.watch('steering',()=>{ if (game.warning) warnOf(game.warning); });
  game.watch('hint',text=>{ element('hint').textContent = text; });
  game.watch('hinting',from=>{ element('hint').dataset.from = from; });
  game.watch('asking',on=>{ element('speech').textContent = on ? asking.words : ''; });
  game.watch('breathing',breathing=>{
    if (breathing) notice.textContent = 'Taking a breath';
    else if (!game.warning) notice.textContent = '';
  });
  // Each cue stays until the next one replaces it, so a slow frame never
  // leaves the countdown blank.
  game.watch('cue',cue=>{
    cues.querySelector('.leaving')?.remove();
    const last = cues.lastElementChild;
    last?.classList.add('leaving');
    last?.setAttribute('aria-hidden',true);
    if (!cue) return;
    const beat = document.createElement('div');
    beat.className = 'beat';
    beat.dataset.cue = cue;
    beat.innerHTML = '<b>'+cue+'</b>'+'<i></i>'.repeat(6);
    cues.append(beat);
  });
  game.watch('seconds',seconds=>{
    if (game.phase==='break') info.textContent = rest(seconds);
    element('clock').textContent = study ? 'Study' : format(seconds);
  });

  // Call on each frame while air is low.
  return left=>{
    notice.style.setProperty('--alarm',alarm(left).toFixed(3));
    notice.style.setProperty('--throb',throb(left).toFixed(3));
  };
}
