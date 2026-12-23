// Sounds and music, made in the browser. Nothing plays before the first click.
const Sound = (() => {
  let ac = null, out, mus = null; const pref = { sfx: true, music: false };
  function ctx() {
    if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ac = new A(); out = ac.createGain(); out.gain.value = .5; out.connect(ac.destination); }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return ac;
  }
  function knock(f, len, vol, at = 0) { // a wooden click: a short burst of noise through a narrow filter
    const t = ac.currentTime + at, n = ac.sampleRate * len | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 3; g.gain.value = vol; s.connect(q).connect(g).connect(out); s.start(t);
  }
  function note(f, at, len, vol, type = 'sine', to = out) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, len / 4)); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + .05);
  }
  const fx = {
    move: () => { knock(1100, .07, 1.6); knock(420, .09, 1.2); }, take: () => { knock(700, .1, 2); knock(260, .16, 2.2, .02); },
    check: () => { knock(1100, .07, 1.6); note(660, .03, .25, .12, 'triangle'); },
    page: () => { for (let i = 0; i < 7; i++) knock(2300 + i * 260 + Math.random() * 300, .16, .22 + i * .03, i * .055); knock(320, .12, .5, .5); },
    thud: () => { knock(90, .34, 6); knock(180, .2, 3); knock(520, .1, .8, .01); },
    burn: () => { for (let i = 0; i < 26; i++) knock(1400 + Math.random() * 3600, .03, .3 + Math.random() * .5, Math.random() * .7); knock(500, .7, .5); },
    crawl: () => { for (let i = 0; i < 12; i++) knock(2600 + i % 2 * 700, .02, .35, i * .055); },
    roar: () => { knock(60, 1.1, 9); knock(110, .9, 5, .08); [55, 58, 82].forEach(f => note(f, 0, 1.1, .16, 'sawtooth')); },
    good: () => { note(523, 0, .3, .16); note(784, .1, .45, .16); }, bad: () => { note(220, 0, .28, .14, 'triangle'); note(185, .12, .36, .12, 'triangle'); },
    star: () => { note(880, 0, .25, .12); note(1175, .06, .3, .1); }, win: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * .12, .7, .15))
  };
  function music(on) {
    if (!on) { if (mus) { clearInterval(mus.t); const g = mus.g; g.gain.setTargetAtTime(0, ac.currentTime, .5); setTimeout(() => g.disconnect(), 3000); mus = null; } return; }
    if (mus || !ctx()) return;
    const g = ac.createGain(), lp = ac.createBiquadFilter(); g.gain.value = 0; g.gain.setTargetAtTime(.5, ac.currentTime, 2); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g); g.connect(out);
    const chords = [[130.8, 196, 246.9, 329.6], [110, 164.8, 220, 261.6], [87.3, 174.6, 220, 329.6], [98, 146.8, 196, 293.7]], bells = [523, 587, 659, 784, 880]; let i = 0;
    const pad = () => {
      chords[i++ % 4].forEach((f, k) => { const t = ac.currentTime + .05, o = ac.createOscillator(), v = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = Math.random() * 8 - 4; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.09, t + 3); v.gain.linearRampToValueAtTime(0, t + 9.5); o.connect(v).connect(lp); o.start(t); o.stop(t + 9.6); });
      for (let k = 0; k < 2; k++) note(bells[Math.random() * 5 | 0], 1 + Math.random() * 6, 2.5, .035, 'sine', g);
    };
    pad(); mus = { g, t: setInterval(pad, 8000) };
  }
  return { pref, music, play(n) { if (pref.sfx && ctx()) try { fx[n](); } catch {} }, san(s) { this.play(/[+#]/.test(s) ? 'check' : /x/.test(s) ? 'take' : 'move'); }, wake: ctx };
})();
