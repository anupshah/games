// The shells to wear. `at` is how many pages of the ocean book each one needs, and the first is everyone's from the start.
export const shells = [
  {name:'olive', at:0, called:'Green'},
  {name:'clown', at:15, called:'Clownfish'},
  {name:'night', at:30, called:'Glowing'},
  {name:'rainbow', at:40, called:'Rainbow'},
  {name:'gold', at:50, called:'Golden'},
  {name:'star', at:55, called:'Golden star', secret:true} // The book only shows it once it's won, so 50 never looks like too few.
];
// Night dives are won with the glowing shell, which looks its best then.
export const nights = count=>owned(count).some(s=>s.name==='night');
// The box that says they're won also offers one, and the dive waits for an answer. It carries on by itself after `stays` seconds.
export const evening = {yes:'Try night time now', no:'Later', stays:20};
export const prized = 50; // The golden shell also brings a parade.
// These have a soft light round them.
export const golden = name=>['gold','star'].includes(name);

// The shells for `count` pages. `prizes` is the most pages that a shell has been given for, and those are never taken back.
export const owned = (count,prizes=0)=>shells.filter(s=>s.at<=Math.max(count,prizes));
// The ones that have been won and not given yet.
export const due = (count,prizes)=>shells.filter(s=>s.at>prizes && s.at<=count);
export const fitting = (name,count,prizes)=>owned(count,prizes).some(s=>s.name===name) ? name : shells[0].name;

export const words = {
  title:'My shells',
  parade:'Celebrate again',
  won:won=>{
    const {name,at,called} = won.at(-1), found = 'You found '+at+' things';
    // The parade says that the golden shell has been won, straight after this.
    if (name==='gold') return found+'! Here’s your golden shell.';
    if (name==='star') return found+' and won a golden star!';
    return found+' and won '+(won.length>1 ? won.length+' new shells' : 'the '+called+' shell')+(won.some(s=>s.name==='night') ? ' and night dives!' : '!');
  },
  locked:at=>'Find '+at,
  picture:called=>called+' shell',
  hidden:at=>'A shell to win. Find '+at
};
