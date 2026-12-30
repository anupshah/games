// The menu for moving between `try` links in one tab. main.js only loads it on test addresses.
// Every query has a `try`, because a link without one saves to the player's own preferences.
import { rides } from '../rides/rides.js';

export const groups = [
  ['Animals', [
    ['Jellyfish','try=jellyfish'],
    ['Jellyfish, with the guide','try=jellyfish&guide=1'],
    ['Wall of jellyfish','try=wall'],
    ['Octopus','try=octopus'],
    ['Octopus, “What is this?”','try=octopus&what=1'],
    ['Pod of dolphins','try=dolphins'],
    ['Two or three dolphins crossing','try=dolphin'],
    ['Other turtles','try=turtles'],
    ['Flying fish','try=flyingfish'],
    ['Sunfish','try=sunfish'],
    ['Pufferfish','try=puffer'],
    ['Pufferfish, “What is this?”','try=puffer&what=1'],
    ['Lionfish','try=lionfish'],
    ['Boxfish','try=boxfish'],
    ['Seahorse','try=seahorse'],
    ['Moray eel','try=moray'],
    ['Garibaldi','try=garibaldi'],
    ['Sea otter','try=otter'],
    ['Sea urchins','try=urchin']
  ]],
  ['Whales', [
    ['Whale crossing','try=whale'],
    ['Humpback family','try=humpbacks'],
    ['Humpback mother, alongside','try=humpbacks&alongside=1'],
    ['Humpback calf, alongside','try=humpbacks&alongside=2'],
    ['Third humpback, alongside','try=humpbacks&alongside=3'],
    ['Leaping humpback','try=leap']
  ]],
  ['Sharks', [
    ['Great white and tiger, in turn','try=shark'],
    ['Great white','try=white'],
    ['Great white, with the guide','try=white&guide=1'],
    ['Tiger shark','try=tiger'],
    ['Shark far off','try=farshark'],
    ['Reef shark','try=reefshark'],
    ['Nurse shark','try=nurse'],
    ['Whale shark','try=whaleshark']
  ]],
  ['Training rides and races', [
    ...rides.map((_,i)=>['Training ride '+(i+1),'try=course'+(i+1)]),
    ['The great current','try=current'],
    ['The twisty current','try=current2'],
    ['Race with dolphins','try=dolphinrace'],
    ['Race in deep water','try=deeprace'],
    ['Race in deep water, with a shark','try=deeprace&rainbow=shark'],
    ['Race to a wreck','try=wreckrace']
  ]],
  ['Places', [
    ['Coral reef','try=reef'],
    ['Busy reef','try=life'],
    ['Fish that swim along','try=friends'],
    ['White coral','try=bleached'],
    ['Waves in the shallows','try=waves'],
    ['Still water in the shallows','try=waves&waves=0'],
    ['Kelp forest','try=kelp'],
    ['Sunken ship','try=wreck']
  ]],
  ['People and litter', [
    ['Two friendly divers','try=hello'],
    ['Divers passing','try=diver'],
    ['People paddling','try=people'],
    ['Somebody drops something','try=dropped'],
    ['Litter, one piece after another','try=litter'],
    ['Rings from a pack of drinks','try=rings'],
    ['Plastic bag','try=bag'],
    ['A helping hand','try=rescue'],
    ['Plastic bottle','try=bottle'],
    ['Drink can','try=can'],
    ['Crisp packet','try=wrapper'],
    ['Plastic straw','try=straw'],
    ['Plastic cup','try=cup'],
    ['Lost shoe','try=shoe'],
    ['Fishing ship','try=ship'],
    ['Fishing net','try=net'],
    ['Submarine','try=submarine']
  ]],
  ['Night', [
    ['Night dive','try=night'],
    ['Win night dives','try=shells&found=29'],
    ['Flashlight fish','try=flashlight&what=1'],
    ['Comb jellies','try=comb&what=1'],
    ['Reef at night','try=life&night=1'],
    ['Sharks at night','try=shark&night=1'],
    ['Wall of jellyfish at night','try=wall&night=1'],
    ['Divers at night','try=hello&night=1'],
    ['Training ride 5 at night','try=course5&night=1'],
    ['Race with dolphins at night','try=dolphinrace&night=1'],
    ['Leaping humpback at night','try=leap&night=1']
  ]],
  ['Lessons', [
    ['A new player’s first dive','try=learn1'],
    ['Words about the map, after one fish','try=explore'],
    ['“What is this?” box','try=what'],
    ['Small challenge','try=challenge'],
    ['Find the kelp forest','try=challenge&target=kelp'],
    ['Find the people paddling','try=challenge&target=paddler'],
    ['Find the white coral','try=challenge&target=coral'],
    ['Find the stingray','try=challenge&target=stingray']
  ]],
  ['Book and map', [
    ['Ocean book, some still to find','try=book'],
    ['Ocean book, 49 found','try=book&found=49'],
    ['Ocean book, all found','try=book&found=60'],
    ['The first three finds','try=life&found=1'],
    ['Win the clownfish shell','try=shells'],
    ['Win the rainbow shell','try=shells&found=39'],
    ['Win the golden shell','try=shells&found=49'],
    ['The parade','try=parade'],
    ['Win the golden star','try=shells&found=59'],
    ['Every animal in the book','try=animals'],
    ['Map, a few places found','try=map'],
    ['Map, many places found','try=places']
  ]]
];
export const modes = [['Normal game',''],...groups.flatMap(([,list])=>list)];

