// Why a move was played, after Chernev: all his reasons, lines that can be played on the board, and chess words explained with one tap.
// The texts are in ideas.js, which is only fetched when a master game is opened.
const Why = (() => {
  // Chess words for someone who has never read a chess book. The first pattern that fits a word wins.
  const TERMS = [
    [/pawn storm/, 'Pawn storm', 'Pawns that run together at the enemy king to break the wall in front of him.'],
    [/passed (?:[a-h]-)?pawns?|free pawns?/, 'Passed pawn', 'A pawn with no enemy pawn in its way, in front or on the files beside it. It can run to the last row and become a queen.'],
    [/doubled pawns?|pawns are doubled/, 'Doubled pawns', 'Two pawns of one colour on the same file. They cannot protect each other.'],
    [/backward pawn/, 'Backward pawn', 'A pawn that has stayed behind its neighbours. No pawn can protect it, and it cannot safely step forward.'],
    [/lonely pawn/, 'Lonely pawn', 'A pawn with no friendly pawns on the files beside it, so only pieces can protect it. Books call it an isolated pawn.'],
    [/pawn chains?/, 'Pawn chain', 'Pawns that stand on a slant and protect each other. The weak point is the last one, the base.'],
    [/half-open file/, 'Half-open file', 'A file where one side has no pawn left. That side’s rook can press on the enemy pawn there.'],
    [/open (?:[a-h]-)?files?|open lines?/, 'Open file or line', 'A road without pawns. Rooks, bishops and queens can travel along it into the enemy camp.'],
    [/opens? the ([a-h])-file/, 'To open a file', 'A file is a column of squares, named a to h. It is open when no pawns are left on it, and then rooks can use it.'],
    [/([a-h])-file/, 'File', 'A column of eight squares from one player to the other, named a to h.'],
    [/seventh row/, 'Seventh row', 'The row where the enemy pawns start. A rook there attacks pawns and keeps the king at the edge.'],
    [/back row|last row/, 'Back row', 'The row at the edge of the board. A king there behind his own pawns can be mated by a rook or a queen, and a pawn that arrives there becomes a queen.'],
    [/discovered|uncovers?/, 'Discovered attack', 'One piece moves away and the piece behind it suddenly attacks.'],
    [/double check/, 'Double check', 'Two pieces give check at once. The king has to move, because nothing else can stop both.'],
    [/smothered mate/, 'Smothered mate', 'A knight gives checkmate to a king who is locked in by his own pieces.'],
    [/unpins?|pinned|pins?|pinning/, 'Pin', 'A piece is pinned when it stands in front of something more valuable. If it moves, the piece behind it is lost. If the king is behind it, it may not move at all.'],
    [/forks?/, 'Fork', 'One piece attacks two things at the same time. Only one of them can be saved.'],
    [/skewer/, 'Skewer', 'An attack on a valuable piece that has to move away, so that the piece behind it is taken.'],
    [/X-ray/, 'X-ray', 'A piece that looks through another piece at a target behind it.'],
    [/decoy/, 'Decoy', 'You give something up to pull an enemy piece to a bad square.'],
    [/overload(?:ed|ing)?/, 'Overload', 'A piece has two jobs and cannot do both. Attack one, and the other is left alone.'],
    [/zugzwang/, 'Zugzwang', 'Every possible move makes things worse, but you have to move.'],
    [/blockades?/, 'Blockade', 'A piece stands right in front of a pawn, so that it cannot move.'],
    [/outposts?/, 'Outpost', 'A strong square for a piece where no enemy pawn can chase it away.'],
    [/holes?/, 'Hole', 'A square that no pawn of that side can protect anymore. Enemy pieces love to settle there.'],
    [/masked battery|battery/, 'Battery', 'Two pieces on one line, one behind the other, that work together.'],
    [/rook lift/, 'Rook lift', 'A rook goes up a few rows and then sideways to join an attack.'],
    [/gambit/i, 'Gambit', 'An opening where you offer a pawn to get your pieces out faster.'],
    [/sacrifices?/, 'Sacrifice', 'Giving up a pawn or a piece on purpose to get something better.'],
    [/in-between move|move in between|step in between/, 'In-between move', 'Before the move everyone expects, you play a stronger threat first.'],
    [/taking in passing|takes in passing/, 'Taking in passing', 'When a pawn jumps two squares and lands beside an enemy pawn, that pawn may take it as if it had moved only one. Books call it en passant.'],
    [/majority/, 'Majority', 'More pawns than the enemy on one side of the board. They can make a passed pawn.'],
    [/initiative/, 'Initiative', 'You make the threats and the other side can only answer.'],
    [/bad bishop/, 'Bad bishop', 'A bishop whose own pawns stand on its colour and block its way.'],
    [/two bishops|pair of bishops/, 'Two bishops', 'Together they cover squares of both colours, which is strong when lines are open.'],
    [/endgames?|endings?/, 'Endgame', 'The part of the game when most pieces are gone. Now the king comes out and pawns try to become queens.'],
    [/castles?|castled|castling/, 'Castling', 'The king goes two squares to the side and the rook jumps over him. It makes the king safe and brings the rook out in one move.'],
    [/develops?|developed|developing|development/, 'Development', 'Bringing your knights, bishops, queen and rooks from their first squares into the game.'],
    [/gain of time|wins? (?:a move|time)|won time|win a moment/, 'Winning time', 'Your move does something useful and also makes a threat, so the enemy must spend a move to answer. Books call this move a tempo.'],
    [/the exchange/, 'The exchange', 'A rook for a bishop or a knight. The side that gets the rook has won the exchange.'],
    [/diagonals?/, 'Diagonal', 'A slanting line of squares of one colour. Bishops and queens travel along it.'],
    [/the centre/, 'The centre', 'The squares d4, e4, d5 and e5 and those around them. Pieces there reach every part of the board.'],
    [/long (?:light )?line|the long line/, 'The long line', 'A line of slanting squares from corner to corner, such as a1 to h8. Books call it the long diagonal.'],
    [/checkmate|mate\b|mated|mates\b/, 'Mate', 'Checkmate. The king is attacked and cannot escape. The game is over.'],
    [/threat(?:ens|s)?/, 'Threat', 'Something you will do on your next move if the enemy does nothing about it.']
  ];
  const esc = s => APP.esc(s); let waiting = null;
  const load = () => window.IDEAS ? Promise.resolve(window.IDEAS) : waiting = waiting || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'ideas.js'; s.onload = () => ok(window.IDEAS); s.onerror = () => { waiting = null; no(new Error('ideas.js')); }; document.head.append(s); });
  const of = (n, p) => window.IDEAS && p > 0 ? IDEAS[n].m[p - 1] : null, learn = n => window.IDEAS ? IDEAS[n].l : [], intro = n => window.IDEAS && IDEAS[n].i || [];
  // Marks the first use of each chess word as a button. seen is shared by all texts of one panel.
  function rich(text, seen) {
    const found = []; for (const [re, name] of TERMS) { if (seen.has(name)) continue; const m = new RegExp('(?<![\\w’-])(?:' + re.source + ')(?![\\w-])', re.flags).exec(text); if (!m || found.some(f => m.index < f[1] && m.index + m[0].length > f[0])) continue; found.push([m.index, m.index + m[0].length, name]); seen.add(name); }
    let out = '', at = 0; for (const [a, z, name] of found.sort((x, y) => x[0] - y[0])) { out += esc(text.slice(at, a)) + `<button type="button" class="term" data-term="${name}" aria-expanded="false">${esc(text.slice(a, z))}</button>`; at = z; } return out + esc(text.slice(at));
  }
  // A paragraph: chess words become buttons, and so does every line of moves that can be shown on the board.
  function para(text, o, seen) {
    let out = '', at = 0; (o.v || []).forEach(([l], i) => { const a = text.indexOf(l, at); if (a < 0) return; out += rich(text.slice(at, a), seen) + `<button type="button" class="see" data-see="${i}" title="Show it on the board">${esc(l)}</button>`; at = a + l.length; }); return out + rich(text.slice(at), seen);
  }
  // Everything Chernev says about the move, all of it open.
  function html(n, p) { const o = of(n, p), seen = new Set(); return o ? `<div class="gloss" id="gloss" role="status" hidden></div>${[o.t, ...(o.d || [])].map((t, i) => `<p class="${i ? 'more' : 'say'}">${para(t, o, seen)}</p>`).join('')}${o.v ? '<p class="quiet">Click a line of moves to see it on the board.</p>' : ''}` : ''; }
  // A line from the text: the position it starts from and its moves.
  const lineOf = (n, p, i) => { const [l, fen] = of(n, p).v[i]; return [fen, l.replace(/\d+\.(?:\.\.)?/g, '')]; };
  function wire(root, onSee) {
    const box = root.querySelector('#gloss'); root.querySelectorAll('.term').forEach(b => b.onclick = () => { const on = b.getAttribute('aria-expanded') === 'true', T = TERMS.find(t => t[1] === b.dataset.term); root.querySelectorAll('.term').forEach(x => x.setAttribute('aria-expanded', 'false')); if (!box) return; box.hidden = on; b.setAttribute('aria-expanded', String(!on)); if (!on) { box.innerHTML = `<b>${esc(T[1])}</b> ${esc(T[2])}`; (b.closest('p') || b).after(box); } });
    root.querySelectorAll('[data-see]').forEach(b => b.onclick = () => onSee(b.dataset.see));
  }
  // Squares named in the main idea are marked on the board.
  function pics(n, p) { const o = of(n, p); if (!o) return {}; let t = o.t; (o.v || []).forEach(([l]) => { t = t.replace(l, ''); }); return { squares: [...new Set(t.match(/(?<![\w.])[a-h][1-8]\b/g) || [])].slice(0, 4).join(' ') }; }
  return { load, of, learn, intro, html, wire, pics, lineOf, rich, get ready() { return !!window.IDEAS; } };
})();
