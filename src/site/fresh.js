// New positions for Spot the blunder, made in the background by Stockfish, so the game never runs out.
// Each one has the same shape as in blunders.js: [position, move played, is it a blunder, best reply, what it costs].
const Fresh = (() => {
  const KEY = 'logical-chess-blunders', NAME = { n: 'knight', b: 'bishop', r: 'rook', q: 'queen' }, V = { p: 1, n: 3, b: 3, r: 5, q: 9 }, FULL = 60, clip = c => Math.max(-1500, Math.min(1500, c));
  let box = { bank: [], seen: [] }, on = null, game = null, stopAt = 0;
  try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.bank) && Array.isArray(o.seen)) box = o; } catch {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(box)); } catch {} };
  // A game to take positions from: a master game up to some move, or an empty board, played on by a club-level engine.
  function start() { const g = new Chess(), b = Math.random() < .6 && BOOK[Math.random() * BOOK.length | 0]; if (b) { const M = b.moves.split(' '); M.slice(0, 6 + Math.random() * (M.length * .8 - 6)).forEach(m => g.move(m)); } stopAt = g.history().length + 24; return g; }
  const walk = async (n, live) => { for (let i = 0; i < n && live(); i++) { if (!game || game.game_over() || game.history().length > stopAt) game = start(); const m = await Engine.level(game.fen(), game.history().length < 8 ? 1000 : 1200); if (!m || !live()) return; game.move(m); } };
  async function make(live) {
    await walk(2 + (Math.random() * 3 | 0), live); if (!live() || !game || game.game_over() || game.history().length < 6) return null;
    const f = game.fen(), r = await Engine.best(f, { depth: 6, multi: 40 }); if (!live() || !r || r.engine !== 'stockfish' || r.lines.length < 6 || Math.abs(r.cp) > 500) return null;
    const bad = Math.random() < .5, pool = r.lines.filter(m => { const d = clip(r.cp) - clip(m.cp); return bad ? d >= 230 : d <= 40; }); if (!pool.length) return null; const pick = pool[Math.random() * pool.length | 0], g = new Chess(f), m = g.move(pick); if (!m || g.game_over()) return null;
    // look deeper before calling it a blunder or a fine move
    const a = await Engine.best(f, { depth: 12 }), b = await Engine.best(g.fen(), { depth: 12 }); if (!live() || !a || !b || a.engine !== 'stockfish' || b.engine !== 'stockfish') return null; const loss = clip(a.cp) + clip(b.cp), w = g.move(b); if (!w) return null;
    if (!bad) return loss <= 50 ? [f, m.san, 0, '', ''] : null;
    if (b.near && b.cp > 0 && !(a.near && a.cp < 0)) return [f, m.san, 1, w.san, 'mate'];
    const won = w.captured && V[w.captured] >= 3 ? V[w.captured] - (m.captured ? V[m.captured] : 0) : 0; return won >= 2 && loss >= Math.max(220, won * 65) ? [f, m.san, 1, w.san, NAME[w.captured]] : null;
  }
  // Works for as long as live() says so.
  async function run(live) { on = live; const mine = () => on === live && live(); while (mine()) { if (box.bank.length >= FULL) { await new Promise(r => setTimeout(r, 1000)); continue; } const x = await make(mine).catch(() => null); if (x && !box.bank.some(y => y[0] === x[0])) { box.bank.push(x); keep(); } await new Promise(r => setTimeout(r, 15)); } }
  // The next one: new positions first, then ready-made ones not seen yet, then the ones seen longest ago.
  function next() { let x; if (box.bank.length && (box.bank.length > 8 || Math.random() < .5 || box.seen.length >= BLUNDERS.length)) x = box.bank.splice(Math.random() * box.bank.length | 0, 1)[0]; else { let i; const un = BLUNDERS.map((_, k) => k).filter(k => !box.seen.includes(k)); if (un.length) i = un[Math.random() * un.length | 0]; else i = box.seen.shift(); box.seen.push(i); x = BLUNDERS[i]; } keep(); return x; }
  return { run, next, get ready() { return box.bank.length; } };
})();
