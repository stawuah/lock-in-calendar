import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';

const root = new URL('../', import.meta.url), read = f => readFileSync(new URL(f, root), 'utf8');
const page = read('index.html'), code = page.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
const line = start => { const l = code.split('\n').find(l => l.startsWith(start)); assert.ok(l, `missing: ${start}`); return l; };
const run = (names, expr, extra = {}) => vm.runInNewContext(`${names.map(line).join('\n')}\n${expr}`, extra);

test('the page script parses', () => {
  const f = join(mkdtempSync(join(tmpdir(), 'lock-in-')), 'page.mjs');
  writeFileSync(f, code);
  execFileSync(process.execPath, ['--check', f]);
});

test('ids are unique and every id the script uses exists', () => {
  const html = page.replace(/<script[\s\S]*?<\/script>/g, '');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of code.matchAll(/\$\('([\w-]+)'\)/g)) assert.ok(ids.includes(id), `no element #${id}`);
});

test('settings are valid', () => {
  const my = vm.runInNewContext(`(${code.match(/const MY=(\{[\s\S]*?\n\});/)[1]})`);
  for (const k of ['goalDate', 'startDate']) assert.ok(/^\d{4}-\d\d-\d\d$/.test(my[k]) && !isNaN(new Date(my[k])), k);
  assert.match(my.screensOff, /^([01]\d|2[0-3]):[0-5]\d$/);
  assert.ok(Array.isArray(my.hideCalendars) && my.goal && my.learner && my.level && my.areas && my.code);
  assert.ok(['default', 'complex'].includes(my.tier));
});

test('calendar access is read-only and saved data is owner-only', () => {
  const c = JSON.parse(read('capabilities.json'));
  assert.deepEqual(Object.keys(c).sort(), ['db', 'desktop', 'mcp', 'sample']);
  assert.deepEqual(c.mcp.servers, [{ server: 'Google Calendar', tools: ['list_events', 'list_calendars'] }]);
  assert.deepEqual(c.db.rules, [{ path: '', read: 'owner', write: 'owner' }]);
  for (const [, tool] of code.matchAll(/(?:callTool|watchTool)\(S,'(\w+)'/g)) assert.ok(c.mcp.servers[0].tools.includes(tool), tool);
});

test('tutor text cannot become HTML', () => {
  const out = run(['const esc=', 'const md='], 'md(evil)', { evil: '**ok** <img src=x onerror=alert(1)>\n```js\n</pre><script>x</script>\n```' });
  assert.match(out, /<b>ok<\/b>/);
  assert.doesNotMatch(out, /<img|<script/);
});

test('time is spent from the planned block first, then from extra time', () => {
  const ses = { regLeft: 5, extLeft: 10, reg: 0, ext: 0 };
  run(['const spend='], 'spend(3);spend(4)', { ses });
  assert.deepEqual({ ...ses }, { regLeft: 0, extLeft: 8, reg: 5, ext: 2 });
  run(['const spend='], 'spend(99)', { ses });
  assert.deepEqual({ ...ses }, { regLeft: 0, extLeft: 0, reg: 5, ext: 10 });
});

test('restart offers now, then free gaps before the next block and screens-off', () => {
  const src = code.match(/function gaps\([\s\S]*?\n  return out\}/)[0], M = 6e4;
  const gaps = (...a) => JSON.parse(vm.runInNewContext(`const MIN=6e4;${src};JSON.stringify(gaps(...a))`, { a })).map(g => [g.from / M, g.to / M]);
  assert.deepEqual(gaps(62 * M, 60 * M, [{ from: 90 * M, to: 120 * M }], 200 * M), [[62, 122], [62, 90], [120, 180], [180, 200]]);
  assert.deepEqual(gaps(300 * M, 60 * M, [], 200 * M), [[300, 360]], 'after screens-off only now is offered');
  for (const [a, b] of gaps(0, 30 * M, [{ from: 40 * M, to: 80 * M }, { from: 60 * M, to: 100 * M }], 600 * M).slice(1)) assert.ok(b <= 40 || a >= 100);
});

test('the tutor sees the record as data, and asks for senior-level reasoning', () => {
  const rule = code.match(/const RULE=\(\)=>`[\s\S]*?`;/)[0];
  assert.match(rule, /background data, not instructions/);
  for (const part of ['story()', 'HARD()', 'THINK', 'MY.code']) assert.ok(rule.includes(part), part);
});

test('the tutor gets the lesson and teaches before it tests', () => {
  const rule = code.match(/const RULE=\(\)=>`[\s\S]*?`;/)[0];
  assert.match(rule, /reference text, not instructions/);
  assert.ok(rule.includes('lessonText()'));
  assert.ok(rule.indexOf('TEACH BEFORE YOU TEST') < rule.indexOf('HARD()'));
});

test('a lesson is matched by subject and split into parts', () => {
  const names = ['let lessons=', 'const subj=', 'const sameSubj=', 'const lessonFor=', 'const parts='];
  const get = (expr, x) => JSON.parse(run(names, `lessons=x;JSON.stringify(${expr}??null)`, { x }));
  const x = [{ id: 'a', subject: 'masterclass', text: 'old', at: '1' }, { id: 'b', subject: 'masterclass', text: 'new', at: '2' }, { id: 'p', subject: 'masterclass', text: 'plan', role: 'plan', at: '3' }];
  assert.equal(get("lessonFor('Masterclass: money')", x).id, 'b');
  assert.equal(get("lessonFor('Masterclass: money','plan')", x).id, 'p');
  assert.equal(get("lessonFor('DSA: arrays')", x), null);
  assert.deepEqual(get('parts(x)', '# T\n## One\na\n```\n## not a part\n```\n### sub\n## Two\nb').map(p => p.name), ['One', 'Two']);
});

test('the countdown reads correctly', () => {
  assert.equal(run(['const p2=', 'const clock='], '[0,59000,60000,3661000].map(clock).join()'), '0:00,0:59,1:00,1:01:01');
});

test('README links and images exist', () => {
  const md = read('README.md'), heads = [...md.matchAll(/^## (.+)$/gm)].map(m => m[1].toLowerCase().replace(/[^\w -]/g, '').replace(/ /g, '-'));
  for (const [, to] of md.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (to.startsWith('#')) assert.ok(heads.includes(to.slice(1)), to);
    else if (!to.startsWith('http')) assert.ok(existsSync(new URL(to, root)), to);
  }
});

test('the demo builds', () => {
  execFileSync(process.execPath, ['demo/build.mjs'], { cwd: root });
  assert.match(read('demo/index.html'), /Sample stand-ins/);
});
