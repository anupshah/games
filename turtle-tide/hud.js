import { alarm, throb } from './heartbeat.js';

const element = id=>document.getElementById(id);
const format = seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');

export function bindHUD(game,study) {
  const menu = document.querySelector('main');
  const hud = document.querySelector('aside');
  const title = document.querySelector('h1');
  const result = element('result');
  const play = element('play');
  const controls = element('controls');
  const score = element('score');
  const notice = element('notice');
  const help = controls.textContent;
  const screens = {
    ready:['Turtle Tide','Swim',help],
    paused:['Paused','Resume',help],
    over:['Out of air','Dive again','Swim up and stay at the surface for a full breath.'],
    break:['Time for a break','',''],
    rested:['Ready to swim?','Swim',help],
    error:['Clock unavailable','','Allow tab storage and reload to play.']
  };
  element('look').hidden = !study;
  element('pause').hidden = study;
  document.querySelector('.audio').hidden = study;

  for (const [name,label] of [['music','Music'],['sound','Sound']]) game.watch(name,on=>{
    element(name).setAttribute('aria-pressed',on);
    element(name).textContent = label+(on ? ' on' : ' off');
  });
  game.watch('phase',phase=>{
    menu.dataset.phase = phase;
    menu.hidden = !screens[phase];
    hud.hidden = !menu.hidden;
    if (menu.hidden) return;
    const [heading,action,info] = screens[phase];
    title.textContent = heading;
    play.hidden = !action;
    play.firstChild.textContent = action+' ';
    controls.textContent = phase==='break' ? 'Swim again in '+format(game.seconds) : info;
    result.hidden = phase==='error' || (phase==='ready' && !game.best);
    result.textContent = (phase==='ready' ? '' : 'Fish '+score.value+'   ·   ')+'Best '+game.best;
  });
  game.watch('score',value=>score.value = value);
  game.watch('air',value=>{
    element('air').value = Math.ceil(value)+'s';
    element('fill').style.transform = 'scaleX('+value/30+')';
  });
  game.watch('warning',value=>{
    hud.dataset.warning = value;
    notice.textContent = {up:'↑ Swim up for air',urgent:'↑↑ Go up now!', '':''}[value];
  });
  game.watch('breathing',breathing=>{
    if (breathing) notice.textContent = 'Taking a breath';
    else if (!game.warning) notice.textContent = '';
  });
  game.watch('cue',cue=>element('cue').textContent = cue);
  game.watch('seconds',seconds=>{
    if (game.phase==='break') controls.textContent = 'Swim again in '+format(seconds);
    element('clock').textContent = study ? 'Study' : format(seconds);
  });

  // Call on each frame while air is low.
  return left=>{
    notice.style.setProperty('--alarm',alarm(left).toFixed(3));
    notice.style.setProperty('--throb',throb(left).toFixed(3));
  };
}
