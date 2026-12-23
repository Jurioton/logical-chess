// Playing against the computer: "what if" after a wrong move, and Beat the master.
const Play = (() => {
  let run = 0; const stop = () => { run++; };
  const V = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const mat = (g, c) => g.board().flat().reduce((s, p) => s + (p ? V[p.type] * (p.color === c ? 1 : -1) : 0), 0);
  const pts = d => d === 1 ? '1 point' : d + ' points';
  const bar = (cp, side) => { const p = Math.round(APP.wp(cp) * 100); return `<div><div class="eval" role="img" aria-label="Your chances: about ${p} percent"><i style="width:${p}%"></i></div><p class="quiet">Your side of the bar shows how well you stand.</p></div>`; };
  const last = (g, extra) => Object.assign({ last: APP.lastOf(g) }, extra);

  // A good move that doesn't just repeat an earlier position.
  async function advise(g) {
    const key = f => f.split(' ').slice(0, 4).join(' '), after = m => { g.move(m); const k = key(g.fen()); g.undo(); return k; }, seen = new Set(), undone = [];
    for (let m; (m = g.undo());) { undone.push(m); seen.add(key(g.fen())); } undone.reverse().forEach(m => g.move(m));
    const top = await Engine.best(g.fen(), { ms: 700 }); if (!top || !seen.has(after(top))) return top;
    let best = null, score = -1e9; for (const m of g.moves({ verbose: true })) { if (seen.has(after(m))) continue; g.move(m); const f = g.fen(), mate = g.in_checkmate(), dull = g.game_over(); g.undo(); const v = mate ? 1e6 : dull ? 0 : -((await Engine.best(f, { ms: 60 })) || { cp: 0 }).cp; if (v > score) { score = v; best = m; } }
    return best || top;
  }

  async function whatIf(l, n, san, done) {
    stop(); const me = run, { $, on, esc, panel, draw } = APP, g = APP.gameAt(l, n - 1, san), side = l.side, m0 = mat(APP.gameAt(l, n - 1), side); let left = 4, cp = 0, story = `You played ${san}. Now see what happens.`;
    const show = (think, end) => {
      draw(g, last(g, end || think ? {} : { move }));
      panel(`<div class="crumb"><span>What if you play ${esc(san)}?</span></div><h2>${end ? 'So that is why' : think ? 'The computer is thinking…' : 'Your turn'}</h2><p class="say">${esc(story)}</p>${bar(cp)}
        <div class="row">${end ? '<button class="go" id="again">Back to the question</button>' : `<button id="again">I’ve seen enough</button>`}</div>${end || think ? '' : `<p class="quiet">Play on the board. ${left} ${left === 1 ? 'move' : 'moves'} left in this try-out.</p>`}`);
      on('again', () => { stop(); done(); });
    };
    const diff = () => { const d = mat(g, side) - m0; return d < 0 ? `You are ${pts(-d)} of material worse off than before.` : d > 0 ? `You have won ${pts(d)} of material.` : 'No material has changed hands.'; };
    const over = () => { if (!g.game_over()) return false; story = g.in_checkmate() ? (g.turn() === side ? 'Checkmate. That move let your opponent finish the game.' : 'Checkmate! You turned it around against the computer.') : 'It ends in a draw.'; cp = g.in_checkmate() ? (g.turn() === side ? -10000 : 10000) : 0; show(false, true); return true; };
    async function reply() {
      show(true); const r = await Engine.best(g.fen(), { ms: 500 }); if (me !== run || !r) return;
      const a = g.move(r); cp = -r.cp; if (over()) return;
      story = `The computer answers ${a.san}. ${diff()}`; if (left <= 0) { story += cp < -150 ? ' Your position is much worse now.' : cp < -50 ? ' Your opponent stands a little better.' : cp > 150 ? ' You still stand well, but the game’s move was stronger.' : ' The chances are about even, so you gave up the advantage of the better move.'; return show(false, true); }
      show(false);
    }
    function move(s) { if (me !== run) return; g.move(s); left--; if (!over()) reply(); }
    if (!over()) reply();
  }

  function master(id) {
    stop(); const me = run, { on, esc, panel, draw, save } = APP, l = APP.byId(id) || BOOK[id.slice(5) - 1], [ply, task] = MASTER[id], side = l.side, foe = side === 'w' ? l.black : l.white; APP.busy = 'master';
    let g = APP.gameAt(l, ply), skill = save.level === 'own' ? 12 : 3, good = 0, story = task, hint = '', used = false; APP.stage(side, `${foe} (computer)`, 'You');
    const show = (think, end) => {
      draw(g, last(g, end || think ? {} : { move, arrows: hint }));
      panel(`<div class="crumb"><span>Beat the master: ${esc(l.title)}, game ${id.slice(5)}</span></div><h2>${end || (think ? 'The computer is thinking…' : 'Your move')}</h2><p class="say">${esc(story)}</p>
      <div class="row">${end ? '<button class="go" id="again">Play it again</button><button id="how">See how the master did it</button><button id="out">Back</button>' : `<button id="help" ${think ? 'disabled' : ''}>Show me a good move</button><button id="undo" ${think || g.history().length < ply + 2 ? 'disabled' : ''}>Take back</button><button class="plain" id="out">Stop</button>`}</div>
      ${end ? '' : `<fieldset class="lv"><legend>The computer plays</legend>${[[0, 'Softly'], [3, 'Fairly'], [12, 'Strongly'], [20, 'Like a master']].map(([k, t]) => `<button id="sk${k}" data-sk="${k}" aria-pressed="${k === skill}">${t}</button>`).join('')}</fieldset><p class="quiet">Win by checkmate, or play so well that the computer gives up.</p>`}`);
      on('again', () => master(id)); on('how', () => { location.hash = 'read-' + id.slice(5); }); on('out', APP.leave);
      on('undo', () => { g.undo(); g.undo(); good = 0; story = 'Taken back. Try something else.'; hint = ''; show(false); });
      on('help', async () => { const h = document.getElementById('help'); h.disabled = true; h.textContent = 'Looking…'; const r = await advise(g); if (me === run && r) { hint = r.from + r.to; used = true; show(false); } });
      APP.app.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { skill = +b.dataset.sk; APP.app.querySelectorAll('[data-sk]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    };
    const won = t => { const first = !save.master[id]; APP.save.master[id] = 1; APP.played(); APP.store(); story = t + (first ? APP.byId(id) ? ' You earned 50 points, and your idea card is gold when the lesson is finished.' : ' You earned 50 points.' : ''); show(false, 'You beat the master'); APP.toast('You beat the master!', side + 'k'); };
    const over = () => {
      if (!g.game_over()) return false; hint = '';
      if (g.in_checkmate() && g.turn() !== side) won('Checkmate!'); else { story = g.in_checkmate() ? 'Checkmate. The computer found a way out and won.' : 'It is a draw. You were winning, so look for the moment it slipped.'; Sound.play('bad'); show(false, g.in_checkmate() ? 'The computer won' : 'A draw'); } return true;
    };
    async function move(s) {
      if (me !== run) return; g.move(s); hint = ''; if (over()) return; show(true);
      const full = await Engine.best(g.fen(), { ms: 350 }); if (me !== run) return; const mine = full ? -full.cp : 0;
      good = mine >= 1000 ? good + 1 : 0; if (good >= 2) return won('The computer gives up.');
      const r = skill >= 20 ? full : await Engine.best(g.fen(), { ms: 250, skill: skill === 3 ? 1 : skill === 12 ? 8 : skill }); if (me !== run || !r) return;
      const a = g.move(r); if (over()) return; story = `The computer plays ${a.san}. ` + (mine > 500 ? 'You are winning clearly.' : mine > 150 ? 'You are still well ahead.' : mine > -100 ? 'Careful, your lead is almost gone.' : 'You are in trouble now. Taking back is allowed.'); show(false);
    }
    show(false); Engine.boot();
  }
  return { whatIf, master, stop };
})();
