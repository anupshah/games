import { asking } from '../turtle/effort.js';
import { plenty, short } from '../turtle/energy.js';
import { alarm, throb } from '../turtle/heartbeat.js';
import { tappable } from './map-tap.js';
import { drawMap } from './map.js';
import { lasts } from '../rides/race.js';
import { words } from '../rides/rides.js';
import { stayFor } from './reading.js';
import { nights } from '../turtle/shells.js';

const element = id=>document.getElementById(id);
const glows = 5; // Seconds that a bar shows what it has won.
const ordinal = n=>n+({1:'st',2:'nd',3:'rd'}[n] ?? 'th');
const format = seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');

// The small pictures that words can have in them, by the name between colons.
const pictures = {
  ring:'<svg class="loop" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/></svg>',
  fish:'<svg class="fish" viewBox="0 0 36 22" aria-hidden="true"><path d="M9 11Q21 -7 35 11Q21 29 9 11L1 19Q4 11 1 3Z"/><circle cx="27" cy="10" r="2"/></svg>',
  air:'<svg class="bubbles" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="15" r="6.5"/><circle cx="18.5" cy="6" r="3.5"/></svg>',
  energy:'<svg class="bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2 4 14h6l-2 8L19 9h-7z"/></svg>',
  // The one on the button for the map, so the two always match.
  get map() { return document.querySelector('#compass .opens').outerHTML; }
};
const picture = /:(ring|fish|air|energy|map): ?/g;
// The pictures for the next goal, for a player who can't read the words yet.
const book = '<svg class="pages" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6Q8 3 3 4v14q5-1 9 2 4-3 9-2V4q-5-1-9 2v14"/></svg>';
const aims = {
  shell:({left})=>book+'<b>+'+left+'</b>',
  ride:({n})=>'<span class="ride">'+pictures.ring+'<b>'+n+'</b></span>',
  rings:({more})=>pictures.ring.repeat(more)+'<b>→</b>'+pictures.air
};
// A line with a plus at the start, or after its picture, is something the player has won.
const draw = text=>text.split('\n').map(line=>{
  const drawn = line.replace(picture,(_,name)=>pictures[name]+' ');
  return /^(:\w+: )?\+/.test(line) ? '<b class="won">'+drawn+'</b>' : drawn;
}).join('\n');

