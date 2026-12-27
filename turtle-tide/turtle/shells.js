// The shells to wear. `at` is how many pages of the ocean book each one needs, and the first is everyone's from the start.
export const shells = [
  {name:'olive', at:0, called:'Green'},
  {name:'clown', at:15, called:'Clownfish'},
  {name:'night', at:30, called:'Glowing'},
  {name:'rainbow', at:40, called:'Rainbow'},
  {name:'gold', at:50, called:'Golden'},
  {name:'star', at:55, called:'Golden star', secret:true} // The book only shows it once it's won, so 50 never looks like too few.
];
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
  won:won=>({gold:'You won the golden shell!',star:'You won a golden star!'})[won.at(-1).name] ?? (won.length>1 ? 'You won '+won.length+' new shells!' : 'You won a new shell!'),
  locked:at=>'Find '+at,
  picture:called=>called+' shell',
  hidden:at=>'A shell to win. Find '+at
};
