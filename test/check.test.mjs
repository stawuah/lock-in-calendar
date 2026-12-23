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
  assert.ok(Array.isArray(my.hideCalendars) && my.goal && my.learner);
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