export function bindHUD(game,study) {
  const menu = document.querySelector('main');
  const hud = document.querySelector('aside');
  const title = document.querySelector('h1');
  const result = element('result');
  const play = element('play');
  const finish = element('finish');
  const welcome = element('welcome');
  const nearly = element('nearly');
  const goals = element('goals');
  const controls = element('controls');
  const again = element('again');
  const sky = element('sky');
  const map = element('map');
  const chart = ()=>tappable(map,drawMap(map,game.map),game.map);
  const info = element('info');
  const loops = element('loops');
  const aim = element('aim');
  const score = element('score');
  const caught = document.querySelector('.catch');
  const cues = element('cue');
  const notice = element('notice');
  // Screens without a message show the goals and controls instead.
  const screens = {
    ready:Object.assign(['Turtle Tide','Swim'],{
      // There's a dive to carry on with. `sure` asks again before it ends.
      back:['Welcome back!','Carry on'],
      sure:['Welcome back!','Carry on']
    }),
    paused:['Paused','Keep swimming'],
    finished:['Lovely dive!','Dive again','Thank you for swimming with the turtle. Come back any time!'],
    over:['Out of oxygen','Dive again','Good swim! When your oxygen runs low, swim up and stay for one big breath.'],
    met:{
      shark:['Oops, a shark!','Dive again','That was close! Next time, swerve away.'],
      jellyfish:['Oops, a jellyfish!','Dive again','Its tentacles sting, so your turtle swam off for a rest. Next time, steer all the way around them.'],
      wall:['Oops, a jellyfish!','Dive again','The purple ones sting, so your turtle swam off for a rest. Next time, only touch the pale ones.']
    },
    break:['Time for a break','',''],
    rested:Object.assign(['Ready to swim?','Swim'],{dive:['Ready to swim?','Carry on']})
  };
  // Low oxygen, by how the player is steering. Only tilting shows an arrow up. A finger
  // that goes up dives, and so does the up key.
  const warnings = {up:'Swim up for air',urgent:'Go up now!'}, arrows = {up:'↑ ',urgent:'↑↑ '};
  const moves = {
    drag:'<svg viewBox="0 0 24 34" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M12 14v16m-7-7 7 7 7-7"/></svg> Drag down',
    tilt:'<svg viewBox="0 0 44 32" aria-hidden="true"><path d="M3 28 12 9h15l-8 19z"/><path d="M27 3q15 3 9 21m-7-6 7 6 5-8"/></svg> Tilt towards you'
  };
  const rest = seconds=>'Rest your flippers. Swim again in '+format(seconds);
  let target = 0, pop;
  element('look').hidden = !study;
  element('pause').hidden = study;
  element('energy').hidden = study;
  document.querySelector('.audio').hidden = study;

  for (const name of ['music','sound','tilting']) game.watch(name,on=>element(name).setAttribute('aria-checked',on));
  game.watch('tiltable',can=>{ element('tilting').hidden = !can; });
  // The other way to steer shows only where the phone can feel it and the player hasn't turned it off.
  game.watch('tilt',on=>{
    element('tilt').hidden = !on;
    element('way').textContent = on ? 'Push or tilt forward to dive.\nPull or tilt back to rise.' : 'Slide sideways to turn.\nPush forward to dive, pull back to rise.';
  });
  const ending = score=>'<b>New dive?</b> <span>This dive'+(score ? ' with '+score+' fish' : '')+' will end.</span>';
  function show(phase) {
    if (phase==='countdown' && game.reason!=='look') target = game.beat ?? game.best;
    menu.dataset.phase = phase;
    // The panel about an animal takes the place of the pause screen.
    const learning = phase==='paused' && !!game.learning;
    menu.hidden = !screens[phase] || learning;
    hud.hidden = !!screens[phase];
    hud.dataset.again = phase==='countdown' && (game.beat!==null || game.reason==='look'); // The turtle is already low in the frame.
    map.replaceChildren(); // The picture takes a few megabytes.
    if (hud.hidden) {
      cues.replaceChildren();
      element('news').textContent = ''; // Or it's read out again after a pause.
    }
    if (menu.hidden) return;
    const [heading,action,message] = screens[phase][game.reason] ?? screens[phase];
    title.textContent = heading;
    play.hidden = element('steering').hidden = !action;
    play.firstChild.textContent = action+' ';
    const choice = phase==='ready' ? game.reason : '';
    welcome.hidden = !choice;
    welcome.dataset.asks = choice;
    welcome.innerHTML = {back:'Carry on with your dive?',sure:ending(game.score)}[choice] ?? '';
    finish.hidden = phase!=='paused' && !choice;
    finish.textContent = {back:'New dive',sure:'Yes, new dive'}[choice] ?? 'Finish';
    const {next} = game;
    nearly.hidden = phase!=='paused' || !next;
    nearly.textContent = nearly.hidden ? '' : next.more+' more fish for '+
      (next.place===1 ? 'a new best!' : 'your '+ordinal(next.place)+' best dive!');
    // The map takes the place of the goals, which the player has seen by now.
    map.hidden = phase!=='paused' || !game.map;
    if (map.hidden) map.setAttribute('aria-label','');
    // Once a player can swim, How to play has these on the pause screen.
    controls.hidden = message!==undefined || phase==='paused' && !game.novice;
    again.hidden = phase!=='paused';
    sky.hidden = !nights(game.prizes) || !['ready','finished','over','met'].includes(phase) || choice==='sure';
    goals.hidden = message!==undefined || !map.hidden || !!choice;
    info.hidden = message===undefined;
    info.textContent = phase==='break' ? rest(game.seconds) : message ?? '';
    loops.hidden = phase!=='ready' || !game.loops || choice==='sure';
    loops.innerHTML = loops.hidden ? '' : bestRings(game.loops,game.extra,game.stamina);
    const open = ['ready','paused','break','rested'].includes(phase); // The dive hasn't ended.
    result.textContent = [
      game.score && game.score+' fish',
      !open && game.place>1 && ordinal(game.place)+' best dive',
      game.score>target && !open ? 'New best!' : game.best && 'Best '+game.best
    ].filter(Boolean).join('   ·   ');
    result.hidden = !result.textContent || choice==='sure'; // The question says it.
    // Everything else on the screen is in place by now, so this is all the room there is.
    if (!map.hidden) chart();
    // Without a button, the title takes focus, so that a screen reader says why the dive stopped.
    if ([document.body,element('pause'),element('compass'),finish,play,title].includes(document.activeElement)) (action ? play : title).focus({preventScroll:true});
  }
  // Each ride's best number of rings, with a circle that fills up, and what they give.
  const bestRings = (all,extra,stamina)=>'<span aria-hidden="true">'+all.map(([rings,of])=>'<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/>'
    +(rings ? '<circle class="got" cx="22" cy="22" r="18" pathLength="100" stroke-dasharray="'+Math.round(100*rings/of)+' 100"/>' : '')+'<text x="22" y="28">'+rings+'</text></svg>').join('')+'</span>'
    +'<span class="said">Most rings: '+all.map(([rings,of],i)=>'training ride '+(i+1)+', '+rings+' of '+of).join('; ')+'. </span>'
    +'<b>'+(extra ? 'Your training made you fitter!\n+'+extra+' second'+(extra===1 ? '' : 's')+' of oxygen\n+'+stamina+' seconds of energy' : 'Get more rings for\nmore oxygen and energy!')+'</b>';
  // A shell's picture is drawn for it, and goes after how many to find.
  function aimAt(goal) {
    aim.hidden = !goal;
    if (!goal) return aim.replaceChildren();
    aim.dataset.kind = goal.kind;
    aim.innerHTML = '<span class="pictures" aria-hidden="true">'+aims[goal.kind](goal)+'</span><span>'+goal.words+'</span>';
    if (goal.picture) aim.querySelector('.pictures')?.append(goal.picture);
  }
  // The moon by the clock is there for all of a night dive. `New!` goes once the player has tried the button.
  game.watch('night',on=>{
    const dark = on==='night';
    for (const button of [sky,element('evening')]) button.setAttribute('aria-checked',dark);
    sky.dataset.fresh = !on;
    hud.dataset.sky = on;
    element('clock').setAttribute('aria-label',dark ? 'Night dive. Session left' : 'Session left');
  });
  game.watch('prizes',count=>{ element('evening').hidden = !nights(count); });
  game.watch('aim',aimAt);
  game.watch('phase',show);
  game.watch('reason',()=>{ if (game.phase==='ready') show('ready'); });
  // The phone was turned round.
  window.addEventListener('resize',()=>{ if (game.phase==='paused' && !map.hidden) chart(); });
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
  const filled = ()=>{ element('fill').style.transform = 'scaleX('+Math.min(1,game.air/game.full)+')'; };
  game.watch('air',value=>{
    element('air').value = Math.ceil(value)+'s';
    filled();
  });
  // A full bar always fills its pill. When the rings make the turtle stronger, what it has won shows in gold at the end.
  let full = game.full;
  game.watch('full',now=>{
    const grown = now-full;
    full = now;
    filled();
    if (grown<=0 || game.phase!=='playing') return;
    hud.style.setProperty('--grown',Math.max(.05,grown/now).toFixed(4));
    glow(element('reserve'),grown>=.5 ? '+'+Math.round(grown)+'s' : '+');
    glow(element('energy'),'Longer!');
  });
  // Show what a bar has won, for a few seconds.
  function glow(bar,text) {
    clearTimeout(bar.glowing);
    bar.dataset.won = text;
    bar.glowing = setTimeout(()=>{
      bar.dataset.won = '';
      hud.style.setProperty('--grown',0);
    },1000*stayFor(text,glows));
  }
  game.watch('energy',value=>{
    const shown = Math.round(value*100);
    element('power').value = shown;
    element('energy').setAttribute('aria-valuenow',shown);
    element('energy').dataset.level = shown>=plenty ? 'good' : shown>=short ? 'fair' : 'low';
    element('charge').style.transform = 'scaleX('+value+')';
  });
  // The seconds left are said only at the start, for players who can't see them.
  game.watch('racing',state=>{
    // A race leaves the turtle with full energy.
    if (hud.dataset.racing==='on' && !state && game.phase==='playing') glow(element('energy'),'Full!');
    hud.dataset.racing = state;
    element('race').hidden = state!=='on';
    element('news').textContent = state==='on' ? 'Go! '+lasts+' seconds to catch as many fish as you can.' : '';
  });
  game.watch('race',seconds=>{
    element('left').value = seconds;
    element('race').dataset.last = seconds<=5 ? seconds : '';
    element('drain').style.transform = 'scaleX('+seconds/lasts+')';
  });
  game.watch('riding',state=>{
    hud.dataset.riding = state;
    element('ride').hidden = state!=='on';
    element('news').textContent = state==='on' ? 'Go! '+words.on : '';
  });
  // Said once, after the stars, for players who can't see the button.
  game.watch('retry',on=>{
    element('retry').hidden = !on;
    if (on) element('news').textContent = 'Try again? '+words.tries+'. Press Enter.';
  });
  // Said once as a visit to the whales, a whale shark or the submarine starts, for players who can't see the button.
  game.watch('visiting',animals=>{
    element('onward').hidden = !animals;
    if (animals) element('news').textContent = `Your turtle is visiting ${animals}. Press Enter to swim on.`;
  });
  game.watch('ride',points=>{ element('points').value = points; });
  game.watch('rings',n=>{
    const more = n>Number(element('rings').value);
    element('rings').value = n;
    if (more && !matchMedia('(prefers-reduced-motion: reduce)').matches) element('passed').animate([{scale:1.4},{}],{duration:420,easing:'ease-out'});
  });
  // Another try at the same ride has the best one to beat.
  game.watch('top',top=>{
    element('top').hidden = !top;
    element('top').textContent = 'Best '+top;
  });
  game.watch('stars',n=>{ element('stars').textContent = words.stars(n); });
  game.watch('along',share=>{ element('along').style.transform = 'scaleX('+share+')'; });
  function warnOf(value) {
    hud.dataset.warning = value;
    const move = value && moves[game.steering];
    notice.textContent = value && (game.steering==='tilt' ? arrows[value] : '')+warnings[value];
    if (!move) return;
    const show = document.createElement('small');
    show.innerHTML = move;
    show.dataset.way = game.steering;
    notice.append(show);
  }
  game.watch('warning',warnOf);
  // A bag or some rings that have caught the turtle, or a net, have its own words under the bars, with the same little picture of which way to drag or
  // tilt. The red edge stays steady.
  function snagOf() {
    const caught = !!game.snag;
    hud.dataset.snag = game.snag;
    element('snag').hidden = !caught;
    element('snag-move').innerHTML = caught && moves[game.steering] || '';
    element('snag-move').dataset.way = game.steering;
  }
  game.watch('snag',snagOf);
  game.watch('steering',()=>{ if (game.snag) snagOf(); });
  game.watch('lost',seconds=>{ element('reserve').dataset.lost = seconds ? '−'+Math.round(seconds)+'s' : ''; });
  game.watch('steering',how=>{ hud.dataset.steering = how; });
  game.watch('steering',()=>{ if (game.warning) warnOf(game.warning); });
  game.watch('hint',text=>{
    element('hint').textContent = text.replace(picture,'');
    const drawn = draw(text);
    if (drawn!==text) element('hint').innerHTML = drawn;
  });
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
    last?.addEventListener('animationend',event=>{ if (event.target===last) last.remove(); }); // Or it would bob unseen.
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