// The listed mode that's running: the one that matches the most of the address. Extras such as `stats` don't matter.
export function current(search) {
  const now = new URLSearchParams(search);
  if (!now.size) return '';
  let best, most = 0;
  for (const [,query] of modes) {
    const wanted = [...new URLSearchParams(query)];
    if (wanted.length>most && wanted.every(([key,value])=>now.get(key)===value)) [best,most] = [query,wanted.length];
  }
  return best;
}

const styles = `
#tries {
  & header { position: sticky; top: 0; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px; background: #06455f; }
  & h3 { margin: 16px 16px 6px; font-size: 16px; color: #a5fff2; }
  & ul { display: grid; grid-template-columns: repeat(auto-fill,minmax(180px,1fr)); gap: 8px; margin: 0; padding: 0 16px; list-style: none; }
  & ul:last-child { padding-bottom: 16px; }
  & li button { width: 100%; height: 100%; min-height: 48px; padding: 6px 12px; font-size: 16px; }
  & [aria-current] { background: #ffd34d; border-color: #fff6b8; color: #124455; }
  & .go { min-height: 44px; }
}`;

export function tryMenu(page=location) {
  const make = (tag,props,...children)=>{
    const element = Object.assign(document.createElement(tag),props);
    element.append(...children);
    return element;
  };
  const running = current(page.search);
  const dialog = make('dialog',{id:'tries',closedBy:'any'});
  const choice = ([label,query])=>{
    const button = make('button',{type:'button',className:'pill',textContent:label});
    if (query===running) button.setAttribute('aria-current','page');
    button.onclick = ()=>{
      // Try links share ten minutes of play in a tab. Each choice starts them afresh, as a new tab would.
      try { sessionStorage.removeItem('turtleTideTrial'); } catch { /* Storage is off, so there's no time to clear. */ }
      // An empty `search` would leave a stray question mark on the normal game's address.
      if (query) page.search = query;
      else page.assign(page.pathname);
    };
    return make('li',{},button);
  };
  const back = make('button',{type:'button',className:'go pill',textContent:'Back',onclick:()=>dialog.close()});
  const title = make('h2',{id:'tries-title',textContent:'Try'});
  dialog.setAttribute('aria-labelledby',title.id);
  dialog.append(make('header',{},title,back),make('ul',{},choice(modes[0])),
    ...groups.flatMap(([name,list])=>[make('h3',{textContent:name}),make('ul',{},...list.map(choice))]));
  // The game's own keys would start or pause the dive behind the menu.
  for (const name of ['keydown','keyup']) dialog.addEventListener(name,event=>event.stopPropagation());
  const open = make('button',{type:'button',id:'try',className:'pill',textContent:'Try',onclick:()=>{
    dialog.showModal();
    dialog.querySelector('[aria-current]')?.scrollIntoView({block:'center'});
  }});
  open.setAttribute('aria-haspopup','dialog');
  document.head.append(make('style',{textContent:styles}));
  document.querySelector('#settings .rows').append(open);
  document.body.append(dialog);
}
