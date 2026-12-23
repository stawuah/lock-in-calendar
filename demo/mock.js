// Sample stand-ins for the parts of Claude the page uses. Nothing here is real,
// and nothing leaves the browser. Tutor answers are written in advance.
{
  const MIN = 6e4, now = Date.now(), iso = t => new Date(t).toISOString();
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const blocks = [['Rust exercises', -200, -110], ['Masterclass: how money moves', -35, 25], ['System design foundations', 55, 115], ['Review and plan tomorrow', 180, 200]];
  const events = blocks.map(([summary, a, b], i) => ({
    id: 'sample' + i, summary, description: 'Sample block for the demo.',
    start: { dateTime: iso(now + a * MIN) }, end: { dateTime: iso(now + b * MIN) },
  }));

  const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const session = (n, title, plannedMin, extraMin, level, right, learned) => ({
    title, date: ymd(day(n)), startedAt: day(n).toISOString(), state: 'finished', plannedMin, extraMin,
    level, learned, usedTutor: right != null, quiz: { right: right ?? 0, total: right == null ? 0 : 3 },
  });
  const rows = {
    log: { sample0: { title: 'Rust exercises', date: ymd(new Date()), status: 'done', proof: 'Tests pass', next: '' } },
    study: {
      a: session(0, 'Rust exercises', 80, 15, 'got', 3, 'A slice borrows part of an array, so it never owns the data.'),
      b: session(-1, 'System design foundations', 45, 0, 'close', null, 'A queue smooths out bursts of work.'),
      c: session(-1, 'Masterclass: how money moves', 60, 30, 'close', 2, 'Settlement is when the money finally moves.'),
      d: session(-2, 'Rust exercises', 90, 20, 'got', 3, ''),
    },
    reviews: { r: { date: ymd(new Date()), text: 'Sample review. Rust is proven by passing tests. Settlement still needs one clear example.' } },
  };
  const subs = {};
  const fire = n => (subs[n] || []).forEach(f => f({ docs: Object.entries(rows[n]).map(([id, v]) => ({ id, data: () => v })) }));
  const db = {
    collection: n => ({
      where() { return this; }, orderBy() { return this; }, limit() { return this; },
      onSnapshot(f) { (subs[n] ??= []).push(f); setTimeout(() => fire(n), 30); return () => {}; },
    }),
    doc: p => {
      const [n, id] = p.split('/');
      return {
        set: async v => { rows[n][id] = JSON.parse(JSON.stringify(v)); fire(n); },
        delete: async () => { delete rows[n][id]; fire(n); },
      };
    },
  };

  const wait = (ms, signal) => new Promise((ok, no) => {
    const t = setTimeout(ok, ms);
    signal?.addEventListener('abort', () => { clearTimeout(t); no({ code: 'cancelled', message: 'Stopped' }); });
  });
  const answer = 'Think of a **cloakroom ticket**. The ticket is not your coat. It is a claim on it.\n\n- The coat is the reserve\n- The ticket is the token\n- Handing the ticket back is redeeming it\n\nIf the cloakroom gives out 100 tickets but holds 80 coats, what goes wrong first?';
  const sample = async (input, { onText, signal } = {}) => {
    await wait(700, signal);
    for (let i = 24; i < answer.length; i += 24) { onText?.({ text: answer.slice(0, i), delta: '' }); await wait(35, signal); }
    onText?.({ text: answer, delta: '' });
    return { text: answer, truncated: false };
  };
  sample.json = async (input, { signal } = {}) => {
    await wait(700, signal);
    return [
      { q: 'What does a fully reserved token represent?', options: ['A share of profits', 'A claim on assets held', 'A loan to the issuer', 'A vote'], answer: 1, why: 'Each token can be exchanged for an asset that is held for it.' },
      { q: 'What happens when a token is redeemed?', options: ['It is burned and the asset is released', 'It doubles', 'Nothing', 'It moves to another chain'], answer: 0, why: 'Burning keeps supply equal to reserves.' },
      { q: 'When is a payment settled?', options: ['When it is requested', 'When the app shows it', 'When it can no longer be reversed', 'After a day'], answer: 2, why: 'Settlement means the transfer is final.' },
    ];
  };

  const mcp = {
    watchTool(server, tool, args, cb) { setTimeout(() => cb({ type: 'data', result: { payload: { summary: 'sample', events } } }), 50); return () => {}; },
    callTool: async (server, tool) => ({ payload: tool === 'list_calendars' ? { calendars: [] } : { summary: 'sample', events } }),
  };
  window.claude = { use: async name => ({ db, sample, mcp })[name] ?? null };
}
