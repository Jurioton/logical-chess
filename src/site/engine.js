// The computer opponent: Stockfish 10 as plain JavaScript in a background worker,
// with a very small built-in player in case the worker can't start.
const Engine = (() => {
  let w = null, tried = false, job = null, chain = Promise.resolve();
  const LEVELS = [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000, 2200, 2500, 3000];
  function boot() {
    if (tried) return; tried = true;
    try { w = new Worker('stockfish.js'); w.onerror = () => { w = null; if (job) job.fail(); }; w.onmessage = e => { if (job) job.line(String(e.data)); }; w.postMessage('uci'); }
    catch { w = null; }
  }
  // -> {from, to, promotion, cp, lines}. cp is the score for the side to move; a forced mate counts as 10000.
  function ask(fen, { skill = 20, ms = 500, depth = 0, multi = 1 } = {}) {
    const run = () => {
      boot(); if (!w) return small(fen);
      return new Promise(res => {
        const L = []; let t; const end = r => { clearTimeout(t); job = null; res(r); }, mv = s => ({ from: s.slice(0, 2), to: s.slice(2, 4), promotion: s[4] || 'q' });
        t = setTimeout(() => { if (w) w.terminate(); w = null; tried = false; end(small(fen)); }, ms + 20000);
        job = { fail: () => end(small(fen)), line: s => {
          const m = s.match(/multipv (\d+) score (cp|mate) (-?\d+)(?! \w+bound).* pv (\S+)/); if (m && !/(upper|lower)bound/.test(s)) L[m[1] - 1] = Object.assign(mv(m[4]), { cp: m[2] === 'cp' ? +m[3] : +m[3] > 0 ? 10000 : -10000, near: m[2] === 'mate' ? Math.abs(+m[3]) : 0 });
          const b = s.match(/^bestmove ([a-h][1-8][a-h][1-8][qrbn]?)/); if (b) end(Object.assign(mv(b[1]), { cp: L[0] ? L[0].cp : 0, near: L[0] ? L[0].near : 0, lines: L.filter(Boolean), engine: 'stockfish' }));
        } };
        [`setoption name MultiPV value ${multi}`, `setoption name Skill Level value ${skill}`, `position fen ${fen}`, depth ? `go depth ${depth}` : `go movetime ${ms}`].forEach(c => w.postMessage(c));
      });
    };
    return chain = chain.then(run, run);
  }
  const best = (fen, o) => ask(fen, o);
  // A move at a chosen strength. From 1400 up this uses Stockfish's own skill levels. Below that, Stockfish looks
  // only a few moves ahead and its judgement is blurred, so it misses things the way newer players do.
  const BLUR = { 400: [.3, 430], 600: [.18, 330], 800: [.11, 250], 1000: [.07, 200], 1200: [.04, 160] };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random());
  async function level(fen, elo) {
    if (elo >= 3000) return ask(fen, { ms: 900 });
    if (elo >= 1400) return ask(fen, { skill: { 1400: 2, 1600: 4, 1800: 6, 2000: 9, 2200: 12, 2500: 16 }[elo], ms: 200 + (elo - 1400) / 3 });
    const [p, blur] = BLUR[elo] || BLUR[800], r = await ask(fen, { depth: 4, multi: 40 }); if (!r || !r.lines || !r.lines.length) return r;
    const pool = r.lines; if (Math.random() < p) return pool[Math.random() * pool.length | 0];
    return pool.map(m => [Math.max(-1200, Math.min(1200, m.cp)) + gauss() * blur, m]).sort((a, b) => b[0] - a[0])[0][1];
  }
  const V = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };
  function small(fen) {
    const g = new Chess(fen), t0 = Date.now();
    const val = () => { let s = 0; g.board().forEach((r, y) => r.forEach((p, x) => { if (p) s += (p.color === 'w' ? 1 : -1) * (V[p.type] + ('nbp'.includes(p.type) ? 12 - 3 * (Math.abs(x - 3.5) + Math.abs(y - 3.5)) : 0)); })); return g.turn() === 'w' ? s : -s; };
    const go = (d, a, b) => {
      if (d <= 0) { const v = val(); if (v >= b || d < -3) return v; a = Math.max(a, v); }
      let M = g.moves({ verbose: true }); if (!M.length) return g.in_check() ? -10000 - d : 0;
      if (d <= 0) M = M.filter(m => m.captured); M.sort((x, y) => (V[y.captured] || 0) - (V[x.captured] || 0));
      for (const m of M) { if (Date.now() - t0 > 1500) break; g.move(m); const v = -go(d - 1, -b, -a); g.undo(); if (v >= b) return v; if (v > a) a = v; }
      return a;
    };
    let top = null, a = -1e6;
    for (const m of g.moves({ verbose: true }).sort((x, y) => (V[y.captured] || 0) - (V[x.captured] || 0))) { g.move(m); const v = -go(1, -1e6, -a); g.undo(); if (v > a || !top) { a = v; top = m; } }
    return top && { from: top.from, to: top.to, promotion: 'q', cp: Math.max(-10000, Math.min(10000, Math.round(a))), near: 0, engine: 'small' };
  }
  return { best, level, boot, small, LEVELS };
})();
