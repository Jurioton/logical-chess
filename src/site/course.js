// Beginner course, opening traps and the two-minute start.
// Steps: show = look, move = play a move, star = collect stars with one piece, pick = choose an answer.
// f: position (FEN), l: moves to play first, x: text, a: arrows, q: squares, ok: accepted moves or 'mate',
// no: replies to particular wrong moves, y: said when right, h: hint. Arrow and square colours are as in lessons.js.
const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const COURSE = [
{ id: 'basics-1', title: 'How the pieces move', idea: 'Every piece has its own way of moving. Collect the stars to get a feel for each one.', steps: [
  { s: 'star', p: 'wr', at: 'a1', st: 'a7 g7', x: 'The rook moves in straight lines, as far as it likes. Collect both stars.', y: 'Rooks love long, empty lines.' },
  { s: 'star', p: 'wb', at: 'c1', st: 'h6 f8', x: 'The bishop moves along diagonals. It always stays on squares of one colour.', y: 'That bishop will only ever visit dark squares.' },
  { s: 'star', p: 'wq', at: 'd1', st: 'd7 h3', x: 'The queen moves like a rook and a bishop together. She is your strongest piece.', y: 'Straight lines and diagonals: the queen does both.' },
  { s: 'star', p: 'wn', at: 'b1', st: 'c3 d5 f6', bl: 'b2 c2 d2 a2', x: 'The knight moves in an L: two squares one way, then one to the side. It is the only piece that can jump over others.', y: 'The pawns in the way didn’t matter. Knights jump.' },
  { s: 'star', p: 'wk', at: 'e1', st: 'f2 g3', x: 'The king moves one square in any direction. He is slow, so keep him safe.', y: 'If your king is trapped, the game is over. Everything else is about that.' },
  { s: 'move', f: '4k3/8/8/8/8/3p4/4P3/4K3 w - - 0 1', x: 'A pawn walks straight ahead but captures diagonally. Take the black pawn.', ok: ['exd3'], y: 'One step diagonally, only when capturing. From its first square a pawn may also walk two squares.', h: 'Your pawn is on e2. The black pawn is diagonally in front of it.' },
  { s: 'move', f: '8/P6k/8/8/8/8/8/K7 w - - 0 1', x: 'A pawn that reaches the far end becomes a new piece, almost always a queen. Do it.', ok: ['a8=Q'], y: 'That is called promotion. It is why small pawns can win big games.', h: 'Push the pawn on a7.' },
  { s: 'move', f: '4k3/pppp1ppp/8/8/8/5N2/PPPPBPPP/RNBQK2R w KQ - 0 1', x: 'Castling is a special move. The king goes two squares toward a rook, and the rook hops over. Move your king from e1 to g1.', ok: ['O-O'], y: 'Your king is tucked away and your rook is closer to the middle. You can castle only if neither piece has moved and nothing stands between them.', h: 'Drag the king two squares to the right.', a: 'e1g1' }] },
{ id: 'basics-2', title: 'What each piece is worth', idea: 'Points tell you if a trade is good. They don’t decide the game, but they stop you from giving away too much.', steps: [
  { s: 'show', f: START, x: 'A pawn is worth 1. A knight or a bishop is worth 3. A rook is worth 5 and the queen 9. The king has no price, because losing him ends the game.', q: 'd1' },
  { s: 'move', f: '3q2k1/5pp1/7p/8/3R2n1/8/5PPP/6K1 w - - 0 1', x: 'Your rook can take two pieces. Take the more valuable one.', ok: ['Rxd8+'], no: { Rxg4: 'A knight is worth 3, but the queen is worth 9. And here Black’s queen would even give mate on d1.' }, y: 'You won 9 points in one move.', h: 'Look up and down the d-file.' },
  { s: 'pick', f: '4k3/8/3p4/4b3/8/8/8/4RK2 w - - 0 1', x: 'Your rook can take the bishop, but the pawn would take back. Is it a good trade?', a: 'e1e5 d6e5r', o: ['No, I give 5 and get 3', 'Yes, I win a bishop', 'It is even'], r: 0, y: 'A rook for a bishop loses 2 points. This is called losing the exchange.' },
  { s: 'pick', f: '4k3/8/3p4/4n3/8/2B5/8/4K3 w - - 0 1', x: 'Now your bishop can take the knight, and the pawn would take back. What about this one?', a: 'c3e5 d6e5r', o: ['About even', 'I lose a lot', 'I win a lot'], r: 0, y: 'A bishop and a knight are both worth about 3. Then the position decides which one you want to keep.' }] },
{ id: 'basics-3', title: 'Check, checkmate, stalemate', idea: 'Check is a warning. Checkmate wins. Stalemate throws the win away.', steps: [
  { s: 'show', f: '4k3/8/8/8/4r3/5B2/PPP2PPP/3QK2R w K - 0 1', x: 'The rook attacks your king. That is check, and you must answer it now. You can move the king, block the line, or take the attacker.', a: 'e4e1r', q: 'e1r' },
  { s: 'move', f: '4k3/8/8/8/4r3/5B2/PPP2PPP/3QK2R w K - 0 1', x: 'Which answer is best here?', ok: ['Bxe4'], no: { default: 'That gets out of check, but one of your pieces can simply take the rook.' }, y: 'Taking the attacker is often the best answer, if it is safe.', h: 'Which piece looks at e4?' },
  { s: 'move', f: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', x: 'Checkmate means the king is attacked and has no way out. Find it.', ok: 'mate', y: 'The black pawns trapped their own king. This is called a back-rank mate, and it happens all the time.', h: 'Your rook has a clear road to the last row.' },
  { s: 'pick', f: 'k7/8/1Q6/8/8/8/8/K7 b - - 0 1', x: 'It is Black’s turn. The king is not in check, but every square around him is covered. What is the result?', o: ['A draw by stalemate', 'White wins', 'Black loses a turn'], r: 0, y: 'If a player has no legal move and isn’t in check, it is a draw. When you are far ahead, always leave the king a square until you can mate.' },
  { s: 'move', f: 'k7/2K5/8/8/8/8/8/1Q6 w - - 0 1', x: 'You are far ahead. Finish with checkmate, and don’t give stalemate.', ok: 'mate', y: 'Your king guards b7 and b8, and your queen does the rest.', h: 'Give a check on the b-file or the a-file.' }] },
{ id: 'basics-4', title: 'Is my piece safe?', idea: 'Most beginner games are lost because a piece was left where it could be taken for free. One quick look prevents it.', steps: [
  { s: 'show', f: 'rnbqkbnr/ppp1pppp/8/8/3p4/2N5/PPPPPPPP/R1BQKBNR w KQkq - 0 1', x: 'Black’s pawn has just moved to d4. Before anything else, ask: what does it attack?', a: 'd4c3r', q: 'c3r' },
  { s: 'move', f: 'rnbqkbnr/ppp1pppp/8/8/3p4/2N5/PPPPPPPP/R1BQKBNR w KQkq - 0 1', x: 'Your knight is worth 3 and the pawn only 1. Move the knight to a safe square.', ok: ['Ne4', 'Nb1', 'Nb5', 'Na4'], no: { Nd5: 'Black’s queen can take you there. Check who looks at the new square.', default: 'The knight is still in danger. Move it away.' }, y: 'Safe. Always check the new square as well as the old one.', h: 'Try a square no black piece can reach.' },
  { s: 'show', f: '', l: 'e4 e5 Nf3', x: 'Moving away isn’t the only answer. You can also protect a piece, so that you can take back if it is captured.', a: 'f3e5r', q: 'e5r' },
  { s: 'move', f: '', l: 'e4 e5 Nf3', b: 1, x: 'You are Black. Protect your e5 pawn with a piece that isn’t in play yet.', ok: ['Nc6', 'Bd6', 'Qe7', 'Qf6'], no: { d6: 'That protects it. Now try to find a piece that can do it.', f6: 'This weakens your king. Use a piece instead.', Nf6: 'That attacks White’s pawn in return, which is a real opening. For now, find a move that protects yours.', default: 'That doesn’t protect the pawn with a new piece.' }, y: 'Protected. Nc6 is the best way, because the knight goes to a good square and blocks nothing.', h: 'A knight move does it nicely.' },
  { s: 'pick', f: '4k3/pp3ppp/2p5/3n4/4P3/8/PP3PPP/3RK3 b - - 0 1', x: 'Black’s knight is protected by a pawn. White’s pawn attacks it. Is the knight safe?', a: 'e4d5r c6d5b', o: ['No, a pawn is a cheap attacker', 'Yes, it is protected'], r: 0, y: 'White gives 1 point and gets 3. Protection doesn’t help much when the attacker is worth less.' }] },
{ id: 'basics-5', title: 'Free pieces and fair trades', idea: 'Before every move, look for something you can take for free. Then count before you start a trade.', steps: [
  { s: 'move', f: '4k3/pp3ppp/8/3b4/8/2N5/PP3PPP/4K3 w - - 0 1', x: 'One black piece has no protection. Take it.', ok: ['Nxd5'], y: 'A free piece. Look for these before you look for anything clever.', h: 'What does your knight attack?' },
  { s: 'pick', f: '4k3/pp3ppp/4p3/3b4/8/2N5/PP3PPP/4K3 w - - 0 1', x: 'Almost the same position, but now a pawn guards the bishop. What does Nxd5 do?', a: 'c3d5 e6d5r', o: ['It is a fair trade', 'It wins a bishop', 'It loses a knight for nothing'], r: 0, y: 'You take 3 and give back 3. Fair trades are fine when they help you, for example when you are already ahead.' },
  { s: 'show', f: '6k1/pp3ppp/2n5/4p3/8/5N2/PP3PPP/4R1K1 w - - 0 1', x: 'Now count. Two of your pieces attack e5. Only one black piece protects it.', a: 'f3e5r e1e5r c6e5b', q: 'e5r' },
  { s: 'move', f: '6k1/pp3ppp/2n5/4p3/8/5N2/PP3PPP/4R1K1 w - - 0 1', x: 'More attackers than defenders means you can take. Which piece goes first?', ok: ['Nxe5'], no: { Rxe5: 'Black’s knight takes your rook. Start with the cheaper piece.' }, y: 'Cheap pieces go first. If Black takes the knight, your rook takes back and you have won a pawn.', h: 'Knight or rook: which one is worth less?' }] },
{ id: 'basics-6', title: 'Weak squares and weak pawns', idea: 'A weak spot is one that is hard to protect. Find it, and you know where to attack.', steps: [
  { s: 'show', f: '', l: 'e4 e5', x: 'At the start, f7 and f2 are the weakest squares, because only the king protects them. Many quick attacks go there.', q: 'f7r f2r' },
  { s: 'pick', f: '4k3/pp3ppp/8/3p4/8/8/PP3PPP/3RK3 w - - 0 1', x: 'Which black pawn is the weakest?', o: ['The one on d5', 'The one on b7', 'The one on g7'], r: 0, y: 'It has no pawn beside it that could ever protect it. That is called an isolated pawn.' },
  { s: 'move', f: '4k3/pp3ppp/8/3p4/8/8/PP3PPP/3RK3 w - - 0 1', x: 'Win the weak pawn.', ok: ['Rxd5'], y: 'Weak pawns fall because pieces have to protect them, and pieces have better things to do.', h: 'Your rook is already looking at it.' },
  { s: 'show', f: 'r1b1k2r/bpp2ppp/p2p1n2/P3q3/2B1P3/2P4P/1P1N1PP1/R1BQ1RK1 b kq - 1 12', b: 1, x: 'Squares can be weak too. White moved the pawn to h3, so no pawn guards g3 properly any more. This is from the first master game, and Black’s queen soon lands on g3.', a: 'e5g3 a7f2', q: 'g3r h3r' },
  { s: 'move', f: 'r4rk1/pp3p1p/2p3p1/8/4N3/8/PPP2PPP/R4RK1 w - - 0 1', x: 'Black’s g-pawn has moved, so f6 is a hole: no black pawn can guard it. Put your knight there.', ok: ['Nf6+'], y: 'No pawn can chase this knight away. A knight in a hole near the king is a monster.', h: 'The knight on e4 can reach f6.' }] },
{ id: 'basics-7', title: 'Common blunders', idea: 'A blunder is a move that gives away something big. Almost all of them are caught by one ten-second check.', steps: [
  { s: 'show', f: START, x: 'Before every move, ask three questions. What did my opponent just threaten? Is my piece safe where it’s going? What is their best check or capture after my move?' },
  { s: 'pick', f: '4r1k1/p4pp1/7p/8/8/8/5PPP/R5K1 w - - 0 1', x: 'Your rook could take the pawn on a7. What is Black’s best check after that?', a: 'a1a7', o: ['Re1, and it is checkmate', 'There isn’t a good one', 'Re1, but I just block it'], r: 0, y: 'The rook left the back row, and your own pawns trap your king. Greedy moves are where most blunders hide.' },
  { s: 'move', f: '4r1k1/p4pp1/7p/8/8/8/5PPP/R5K1 w - - 0 1', x: 'Make a little window for your king, so this can never happen.', ok: ['h3', 'g3', 'h4', 'g4', 'f3', 'f4', 'Kf1'], no: { default: 'That doesn’t give your king a way out. Move a pawn in front of him.' }, y: 'Now your rook is free to go hunting.', h: 'Push the h-pawn one step.' },
  { s: 'move', f: 'r3k3/ppp2ppp/8/3N4/8/8/PPP2PPP/4K3 w - - 0 1', x: 'A fork attacks two pieces at once. Find the check that also attacks the rook.', ok: ['Nxc7+'], y: 'The king must move, and then you take the rook. Watch out for knights near your king and rook.', h: 'Look at c7.' },
  { s: 'pick', f: '3qk3/ppp2ppp/8/8/8/2N5/PPP2PPP/3QK3 w - - 0 1', x: 'The queens face each other. You want to play Nd5. What is wrong with it?', a: 'c3d5 d8d5r d1d5b', o: ['Nothing, my queen protects the knight', 'It loses the knight for free', 'It loses my queen'], r: 0, y: 'Right. If Black takes the knight, your queen takes the queen. Checking doesn’t mean being afraid. Sometimes the answer is that the move is fine.' }] },
{ id: 'basics-8', title: 'Your first three checkmates', idea: 'You can’t win without knowing how a mate looks. These three patterns finish most beginner games.', steps: [
  { s: 'move', f: '2r3k1/5ppp/8/8/8/8/2R2PPP/6K1 w - - 0 1', x: 'Pattern one: the back rank. The king is trapped by his own pawns.', ok: 'mate', y: 'Back-rank mate. Look for it whenever those three pawns haven’t moved.', h: 'Take something on the last row.' },
  { s: 'move', f: '4k3/R7/1R6/8/8/8/8/4K3 w - - 0 1', x: 'Pattern two: the ladder. One rook holds the seventh row. What does the other one do?', ok: 'mate', y: 'The two rooks climb like steps on a ladder. It also works with a queen and a rook.', h: 'Give a check on the last row with the rook on b6.' },
  { s: 'move', f: 'r4rk1/pppp1ppp/8/6N1/8/3Q4/PPP2PPP/6K1 w - - 0 1', x: 'Pattern three: the protected queen. She lands right next to the king, and a friend protects her.', ok: 'mate', y: 'The king can’t take the queen, because the knight protects her. Scholar’s Mate, in the opening traps, uses the same idea.', h: 'Knight and queen both look at the same pawn.' },
  { s: 'move', f: '6k1/5ppp/1n6/8/8/8/4RPPP/6K1 w - - 0 1', x: 'No hints now. Which pattern is it?', ok: 'mate', no: { default: 'There is a mate in one. Think of the king trapped behind his pawns.' }, y: 'You know your first three mates. You are ready for the opening traps.', h: 'Back rank.' }] }
];
const TRAPS = [
{ id: 'trap-fools', title: 'Fool’s Mate', idea: 'The fastest checkmate in chess: two moves. It only works if White opens the door.', card: ['f3 e5 g4 Qh4#', 'h4e1r', 'e1r'], b: 1, steps: [
  { s: 'show', f: '', l: 'f3 e5', x: 'White starts with f3. It weakens the diagonal that leads to the white king.', a: 'h4e1r', q: 'f2r g3r' },
  { s: 'move', f: '', l: 'f3 e5 g4', x: 'Now White plays g4. Finish the game in one move.', ok: 'mate', y: 'Mate on move two. Nothing can block the diagonal, and the king has no square.', h: 'Your queen has a clear road to h4.' },
  { s: 'move', f: '', l: 'f3 e5', w: 1, x: 'Now you are White. You have already played f3. Pick a move that doesn’t lose at once.', ok: 'any', no: { g4: 'That is the losing move. The queen comes to h4 with mate.' }, y: 'You are safe. Next time, start with a centre pawn and leave the f and g pawns alone.', h: 'Anything but the g-pawn two squares.' }] },
{ id: 'trap-scholars', title: 'Scholar’s Mate', idea: 'Queen and bishop attack f7 together and give mate on move four. Every beginner meets it, so learn to stop it.', card: ['e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#', 'c4f7b h5f7', 'f7r e8r'], steps: [
  { s: 'show', f: '', l: 'e4 e5 Bc4 Nc6 Qh5', x: 'White’s bishop and queen both look at f7. Only the black king protects it.', a: 'c4f7r h5f7r', q: 'f7r' },
  { s: 'move', f: '', l: 'e4 e5 Bc4 Nc6 Qh5 Nf6', x: 'Black attacks your queen and misses the danger. Finish it.', ok: 'mate', y: 'The bishop protects the queen, so the king can’t take her.', h: 'f7.' },
  { s: 'move', f: '', l: 'e4 e5 Bc4 Nc6 Qh5', b: 1, x: 'Now stop it. You are Black, and mate on f7 is coming. What do you play?', ok: ['g6', 'Qe7', 'Qf6', 'Nh6'], no: { Nf6: 'This attacks the queen, but Qxf7 is mate at once.', Ke7: 'That walks your king into the open, and White keeps attacking.', d5: 'That blocks the bishop, but White takes the pawn and attacks again.', default: 'Qxf7 is still mate. Block the queen or protect f7.' }, y: 'f7 is safe. The move g6 is great, because it also chases the queen.', h: 'Block the queen’s path or protect f7 a second time.' },
  { s: 'move', f: '', l: 'e4 e5 Bc4 Nc6 Qh5 g6 Qf3', b: 1, x: 'White tries again from f3. Stop the mate and bring out a piece.', ok: ['Nf6', 'Qf6', 'Qe7', 'f5', 'Nh6'], no: { f6: 'That blocks the mate, but it brings no piece out.', default: 'Look at f7 again. White threatens mate there.' }, y: 'Blocked. Nf6 is the best way: two of your knights are out, while White’s queen has moved twice.', h: 'Your other knight can block the f-file.' },
  { s: 'move', f: '', l: 'e4 e5 Bc4 Nc6 Qh5 g6 Qf3 Nf6 Qb3', b: 1, x: 'White attacks f7 one more time. Punish the queen for all that running around.', ok: ['Nd4'], no: { Qe7: 'That is solid. But you can attack the queen with your knight.', default: 'Find a move that attacks the queen.' }, y: 'White can take on f7 with check, but after Ke7 the queen is attacked and Black is better. An early queen gets chased, while you bring out your pieces.', h: 'The knight on c6 can jump forward.' }] },
{ id: 'trap-liver', title: 'Fried Liver Attack', idea: 'White gives up a knight on f7 to drag the black king into the middle of the board.', card: ['e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7', 'f7d8r f7h8r', 'f7 e8r'], steps: [
  { s: 'show', f: '', l: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5', x: 'White’s knight jumps to g5. Together with the bishop, it attacks f7.', a: 'g5f7r c4f7r', q: 'f7r' },
  { s: 'move', f: '', l: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5', x: 'Black took back with the knight, which is the mistake. Drag the king out.', ok: ['Nxf7'], no: { d4: 'That is a strong move too. The famous one is more direct.', Qf3: 'Black’s queen simply takes your knight on g5.' }, y: 'The knight attacks the queen and the rook, so the king has to take it.', h: 'Give up your knight on f7.' },
  { s: 'move', f: '', l: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7', x: 'The king is out. Give a check that also attacks the knight on d5.', ok: ['Qf3+'], y: 'To keep the knight, the king must go to e6, in the middle of the board. White brings out more pieces and has a dangerous attack.', h: 'The queen goes to f3.' },
  { s: 'move', f: '', l: 'e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5', b: 1, x: 'Now stop it. You are Black. Don’t take on d5 yet. Which move attacks the bishop?', ok: ['Na5'], no: { Nxd5: 'This walks into the trap.', Nd4: 'This is a real try as well, but there is a simpler way to attack the bishop.', b5: 'This is a known and tricky idea. Look for the simplest way first.', default: 'White’s pawn also attacks your knight on c6. Move it with a threat.' }, y: 'Your knight is safe and the bishop is attacked. Black gives up a pawn but gets quick development.', h: 'Your knight on c6 is attacked. Where can it hit the bishop?' },
  { s: 'move', f: '', l: 'e4 e5 Nf3 Nc6 Bc4', b: 1, x: 'You can also avoid it all, one step earlier. Which move develops a piece and watches f2?', ok: ['Bc5'], no: { Nf6: 'That is a good move, but it allows Ng5.', Be7: 'This is safe and also stops Ng5. Another square is more active.', default: 'Bring out your bishop to an active square.' }, y: 'With the bishop on c5, your queen guards g5, so Ng5 just loses the knight. The first master game starts exactly like this.', h: 'Copy White’s bishop.' }] },
{ id: 'trap-legal', title: 'Légal’s Mate', idea: 'A pinned knight moves anyway. If Black grabs the queen, three small pieces give mate.', card: ['e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7 Nd5#', 'd5e7r e5f7b', 'e7r'], steps: [
  { s: 'show', f: '', l: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6', x: 'Black’s bishop pins your knight. If the knight moves, Black can take your queen. Or so it seems.', a: 'g4d1r', q: 'f3r' },
  { s: 'move', f: '', l: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6', x: 'Break the pin with a shock.', ok: ['Nxe5'], y: 'You win a pawn, and you offer your queen. If Black takes the knight instead, your queen takes the bishop.', h: 'The knight can take something.' },
  { s: 'move', f: '', l: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1', x: 'Black took the bait. Start with a check.', ok: ['Bxf7+'], y: 'The king has only one square: e7.', h: 'The weakest square again.' },
  { s: 'move', f: '', l: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 g6 Nxe5 Bxd1 Bxf7+ Ke7', x: 'Your queen is gone. Finish with the small pieces.', ok: 'mate', y: 'Two knights and a bishop cover every square. Black’s extra queen just watches.', h: 'Use the knight on c3.' },
  { s: 'move', f: '', l: 'e4 e5 Nf3 d6 Bc4 Bg4 Nc3 Nc6 Nxe5', b: 1, x: 'Now you are Black, and your knight stands on c6. White tries the same trick. What is the right answer?', ok: ['Nxe5'], no: { Bxd1: 'That is the bait. Bxf7+ and Nd5 is mate.', dxe5: 'White’s queen takes your bishop, and White has won a pawn.' }, y: 'Your knight takes back and protects the bishop on g4. White has simply lost a piece. A trap only works when the details fit.', h: 'Take the knight with a piece that also protects g4.' }] },
{ id: 'trap-elephant', title: 'Elephant Trap', idea: 'White thinks a knight is pinned and wins a pawn. Black gives up the queen for a moment and comes out a piece ahead.', card: ['d4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+', 'b4e1r', 'e1r d8'], b: 1, steps: [
  { s: 'show', f: '', l: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7', x: 'This is the Queen’s Gambit, the opening of the third master game. White’s bishop pins your knight to your queen.', a: 'g5d8r', q: 'f6r' },
  { s: 'move', f: '', l: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5', x: 'White took a second time, sure that your knight is pinned. Is it?', ok: ['Nxd5'], no: { default: 'White is about to stay a pawn up. Be brave: can the pinned knight move?' }, y: 'You offer your queen. White can’t resist.', h: 'Take the knight, even though your queen hangs.' },
  { s: 'move', f: '', l: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8', x: 'White took your queen. Don’t take back yet. Give the check that wins her back.', ok: ['Bb4+'], no: { Kxd8: 'You would be a queen down for two pieces. First the check.' }, y: 'White’s only legal move is to block with the queen.', h: 'Your bishop on f8 is free.' },
  { s: 'move', f: '', l: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5 Nxd5 Nxd5 Bxd8 Bb4+ Qd2', x: 'Collect your winnings.', ok: ['Bxd2+', 'Kxd8'], y: 'You get the queen back and White’s bishop on d8 falls too. You end up a piece ahead.', h: 'Take the queen with check.' },
  { s: 'move', f: '', l: 'd4 d5 c4 e6 Nc3 Nf6 Bg5 Nbd7 cxd5 exd5', w: 1, x: 'Now you are White. Don’t fall for it. Pick a calm move that helps your bishop.', ok: ['e3'], no: { Nxd5: 'That is the trap.', default: 'That doesn’t lose a piece, but there is a calmer move that opens your bishop’s path.' }, y: 'White is comfortable. In chess, a pawn that looks free deserves a second look.', h: 'Open the way for the bishop on f1.' }] }
];
const PLACEMENT = [
  { s: 'move', f: '4k3/ppp2ppp/8/8/2b5/8/PPP2PPP/2R1KB2 w - - 0 1', x: 'Can you win a piece?', ok: ['Bxc4'] },
  { s: 'move', f: '1r4k1/5ppp/8/8/8/8/1R3PPP/6K1 w - - 0 1', x: 'Find checkmate in one move.', ok: 'mate' },
  { s: 'move', f: '', l: 'e4 e5 Bc4 Nc6 Qh5', b: 1, x: 'You are Black. White threatens something nasty. Stop it.', ok: ['g6', 'Qe7', 'Qf6', 'Nh6'] },
  { s: 'move', f: '6k1/5pp1/2q4p/3N4/8/8/5PPP/6K1 w - - 0 1', x: 'Win Black’s queen.', ok: ['Ne7+'] },
  { s: 'move', f: 'r1b1k2r/bpp2ppp/p2p4/P7/2B1q3/2P4P/1P3PP1/R1BQ1RK1 w kq - 0 14', x: 'Black’s queen has just grabbed a pawn. Punish it.', ok: ['Re1'] }
];
// Tap-to-choose reasons, and which of them fit each question in the master games.
const REASONS = { att: 'It attacks something', def: 'It protects something', dev: 'It brings out a new piece', cen: 'It helps me in the centre', king: 'It goes after their king', tempo: 'It makes a threat they must answer', win: 'It wins material', rem: 'It removes a defender', stop: 'It stops their plan', line: 'It opens or uses a line', next: 'It prepares my next move', gut: 'It just feels right' };
const FITS = {
  'game-1': { 4: 'def dev cen', 8: 'def stop cen next', 12: 'def cen', 20: 'cen att line', 24: 'king rem line', 26: 'king tempo', 30: 'king tempo att' },
  'game-3': { 7: 'dev cen line king next', 17: 'cen line att', 23: 'king tempo att', 27: 'king tempo', 29: 'rem att tempo', 31: 'king tempo win', 39: 'king dev att win', 43: 'king' },
  'game-17': { 13: 'line dev next', 25: 'line att', 27: 'line next', 33: 'rem', 37: 'att cen', 43: 'tempo att def', 47: 'stop att', 67: 'next' }
};
// Chapters: [half-move after which the break comes, title of the next chapter, cliffhanger]
const CHAPTERS = {
  'game-1': [[0, 'A quiet start'], [11, 'To trade or not to trade', 'White has pushed in the centre and attacks your bishop. White is hoping you will trade. Should you?'], [17, 'One small pawn', 'White has just moved one small pawn. That move will cost White the game. Can you see why?'], [23, 'Breaking the wall', 'Your pieces all look at White’s king, and White has set a trap. One move breaks everything open.']],
  'game-3': [[0, 'Loading the spring'], [13, 'The spring is released', 'White is ready. Black is about to make a mistake that looks completely natural.'], [22, 'The first hole', 'Every white piece looks at Black’s king. But the wall is still whole. How do you make the first hole?'], [30, 'The king runs', 'You gave up a knight and g6 has lost its guard. Can you finish what you started?']],
  'game-17': [[0, 'A file nobody owns yet'], [24, 'Two rooks, one road', 'Your own bishop is blocking your rook. One move changes the whole game.'], [36, 'One attacker more', 'The weak pawn is attacked twice and guarded twice. What tips the balance?'], [46, 'The quiet move', 'The queens are gone and a pawn is hanging. The master doesn’t take it. Why not?'], [66, 'The last trick', 'White is winning easily. But Black has one trick left, and one natural move throws the win away.']]
};
// Beat the master: play on from a winning moment. [half-move, what to do]
const MASTER = {
  'game-1': [29, 'You gave up a bishop and White’s king is almost bare. Finish the attack.'],
  'game-2': [25, 'White took a pawn and opened the road to his king. Your knight, your queen and your rook are ready.'],
  'game-3': [30, 'Black took your knight and opened the wall. Hunt the king down.'],
  'game-4': [24, 'White’s pieces all look at Black’s castled king. Open the wall and finish the job.'],
  'game-5': [26, 'Black asks your knight to go. You have something much stronger. Find it and win.'],
  'game-6': [25, 'There are holes on f3 and h3 next to White’s king. Move in.'],
  'game-7': [24, 'You gave up a rook, and the knight on f6 is pinned. Pile up on it.'],
  'game-8': [34, 'The knight on d7 is attacked and hardly guarded. Take its last helper away.'],
  'game-9': [48, 'The dark squares f6 and h6 have no guard. Settle there and squeeze.'],
  'game-10': [26, 'Black’s king has one thin wall left. Your queen, bishop and two knights are here.'],
  'game-11': [31, 'White’s king has weak light squares and no helpers. Finish with your queen and bishops.'],
  'game-12': [31, 'Your queen stands next to the king, but she needs friends. Bring them.'],
  'game-13': [36, 'Queen, knight and bishop are in place. One more piece joins in, in a surprising way.'],
  'game-14': [32, 'One knight guards the black king. What happens when it is gone?'],
  'game-15': [26, 'Black attacks your knight and your queen is in danger too. Keep giving checks and threats.'],
  'game-16': [24, 'Black’s king is stuck in the middle. Do not let him castle.'],
  'game-17': [46, 'You are a pawn up in an endgame. Win it slowly, like Pillsbury did.'],
  'game-18': [36, 'Black wants to push his c-pawn and be free. Never let him.'],
  'game-19': [36, 'Black’s king has one good defender left. Take care of it.'],
  'game-20': [50, 'Black cannot move without losing something. Take your time and win a weak pawn.'],
  'game-21': [32, 'Black hit your queen but forgot his king. Look at h7.'],
  'game-22': [28, 'Black has just made a pawn move next to his king. Give him a target there.'],
  'game-23': [31, 'White’s pieces step on each other’s toes. Use the open file and the square e4.'],
  'game-24': [32, 'Your two bishops cut across the board. Make Black’s pieces trip over each other.'],
  'game-25': [58, 'Your free pawn holds Black down. Now open his king’s wall with the other pawns.'],
  'game-26': [62, 'An endgame. Your king is stronger than Black’s bishop, so walk him in.'],
  'game-27': [30, 'The square c5 is yours. Put a piece there and never leave.'],
  'game-28': [26, 'Black has castled, but one pawn next to his king is loose.'],
  'game-29': [45, 'White’s king is stuck and your knights are close. Jump in.'],
  'game-30': [64, 'Your free pawn is two steps from the end. Which guards must go?'],
  'game-31': [53, 'You have a free pawn and the open file. Push at the right time.'],
  'game-32': [81, 'A rook against a bishop, but White has a free pawn. Stop it first, then win.'],
  'game-33': [60, 'Black’s king hides in the corner. Chase his last defender away.']
};
const CARDS = [
  ...LESSONS.map(l => ({ id: l.id, title: l.title, by: `${l.white} against ${l.black}, ${l.where}`, side: l.side, how: `Finish ${l.book}` })),
  ...TRAPS.map(t => ({ id: t.id, title: t.title, by: 'Opening trap', side: t.b ? 'b' : 'w', line: t.card, how: `Finish ${t.title}` })),
  { id: 'basics', title: 'Solid foundations', by: 'Beginner course', side: 'w', how: 'Finish all 8 basic lessons' },
  { id: 'eagle', title: 'Eagle eye', by: 'Spot the blunder', side: 'w', how: 'Get 12 right in one round' }
];
if (typeof module !== 'undefined') module.exports = { COURSE, TRAPS, PLACEMENT, FITS, REASONS, CHAPTERS, MASTER };
