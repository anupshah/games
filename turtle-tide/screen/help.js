// "How to play": one box with how to steer, "Show me how" and the rules, each with a picture for a player who can't read yet.

const pointer = '<circle cx="12" cy="12" r="3.5"/><path d="M12 5V1M9 3l3-2 3 2M12 19v4m-3-2 3 2 3-2M5 12H1m2-3-2 3 2 3M19 12h4m-2-3 2 3-2 3"/>';
const fish = '<path d="M7 12Q14 0 23 12Q14 24 7 12L1 18Q4 12 1 6Z"/><circle cx="18" cy="11" r="1"/>';
export const steers = {
  drag:[pointer,'Slide sideways to turn. Push forward to dive, pull back to rise.'],
  tilt:['<rect x="7" y="3" width="10" height="18" rx="2.5" transform="rotate(18 12 12)"/><path d="M2 7q-2 5 0 11M22 17q2-5 0-11"/>','Lean or slide sideways to turn. Tilt or push forward to dive, and back to rise.'],
  keys:[pointer,'Press ← and → to turn, ↑ to dive and ↓ to rise.']
};
export const rules = [
  [fish,'Eat fish for energy and speed.','fish'],
  ['<path d="M2 6q2.5-3 5 0t5 0 5 0 5 0M12 21V11M7 16l5-5 5 5"/>','Swim up for air when your oxygen is low.','air'],
  [fish,'Catch a rainbow fish to start a race!','race'],
  ['<path d="M1 12h14m-4-4 4 4-4 4M15 2c-8 0-8 20 0 20s8-20 0-20"/>','Swim through a ring for a training ride. You’ll get fitter and swim for longer!','rings'],
  ['<circle cx="12" cy="13" r="5.5"/><circle cx="12" cy="4" r="2.5"/><path d="M7.5 10 2 8m14.5 2L22 8M8 17l-3 4m11-4 3 4"/>','Swim close to whales, dolphins and turtles to play with them.','friends'],
  ['<circle cx="12" cy="12" r="10.5"/><path d="M8.5 9q.5-3 3.5-3t3.5 3q0 2-3.5 3.5V14m0 4v.1"/>','Tap “What is this?” to find out. Tap “Show me” to look closer.','what'],
  ['<path d="M12 6Q8 3 3 4v14q5-1 9 2 4-3 9-2V4q-5-1-9 2v14"/>','Every animal you meet goes in your book. Find more to win shells!','book'],
  ['<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14m6-12v14"/>','Tap the compass to see the map.','map'],
  ['<path d="M12 3 22 20H2Z"/><path d="M12 9v5m0 3v.1"/>','If you see this sign, swim away!','danger'],
  ['<path d="M12 11V2M8 6l4-4 4 4M3 12q9 4 18 0M4 13q1 7 8 9 7-2 8-9M7 14l8 7m2-7-8 7"/>','Caught in a net, a bag or some rings? Swim up to get free!','net']
];

const item = ([icon,text,kind])=>'<li data-kind="'+kind+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+icon+'</svg><span>'+text+'</span></li>';

// `how` says how this player steers, and `again` has the lesson once more. While the player is still learning to swim, nothing
// new shows on the pause screen.
export function helpBox(game,{how,again}) {
  const element = id=>document.getElementById(id);
  const box = element('help'), ask = element('help-button'), words = element('how-to'), lesson = element('help-again');
  function show() {
    element('help-steer').innerHTML = item([...steers[how()],'steer']);
    element('help-rules').innerHTML = rules.map(item).join('');
    lesson.hidden = game.phase!=='paused'; // It goes on with a dive, so there has to be one.
    box.showModal();
    element('help-pages').scrollTop = 0;
    element('help-back').focus({preventScroll:true});
  }
  function offer() {
    const busy = game.phase==='paused' && game.novice;
    ask.hidden = busy || !['ready','paused'].includes(game.phase);
    words.hidden = busy;
  }
  ask.onclick = words.onclick = show;
  lesson.onclick = ()=>{
    box.close();
    element('settings').close();
    again();
  };
  game.watch('phase',offer);
  offer();
  return {
    get open() { return !!box.open; },
    hide() { if (box.open) box.close(); }
  };
}
