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
  const session = (n, title, plannedMin, extraMin, level, right, learned, more) => ({
    title, date: ymd(day(n)), startedAt: day(n).toISOString(), state: 'finished', plannedMin, extraMin,
    level, learned, usedTutor: right != null, quiz: { right: right ?? 0, total: right == null ? 0 : 3 }, ...more,
  });
  const rows = {
    log: { sample0: { title: 'Rust exercises', date: ymd(new Date()), status: 'done', proof: 'Tests pass', next: '' },
      old1: { title: 'Masterclass: how money moves', date: ymd(day(-1)), status: 'half', proof: 'Explained settlement, stuck on redemption', next: 'Explain how a redemption can fail halfway, and how to recover', savedAt: day(-1).toISOString() } },
    study: {
      a: session(0, 'Rust exercises', 80, 15, 'got', 3, 'A slice borrows part of an array, so it never owns the data.'),
      b: session(-1, 'System design foundations', 45, 0, 'close', null, 'A queue smooths out bursts of work.'),
      c: session(-1, 'Masterclass: how money moves', 60, 30, 'close', 2, 'Settlement is when the money finally moves.',
        { goal: 'Explain settlement without notes', goalMet: 'part', missed: ['A payout worker times out after sending. What do you do before you retry?'] }),
      d: session(-2, 'Rust exercises', 90, 20, 'got', 3, ''),
    },
    lessons: { l1: { subject: 'masterclass', title: 'Sample lesson: how money moves', link: 'https://example.com/lesson', at: iso(now), role: '', text: '# How money moves\n\n## 1. Settlement\nSettlement is when the money finally moves.\n\n## 2. Redemption\nA redemption swaps a token back for money.\n' } },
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
  const answers = [
    [/^I am (re)?starting now/, '**Where you stand:** yesterday you explained settlement, but redemption stayed half-way.\n\n**Plan:** learn it, try one example, then write your proof.\n\n**Redemption** means swapping a token back for money. You hand in 100 tokens, the issuer destroys them, and its bank sends you 100 cedis. The common mistake is to think both steps happen together. They don\u2019t, so one can finish while the other fails.\n\n**Quick check:** which happens first here, destroying the tokens or sending the money?'],
    [/^(Teach me the next|I am moving)/, '**Settlement** is the moment money finally moves. A shop sees \u201cpaid\u201d at noon, but its bank may only receive the money tomorrow.\n\nThe common mistake is to treat \u201capproved\u201d as \u201csettled\u201d.\n\n**Quick check:** at noon, does the shop have the money yet?'],
    [/^Run a senior design drill/, '**Design a redemption service.** 2,000 redemptions an hour, one bank API that times out 1% of the time, and no user may ever be paid twice.\n\n**Step 1, understand:** what five things would you ask before designing anything?'],
    [/^How am I doing/, '**On track, but not proven yet.** You can explain settlement. Your gap is recovery: you retry before checking what already happened.\n\nUse the time left to write the recovery steps for one failed redemption.'],
    [/^I am behind/, 'Drop the reading. **Keep one thing:** what happens after the timeout. Write the first check you would make.'],
    [/./, 'Good start. A **timeout is not a failure**. It only means you don\u2019t know the result.\n\nA senior would give each payout a unique key, ask the bank about that key, and only then retry.\n\nWhat breaks if the key is created again on every retry?'],
  ];
  const sample = async (input, { onText, signal } = {}) => {
    window.demoPrompt = input;
    const answer = answers.find(([r]) => r.test(input.at(-1).content))[1];
    await wait(700, signal);
    for (let i = 24; i < answer.length; i += 24) { onText?.({ text: answer.slice(0, i), delta: '' }); await wait(35, signal); }
    onText?.({ text: answer, delta: '' });
    return { text: answer, truncated: false };
  };
  sample.json = async (input, { signal } = {}) => {
    window.demoPrompt = input;
    await wait(700, signal);
    return [
      { level: 'medium', q: 'A payout request to the bank times out. The user is waiting. What do you do first?', options: ['Send the payout again straight away', 'Look up the payout by its unique key', 'Mark it failed and refund the user', 'Tell the user that it was paid'], answer: 1, why: 'A timeout means the result is unknown. Retrying first can pay twice.' },
      { level: 'hard', q: 'Tokens are burned on chain, then your server crashes before it records the burn. How do you recover safely?', options: ['Ask the user to burn them again', 'Mint the tokens back on restart', 'Rebuild the missing record from finalized chain data', 'Wait for the user to contact support'], answer: 2, why: 'The chain already holds the truth. Minting back could create tokens while a payout is still sent.' },
      { level: 'senior', q: 'Two workers read the same pending redemption at the same moment, and each checks that it is unpaid. What actually prevents a double payout?', options: ['An atomic claim on the row, and a key the bank also enforces', 'Checking the status again just before paying', 'Running the workers on separate machines', 'A longer delay between the retries'], answer: 0, why: 'Checking again still leaves a gap between the check and the payment. The claim and the bank key close it.' },
    ];
  };

  const mcp = {
    watchTool(server, tool, args, cb) { setTimeout(() => cb({ type: 'data', result: { payload: { summary: 'sample', events } } }), 50); return () => {}; },
    callTool: async (server, tool) => ({ payload: tool === 'list_calendars' ? { calendars: [] } : { summary: 'sample', events } }),
  };
  window.claude = { use: async name => ({ db, sample, mcp })[name] ?? null };
}
