// Run the tests that a change could affect. A test file is left out when it has already passed with exactly the
// same code: itself, everything it imports, and everything those import.
//
//   node turtle-tide/tests/run.mjs             what has changed since it last passed
//   node turtle-tide/tests/run.mjs book main   only these files, whether they've changed or not
//   node turtle-tide/tests/run.mjs --all       everything
//   node turtle-tide/tests/run.mjs --list      say what would run, and stop
import { execFile, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';

const here = import.meta.dirname, root = resolve(here, '../..');
const git = (...args) => execFileSync('git', args, {cwd: root, encoding: 'utf8'}).trim();
// In the git folder, so that every worktree shares it and it's never committed.
const record = join(resolve(root, git('rev-parse', '--git-common-dir')), 'turtle-tide-tests.json');
const load = () => { try { return JSON.parse(readFileSync(record, 'utf8')); } catch { return {passed: {}, tests: {}}; } };
const kept = 40; // How many versions of the code to remember for each test file.
// Files that are shared between processes, in parts of about this many seconds. Every test in them has to pass by itself. In
// some of the others a test carries on from where the one before it left the clock.
const shared = ['main.test.mjs'], long = 12;
const most = 6; // More at once than this is no quicker on the computer they run on, which has four fast cores.

const args = process.argv.slice(2), names = args.filter(a => !a.startsWith('--'));
const files = readdirSync(here).filter(f => f.endsWith('.test.mjs')).filter(f => !names.length || names.includes(f.slice(0, -9)));
const missing = names.filter(n => !files.includes(n+'.test.mjs'));
if (missing.length) {
  console.error(`There are no tests called ${missing.join(', ')}.`);
  process.exit(1);
}

// A test that opens files, or works out what to import, could depend on anything in the game.
const opens = /node:fs|node:child_process|\bimport\(\s*(?!['"`])|\bimport\(\s*`[^`]*\$\{/;
const imports = /(?:\bfrom\s*|\bimport\s*\(?\s*|\bnew URL\(\s*)['"`](\.{1,2}\/[^'"`?$]+)/g;
function versions() {
  const texts = new Map(), text = f => texts.get(f) ?? texts.set(f, readFileSync(f, 'utf8')).get(f);
  let whole;
  const everything = () => whole ??= git('ls-files', '-co', '--exclude-standard', '--', 'turtle-tide', '*.html', '*.js', '*.webmanifest').split('\n')
    .filter(f => !f.endsWith('.md')).map(f => join(root, f)).filter(f => existsSync(f) && statSync(f).isFile());
  return Object.fromEntries(files.map(file => {
    const found = new Set([join(here, file)]);
    for (const f of found) {
      if (!/\.m?js$/.test(f)) continue;
      if (f.startsWith(here) && opens.test(text(f))) everything().forEach(e => found.add(e));
      for (const [, name] of text(f).matchAll(imports)) {
        const to = resolve(dirname(f), name);
        if (existsSync(to) && statSync(to).isFile()) found.add(to);
      }
    }
    const hash = createHash('sha256').update(process.version);
    for (const f of [...found].sort()) hash.update(`\0${relative(root, f)}\0`).update(text(f));
    return [file, hash.digest('hex')];
  }));
}

const before = versions(), known = load();
const due = files.filter(f => names.length || args.includes('--all') || !known.passed[f]?.includes(before[f]));
if (args.includes('--list')) {
  console.log(due.length ? due.map(f => f.slice(0, -9)).join('\n') : 'Nothing has changed since it last passed.');
  process.exit();
}

// Share a file's tests out by how long each took last time. The last part runs all that the others don't, so a new
// or renamed test is never missed.
function parts(file) {
  const tests = Object.entries(known.tests?.[file] ?? {}).sort((a, b) => b[1]-a[1]), all = tests.reduce((n, [, s]) => n+s, 0);
  const many = shared.includes(file) ? Math.min(Math.ceil(all/long), tests.length) : 1;
  if (many < 2) return [{file, flags: [], took: all || Infinity}];
  const groups = Array.from({length: many}, () => ({names: [], took: 0}));
  for (const [name, took] of tests) {
    const least = groups.reduce((a, b) => b.took < a.took ? b : a);
    least.names.push(name);
    least.took += took;
  }
  const flags = (kind, names) => names.map(n => `--test-${kind}-pattern=/^${n.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&')}$/`);
  return groups.map(({names, took}, i) => ({file, took, flags: i < many-1 ? flags('name', names) : flags('skip', groups.slice(0, -1).flatMap(g => g.names))}));
}

const started = Date.now(), done = [], waiting = due.flatMap(parts).sort((a, b) => b.took-a.took); // The longest first, so that none is left running alone at the end.
const run = ({file, flags}) => new Promise(then => {
  const from = Date.now();
  execFile(process.execPath, ['--test', '--test-reporter=tap', ...flags, join(here, file)], {cwd: root, maxBuffer: 2**28}, (error, out, errors) => {
    const count = name => Number(out.match(new RegExp(`^# ${name} (\\d+)`, 'm'))?.[1] ?? 0);
    // Only the tests themselves, not any inside them.
    const tests = [...out.matchAll(/^(?:not )?ok \d+ - (.*)\n\s+---\n\s+duration_ms: ([\d.]+)/gm)].map(([, name, ms]) => [name.replace(/\\(.)/g, '$1'), ms/1000]);
    then({file, tests, count: count('tests'), failed: count('fail'), good: !error && count('tests') > 0 && !count('fail'), took: (Date.now()-from)/1000, out: out+errors});
  });
});
async function worker() {
  while (waiting.length) {
    const result = await run(waiting.shift());
    done.push(result);
    if (!result.good) console.log(`FAILED ${result.file}\n${result.out.split('\n').filter(l => !/^\s*ok |^\s*# Subtest/.test(l)).join('\n').slice(0, 4000)}\n`);
  }
}
await Promise.all(Array.from({length: Math.max(1, Math.min(most, availableParallelism()-2))}, worker));

// Put the parts of each file back together.
const results = due.map(file => {
  const mine = done.filter(d => d.file === file), tests = mine.flatMap(d => d.tests), sum = key => mine.reduce((n, d) => n+d[key], 0);
  const twice = tests.length-new Set(tests.map(([name]) => name)).size;
  if (mine.length > 1 && twice) console.log(`${file} ran ${twice} tests twice.`);
  return {file, tests, count: sum('count'), failed: sum('failed'), took: sum('took'), good: mine.every(d => d.good)};
});

// Only what stayed the same while the tests ran has been tested.
const after = versions(), latest = load();
latest.tests ??= {};
for (const {file, good, tests} of results) {
  latest.tests[file] = Object.fromEntries(tests);
  if (good && before[file] === after[file]) latest.passed[file] = [before[file], ...(latest.passed[file] ?? []).filter(v => v !== before[file])].slice(0, kept);
}
writeFileSync(record+'.new', JSON.stringify(latest));
renameSync(record+'.new', record);

const sum = key => results.reduce((n, d) => n+d[key], 0), bad = results.filter(d => !d.good), skipped = files.length-due.length;
console.log(`${results.length} files, ${sum('count')} tests, ${sum('failed')} failed, ${Math.round((Date.now()-started)/1000)} s${skipped ? `. Left out ${skipped} files that have passed with the same code` : ''}`);
if (results.length) console.log(`Slowest, with their parts added up: ${[...results].sort((a, b) => b.took-a.took).slice(0, 5).map(d => `${d.file.slice(0, -9)} ${Math.round(d.took)} s`).join(', ')}`);
if (bad.length) console.log(`Look at: ${bad.map(d => d.file).join(', ')}`);
process.exitCode = bad.length ? 1 : 0;
