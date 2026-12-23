// Full games against Stockfish: choose a level, get a warning before a big blunder, and look back afterwards.
const Friend = (() => {
  const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }, elo = e => e >= 3000 ? 'Full strength' : 'about ' + e;
  let token = {};
  const live = t => t === token && APP.busy === 'friend';

  let D = {};
  function html() { const S = APP.save, P = S.vsPref || {}; D = { elo: P.elo || { new: 400, mid: 800, top: 1400 }[S.group] || 800, side: P.side || 'w', warn: P.warn !== false }; return Scenes.beast(D); }
  function mount() {
    token = {}; const S = APP.save; Scenes.mountBeast(D, () => { S.vsPref = D; play({ moves: [], log: [], elo: D.elo, side: D.side === 'r' ? 'wb'[Math.random() * 2 | 0] : D.side, warn: D.warn }); });
    APP.on('resume', () => play(S.game)); Engine.boot();
  }

  function play(M) {
    Stage.close(); if (location.hash !== '#friend') history.pushState(null, '', '#friend'); const t = token = {}, { esc, on, panel, draw } = APP, me = M.side, g = new Chess(); M = JSON.parse(JSON.stringify(M)); M.moves.forEach(m => g.move(m)); APP.busy = 'friend';
    APP.stage(me, `Stockfish, ${elo(M.elo)}`, 'You'); let pre = null, story = M.moves.length ? 'Welcome back. Your game is just as you left it.' : 'Good luck. Take your time.', hint = '';
    const keep = () => { M.moves = g.history(); APP.save.game = JSON.parse(JSON.stringify(M)); APP.store(); };
    const list = () => { const h = g.history(); let o = ''; h.forEach((m, i) => { if (i % 2 === 0) o += `<b>${i / 2 + 1}.</b> `; o += esc(m) + ' '; }); return o || 'No moves yet.'; };
    const look = () => { const f = g.fen(); pre = Engine.best(f, { ms: 250 }).then(r => r && Object.assign(r, { fen: f })); };
    function show(think) {
      draw(g, Object.assign({ last: APP.lastOf(g) }, think ? {} : { move, arrows: hint }));
      panel(`<div class="crumb"><span>Game against Stockfish, ${elo(M.elo)}</span></div><h2>${think ? 'Stockfish is thinking…' : g.in_check() ? 'Check! Your move' : 'Your move'}</h2><p class="say">${esc(story)}</p><p class="moves">${list()}</p>
        <div class="row"><button id="help" ${think ? 'disabled' : ''}>Show me a good move</button><button id="undo" ${think || g.history().length < 2 ? 'disabled' : ''}>Take back</button><button id="quit" ${think ? 'disabled' : ''}>Give up</button><button class="plain" id="out">Save and leave</button></div>`);
      const mv = APP.$('.moves'); mv.scrollTop = 1e6;
      on('out', () => { keep(); location.hash = 'play'; });
      on('undo', () => { g.undo(); g.undo(); M.log = M.log.filter(x => x.n < g.history().length); hint = ''; story = 'Taken back. Try another move.'; keep(); look(); show(); });
      on('help', async () => { const h = document.getElementById('help'); h.disabled = true; h.textContent = 'Looking…'; const r = await Engine.best(g.fen(), { ms: 700 }); if (live(t) && r) { hint = r.from + r.to; story = 'The arrow shows a good move. Can you see why it is good?'; show(); } });
      on('quit', e => { const b = e.currentTarget || e.target; if (b.dataset.sure) finish('You gave up this one', -1); else { b.dataset.sure = 1; b.textContent = 'Really give up?'; } });
    }
    async function move(san) {
      if (!live(t)) return; const f = g.fen(), n = g.history().length, P = pre; hint = ''; g.move(san); show(true);
      if (g.game_over()) return ended();
      let [a, b] = [await P, await Engine.best(g.fen(), { ms: 250 })]; if (!live(t)) return; let rec = null;
      // on a busy computer a quick look can be wrong, so a suspected blunder is checked again to a fixed depth
      if (a && b && a.cp + b.cp >= 200) { a = await Engine.best(f, { depth: 11 }); if (a) a.fen = f; b = await Engine.best(g.fen(), { depth: 11 }); if (!live(t)) return; }
      if (a && b && a.fen === f && a.engine === 'stockfish' && b.engine === 'stockfish') {
        const cl = c => Math.max(-1200, Math.min(1200, c)), loss = cl(a.cp) + cl(b.cp), drop = APP.wp(cl(a.cp)) - APP.wp(cl(-b.cp));
        if (loss >= 200 && drop > .1) {
          const q = new Chess(f), bm = q.move(a), w = g.move(b); g.undo(); const took = w && w.captured;
          const kind = a.near && a.cp > 0 ? 'missmate' : b.near && b.cp > 0 ? 'mate' : took && V[took] >= 3 ? 'hang' : bm && bm.captured ? 'missfree' : 'slow';
          rec = { n, san, k: kind, f, b: bm ? bm.san : '', r: w ? w.san : '', loss };
          if (M.warn) {
            draw(g, { last: APP.lastOf(g), arrows: ['hang', 'mate', 'slow'].includes(kind) ? b.from + b.to + 'r' : '' }); Sound.play('bad');
            const why = { missmate: 'You had a forced checkmate here. Look at every check.', mate: 'After this, Stockfish can force checkmate.', hang: `This lets Stockfish take your ${APP.pieceName[took]}. See the red arrow.`, missfree: 'You could win something here instead. Look at what you can capture.', slow: 'This makes your position much worse. The red arrow shows the answer.' }[kind];
            const go = await new Promise(res => { panel(`<h2 class="bad">Wait a moment</h2><p class="say">You want to play ${esc(san)}. ${esc(why)}</p><div class="row"><button class="go" id="fix">Choose another move</button><button id="keep">Play it anyway</button></div>`); on('fix', () => res(0)); on('keep', () => res(1)); });
            if (!live(t)) return; if (!go) { g.undo(); look(); story = 'Good, take another look.'; return show(); } show(true);
          }
        }
      }
      if (rec) M.log.push(rec); keep(); reply();
    }
    async function reply() {
      show(true); const r = await Engine.level(g.fen(), M.elo); if (!live(t) || !r) return; const a = g.move(r); keep(); if (g.game_over()) return ended();
      story = `Stockfish played ${a.san}.` + (a.captured ? ` It took your ${APP.pieceName[a.captured]}.` : '') + (g.in_check() ? ' You are in check.' : ''); look(); show();
    }
    function ended() { const mate = g.in_checkmate(), won = mate && g.turn() !== me; finish(won ? 'Checkmate. You won!' : mate ? 'Checkmate. Stockfish won' : g.in_stalemate() ? 'A draw by stalemate' : g.in_threefold_repetition() ? 'A draw: the same position came up three times' : 'A draw', won ? 1 : mate ? -1 : 0); }
    function finish(title, res) {
      const S = APP.save, v = S.vs[M.elo] = (S.vs[M.elo] || [0, 0, 0]).slice(), first = res > 0 && !v[0]; v[1 - res]++; const worst = M.log.slice().sort((a, b) => b.loss - a.loss).slice(0, 3).sort((a, b) => a.n - b.n), mine = g.history().filter((_, i) => (i % 2 === 0) === (me === 'w')).length, id = String(Date.now());
      worst.forEach(x => APP.slip(x.k, x.f, x.san, x.b, 'match')); S.games = [...S.games, { i: id, d: new Date().toISOString(), elo: M.elo, side: me, res, moves: g.history(), worst }].slice(-20); S.game = null; APP.played(); APP.store();
      const at = Engine.LEVELS.indexOf(M.elo), nx = Engine.LEVELS[at + (res > 0 ? 1 : res < 0 ? -1 : 0)] || M.elo; if (res > 0) APP.toast(first ? `First win at ${M.elo >= 3000 ? 'full strength' : M.elo}! +20 points` : 'You won!', me + 'k'); else Sound.play(res ? 'bad' : 'good');
      draw(g, { last: APP.lastOf(g) });
      panel(`<h2 class="${res > 0 ? 'good' : ''}">${title}</h2><p class="say">${mine - M.log.length} of your ${mine} moves were played without a big mistake.</p>${worst.length ? `<h3>The turning points</h3><p class="quiet">Click one to see the position. Red is what you played, gold is better.</p><div class="pick">${worst.map((x, i) => `<button id="w${i}" data-w="${i}">${APP.moveName(x.n + 1, esc(x.san))}<small>better: ${esc(x.b)}</small></button>`).join('')}</div>` : '<p>Stockfish found no big mistakes in your play.</p>'}
        <div class="row"><button class="go" id="again">${nx === M.elo ? 'Play again' : `Play ${nx >= 3000 ? 'at full strength' : 'at ' + nx}`}</button><button id="same">Same level again</button><button id="nb">Open in my notebook</button></div>`);
      if (nx === M.elo) document.getElementById('same').remove();
      const next = e => play({ moves: [], log: [], elo: e, side: me === 'w' ? 'b' : 'w', warn: M.warn }); on('again', () => next(nx)); on('same', () => next(M.elo)); on('nb', () => { location.hash = 'notebook-match-' + id; });
      APP.app.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const x = worst[b.dataset.w]; draw(new Chess(x.f), { arrows: APP.two(x) }); });
    }
    if (g.game_over()) return ended(); if (g.turn() === me) { look(); show(); } else reply();
  }
  return { html, mount };
})();
