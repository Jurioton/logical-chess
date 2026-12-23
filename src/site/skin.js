// The colours of the site. "green" is the club-room green, "brown" the first walnut look. style.css holds the matching page colours.
const Skin = (() => {
  const KEY = 'logical-chess-skin', SETS = {
    green: { name: 'Club green', light: '#efe6cb', dark: '#64875f', dark3d: ['#335744', '#2e5040', '#395f4b'], vein: '#12261b', rug: ['#142c20', '#b08d4c', '#1d3f2f', '#16301f', '#c2a164'] },
    brown: { name: 'Walnut brown', light: '#ecd8b0', dark: '#a87848', dark3d: ['#5d402c', '#583b28', '#644631'], vein: '#2c1508', rug: ['#3f1d15', '#a98750', '#4a231a', '#3a2417', '#b59a68'] }
  };
  let now = 'green'; try { if (SETS[localStorage.getItem(KEY)]) now = localStorage.getItem(KEY); } catch {}
  const put = () => { document.documentElement.dataset.skin = now; }; put();
  return { get now() { return now; }, get c() { return SETS[now]; }, all: SETS, set(k) { if (!SETS[k]) return; now = k; try { localStorage.setItem(KEY, k); } catch {} put(); } };
})();
