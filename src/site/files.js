// Going to another tab: the eight files of a board slide over the page, one after the other, and slide off the new one.
const Files = (() => {
  let busy = false;
  // swap() changes the page while the files hide it.
  async function run(swap) {
    if (busy || matchMedia('(prefers-reduced-motion:reduce)').matches) return swap(); busy = true;
    const el = document.createElement('div'); el.id = 'files'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i>'.repeat(8); document.body.append(el);
    const F = [...el.children], from = i => `translateY(${i % 2 ? 101 : -101}%)`, move = (a, b, ms, easing) => Promise.all(F.map((f, i) => f.animate([{ transform: a(i) }, { transform: b(i) }], { duration: ms, delay: i * 10, easing, fill: 'both' }).finished)).catch(() => 0), flat = () => 'none';
    try { Sound.play('slide'); await move(from, flat, 170, 'cubic-bezier(.3,.7,.3,1)'); try { swap(); } finally { for (let i = 0; i < 30 && typeof Stage !== 'undefined' && Stage.opening; i++) await new Promise(r => setTimeout(r, 40)); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await move(flat, i => from(i + 1), 230, 'cubic-bezier(.5,0,.7,.4)'); } }
    finally { el.remove(); busy = false; }
  }
  return { run, get busy() { return busy; } };
})();
