'use strict';
// The footer on every page. To change what it says about you, edit ABOUT. Each contact is [label, text shown, link].
const ABOUT = {
  name: 'Jubair',
  text: 'I made this site so that anyone from 100 to 1500 Elo can see the idea behind every move, without having to read a thick chess book.',
  contacts: [
    ['GitHub', 'Jurioton', 'https://github.com/Jurioton'],
  ],
};
document.getElementById('foot').innerHTML = `<div class="in">
  <section><h2>About me</h2><p>I’m ${ABOUT.name}. ${ABOUT.text}</p></section>
  <section><h2>Contact</h2><ul>${ABOUT.contacts.map(([k, v, u]) => `<li><span>${k}</span> <a href="${u}" target="_blank" rel="noopener">${v}</a></li>`).join('')}</ul></section>
  <section class="credits"><h2>Credits</h2><p>The 33 games and the ideas behind their moves come from Irving Chernev’s book “Logical Chess: Move by Move”. His explanations are retold here in simpler words. Computer opponent: <a href="https://github.com/nmrugg/stockfish.js">Stockfish.js</a>, free software under the <a href="stockfish-license.txt">GPL</a>. 3D by <a href="https://threejs.org">three.js</a>. Piece drawings by Colin M. L. Burnett. The players at the table are cartoons; nobody shown here has endorsed this site.</p></section>
</div>`;
