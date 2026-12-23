// The home page, the idea cards and the notebook.
const Pages = (() => {
  const L = s => (s || '').split(' ').filter(Boolean);
  const mini = (el, side, g, a, q) => new Board(el, side).show(g, { arrows: a, squares: q });
  const lineGame = l => { const g = new Chess(); L(l).forEach(m => g.move(m)); return g; };
  function nextUp() {
    const S = APP.save, un = u => !(S.course[u.id] || {}).done, lastG = LESSONS.find(l => (S.at[l.id] || 0) > 0 && !APP.cardOn(l.id)); if (lastG) return [lastG.id, lastG.title, 'Carry on with your game'];
    const start = S.placed || (Object.keys(S.course).length ? 'basics-1' : ''), from = COURSE.findIndex(c => c.id === start); if (from >= 0) { const c = COURSE.slice(from).find(un); if (c) return [c.id, c.title, `Beginner course, lesson ${COURSE.indexOf(c) + 1}`]; const t = TRAPS.find(un); if (t) return [t.id, t.title, 'Opening trap']; }
    const g = LESSONS.find(l => !APP.cardOn(l.id)); if (g && start) return [g.id, g.title, 'Master game']; if (start) return ['blunder', 'Spot the blunder', 'Beat your best score']; return null;
  }
  const LEVELS = [['new', 'I’m new, or below 400', 'Start with how the pieces move, step by step.', 'basics-1', 'easy', 'learn', 'wp'], ['mid', 'Between 400 and 1000', 'Opening traps and master games, with three moves to choose from.', 'game-1', 'easy', 'masters', 'wn'], ['top', 'Above 1000', 'Master games where you find the moves yourself.', 'game-1', 'own', 'masters', 'wq']];
  function welcome() {
    const { app } = APP;
    app.innerHTML = `<div class="hero ask"><div class="in"><h1>What is your chess level?</h1><p>We’ll open the right place for you. You can change this at any time.</p><div class="levels">${LEVELS.map(l => `<button id="g-${l[0]}" data-g="${l[0]}"><img src="${PIECES[l[6]]}" alt=""><b>${l[1]}</b><span>${l[2]}</span></button>`).join('')}</div><div class="row"><button class="ghost" id="g-test">I’m not sure. Test me with five positions</button></div></div></div>`;
    app.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const l = LEVELS.find(x => x[0] === b.dataset.g); Object.assign(APP.save, { group: l[0], placed: l[3], level: l[4] }); APP.store(); location.hash = l[5]; });
    APP.on('g-test', () => { location.hash = 'level'; });
  }
  const wrap = (dark, body) => dark ? `<div class="hero"><div class="in">${body}</div></div>` : `<div class="low"><div class="in">${body}</div></div>`;
  const CREDITS = '<footer>The three full lessons are adapted for personal study from “Logical Chess: Move by Move” by Irving Chernev. Computer opponent: <a href="https://github.com/nmrugg/stockfish.js">Stockfish.js</a>, free software under the <a href="stockfish-license.txt">GPL</a>. Moves and marks checked with Stockfish. The move-by-move notes on the 33 games are written for this site. 3D by <a href="https://threejs.org">three.js</a>. Piece drawings by Colin M. L. Burnett. The players at the table are cartoons; nobody shown here has endorsed this site.</footer>';
  const PAGE = {
    home() {
      const { esc, save: S } = APP, nx = nextUp() || ['basics-1', 'How the pieces move', 'Beginner course'], g = LEVELS.find(l => l[0] === S.group);
      return `<div class="salon"><div class="words"><h1 aria-label="Logical Chess"><span>Log<span class="pawn"></span>cal</span> <span>Chess</span></h1><p>Carlsen against Nakamura, a real game from 18 December 2022. Move a piece for either player, or drag to walk around the table.</p><button class="go" id="go-on" data-go="${nx[0]}">${S.days.all ? 'Keep going' : 'Start here'}<small>${esc(nx[1])}</small></button></div>${Table.html()}</div>
      <div class="colophon"><div class="in"><p>Your level: ${g ? g[1].replace('I’m new, or below', 'new, or below') : 'not set'}. <button class="plain" id="relevel">Change my level</button></p>${CREDITS}</div></div>`;
    },
    learn: () => Scenes.knight(),
    traps: () => Scenes.web(),
    masters() {
      const { save: S } = APP, m = APP.missed();
      const part = (a, z, t) => `<h3 class="grp">${t}</h3><ul class="games">${BOOK.slice(a - 1, z).map(b => { const l = APP.byId('game-' + b.n), at = S.at['read-' + b.n] || 0, N = b.moves.split(' ').length; return `<li><b>${b.n}. ${APP.esc(b.title || l.title)}</b><small>${APP.esc(b.white)} against ${APP.esc(b.black)}, ${b.year}${at >= N ? '. Read to the end' : at ? `. You are at move ${Math.ceil(at / 2)} of ${Math.ceil(N / 2)}` : ''}</small><span class="acts"><button id="rd-${b.n}" data-go="read-${b.n}">Every move explained</button>${l ? `<button id="ls-${b.n}" data-go="${l.id}">Lesson with questions</button>` : ''}<button id="bt-${b.n}" data-go="master-game-${b.n}">${S.master['game-' + b.n] ? 'Beat it again' : 'Beat the master'}</button></span></li>`; }).join('')}</ul>`;
      return Tome.html() + wrap(0, `<section class="wide" id="all33"><h2>All 33 games</h2><p>In every game you see why each move was played, which moves were brilliant and which were blunders.</p>${part(1, 16, 'Attacking the king')}${part(17, 23, 'Queen’s pawn openings')}${part(24, 33, 'Plans of the masters')}</section>
      <section><h2>How much help?</h2><p>For the three games with a full lesson.</p><div class="seg"><button id="lv-easy" data-level="easy" aria-pressed="${S.level === 'easy'}"><b>Give me three moves to choose from</b><span>Good up to about 1000</span></button><button id="lv-own" data-level="own" aria-pressed="${S.level === 'own'}"><b>Let me find the move myself</b><span>Good from about 1000 upwards</span></button></div></section>
      <section><h2>Your missed moves</h2><p>${m.length ? `You have ${m.length} ${m.length === 1 ? 'position' : 'positions'} to try again, whenever you like.` : 'Moves you miss in a lesson wait here, so you can try them again.'}</p><button id="practise" ${m.length ? '' : 'disabled'}>Practise now</button></section>`);
    },
    play() {
      const S = APP.save;
      return Friend.html() + wrap(0, `<section class="wide"><h2>Spot the blunder</h2><p>Sixty seconds. A move appears: is it a blunder, or is it fine? ${S.best ? `Your best is ${S.best}.` : ''}</p><button class="go" id="go-blunder" data-go="blunder">Play a round</button></section>
      <section class="wide"><h2>Beat the master</h2><p>All 33 master games. Take over at the turning point and win against the computer. If you get stuck, see how the master did it.</p>${[[1, 16, 'Attacking the king'], [17, 23, 'Queen’s pawn openings'], [24, 33, 'Plans of the masters']].map(([a, z, t]) => `<h3 class="grp">${t}</h3><div class="traps three">${BOOK.slice(a - 1, z).map(b => { const id = 'game-' + b.n, me = b.side === 'w' ? b.white : b.black; return `<button id="m-${id}" data-go="master-${id}"><div class="mini" data-m="${b.n}"></div><b>${b.n}. Play as ${me.split(' ').pop()}</b><small>${S.master[id] ? 'Won' : `You are ${b.side === 'w' ? 'White' : 'Black'} against ${(b.side === 'w' ? b.black : b.white).split(' ').pop()}`}</small></button>`; }).join('')}</div>`).join('')}</section>`);
    },
    me() {
      const { esc, save: S } = APP, got = CARDS.filter(c => APP.cardOn(c.id)).length;
      return wrap(1, `<div class="lead"><div><h1>My progress</h1><p>${APP.points()} points so far.</p><div class="row"><button class="ghost" id="relevel">Change my level</button></div><fieldset class="skins"><legend>Colours</legend>${Object.keys(Skin.all).map(k => `<button class="ghost" data-skin-set="${k}" aria-pressed="${Skin.now === k}"><i style="background:linear-gradient(90deg,${Skin.all[k].dark3d[0]} 50%,${Skin.all[k].light} 0)"></i>${Skin.all[k].name}</button>`).join('')}</fieldset></div>${rank()}</div>`)
      + wrap(0, `<section class="wide"><h2>My notebook</h2><p>Your ideas, your notes and your mistakes, kept together. Every page can be downloaded.</p><div class="tiles books">
        <button id="nb-mistakes" data-go="notebook-mistakes"><span><b>My common mistakes</b><small>${S.slips.length ? `${S.slips.length} collected so far` : 'Fills up as you play'}</small></span></button>
        ${LESSONS.map(l => `<button id="nb-${l.id}" data-go="notebook-${l.id}"><span><b>${esc(l.title)}</b><small>Master game</small></span></button>`).join('')}
        ${TRAPS.map(t => `<button id="nb-${t.id}" data-go="notebook-${t.id}"><span><b>${esc(t.title)}</b><small>${(S.course[t.id] || {}).done ? 'Opening trap' : 'Opening trap, not finished yet'}</small></span></button>`).join('')}
        ${S.games.slice().reverse().map(m => `<button id="nb-${m.i}" data-go="notebook-match-${m.i}"><span><b>${m.res > 0 ? 'Won' : m.res < 0 ? 'Lost' : 'Drew'} against ${m.elo >= 3000 ? 'full strength' : m.elo}</b><small>Stockfish, ${new Date(m.d).toLocaleDateString()}</small></span></button>`).join('')}</div></section>
      <section class="wide"><h2>My idea cards</h2><p>${got} of ${CARDS.length} collected. Beat the master to turn a game card gold.</p><div class="cards">${CARDS.map((c, k) => { const on = APP.cardOn(c.id); return `<div class="card ${on ? 'on' : ''} ${S.master[c.id] ? 'gold' : ''}"><div class="mini" data-c="${k}"></div><b>${on ? esc(c.title) : 'Locked'}</b><small>${on ? esc(c.by) : esc(c.how)}</small></div>`; }).join('')}</div></section>`);
    }
  };
  function rank() {
    const S = APP.save, n = APP.points(), i = APP.rankAt(n), R = APP.RANKS, up = R[i + 1], st = APP.streak(), pct = up ? (n - R[i][1]) / (up[1] - R[i][1]) * 100 : 100;
    return `<div class="rank"><img src="${PIECES['w' + R[i][2]]}" alt=""><div><h3>${R[i][0]}</h3><div class="meter"><i style="width:${pct}%"></i></div><p>${up ? `${up[1] - n} points to ${up[0]}` : 'The highest rank'}</p>${S.days.all ? `<p>${st > 1 ? `${st} days played in this streak. ` : 'Your streak has started. '}Up to two days off never break it.</p>` : ''}</div></div>`;
  }
  function page(name) {
    const { app } = APP; app.innerHTML = PAGE[name]() + (name === 'masters' ? `<div class="low end"><div class="in">${CREDITS}</div></div>` : '');
    app.querySelectorAll('[data-i]').forEach(e => { const l = LESSONS[e.dataset.i]; mini(e, l.side, APP.gameAt(l, l.cover), ...l.coverMarks); });
    const near = new IntersectionObserver(L => L.forEach(x => { if (!x.isIntersecting) return; near.unobserve(x.target); const b = BOOK[x.target.dataset.m - 1]; mini(x.target, b.side, APP.gameAt(b, MASTER['game-' + b.n][0]), '', ''); }), { rootMargin: '500px' }); app.querySelectorAll('[data-m]').forEach(e => near.observe(e));
    app.querySelectorAll('[data-t]').forEach(e => { const t = TRAPS[e.dataset.t]; mini(e, t.b ? 'b' : 'w', lineGame(t.card[0]), t.card[1], t.card[2]); });
    app.querySelectorAll('[data-c]').forEach(e => { const c = CARDS[e.dataset.c]; if (!APP.cardOn(c.id)) return; const l = APP.byId(c.id); l ? mini(e, l.side, APP.gameAt(l, l.cover), ...l.coverMarks) : c.line ? mini(e, c.side, lineGame(c.line[0]), c.line[1], c.line[2]) : mini(e, 'w', new Chess(), '', ''); });
    app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { location.hash = b.dataset.go; }); ({ home: Table.mount, learn: Scenes.mountKnight, traps: Scenes.mountWeb, play: Friend.mount }[name] || (() => 0))(); if (name === 'masters') Tome.mount();
    app.querySelectorAll('[data-level]').forEach(b => b.onclick = () => { APP.save.level = b.dataset.level; APP.store(); app.querySelectorAll('[data-level]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    APP.on('practise', () => { const q = APP.missed(); if (q.length) APP.practise(q); }); APP.on('relevel', () => { Table.stop(); welcome(); APP.showBack(); window.scrollTo(0, 0); });
    return true;
  }
  const home = () => APP.save.group ? page('home') : welcome();

  /* notebook: the key positions of one game with your ideas, on the page and as a file */
  function svg(g, side, a, q) {
    const xy = s => { const x = s.charCodeAt(0) - 97, y = 8 - s[1]; return side === 'w' ? [x, y] : [7 - x, 7 - y]; }; let o = '<svg viewBox="0 0 8 8" xmlns="http://www.w3.org/2000/svg"><rect width="8" height="8" fill="' + Skin.c.light + '"/>';
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) o += `<rect x="${x}" y="${y}" width="1" height="1" fill="${Skin.c.dark}"/>`;
    L(q).forEach(s => { const [x, y] = xy(s); o += `<rect x="${x + .04}" y="${y + .04}" width=".92" height=".92" fill="none" stroke="${s[2] === 'r' ? '#97261a' : '#c48a1a'}" stroke-width=".08"/>`; });
    for (const f of 'abcdefgh') for (let r = 1; r < 9; r++) { const p = g.get(f + r); if (p) { const [x, y] = xy(f + r); o += `<use href="#${p.color + p.type}" x="${x}" y="${y}"/>`; } }
    L(a).forEach(s => { const [x1, y1] = xy(s.slice(0, 2)), [x2, y2] = xy(s.slice(2, 4)), c = { r: 'red', b: 'blue' }[s[4]] || 'gold'; o += `<line x1="${x1 + .5}" y1="${y1 + .5}" x2="${x2 + .5}" y2="${y2 + .5}" stroke="${{ red: '#97261a', blue: '#2f5573', gold: '#c48a1a' }[c]}" stroke-width=".14" stroke-opacity=".85" marker-end="url(#${c})"/>`; });
    return o + '</svg>';
  }
  const defs = () => `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(PIECES).map(([k, u]) => `<symbol id="${k}" viewBox="0 0 45 45" width="1" height="1"><image href="${u}" width="45" height="45"/></symbol>`).join('')}${[['red', '#97261a'], ['blue', '#2f5573'], ['gold', '#c48a1a']].map(([n, c]) => `<marker id="${n}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join('')}</defs></svg>`;
  // file = true writes notes as text for the download; on the page they stay editable.
  const note = (key, file) => { const t = APP.save.notes[key]; return file ? (t && t.trim() ? `<p class="mynote"><b>My note:</b> ${APP.esc(t)}</p>` : '') : APP.noteBox(key); };
  const entry = (pic, html) => `<section class="note"><div class="pic">${pic}</div><div>${html}</div></section>`;
  function gameBook(l, file) {
    const { esc, save: S } = APP, M = l.moves.split(' '), stops = APP.stopsOf(l), noted = Object.keys(S.notes).filter(k => k.startsWith(l.id + ':') && S.notes[k].trim()).map(k => +k.split(':')[1]).filter(n => l.notes[n]);
    const E = [...new Set([...stops, ...noted])].sort((a, b) => a - b).map(n => {
      const T = l.stops[n]; if (!T) { const N = l.notes[n]; return entry(svg(APP.gameAt(l, n), l.side, N[1], N[2]), `<h3>${APP.moveName(n, M[n - 1])}</h3><p>${esc(N[0])}</p>${note(l.id + ':' + n, file)}`); }
      const d = S.done[l.id + ':' + n], P = T.p[T.p.length - 1]; if (!d) return entry(svg(APP.gameAt(l, n - 1), l.side), `<h3>Move ${Math.ceil(n / 2)}: still to come</h3><p>${esc(T.q)}</p>`);
      const mine = [...(d.why || []).map(k => REASONS[k]), d.idea].filter(Boolean).join('. ');
      return entry(svg(APP.gameAt(l, n - 1, P[1]), l.side, P[2], P[3]), `<h3>${APP.moveName(n, M[n - 1])}</h3><p>${esc(T.q)}</p><p><b>You played:</b> ${esc(d.san || '')}</p>${mine ? `<p><b>Your idea:</b> ${esc(mine)}</p>` : ''}<p><b>Why ${esc(M[n - 1])} was played:</b> ${esc(T.t)}</p><p><b>Remember:</b> ${esc(T.rule)}</p>${note(l.id + ':' + n, file)}`);
    }).join('');
    const all = stops.every(n => S.done[l.id + ':' + n]), score = M.map((m, i) => (i % 2 ? '' : i / 2 + 1 + '. ') + m).join(' ');
    return `<h1>${esc(l.title)}</h1><p>${l.white} against ${l.black}, ${l.where}. ${l.opening}.</p><p>${esc(l.idea)}</p>${E}${all ? `<h2>What to take with you</h2><p>${esc(l.recap)}</p><h2>All the moves</h2><p>${score}</p>` : '<p>The summary and the full list of moves appear when you have played every critical moment.</p>'}`;
  }
  function trapBook(t, file) {
    const { esc } = APP, done = (APP.save.course[t.id] || {}).done; if (!done) return `<h1>${esc(t.title)}</h1><p>${esc(t.idea)}</p><p>This page fills in when you finish the trap.</p>`;
    return `<h1>${esc(t.title)}</h1><p>${esc(t.idea)}</p>${note(t.id, file)}${t.steps.map((s, i) => { const g = new Chess(); L(s.l).forEach(m => g.move(m)); const side = s.w ? 'w' : s.b || t.b ? 'b' : 'w', M = g.moves({ verbose: true }), m = s.s !== 'move' ? null : s.ok === 'mate' ? M.find(m => /#/.test(m.san)) : s.ok === 'any' ? null : M.find(m => m.san === s.ok[0]);
      return entry(svg(g, side, m ? m.from + m.to : s.a, s.q), `<h3>${m ? m.san : s.s === 'move' ? 'A safe move' : 'The setup'}</h3><p>${esc(s.x)}</p>${s.y ? `<p>${esc(s.y)}</p>` : ''}<p><b>Moves so far:</b> ${L(s.l).map((m, k) => (k % 2 ? '' : k / 2 + 1 + '. ') + m).join(' ')}</p>`); }).join('')}`;
  }
  // kind: [what goes wrong, what to do about it, lesson that helps]
  const KINDS = {
    hang: ['You leave pieces where they can be taken', 'Before you let go of a piece, check every enemy piece that can reach that square.', 'basics-4'], mate: ['You miss danger to your own king', 'After you choose a move, look for the other side’s checks first.', 'basics-7'],
    missmate: ['You miss checkmates', 'When their king has few squares, look at every check you have, even strange ones.', 'basics-8'], missfree: ['You miss chances to win material', 'Start every move by asking what you can capture, and whether it is protected.', 'basics-5'],
    slow: ['Your position slips without a clear reason', 'When nothing is happening, improve your worst piece and ask what your opponent wants.', 'game-17'], ghost: ['You see dangers that aren’t there', 'Count attackers and defenders before you worry. Many scary moves are fine.', 'basics-5'],
    't-king': ['You miss chances to attack the king', 'Look at the pawns in front of their king. Has one moved? How many of your pieces can join in?', 'game-1'], 't-def': ['You overlook what needs protecting', 'Ask what your opponent’s last move attacks before you make your own plan.', 'basics-4'],
    't-cen': ['You forget the centre', 'Pieces in the middle do more. Prefer moves that help you there.', 'game-3'], 't-dev': ['You choose slow squares for your pieces', 'Give each new piece a square that fits your plan.', 'game-3'], 't-line': ['You leave open lines unused', 'Find the file that is open, or about to open, and put a rook on it.', 'game-17'],
    't-rem': ['You forget to remove the defender', 'If a target is guarded, ask which piece guards it and whether you can trade or distract that piece.', 'game-3'], 't-att': ['You add too few attackers', 'Count attackers and defenders on the target. Bring one more piece.', 'game-17'], 't-tempo': ['You move without making a threat', 'If a piece has to move, look for a square where it attacks something.', 'game-17'],
    't-stop': ['You forget your opponent’s plan', 'Ask what they would play if it were their turn, and stop it.', 'game-17'], 't-next': ['You rush instead of preparing', 'Ask what your next move will be, and whether this one helps it.', 'game-17']
  };
  const nameOf = id => (APP.byId(id) || [...COURSE, ...TRAPS].find(u => u.id === id)).title;
  function mistakes(file) {
    const { esc } = APP, by = {}; APP.save.slips.forEach(s => { if (KINDS[s.k]) (by[s.k] = by[s.k] || []).push(s); }); const K = Object.keys(by).sort((a, b) => by[b].length - by[a].length), src = s => s === 'match' ? 'a game against Stockfish' : s === 'blunder' ? 'Spot the blunder' : `“${esc(nameOf(s))}”`;
    if (!K.length) return '<h1>My common mistakes</h1><p>Nothing here yet. Play a master game, Spot the blunder or a full game, and your mistakes are sorted here, so you can see what to work on.</p>';
    const top = by[K[0]].length;
    return `<h1>My common mistakes</h1><p>From your last ${APP.save.slips.length} mistakes. Work on the first one, and the rest gets easier.</p>${K.map(k => `<section class="kind"><h2>${KINDS[k][0]}</h2><div class="bar"><i style="width:${by[k].length / top * 100}%"></i></div><p>${by[k].length} ${by[k].length === 1 ? 'time' : 'times'}. <b>Try this:</b> ${KINDS[k][1]}</p>${file ? `<p>Lesson that helps: ${esc(nameOf(KINDS[k][2]))}</p>` : `<button data-go="${KINDS[k][2]}">Practise: ${esc(nameOf(KINDS[k][2]))}</button>`}
      <div class="ex">${by[k].slice(-3).reverse().map(s => `<figure>${svg(new Chess(s.f), s.f.split(' ')[1], APP.two(s))}<figcaption>${s.src === 'blunder' ? (k === 'ghost' ? `${esc(s.m)} was fine` : `${esc(s.m)} was the blunder`) : `You played ${esc(s.m)}${s.b ? `, better was ${esc(s.b)}` : ''}`}. From ${src(s.src)}.</figcaption></figure>`).join('')}</div></section>`).join('')}`;
  }
  const score = m => m.moves.map((x, i) => (i % 2 ? '' : i / 2 + 1 + '. ') + x).join(' ');
  function matchBook(m, file) {
    const { esc } = APP, foe = m.elo >= 3000 ? 'full strength' : `about ${m.elo}`, g = new Chess(); m.moves.forEach(x => g.move(x));
    return `<h1>${m.res > 0 ? 'You won' : m.res < 0 ? 'You lost' : 'You drew'} against Stockfish, ${foe}</h1><p>${new Date(m.d).toLocaleDateString()}. You played ${m.side === 'w' ? 'White' : 'Black'}.</p>${note('match:' + m.i, file)}${m.worst.map(x => entry(svg(new Chess(x.f), m.side, APP.two(x)), `<h3>${APP.moveName(x.n + 1, esc(x.san))}</h3><p>Better was <b>${esc(x.b)}</b>.${x.r ? ` The strongest answer to your move was ${esc(x.r)}.` : ''}</p><p>${KINDS[x.k][1]}</p>${note(`match:${m.i}:${x.n}`, file)}`)).join('')}${entry(svg(g, m.side), `<h3>The final position</h3><p>${score(m)}</p>`)}`;
  }
  function notebook(id) {
    const { app, on, save: S } = APP, l = APP.byId(id), t = TRAPS.find(t => t.id === id), m = /^match-/.test(id) && S.games.find(m => m.i === id.slice(6)), make = l ? f => gameBook(l, f) : t ? f => trapBook(t, f) : m ? f => matchBook(m, f) : id === 'mistakes' ? mistakes : null; if (!make) return false; APP.busy = 'notebook';
    app.innerHTML = `<div class="book"><div class="row"><button id="out">Back</button><button class="go" id="dl" data-dl ${APP.saver ? '' : 'hidden'}>Download this page</button>${m ? `<button id="pgn" data-dl ${APP.saver ? '' : 'hidden'}>Download the moves (PGN text)</button>` : ''}${l || t ? '<button id="open">Go to the lesson</button>' : ''}</div><p id="msg" class="quiet" role="status"></p>${defs()}${make(false)}</div>`;
    APP.wireNotes(); app.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { location.hash = b.dataset.go; }); on('out', () => { location.hash = 'me'; }); on('open', () => { location.hash = id; });
    const put = async (filename, data, ok) => { const msg = document.getElementById('msg'); try { await APP.saver.save({ filename, data }); msg.textContent = ok; } catch (e) { msg.textContent = e && e.code === 'declined' ? 'Not saved. You can download it any time.' : 'The file couldn’t be saved here. Try opening this page in a browser on a computer.'; } };
    on('dl', () => {
      const css = 'body{font:18px/1.5 Garamond,Georgia,serif;color:#2f1c0e;background:#f7ecd3;max-width:860px;margin:0 auto;padding:28px 20px}h1,h2,h3{line-height:1.15;margin:0 0 8px}h2{margin-top:28px}p{margin:0 0 8px}.note{display:grid;grid-template-columns:260px 1fr;gap:22px;border-top:1px solid #c8ab7c;padding:20px 0;break-inside:avoid}.mynote{background:#e6d3ac;padding:8px 12px;white-space:pre-wrap}svg{width:100%;display:block}.ex{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}figure{margin:0}figcaption{font-size:14px;margin-top:6px}.bar{height:8px;background:#e6d3ac;margin-bottom:8px}.bar i{display:block;height:100%;background:#7c2a1a}@media(max-width:600px){.note,.ex{grid-template-columns:1fr}}';
      put(`chess-notebook-${id}.html`, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My chess notebook</title><style>${css}</style></head><body>${defs()}${make(true)}</body></html>`, 'Saved. Open the file in any browser. You can print it from there too.');
    });
    on('pgn', () => { const you = 'Me', sf = `Stockfish (${m.elo >= 3000 ? 'full' : m.elo})`, r = m.res === 0 ? '1/2-1/2' : (m.res > 0) === (m.side === 'w') ? '1-0' : '0-1'; put(`chess-game-${m.i}.txt`, `[Event "Logical chess lessons"]\n[Date "${m.d.slice(0, 10).replace(/-/g, '.')}"]\n[White "${m.side === 'w' ? you : sf}"]\n[Black "${m.side === 'w' ? sf : you}"]\n[Result "${r}"]\n\n${score(m)} ${r}\n`, 'Saved. You can paste these moves into any chess site.'); });
    return true;
  }
  const go = h => PAGE[h] && h !== 'home' ? page(h) : /^read-\d+$/.test(h) ? Tome.read(+h.slice(5)) : h === 'level' ? School.level() : h === 'friend' ? page('play') : h === 'blunder' ? School.blunder() : /^master-/.test(h) && MASTER[h.slice(7)] ? (Play.master(h.slice(7)), true) : /^notebook-/.test(h) ? notebook(h.slice(9)) : /^(basics|trap)-/.test(h) ? School.unit(h) : false;
  return { home, go, notebook };
})();
