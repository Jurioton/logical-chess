// A small chess board: draws a position, arrows and marked squares, and lets the learner move pieces.
class Board {
  constructor(el, side) {
    this.el = el; this.side = side; this.pcs = []; this.game = null; this.onMove = null; this.sel = null;
    el.classList.add('board');
    const files = 'abcdefgh';
    for (let i = 0; i < 8; i++) {
      const f = side === 'w' ? files[i] : files[7 - i], r = side === 'w' ? 8 - i : i + 1;
      el.insertAdjacentHTML('beforeend', `<small style="left:${i * 12.5 + 10.6}%;bottom:.8%">${f}</small><small style="left:.6%;top:${i * 12.5 + .8}%">${r}</small>`);
    }
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('viewBox', '0 0 8 8'); el.append(this.svg);
    el.addEventListener('pointerdown', e => this.down(e));
    el.addEventListener('pointermove', e => this.drag(e));
    el.addEventListener('pointerup', e => this.up(e));
    el.addEventListener('pointercancel', () => this.cancel());
  }
  xy(s) { const x = s.charCodeAt(0) - 97, y = 8 - s[1]; return this.side === 'w' ? [x, y] : [7 - x, 7 - y]; }
  at(e) {
    const r = this.el.getBoundingClientRect(); let x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8);
    if (x < 0 || y < 0 || x > 7 || y > 7) return null;
    if (this.side === 'b') { x = 7 - x; y = 7 - y; }
    return 'abcdefgh'[x] + (8 - y);
  }
  put(p) { const [x, y] = this.xy(p.s); p.el.style.left = x * 12.5 + '%'; p.el.style.top = y * 12.5 + '%'; }
  // game: a Chess object. opt: {last:[from,to], arrows, squares, move: callback}
  show(game, opt = {}) {
    this.game = game; this.onMove = opt.move || null; this.sel = null; this.cancel();
    const want = [];
    for (const f of 'abcdefgh') for (let r = 1; r < 9; r++) { const p = game.get(f + r); if (p) want.push({ k: p.color + p.type, s: f + r }); }
    let free = this.pcs.slice(); const next = [];
    for (const w of want) { const i = free.findIndex(p => p.k === w.k && p.s === w.s); if (i >= 0) { next.push(free[i]); free.splice(i, 1); w.done = 1; } }
    for (const w of want) if (!w.done) {
      const i = free.findIndex(p => p.k === w.k); let p;
      if (i >= 0) { p = free[i]; free.splice(i, 1); p.s = w.s; }
      else { const el = new Image(); el.src = PIECES[w.k]; el.alt = ''; el.draggable = false; this.el.insertBefore(el, this.svg); p = { k: w.k, s: w.s, el }; }
      this.put(p); next.push(p);
    }
    free.forEach(p => p.el.remove()); this.pcs = next;
    this.el.classList.toggle('live', !!this.onMove);
    this.el.setAttribute('role', 'img');
    const nm = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
    this.el.setAttribute('aria-label', 'Chess board. ' + ['w', 'b'].map(c => (c === 'w' ? 'White: ' : 'Black: ') + want.filter(w => w.k[0] === c).map(w => nm[w.k[1]] + ' ' + w.s).join(', ')).join('. '));
    this.marks = opt; this.paint();
  }
  paint() {
    const o = this.marks || {}, L = s => (s || '').split(' ').filter(Boolean);
    this.el.querySelectorAll(':scope>i').forEach(n => n.remove());
    const tile = (s, c) => { const [x, y] = this.xy(s), i = document.createElement('i'); i.className = c; i.style.left = x * 12.5 + '%'; i.style.top = y * 12.5 + '%'; this.el.prepend(i); };
    (o.last || []).forEach(s => tile(s, 'last'));
    L(o.squares).forEach(s => tile(s.slice(0, 2), s[2] === 'r' ? 'hr' : 'hs'));
    (o.stars || []).forEach(s => tile(s, 'star'));
    if (this.sel) { tile(this.sel, 'sel'); this.game.moves({ square: this.sel, verbose: true }).forEach(m => tile(m.to, 'dot')); }
    this.svg.innerHTML = L(o.arrows).map(a => {
      const [x1, y1] = this.xy(a.slice(0, 2)), [x2, y2] = this.xy(a.slice(2, 4)), c = { r: '#97261a', b: '#2f5573' }[a[4]] || '#c48a1a';
      const n = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / n, v = (y2 - y1) / n, w = .085, h = .24;
      const ax = x1 + .5 + u * .3, ay = y1 + .5 + v * .3, tx = x2 + .5 - u * .08, ty = y2 + .5 - v * .08, bx = tx - u * .42, by = ty - v * .42;
      const P = [[ax - v * w, ay + u * w], [bx - v * w, by + u * w], [bx - v * h, by + u * h], [tx, ty], [bx + v * h, by - u * h], [bx + v * w, by - u * w], [ax + v * w, ay - u * w]];
      return `<polygon points="${P.map(p => p.map(q => q.toFixed(3)).join()).join(' ')}" fill="${c}" fill-opacity=".86" stroke="#fbf0d3" stroke-width=".035"/>`;
    }).join('');
  }
  mine(s) { const p = s && this.game.get(s); return p && p.color === this.game.turn(); }
  legal(a, b) { return this.game.moves({ square: a, verbose: true }).find(m => m.to === b); }
  down(e) {
    if (!this.onMove) return; const s = this.at(e); if (!s) return;
    if (this.sel && this.legal(this.sel, s)) { this.play(this.sel, s); return; }
    if (this.mine(s)) {
      this.was = this.sel === s; this.sel = s; this.held = this.pcs.find(p => p.s === s); this.from = [e.clientX, e.clientY];
      try { this.el.setPointerCapture(e.pointerId); } catch {}
    } else this.sel = null;
    this.paint();
  }
  drag(e) {
    if (!this.held) return;
    if (!this.moving && Math.hypot(e.clientX - this.from[0], e.clientY - this.from[1]) < 6) return;
    this.moving = true; const r = this.el.getBoundingClientRect(), st = this.held.el; st.classList.add('drag');
    st.style.left = (e.clientX - r.left) / r.width * 100 - 6.25 + '%'; st.style.top = (e.clientY - r.top) / r.height * 100 - 6.25 + '%';
  }
  up(e) {
    if (!this.held) return; const s = this.at(e), a = this.sel, moved = this.moving, was = this.was; this.cancel();
    if (moved && s && a && this.legal(a, s)) return this.play(a, s);
    if (!moved && was) { this.sel = null; this.paint(); }
  }
  cancel() { if (this.held) { this.held.el.classList.remove('drag'); this.put(this.held); } this.held = null; this.moving = false; }
  play(a, b) { const m = this.legal(a, b), f = this.onMove; this.sel = null; if (m && f) f(m.san); }
}
