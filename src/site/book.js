// The master games as an antique book: a cover, an index spread, then two pages for each of the 33 games.
const Tome = (() => {
  const PAGES = 68, ROM = n => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, '');
  const PARTS = [[1, 16, 'Part one', 'Attacking the king'], [17, 23, 'Part two', 'Queen’s pawn openings'], [24, 33, 'Part three', 'Plans of the masters']];
  let at = 0, busy = false; // at: 0 is the closed book, otherwise the left (or, on a phone, the only) page
  const lesson = b => APP.byId('game-' + b.n), title = b => b.title || lesson(b).title, still = () => matchMedia('(prefers-reduced-motion:reduce)').matches, single = () => innerWidth <= 820;
  const after = (b, n) => { const g = new Chess(); b.moves.split(' ').slice(0, n).forEach(m => g.move(m)); return g; };
  const last = s => s.split(' ').pop(), len = b => b.moves.split(' ').length;
  const list = (a, z) => BOOK.filter(b => b.n >= a && b.n <= z).map(b => `<li><button data-turn="${b.n * 2 + 1}"><span class="t">${b.n}. ${APP.esc(title(b))}${lesson(b) ? ' <img src="' + PIECES.bn + '" alt="(full lesson)">' : ''}</span><i></i><span>${b.n * 2 + 1}</span></button></li>`).join('');
  const part = p => `<h3><small>${p[2]}</small>${p[3]}</h3><ol>${list(p[0], p[1])}</ol>`;
  function leaf(p) {
    const { esc, save: S } = APP, foot = `<span class="no">${p}</span>`;
    if (p === 1) return `<div class="pg index"><h2>Index of games</h2>${part(PARTS[0])}<p class="key2"><img src="${PIECES.bn}" alt=""> A full lesson with questions. Every move of every game is explained.</p>${foot}</div>`;
    if (p === 2) return `<div class="pg index">${part(PARTS[1])}${part(PARTS[2])}${foot}</div>`;
    const b = BOOK[(p - 1 >> 1) - 1], l = lesson(b), who = b.side === 'w' ? b.white : b.black;
    if (p % 2) {
      const seen = S.at['read-' + b.n] || 0, ls = l && (S.at[l.id] || 0);
      return `<div class="pg open"><p class="num">Game ${ROM(b.n)}</p><h2>${esc(title(b))}</h2><p class="vs">${esc(b.white)} <i>against</i> ${esc(b.black)}</p><div class="plate"><div data-plate="${b.n}"></div></div><p class="cap"><b>${APP.moveName(b.key[0], b.moves.split(' ')[b.key[0] - 1])}</b><br>${esc(b.key[1])}</p>
        <div class="row">${l ? `<button class="go" data-go="${l.id}" id="open-${l.id}">${APP.cardOn(l.id) ? 'See your results' : ls ? 'Continue the lesson' : 'Start the lesson'}</button><button data-go="read-${b.n}">Every move explained</button>` : `<button class="go" data-go="read-${b.n}" id="open-${b.n}">${seen ? 'Carry on with this game' : 'Open this game'}</button>`}</div>${foot}</div>`;
    }
    const words = b.about; const res = b.side === 'w' ? '1–0' : '0–1';
    return `<div class="pg info"><p class="num">About the game</p><p class="drop">${esc(words)}</p><dl>${[['White', b.white], ['Black', b.black], ['Played in', `${b.place}, ${b.year}`], ['Opening', b.open], ['Result', `${res}, ${who} won in ${Math.ceil(len(b) / 2)} moves`]].map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl><h3>What to look for</h3><p>${esc(b.look)}</p><h3>The first moves</h3><p>${b.moves.split(' ').slice(0, 8).map((m, i) => (i % 2 ? '' : `<b>${i / 2 + 1}.</b> `) + esc(m)).join(' ')}</p>${l ? `<p class="mine">Your lesson: ${APP.ptsOf(l)} of ${APP.maxOf(l)} points. <button class="plain" data-go="notebook-${l.id}" id="nb-${l.id}">Open your notebook page</button></p>` : S.at['read-' + b.n] > len(b) ? `<p class="mine">You guessed ${S.at['read-' + b.n] - len(b) - 1} of ${b.side === 'w' ? Math.ceil(len(b) / 2) : len(b) >> 1} moves at your best.</p>` : ''}${foot}</div>`;
  }
  const cover = () => `<button class="cover" id="uncover"><span class="tool"><span class="t1">Master Games</span><span class="gilt" style="--k:url(&quot;${PIECES.bk.replace(/"/g, "%22")}&quot;)"></span><span class="t2">Thirty-three games<br>move by move</span></span><span class="hint">Open the book</span></button>`;
  const pages = p => single() ? leaf(p) : leaf(p) + leaf(p + 1), norm = p => single() ? Math.max(1, Math.min(PAGES, p)) : Math.max(1, Math.min(PAGES - 1, p % 2 ? p : p - 1));
  function dress(root) {
    root.querySelectorAll('[data-plate]').forEach(e => { if (e.firstChild) return; const b = BOOK[e.dataset.plate - 1], l = lesson(b); new Board(e, b.side).show(after(b, b.key[0]), { last: APP.lastOf(after(b, b.key[0])) }); });
    root.querySelectorAll('[data-go]').forEach(x => x.onclick = () => { location.hash = x.dataset.go; });
    root.querySelectorAll('[data-turn]').forEach(x => x.onclick = () => turn(+x.dataset.turn));
  }
  function shell() {
    const el = document.getElementById('tome'); if (!el) return; el.className = 'tome' + (at ? '' : ' shut') + (single() ? ' one' : '');
    el.innerHTML = at ? `<div class="spread">${pages(at)}</div>` : cover(); dress(el); APP.on('uncover', uncover); bar();
  }
  function bar() {
    const b = document.getElementById('tomebar'); if (!b) return; b.hidden = !at; if (!at) return;
    const step = single() ? 1 : 2; document.getElementById('pgprev').disabled = at <= 1; document.getElementById('pgnext').disabled = at + step > PAGES; document.getElementById('pgidx').disabled = at === 1; document.getElementById('pgnow').textContent = single() ? `Page ${at} of ${PAGES}` : `Pages ${at} and ${at + 1} of ${PAGES}`;
  }
  // Turning a page: a loose leaf swings over the spine while the pages below are already the new ones.
  async function turn(to, sweep) {
    to = norm(to); const el = document.getElementById('tome'), sp = el && el.querySelector('.spread'); if (busy || !sp || to === at) return; const from = at, fwd = to > from; at = to; Sound.play('page');
    const one = single(); if (still()) { shell(); return; } busy = true; const f = document.createElement('div'), H = sp.offsetHeight, far = Math.abs(to - from) > 2 && !one ? 3 : 1, waits = [];
    f.className = 'flip'; el.append(f); f.style.height = H + 'px'; el.style.minHeight = H + 'px';
    if (one) {
      f.innerHTML = `<div class="turn ${fwd ? '' : 'back'}"><div class="face">${leaf(fwd ? from : to)}</div></div>`; if (fwd) sp.innerHTML = leaf(to); dress(f); dress(sp);
      waits.push(f.firstChild.animate(fwd ? [{ transform: 'rotateY(0)' }, { transform: 'rotateY(-105deg)' }] : [{ transform: 'rotateY(-105deg)' }, { transform: 'rotateY(0)' }], { duration: 620, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' }).finished);
    } else {
      const old = [leaf(from), leaf(from + 1)], nu = [leaf(to), leaf(to + 1)]; sp.innerHTML = fwd ? old[0] + nu[1] : nu[0] + old[1]; dress(sp); let h = '';
      for (let i = 0; i < far; i++) { const a = i === 0, z = i === far - 1, blank = '<div class="pg blank"></div>'; h += `<div class="turn ${fwd ? '' : 'back'}" style="z-index:${far - i}"><div class="face">${fwd ? (a ? old[1] : blank) : (z ? nu[1] : blank)}</div><div class="face rear">${fwd ? (z ? nu[0] : blank) : (a ? old[0] : blank)}</div></div>`; }
      f.innerHTML = h; dress(f);
      [...f.children].forEach((t, i) => { const A = fwd ? [0, -180] : [-180, 0], d = 900, o = i * 130; waits.push(t.animate(A.map(r => ({ transform: `rotateY(${r}deg)` })), { duration: d, delay: o, easing: 'cubic-bezier(.45,.05,.55,.95)', fill: 'both' }).finished); setTimeout(() => { t.style.zIndex = 10 + i; }, o + d / 2); });
    }
    await Promise.all(waits.map(w => w.catch(() => 0))); f.remove(); el.style.minHeight = ''; busy = false; if (el.isConnected) { shell(); if (one && el.getBoundingClientRect().top < 0) el.scrollIntoView(); }
  }
  async function uncover() {
    if (busy) return; const el = document.getElementById('tome'), c = el.querySelector('.cover'); Sound.play('page'); if (!still()) { busy = true; await c.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(-100deg)' }], { duration: 800, easing: 'cubic-bezier(.45,.05,.75,.6)', fill: 'forwards' }).finished.catch(() => 0); busy = false; if (!el.isConnected) return; }
    at = 1; shell();
  }
  // What is printed on a page of the 3D book.
  function info(p) {
    const rows = (a, z) => BOOK.filter(b => b.n >= a && b.n <= z).map(b => ({ text: `${b.n}. ${title(b)}`, page: b.n * 2 + 1, full: !!lesson(b) })), P = q => ({ name: q[2], title: q[3], rows: rows(q[0], q[1]) });
    if (p < 3) return { kind: 'index', parts: p === 1 ? [P(PARTS[0])] : [P(PARTS[1]), P(PARTS[2])] };
    const S = APP.save, b = BOOK[(p - 1 >> 1) - 1], l = lesson(b), M = b.moves.split(' '), g = after(b, b.key[0]), won = b.side === 'w' ? b.white : b.black;
    if (p % 2) { const c = choices(b); return { kind: 'open', num: `Game ${ROM(b.n)}`, title: title(b), vs: `${b.white} against ${b.black}`, side: b.side, game: g, last: APP.lastOf(g), move: APP.moveName(b.key[0], M[b.key[0] - 1]), cap: b.key[1], b1: c[0][0], g1: c[0][1], b2: c[1] && c[1][0], g2: c[1] && c[1][1] }; }
    return { kind: 'about', about: b.about, facts: [['White', b.white], ['Black', b.black], ['Played in', `${b.place}, ${b.year}`], ['Opening', b.open], ['Result', `${b.side === 'w' ? '1–0' : '0–1'}, ${won.split(' ').pop()} won in ${Math.ceil(M.length / 2)} moves`]], look: b.look, first: M.slice(0, 8).map((m, i) => (i % 2 ? '' : `${i / 2 + 1}. `) + m).join(' '), mine: l ? `Your lesson: ${APP.ptsOf(l)} of ${APP.maxOf(l)} points` : S.at['read-' + b.n] > M.length ? `You guessed ${S.at['read-' + b.n] - M.length - 1} moves at your best` : '' };
  }
  // The ways into a game: carry on, or start again from its first move.
  function choices(b) { const l = lesson(b), id = l ? l.id : 'read-' + b.n, n = APP.save.at[id] || 0, mid = n > 0 && n < len(b); const all = ['Every move explained', '0:read-' + b.n]; return l ? APP.cardOn(l.id) ? [['See your results', id], ['Start from the opening', '0:' + id], all] : n ? [['Continue the lesson', id], ['Start from the opening', '0:' + id], all] : [['Start the lesson', '0:' + id], all] : mid ? [['Carry on', id], ['Start from the opening', '0:' + id]] : [['Start from the opening', '0:' + id]]; }
  const enter = go => { if (go.startsWith('0:')) { go = go.slice(2); APP.fresh = go; } if (location.hash === '#' + go) dispatchEvent(new Event('hashchange')); else location.hash = go; };
  const ARROW = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M25 8 13 20l12 12"/><path d="M13 20h20"/></svg>';
  let D3 = null;
  function html() { return `<div class="desk"><div id="lib" class="lib"><button class="pgturn l" id="pgprev" aria-label="Previous page">${ARROW}</button><button class="pgturn r" id="pgnext" aria-label="Next page">${ARROW}</button><button id="skip" hidden>Skip</button><p class="setting" id="libwait">Fetching the book…</p></div><div id="pgtext" class="sr"></div><div id="tome" class="tome" hidden></div><div class="row" id="tomebar"><button class="go" id="act1"></button><button id="act2"></button><button id="act3"></button><button id="pgidx">Index</button><button id="shutit">Close the book</button><button class="plain" id="again">Drop it from the shelf again</button><span id="pgnow" aria-live="polite"></span></div></div>`; }
  function tools() {
    const $ = id => document.getElementById(id); if (!$('tomebar') || !D3) return; const p = D3.page, shut = D3.shut || !p, film = !!D3.phase, one = D3.one, cur = one && D3.focus > 0 ? p + 1 : p; at = p; $('tomebar').hidden = film; $('skip').hidden = !film; $('pgprev').hidden = $('pgnext').hidden = film; $('pgprev').disabled = shut; $('pgnext').disabled = !shut && cur + (one ? 1 : 2) > PAGES; $('pgidx').hidden = shut || p === 1; $('shutit').hidden = shut; $('again').hidden = !shut;
    const b = !shut && p > 2 ? BOOK[(p - 1 >> 1) - 1] : null, c = b ? choices(b) : []; if (shut) c.push(['Open the book', '']); [1, 2, 3].forEach(i => { const e = $('act' + i), q = c[i - 1]; e.hidden = !q; if (q) { e.textContent = q[0]; e.onclick = () => q[1] ? enter(q[1]) : D3.open(1); } }); const tx = $('pgtext'); if (tx.dataset.p !== String(p)) { tx.dataset.p = p; tx.innerHTML = p === 1 ? BOOK.map(q => `<button data-turn="${q.n * 2 + 1}">${q.n}. ${title(q)}</button>`).join('') : b ? `<p>${b.white} against ${b.black}, ${b.place}, ${b.year}. ${b.about} ${b.look}</p>` : ''; tx.querySelectorAll('button').forEach(e => e.onclick = () => D3.turn(+e.dataset.turn)); }
    $('pgnow').textContent = shut ? '' : one ? `Page ${cur} of ${PAGES}${b ? `. ${title(b)}` : ''}` : `Pages ${p} and ${p + 1} of ${PAGES}${b ? `. ${title(b)}` : ''}`;
  }
  async function mount3() {
    const el = document.getElementById('lib'), S = APP.save, first = !S.seen.shelf && !at, d = await Tome3D.mount(el, { page: at ? (at % 2 ? at : at - 1) : 0, info, curtain: async () => { while (Burn.busy) await new Promise(r => setTimeout(r, 40)); }, onPage: () => D3 && tools(), onTurn: p => D3.turn(p % 2 ? p : p - 1), onGo: enter, onOpen: () => D3.open(1) }); if (!d) return; D3 = d; d.scene.lost = () => el.isConnected && plain(); const w = document.getElementById('libwait'); if (w) w.remove(); const { on } = APP;
    const step = k => { if (d.busy || d.shut) { if (d.shut && k > 0 && !d.busy) d.open(1); return; } if (d.one && d.focus !== k) return d.pan(k); if (k < 0 && d.page <= 1) return d.close(); const t = d.page + 2 * k; if (t < PAGES) d.turn(t).then(() => { if (d.one && k < 0) d.pan(1); }); }; D3.step = step;
    on('pgprev', () => step(-1)); on('pgnext', () => step(1)); on('pgidx', () => d.turn(1)); on('shutit', () => d.close().then(tools)); on('skip', () => d.skip()); const film = async () => { const r = d.intro(); tools(); await r; tools(); }; on('again', film); tools(); el.classList.add('ready');
    if (first && !Stage.still()) { S.seen.shelf = 1; APP.store(); film(); }
  }
  // Without 3D: the same book as flat pages.
  function plain() { D3 = null; Stage.close(); const l = document.getElementById('lib'), t = document.getElementById('tome'); if (!l) return; l.remove(); t.hidden = false; document.getElementById('tomebar').innerHTML = '<button id="pgprev">Previous page</button><button id="pgidx">Index</button><button id="shutit">Close the book</button><span id="pgnow" aria-live="polite"></span><button id="pgnext">Next page</button>'; mountFlat(); }
  function mount() { D3 = null; mount3().catch(e => { console.warn(e); plain(); }); }
  function mountFlat() {
    busy = false; if (at) at = norm(at); shell(); const { on } = APP, step = d => turn(at + d * (single() ? 1 : 2)); on('pgprev', () => step(-1)); on('pgnext', () => step(1)); on('pgidx', () => turn(1)); on('shutit', () => { at = 0; shell(); });
    const el = document.getElementById('tome'); let x0 = null, y0; el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => { if (x0 === null || !at) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) step(dx < 0 ? 1 : -1); }, { passive: true });
  }
  addEventListener('keydown', e => { if (D3 && document.getElementById('lib') && !/INPUT|TEXTAREA/.test(e.target.tagName)) { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); D3.step(k); } return; } if (!document.getElementById('tome') || !at || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); turn(at + k * (single() ? 1 : 2)); } });
  let wide = single(); addEventListener('resize', () => { if (single() !== wide) { wide = single(); if (document.getElementById('tome') && !D3 && !document.getElementById('lib') && !busy) { if (at) at = norm(at); shell(); } } });

  /* ---------- reading one game, or guessing the winner's moves ---------- */
  function read(n) {
    const b = BOOK[n - 1]; if (!b) return false; at = n * 2 + 1; const { esc, on, draw, panel, save: S } = APP, id = 'read-' + n, M = b.moves.split(' '), N = M.length, me = b.side, mine = i => (i % 2 === 0) === (me === 'w');
    APP.busy = 'read'; APP.stage(me, me === 'w' ? b.black : b.white, me === 'w' ? b.white : b.black); const key = APP.$('.key'); if (key) key.remove(); let p = APP.fresh === id ? 0 : Math.min(S.at[id] || 0, N), guess = false, right = 0, asked = 0, tries = 0, auto = 0, msg = '', tone = ''; if (p >= N) p = 0; APP.fresh = '';
    const alive = () => APP.busy === 'read' && location.hash === '#' + id, halt = () => { clearTimeout(auto); auto = 0; }, FEN = q => after(b, q).fen(); let film = 0, seeing = '';
    const deepOpen = () => S.deep === undefined ? S.group !== 'new' : S.deep;
    const keep = v => { if (v > (S.at[id] || 0)) { S.at[id] = v; APP.played(); APP.store(); } };
    const go = q => { film++; seeing = ''; p = Math.max(0, Math.min(N, q)); msg = ''; tone = ''; keep(p); show(); };
    const score = () => M.map((m, i) => (i % 2 ? '' : `<b>${i / 2 + 1}.</b> `) + (guess && i >= p ? (i === p ? '…' : '') : `<button class="mv" data-ply="${i + 1}" ${i + 1 === p ? 'aria-current="true"' : ''}>${esc(m)}${(([s, k]) => s ? `<sup class="m-${k}">${s}</sup>` : '')(Why.sign(n, i + 1))}</button>`)).filter((x, i) => !guess || i <= p).join(' ');
    function show() {
      if (!alive()) return halt(); const g = after(b, p), end = p === N, turnMine = guess && !end && mine(p); const know = p > 0 && !turnMine && Why.of(n, p), fen0 = know ? FEN(p - 1) : ''; draw(g, turnMine ? { move: tryIt } : know ? Why.pics(n, p, fen0, g) : p === b.key[0] ? { squares: APP.lastOf(g)[1] } : {});
      const over = end ? `${g.in_checkmate() ? 'Checkmate.' : me === 'w' ? 'Black gave up here.' : 'White gave up here.'} ${me === 'w' ? b.white : b.black} won.` : '', say = [msg, over, know || turnMine ? '' : p === b.key[0] ? b.key[1] : p === 0 && !msg ? b.look : ''].filter(Boolean).join(' '), keep3 = end && Why.learn(n).length ? `<div class="keep3"><h3>What to remember</h3><ul>${Why.learn(n).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '';
      panel(`<div class="crumb"><span>Game ${ROM(n)}: ${esc(title(b))}</span></div>${guess && !end ? '' : `<div class="row walk"><button id="first" ${p ? '' : 'disabled'}>Start</button><button id="prev" ${p ? '' : 'disabled'}>Back</button><button class="go" id="nx" ${end ? 'disabled' : ''}>Next move</button><button id="auto" ${end ? 'disabled' : ''}>${auto ? 'Pause' : 'Play'}</button></div>`}<h2 class="${tone}">${turnMine ? `Your move for ${me === 'w' ? 'White' : 'Black'}` : p ? APP.moveName(p, esc(M[p - 1])) : 'The starting position'}</h2>${say ? `<p class="${know ? 'after' : 'say'}">${turnMine && Why.ready ? Why.rich(say, new Set()) : esc(say)}</p>` : ''}${turnMine && Why.ready ? '<div class="gloss" id="gloss" role="status" hidden></div>' : ''}${know ? Why.html(n, p, fen0, g, p === b.key[0] ? 'The turning point: ' + b.key[1] : '', deepOpen()) : p && !turnMine && !Why.ready ? '<p class="quiet">Fetching the explanations…</p>' : ''}${keep3}
        ${guess ? `<p class="quiet">${right} right out of ${asked} so far.</p>` : ''}${turnMine ? `<div class="row"><button id="tell">Show me the move</button><button id="noguess">Stop guessing</button></div>` : guess && !end ? '' : `<div class="row"><button id="guess">${end ? 'Guess the winner’s moves from the start' : 'Guess the winner’s moves'}</button></div>`}
        <p class="moves score">${score()}</p>${APP.noteBox(id)}<div class="row"><button class="plain" id="tobook">Back to the book</button><button class="plain" id="beatit">Beat the master from the turning point</button></div>`);
      Why.wire(APP.app, see, v => { if (S.deep !== v) { S.deep = v; APP.store(); } }); on('beatit', () => { halt(); location.hash = 'master-game-' + n; });
      APP.wireNotes(); on('first', () => { halt(); go(0); }); on('prev', () => { halt(); go(p - 1); }); on('nx', () => { halt(); go(p + 1); }); on('tobook', () => { location.hash = 'masters'; });
      on('auto', () => { if (auto) { halt(); return show(); } const next = () => { if (!alive() || p >= N) { halt(); if (alive()) show(); return; } const o = Why.of(n, p + 1); auto = p + 1 >= N ? 0 : setTimeout(next, Math.max(2600, (o ? o.t.length : 0) * 52)); go(p + 1); }; next(); });
      on('guess', () => { halt(); guess = true; right = asked = tries = 0; if (p >= N) p = 0; msg = ''; reply(); }); on('noguess', () => { guess = false; msg = ''; tone = ''; show(); }); on('tell', () => { asked++; tries = 0; step(`The game went ${M[p]}.`, 'ok'); });
      APP.app.querySelectorAll('[data-ply]').forEach(x => x.onclick = () => { halt(); if (!guess) go(+x.dataset.ply); }); const c = APP.$('.mv[aria-current]'), box = APP.$('.score'); if (c) box.scrollTop = c.offsetTop - box.offsetTop - 40;
    }
    // Plays a line from "Look deeper" on the board, then goes back to the game.
    async function see(kind) {
      halt(); const my = ++film, [fen, moves] = Why.lineOf(n, p, kind, FEN(p - 1), after(b, p)), g = new Chess(fen), wait = ms => new Promise(r => setTimeout(r, ms)), ok = () => my === film && alive(); const back = () => { film++; const q = after(b, p); draw(q, Why.pics(n, p, FEN(p - 1), q)); const x = APP.$('#backline'); if (x) x.remove(); };
      const btn = APP.$(`[data-see="${kind}"]`), old = APP.$('#backline'); if (old) old.remove(); const w = document.createElement('p'); w.id = 'backline'; w.className = 'watch'; w.innerHTML = '<span aria-live="polite">Look at the board…</span> <button type="button">Back to the game</button>'; w.lastChild.onclick = back; btn.closest('.line').append(w); const bd = document.querySelector('.stage .board'); if (bd && bd.getBoundingClientRect().bottom < 80) bd.scrollIntoView({ block: 'start', behavior: still() ? 'auto' : 'smooth' });
      draw(g, {}); APP.$('#moved').textContent = 'What if'; await wait(650); const done = []; for (const m of moves.split(' ')) { if (!ok()) return; const a = g.move(m); if (!a) break; done.push(m); draw(g, { arrows: a.from + a.to }); APP.$('#moved').textContent = 'What if'; w.firstChild.textContent = done.join(' '); await wait(1100); }
    }
    function step(text, t) { const o = Why.of(n, p + 1); film++; msg = text; tone = t; p++; if (p >= N) { keep(N + 1 + right); msg += ` You guessed ${right} of ${asked} moves.`; if (right) Sound.play('win'); guess = false; return show(); } keep(p); show(); msg = text + (o ? ' ' + o.t : p === b.key[0] ? ' ' + b.key[1] : ''); setTimeout(() => { if (alive() && guess) reply(); }, 700); }
    function reply() { if (p < N && !mine(p)) { const m = M[p], o = Why.of(n, p + 1); p++; msg = (msg ? msg + ' ' : '') + `${me === 'w' ? 'Black' : 'White'} played ${m}.${o ? ' ' + o.t : ''}`; if (p >= N) { keep(N + 1 + right); guess = false; } } show(); msg = ''; tone = ''; }
    async function tryIt(san) {
      if (san === M[p]) { asked++; if (!tries) right++; tries = 0; Sound.play('good'); return step(`${san} is the move.`, 'good'); }
      const p0 = p, f = after(b, p), g2 = after(b, p); g2.move(san); draw(g2, {}); const [x, y] = [await Engine.best(f.fen(), { ms: 250 }), g2.game_over() ? null : await Engine.best(g2.fen(), { ms: 250 })]; if (!alive() || p !== p0) return;
      const fine = g2.in_checkmate() || (x && y && APP.wp(x.cp) - APP.wp(-y.cp) <= .04); if (fine) { asked++; right++; tries = 0; Sound.play('good'); return step(`${san} is a good move too. The game went ${M[p]}.`, 'good'); }
      tries++; Sound.play('bad'); if (tries > 1) { asked++; tries = 0; return step(`${san} is not it either. The game went ${M[p]}.`, 'ok'); } msg = `${san} is not the strongest here. Try once more.`; show(); msg = '';
    }
    show(); Why.load().then(() => { if (alive() && !film) show(); }).catch(() => { const q = APP.$('.panel .quiet'); if (q && alive()) q.textContent = 'The explanations could not be fetched. Please check your connection and open the game again.'; }); return true;
  }
  return { html, mount, read, go: n => { at = n; } };
})();
