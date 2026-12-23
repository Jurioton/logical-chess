// Runs the beginner course, the opening traps, the two-minute start and Spot the blunder.
const School = (() => {
  const L = s => (s || '').split(' ').filter(Boolean);
  // A one-piece "game" for collecting stars. It answers the same questions the board asks a real game.
  function starGame(s) {
    const col = s.p[0], ty = s.p[1]; let at = s.at; const stars = new Set(L(s.st)), block = new Set(L(s.bl));
    const dirs = { r: [[1, 0], [-1, 0], [0, 1], [0, -1]], b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], n: [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] }; dirs.q = dirs.k = [...dirs.r, ...dirs.b];
    return { stars, turn: () => col, history: () => [], in_checkmate: () => false, get: q => q === at ? { color: col, type: ty } : block.has(q) ? { color: col, type: 'p' } : null,
      moves({ square }) { if (square && square !== at) return []; const o = []; for (const [dx, dy] of dirs[ty]) { let x = at.charCodeAt(0) - 97, y = +at[1]; for (let k = 0; k < ('nk'.includes(ty) ? 1 : 8); k++) { x += dx; y += dy; const q = 'abcdefgh'[x] + y; if (x < 0 || x > 7 || y < 1 || y > 8 || block.has(q)) break; o.push({ from: at, to: q, san: q }); if (stars.has(q)) break; } } return o; },
      go(q) { at = q; return stars.delete(q); } };
  }
  const setup = s => { const g = new Chess(); if (s.f) g.load(s.f); L(s.l).forEach(m => g.move(m)); return g; };
  const right = (g, s, san) => /#$/.test(san) || (s.ok === 'any' ? !(s.no || {})[san] : s.ok !== 'mate' && s.ok.includes(san));

  function unit(id) {
    const U = [...COURSE, ...TRAPS].find(u => u.id === id); if (!U) return false; const trap = TRAPS.includes(U), { esc, on, panel, save } = APP; APP.busy = 'unit';
    const rec = save.course[id] || {}; let i = rec.done ? 0 : rec.n || 0, side = null, board;
    const top = () => `<div class="crumb"><span>${trap ? 'Opening trap' : 'Beginner course'}: ${esc(U.title)}</span></div><div class="track" role="img" aria-label="Step ${i + 1} of ${U.steps.length}">${U.steps.map((_, k) => `<i class="${k < i ? 'got' : k === i ? 'now' : ''}"></i>`).join('')}</div>`;
    const put = (g, o = {}) => { const h = g.history({ verbose: true }), m = h[h.length - 1]; board.show(g, Object.assign({ last: m ? [m.from, m.to] : [] }, o)); APP.$('#moved').textContent = ''; APP.$('#turn').textContent = ''; };
    function step() {
      const s = U.steps[i], sd = s.w ? 'w' : s.b || U.b ? 'b' : 'w'; if (sd !== side) { side = sd; board = APP.stage(side, side === 'w' ? 'Black' : 'White', `You play ${side === 'w' ? 'White' : 'Black'}`); }
      let tries = 0; const intro = i ? '' : `<h2>${esc(U.title)}</h2><p>${esc(U.idea)}</p>`;
      const next = (won, text) => { panel(top() + (won ? `<h2 class="good">${won}</h2>` : '') + `<p class="say">${esc(text)}</p><div class="row"><button class="go" id="next">${i + 1 < U.steps.length ? 'Next' : 'Finish'}</button></div>`); on('next', () => advance(won ? (tries ? 2 : 5) : 0)); const b = document.getElementById('next'); if (b) b.focus({ preventScroll: true }); };
      const foot = extra => `<div class="row">${extra || ''}${i ? '<button class="plain" id="prev">Back</button>' : ''}</div>`, wire = () => on('prev', () => { i--; step(); });
      if (s.s === 'show') { put(setup(s), { arrows: s.a, squares: s.q }); if (s.l) Sound.play('move'); panel(top() + intro + `<p class="say">${esc(s.x)}</p>` + foot('<button class="go" id="next">Got it</button>')); on('next', () => advance(0)); wire(); return; }
      if (s.s === 'pick') {
        const g = setup(s), ask = note => { put(g, { arrows: s.a, squares: s.q }); const ord = s.o.map((t, k) => [t, k]).sort((a, b) => a[0].length * 7 % 5 - b[0].length * 7 % 5); panel(top() + intro + `<p class="say">${esc(s.x)}</p>${note ? '<p class="tip" role="alert">Not quite. Look at the arrows and count again.</p>' : ''}<div class="pick">${ord.map(([t, k]) => `<button id="o${k}" data-o="${k}">${esc(t)}</button>`).join('')}</div>` + foot());
          APP.app.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (+b.dataset.o === s.r) { Sound.play('good'); next('Right', s.y); } else { tries++; Sound.play('bad'); ask(1); } }); wire(); }; return ask(0);
      }
      if (s.s === 'star') {
        const g = starGame(s), all = g.stars.size, go = q => { const hit = g.go(q); Sound.play(hit ? 'star' : 'move'); if (!g.stars.size) { put(g); return next('All collected', s.y); } show(); }, show = () => { put(g, { move: go, stars: [...g.stars] }); const c = APP.$('#cnt'); if (c) c.textContent = `${all - g.stars.size} of ${all} stars`; };
        panel(top() + intro + `<p class="say">${esc(s.x)}</p><p class="quiet" id="cnt"></p><p class="quiet">Click the piece, then a dotted square. You can also drag it.</p>` + foot()); wire(); return show();
      }
      const g = setup(s), ask = (note, arrows) => {
        put(g, { move, arrows: arrows || s.a, squares: s.q });
        panel(top() + intro + `<p class="say">${esc(s.x)}</p>${note ? `<p class="tip" role="alert">${esc(note)}</p>` : ''}` + foot(`${s.h ? '<button id="hint">Hint</button>' : ''}${tries > 1 ? '<button id="tell">Show me</button>' : ''}`)); wire();
        on('hint', () => { tries = Math.max(tries, 1); ask(s.h); });
        on('tell', () => { const a = s.ok === 'mate' ? g.moves().find(m => m.endsWith('#')) : s.ok[0], m = g.moves({ verbose: true }).find(m => m.san === a); ask(`The move is ${a}. Play it.`, m.from + m.to); });
      };
      function move(san) {
        if (right(g, s, san)) { g.move(san); put(g); Sound.san(san); setTimeout(() => Sound.play('good'), 120); return next(/#/.test(san) ? 'Checkmate!' : `${san} is right`, s.y); }
        tries++; Sound.play('bad'); const no = s.no || {}, t = g.fen(); g.move(san); const stale = g.in_stalemate(); g.load(t);
        ask(stale ? 'That is stalemate. The king has no move but isn’t in check, so it’s a draw.' : no[san] || no.default || `${san} isn’t it. ${tries > 1 && s.h ? s.h : 'Look again.'}`);
      }
      ask('');
    }
    function advance(p) {
      const r = APP.save.course[id] || { pts: 0, got: {} }; r.got = r.got || {}; if (p > (r.got[i] || 0)) { r.pts = (r.pts || 0) + p - (r.got[i] || 0); r.got[i] = p; }
      i++; r.n = i; const first = !r.done && i >= U.steps.length; if (i >= U.steps.length) r.done = true; APP.save.course[id] = r; APP.played(); APP.store();
      i < U.steps.length ? step() : end(first);
    }
    function end(first) {
      const list = trap ? TRAPS : COURSE, nx = list[list.indexOf(U) + 1], after = nx || (trap ? null : TRAPS[0]); if (first) Sound.play('win');
      panel(`<h2>${esc(U.title)}: done</h2><p class="rule">${esc(U.idea)}</p><p>${trap ? 'You earned this trap’s idea card, and its page is in your notebook.' : nx ? 'One more step on the path.' : 'You finished the beginner course and earned the card “Solid foundations”.'}</p><div class="row">${after ? `<button class="go" id="next">Next: ${esc(after.title)}</button>` : '<button class="go" id="next">On to the master games</button>'}<button id="out">Back home</button></div>`);
      on('next', () => { location.hash = after ? after.id : 'game-1'; }); on('out', APP.leave);
    }
    step(); return true;
  }

  function level() {
    const { esc, on, panel } = APP; APP.busy = 'level'; let i = 0, score = 0;
    const step = () => {
      if (i >= PLACEMENT.length) return end(); const s = PLACEMENT[i], g = setup(s), b = APP.stage(s.b ? 'b' : 'w', '', '');
      const answer = san => { const ok = san && right(g, s, san); if (ok) score++; Sound.play(ok ? 'good' : 'bad'); i++; if (san) g.move(san); b.show(g, {}); setTimeout(() => { if (APP.busy === 'level') step(); }, 700); };
      b.show(g, { move: answer }); panel(`<div class="crumb"><span>Find my level, ${i + 1} of ${PLACEMENT.length}</span></div><h2>${esc(s.x)}</h2><p class="quiet">You play ${s.b ? 'Black' : 'White'}. One try each, and it’s fine not to know.</p><div class="row"><button id="skip">I don’t know</button><button class="plain" id="out">Stop</button></div>`); on('skip', () => answer('')); on('out', APP.leave);
    };
    const end = () => {
      const [go, name, why] = score <= 2 ? ['basics-1', 'the beginner course', 'Start with the basics. It’s quick, and each lesson takes a few minutes.'] : score <= 3 ? ['basics-4', 'lesson 4 of the beginner course', 'You know how the game works. Now make your pieces safe, and then learn the opening traps.'] : ['game-1', 'the master games', 'You see tactics well. You’re ready for the first master game.'];
      APP.save.placed = go; APP.save.group = score <= 3 ? 'new' : 'mid'; if (score >= 5) { APP.save.level = 'own'; APP.save.group = 'top'; } APP.played(); APP.store(); panel(`<h2>You got ${score} of ${PLACEMENT.length}</h2><p class="say">${why}</p><div class="row"><button class="go" id="next">Start ${name}</button><button id="out">Choose myself</button></div>`); on('next', () => { location.hash = go; }); on('out', APP.leave);
    };
    step(); return true;
  }

  function blunder() {
    const { esc, on, panel } = APP; APP.busy = 'blunder'; const token = blunder.t = {}; let left = 60, right = 0, run = 0, wrong = [], tick, b, cur, lock = true, side = null;
    const alive = () => blunder.t === token && APP.busy === 'blunder', cost = c => c === 'mate' ? 'It allows checkmate.' : `It loses a ${c}.`;
    const at = x => { const g = new Chess(x[0]), m = g.move(x[1]); return [g, m]; };
    const view = msg => { panel(`<div class="crumb"><span>Spot the blunder</span><span id="best">Best: ${APP.save.best}</span></div><div class="eval"><i id="time" style="width:${left / .6}%"></i></div><h2 id="ttl">${msg || `${cur[1].color === 'w' ? 'White' : 'Black'} played ${esc(cur[1].san)}`}</h2><p class="say" id="say">Is it a blunder or a fine move?</p><div class="two"><button id="yes">Blunder</button><button id="no">Fine</button></div><p class="quiet"><b>${right}</b> right${run > 2 ? `, ${run} in a row` : ''}. A wrong answer costs 5 seconds.</p>`); on('yes', () => answer(1)); on('no', () => answer(0)); };
    const next = () => { const x = Fresh.next(), sd = x[0].split(' ')[1]; cur = at(x); cur.x = x; if (sd !== side) { side = sd; b = APP.stage(side, '', ''); } b.show(cur[0], { last: [cur[1].from, cur[1].to], arrows: cur[1].from + cur[1].to }); view(); lock = false; };
    const answer = v => {
      if (lock || !alive()) return; lock = true; const x = cur.x, ok = v === x[2]; ok ? (right++, run++) : (run = 0, left = Math.max(0, left - 5), wrong.push(x), x[2] ? APP.slip(x[4] === 'mate' ? 'mate' : 'hang', x[0], x[1], '', 'blunder') : APP.slip('ghost', x[0], x[1], '', 'blunder')); Sound.play(ok ? 'good' : 'bad');
      const r = x[3] && cur[0].moves({ verbose: true }).find(m => m.san === x[3]); if (r) b.show(cur[0], { last: [cur[1].from, cur[1].to], arrows: r.from + r.to + 'r' });
      const t = APP.$('#ttl'); t.textContent = ok ? 'Right' : x[2] ? 'It was a blunder' : 'That move was fine'; t.className = ok ? 'good' : 'bad'; APP.$('#say').textContent = x[2] ? `${cost(x[4])} The answer is ${x[3]}.` : 'Nothing is lost.';
      setTimeout(() => { if (alive() && left > 0) next(); else if (alive()) end(); }, ok ? 900 : 1900);
    };
    const end = () => {
      clearInterval(tick); lock = true; const rec = right > APP.save.best; if (rec) APP.save.best = right; APP.played(); APP.store(); Sound.play('win');
      panel(`<h2>${right} right in one minute</h2><p class="say">${rec ? 'That is your best score so far.' : `Your best is ${APP.save.best}.`} ${right >= 12 ? 'You have an eagle eye.' : 'Get 12 to earn the card “Eagle eye”.'}</p><div class="row"><button class="go" id="again">One more round</button><button id="out">Back home</button></div>${wrong.length ? `<h3>The ones that fooled you</h3><div class="pick">${wrong.map((x, n) => `<button id="w${n}" data-w="${n}">${esc(x[1])}<small>${x[2] ? cost(x[4]) : 'It was fine.'}</small></button>`).join('')}</div>` : ''}`);
      on('again', blunder); on('out', APP.leave); APP.app.querySelectorAll('[data-w]').forEach(e => e.onclick = () => { const x = wrong[e.dataset.w], [g, m] = at(x), r = g.moves({ verbose: true }).find(q => q.san === x[3]); b.show(g, { last: [m.from, m.to], arrows: `${m.from}${m.to}${r ? ' ' + r.from + r.to + 'r' : ''}` }); });
    };
    b = APP.stage('w', '', ''); side = 'w'; b.show(new Chess(), {}); panel(`<h2>Spot the blunder</h2><p class="say">You see a move that was just played. Decide fast: is it a blunder, or is it fine? You have 60 seconds.</p><p class="quiet">Stockfish makes new positions while you are here, so they never run out.</p><div class="row"><button class="go" id="go">Start the clock</button><button class="plain" id="out">Back</button></div>`);
    on('out', APP.leave); on('go', () => { next(); tick = setInterval(() => { if (!alive()) return clearInterval(tick); if (lock) return; left = Math.max(0, left - .25); const t = APP.$('#time'); if (t) t.style.width = left / .6 + '%'; if (left <= 0) end(); }, 250); });
    Fresh.run(alive); blunder.key = e => { if (alive() && !lock) { if (e.key === 'b' || e.key === 'ArrowLeft') answer(1); if (e.key === 'f' || e.key === 'ArrowRight') answer(0); } }; return true;
  }
  addEventListener('keydown', e => blunder.key && blunder.key(e));
  return { unit, level, blunder };
})();
