// One light 3D engine shared by the home table, the book and the serpent. A single renderer is moved between pages,
// scenes are thrown away on leaving, and nothing is drawn unless something moves.
const Stage = (() => {
  let R = null, cv = null, loading = null, cur = null, quality = 1, opening = false;
  const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const load = () => loading = loading || new Promise((ok, no) => { if (window.THREE) return ok(); const s = document.createElement('script'); s.src = 'three.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, u) => a + (b - a) * u;
  function renderer() {
    if (R) return R; const T = THREE; cv = document.createElement('canvas'); cv.className = 'stage3d'; try { R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch { cv = document.createElement('canvas'); cv.className = 'stage3d'; R = new T.WebGLRenderer({ canvas: cv, antialias: false, alpha: true }); } // a weak phone may only give the plain kind
    R.debug.checkShaderErrors = false; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); const c = cur; close(); R = null; if (c && c.lost) c.lost(); }); return R;
  }
  // The canvas still holds the last picture of the page before, so it stays hidden until the new scene has drawn its first one.
  // open(host, {fov, idle}) -> a scene with its own clock. tick(dt, t) returns true while something moves quickly.
  async function open(host, o = {}) {
    opening = true; try { await load(); } catch (e) { opening = false; throw e; } if (!host.isConnected) { opening = false; return null; } close(); opening = true; const T = THREE, r = renderer(); cv.style.visibility = 'hidden'; host.prepend(cv); cv.onpointerdown = cv.onpointermove = cv.onpointerup = cv.onpointercancel = null; cv.style.cursor = ''; cv.removeAttribute('tabindex');
    const S = new T.Scene(), C = new T.PerspectiveCamera(o.fov || 30, 1, .05, 120), tweens = []; let raf = 0, wait = 0, last = 0, seen = true, dead = false, slow = 0, count = 0, t = 0, scale = quality, beat = 1 / 60, lazy = false, hold = false;
    const c = cur = { T, S, C, R: r, cv, host, w: 0, h: 0, idle: o.idle || 0, shade: true, tick: null, size: null, lost: null, garbage: [],
      ask() { if (!raf && !dead && seen && !hold) { clearTimeout(wait); wait = 0; raf = requestAnimationFrame(frame); } },
      tween(ms, f, e = ease) { return new Promise(ok => { tweens.push({ ms: still() || c.rush ? 1 : ms, f, e, ok, at: 0 }); c.ask(); }); }, get busy() { return tweens.length > 0; }, get dead() { return dead; },
      skip() { c.rush = true; tweens.forEach(q => { q.ms = 1; }); },
      end() { if (dead) return; dead = true; ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); clearTimeout(wait); /* materials are only forgotten, not disposed, so their compiled programs stay ready for the next visit */ const done = new Set(); const drop = x => { if (x && !done.has(x)) { done.add(x); x.dispose && x.dispose(); } }; S.traverse(q => { drop(q.geometry); (Array.isArray(q.material) ? q.material : [q.material]).forEach(m => { if (m) { ['map', 'bumpMap', 'alphaMap'].forEach(k => drop(m[k])); } }); if (q.isInstancedMesh) q.dispose(); if (q.shadow && q.shadow.map) { q.shadow.map.dispose(); q.shadow.map = null; } }); c.garbage.forEach(drop); r.renderLists.dispose(); if (cv.parentNode === host) cv.remove(); if (cur === c) { cur = null; opening = false; } } };
    // If a scene fails, it is taken away and the page shows its flat version instead of a frozen picture.
    function frame(now) { try { draw(now); } catch (e) { console.warn(e); c.end(); if (c.lost) c.lost(); } }
    function draw(now) {
      raf = 0; if (dead) return; if (!host.isConnected) return c.end(); const gap = now - last, raw = last && gap < 200 ? Math.min(.05, gap / 1000) : beat; last = now; beat += (raw - beat) * .2; const dt = Math.abs(raw - beat) < .006 ? beat : raw; t += dt; // small jitters of the clock are evened out
      for (const q of tweens.slice()) { q.at += dt * 1000; const u = Math.min(1, q.at / q.ms); q.f(q.e(u), u); if (u >= 1) { tweens.splice(tweens.indexOf(q), 1); q.ok(); } }
      const busy = (c.tick && c.tick(dt, t)) || tweens.length > 0, fast = busy || !!c.idle && !lazy && !still(); if (dead) return;
      if (fast) { if (gap < 200) { slow += gap; if (++count === 24) { if (slow / 24 > 21) { if (quality > .5) quality *= .85; else if (!busy) lazy = true; } slow = count = 0; } } if (scale !== quality) fit(quality, 1); } else if (!c.idle && scale !== 1) fit(1, 1);
      if (c.shade || tweens.length) { r.shadowMap.needsUpdate = true; c.shade = false; } r.render(S, C); if (!c.drawn) { c.drawn = true; opening = false; cv.style.visibility = ''; host.classList.add('drawn'); } if (c.shown) { const f = c.shown; c.shown = null; f(); }
      if (fast) c.ask();
      else { slow = count = 0; last = now; if (c.idle && !still()) wait = setTimeout(() => { wait = 0; if (!document.hidden) c.ask(); else c.idleLater(); }, 1000 / c.idle - 6); }
    }
    c.idleLater = () => { const f = () => { document.removeEventListener('visibilitychange', f); c.ask(); }; document.addEventListener('visibilitychange', f); };
    // While something moves, a slow device draws fewer pixels. A still picture is always drawn sharp.
    // Very large sharp screens get a limit, because the extra pixels cost a lot and cannot be seen.
    function fit(k, inside) { if (typeof k === 'number') scale = k; c.w = host.clientWidth; c.h = host.clientHeight; if (!c.w || !c.h) return; const d = Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(3.4e6 / (c.w * c.h)))); r.setPixelRatio(d * scale); r.setSize(c.w, c.h, false); C.aspect = c.w / c.h; C.updateProjectionMatrix(); if (!inside) { if (c.size) c.size(); c.ask(); } }
    const ro = new ResizeObserver(() => fit()), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) c.ask(); else { cancelAnimationFrame(raf); raf = 0; clearTimeout(wait); } }); c.fit = fit;
    // The graphics card prepares its programs in the background, so the page stays free. Resolves when all are ready.
    c.warm = () => new Promise(ok => { let left; try { left = [...r.compile(S, C)]; } catch { return ok(); } const end = performance.now() + 5000, look = () => { if (dead) return ok(); left = left.filter(m => { const p = r.properties.get(m).currentProgram; return p && !p.isReady(); }); left.length && performance.now() < end ? setTimeout(look, 12) : ok(); }; look(); });
    c.start = () => { hold = true; ro.observe(host); io.observe(host); fit(); setTimeout(() => c.warm().then(() => { hold = false; c.ask(); })); }; return c;
  }
  function close() { if (cur) cur.end(); }
  // Phones take the graphics away when they need memory or when the browser goes to the background.
  // The scene is then built again, and only after three failures in a minute does the page show its still picture.
  let falls = [];
  const again = (host, mount, flat) => () => {
    if (!host.isConnected) return; const now = Date.now(); falls = falls.filter(t => now - t < 6e4); falls.push(now); if (falls.length > 2) return flat();
    const go = () => { if (!host.isConnected) return; document.hidden ? document.addEventListener('visibilitychange', go, { once: true }) : setTimeout(() => { if (host.isConnected) mount(); }, 400); }; go();
  };

  /* ---------- making things ---------- */
  // Many small shapes become one mesh: [geometry, colour] pairs, already in place.
  function merge(parts) {
    const T = THREE, P = [], N = [], U = [], K = [], I = [], col = new T.Color(); let b = 0;
    for (const [g, c] of parts) { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); if (c !== undefined) { col.set(c); K.push(col.r, col.g, col.b); } } if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + b); else for (let i = 0; i < p.count; i++) I.push(i + b); b += p.count; g.dispose(); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); if (K.length) G.setAttribute('color', new T.Float32BufferAttribute(K, 3)); G.setIndex(I); return G;
  }
  const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  function streaks(x, X, Y, w, h, dark, n, rnd, flat) {
    x.save(); x.beginPath(); x.rect(X, Y, w, h); x.clip(); x.strokeStyle = dark; const [a, b] = flat ? [h, w] : [w, h];
    for (let i = 0; i < n; i++) { const u = rnd() * a, s = rnd() * a * .06, f = rnd() * 6; x.globalAlpha = .05 + rnd() * .16; x.lineWidth = .5 + rnd() * a * .008; x.beginPath(); for (let k = 0; k <= 8; k++) { const p = u + Math.sin(f + k * .6) * s, q = b * k / 8; flat ? x.lineTo(X + q, Y + p) : x.lineTo(X + p, Y + q); } x.stroke(); }
    x.restore();
  }
  function tex(w, h, paint, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (o.wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = o.sharp || 4; if (o.repeat) t.repeat.set(...o.repeat); return t; }
  const wood = (base, dark, seed = 7, o = {}) => tex(o.w || 256, o.h || 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); streaks(x, 0, 0, w, h, dark, o.n || 70, rng(seed), o.flat); }, Object.assign({ wrap: true }, o));
  function lamp(S, o = {}) { const T = THREE; S.add(new T.HemisphereLight(0xfff1d6, 0x6b4a2c, o.sky || 1.5)); const s = new T.DirectionalLight(0xffe2b0, o.sun || 3.1), n = o.reach || 9; s.position.set(...(o.at || [-6, 9, 4])); s.castShadow = true; s.shadow.mapSize.set(o.map || 1024, o.map || 1024); Object.assign(s.shadow.camera, { left: -n, right: n, top: n, bottom: -n, near: 1, far: 40 }); s.shadow.bias = -.0005; s.shadow.normalBias = .03; s.shadow.radius = 4; S.add(s, s.target); return s; }

  /* ---------- chess pieces: turned profiles, [radius, height], measured in squares ---------- */
  const FOOT = [[0, 0], [.36, 0], [.37, .03], [.36, .09], [.31, .11], [.31, .13], [.33, .16], [.31, .2], [.24, .23]];
  const TURN = {
    p: [...FOOT, [.17, .28], [.12, .38], [.1, .48], [.11, .54], [.19, .56], [.19, .59], [.11, .61], [.15, .65], [.18, .72], [.17, .79], [.12, .85], [0, .88]],
    r: [...FOOT, [.21, .27], [.18, .36], [.165, .5], [.17, .62], [.2, .67], [.25, .69], [.25, .72], [.23, .74], [.25, .8], [.26, .93], [.18, .93], [.18, .85], [0, .85]],
    b: [...FOOT, [.18, .29], [.13, .42], [.105, .58], [.11, .69], [.2, .71], [.2, .74], [.13, .76], [.13, .78], [.17, .82], [.18, .9], [.14, 1.01], [.07, 1.09], [.04, 1.11], [.06, 1.14], [.055, 1.18], [0, 1.2]],
    q: [...FOOT, [.2, .28], [.15, .42], [.12, .62], [.12, .8], [.21, .82], [.21, .85], [.14, .87], [.14, .9], [.18, 1.02], [.24, 1.16], [.2, 1.16], [.16, 1.12], [.1, 1.17], [.05, 1.19], [.065, 1.23], [.05, 1.27], [0, 1.28]],
    k: [...FOOT, [.21, .28], [.16, .42], [.13, .64], [.13, .84], [.22, .86], [.22, .89], [.15, .91], [.15, .94], [.18, 1.06], [.23, 1.2], [.22, 1.23], [.12, 1.28], [.05, 1.3], [0, 1.31]],
    n: [...FOOT, [.24, .25], [0, .27]]
  };
  function piece(k) {
    const T = THREE, L = [[new T.LatheGeometry(TURN[k].map(p => new T.Vector2(p[0], p[1])), k === 'p' ? 22 : 28)]];
    if (k === 'n') { const s = new T.Shape(); s.moveTo(-.22, 0); s.bezierCurveTo(-.33, .2, -.31, .44, -.21, .58); s.bezierCurveTo(-.16, .69, -.1, .76, -.03, .8); s.lineTo(0, .91); s.lineTo(.065, .79); s.bezierCurveTo(.15, .74, .23, .63, .31, .51); s.bezierCurveTo(.36, .44, .35, .37, .28, .355); s.bezierCurveTo(.23, .35, .19, .41, .13, .42); s.bezierCurveTo(.1, .42, .07, .4, .05, .36); s.bezierCurveTo(.09, .27, .25, .19, .23, 0); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .07, bevelSize: .035, bevelSegments: 3, curveSegments: 9 }); g.translate(0, .24, -.06); L.push([g]); }
    if (k === 'r') for (let i = 0; i < 6; i++) { const b = new T.BoxGeometry(.075, .1, .14), a = i * Math.PI / 3; b.rotateY(-a); b.translate(Math.cos(a) * .215, .96, Math.sin(a) * .215); L.push([b]); }
    if (k === 'q') for (let i = 0; i < 9; i++) { const b = new T.SphereGeometry(.036, 7, 5), a = i * Math.PI * 2 / 9; b.translate(Math.cos(a) * .22, 1.18, Math.sin(a) * .22); L.push([b]); }
    if (k === 'k') { const a = new T.BoxGeometry(.055, .22, .055), b = new T.BoxGeometry(.16, .055, .055); a.translate(0, 1.4, 0); b.translate(0, 1.42, 0); L.push([a], [b]); }
    return merge(L);
  }

  /* ---------- a sculpted, painted head, drawn as a friendly caricature ----------
     The skull is one surface shaped by a few numbers; the face is painted on it; the hair grows out of it. */
  function head(F) {
    const T = THREE, G = (x, s) => Math.exp(-x * x / (2 * s * s)), step = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
    // a point of the skin: f is the angle around the head (0 is the nose), y runs from -1 (chin) to 1 (crown)
    const skin = (f, y) => {
      const r = Math.sqrt(Math.max(0, 1 - y * y)), low = Math.max(0, -y), s = Math.sin(f), c = Math.cos(f), fr = Math.max(0, c); let R = Math.pow(r, y < 0 ? .8 + .08 * low : .8);
      let x = s * R * F.wide * (1 + low * F.jaw * (1 - low * .55)), z = c * R * (c > 0 ? .8 : .9) , Y = y * F.tall * (1 - .13 * step(.72, 1, low)); if (c > 0) z = .8 * R * Math.pow(c, .8);
      const ax = Math.abs(x); if (c > 0) {
        z += .05 * G(Y - .2, .07) * G(ax - .24, .2) * F.browbone - .085 * G(Y - .07, .085) * G(ax - .28, .11) + .035 * G(Y + .12, .12) * G(ax - .4, .13);
        z += F.nose * (.135 * G(ax, .07 * F.nosewide) * Math.pow(step(.2, -.2, Y), .8) * step(-.32, -.2, Y) + .06 * G(ax, .12 * F.nosewide) * G(Y + .2, .055));
        z += .05 * G(Y + .43, .075) * G(ax, .19) + F.chin * G(Y + .74, .13) * G(ax, F.chinwide) * fr + .02 * low;
      } return [x, Y + .85, z];
    };
    const N = 72, H = 46, turn = u => { const a = u * 2 - 1; return Math.PI * (Math.sign(a) * Math.pow(Math.abs(a), 1.45)); };
    const sheet = (n, h, at, uv) => { const P = [], U = [], I = []; for (let j = 0; j <= h; j++) for (let i = 0; i <= n; i++) { const p = at(i / n, j / h); P.push(...p); U.push(...uv(i / n, j / h, p)); } for (let j = 0; j < h; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
    const yy = v => Math.cos(v * Math.PI) * -1, face = sheet(N, H, (u, v) => skin(turn(u), yy(v)), (u, v) => [turn(u) / (2 * Math.PI) + .5, (yy(v) + 1) / 2]);
    // the painting: X from the angle, Y from the height
    const W = 1024, Q = 512, X = (x, y = 0) => { const r = Math.pow(Math.max(.05, Math.sqrt(1 - (y / F.tall) ** 2)), .8) * F.wide; return W / 2 + Math.asin(clamp(x / r, -1, 1)) / (2 * Math.PI) * W; }, Yp = y => Q / 2 - y / F.tall * Q / 2;
    const paint = shut => tex(W, Q, c => {
      const rnd = rng(5), blob = (x, y, rx, ry, col, a) => { c.save(); c.translate(X(x, y), Yp(y)); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(1, col.slice(0, 7) + '00'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }, both = f => { f(1); f(-1); };
      c.fillStyle = F.skin; c.fillRect(0, 0, W, Q); both(s => { blob(s * .4, -.14, 60, 52, F.blush, .5); blob(s * .28, .06, 48, 40, F.shade, .5); blob(s * .14, -.2, 14, 24, F.shade, .5); }); blob(0, -.2, 26, 20, F.blush, .5); blob(0, -.58, 46, 13, F.shade, .55); blob(0, .45, 90, 60, '#fff1da', .2);
      if (F.beard) { for (let i = 0; i < 5200; i++) { const f = (rnd() - .5) * 2.9, y = -.98 + rnd() * .78, x = Math.sin(f) * .72, ax = Math.abs(x), lip = ax < .2 && y > -.52 && y < -.36, edge = y < -.62 + ax * ax * 1.15 || (Math.abs(f) > 1 && y < -.02) || (ax < .25 && y < -.27 && y > -.38); if (!edge || lip) continue; c.globalAlpha = F.beard * (.35 + rnd() * .65) * step(1.62, 1.15, Math.abs(f)) * step(.02, -.2, y); c.fillStyle = F.beardcol; c.fillRect(W / 2 + f / 6.2832 * W, Yp(y), 1.6, 3.2); } c.globalAlpha = 1; }
      // sideburns
      both(s => { c.fillStyle = F.hair; for (let i = 0; i < 260; i++) { const t = rnd(), y = .42 - t * F.burn; c.globalAlpha = .75 * (1 - t * t); c.fillRect(W / 2 + s * (1.3 + rnd() * .3 + t * .06) / 6.2832 * W, Yp(y), 2, 10); } c.globalAlpha = 1; });
      const line = (P, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); P.forEach((p, i) => i ? c.quadraticCurveTo(X(p[0], p[1]), Yp(p[1]), X(p[2], p[3]), Yp(p[3])) : c.moveTo(X(p[0], p[1]), Yp(p[1]))); c.stroke(); };
      both(s => { const e = F.eye, cx = .27 * s, a = .27 - e.w, b = .27 + e.w, y = .055;
        if (shut) { line([[a * s, y - .01], [cx, y - .07, b * s, y]], 4, F.lash); }
        else {
          c.beginPath(); c.moveTo(X(a * s, y), Yp(y - .012)); c.quadraticCurveTo(X((.27 - .02) * s, y), Yp(y + e.up), X(b * s, y), Yp(y + e.tilt)); c.quadraticCurveTo(X(cx, y), Yp(y - e.low), X(a * s, y), Yp(y - .012)); c.closePath(); c.fillStyle = '#f6efe2'; c.fill(); c.save(); c.clip();
          const px = X(cx, y), py = Yp(y + .012), R = e.r; c.fillStyle = e.ring; c.beginPath(); c.arc(px, py, R, 0, 7); c.fill(); c.fillStyle = e.iris; c.beginPath(); c.arc(px, py, R * .82, 0, 7); c.fill(); c.fillStyle = '#120c08'; c.beginPath(); c.arc(px, py, R * .45, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 4, py - 4, 2.6, 0, 7); c.fill(); blob(cx, y + e.up, 34, 9, '#40261a', .6); c.restore();
          line([[a * s, y - .012], [(.27 - .02) * s, y + e.up * 1.03, b * s, y + e.tilt]], 3.6, F.lash); line([[(a + .02) * s, y + .03], [cx, y + e.up + e.fold, (b + .015) * s, y + e.tilt + .02]], 2, F.fold); line([[(a + .03) * s, y - .05], [cx, y - e.low - .05, (b - .01) * s, y - .04]], 1.6, F.fold);
        }
        // brow: many short hairs along a curve
        const B = F.brow; for (let i = 0; i < 150; i++) { const u = rnd(), x = mix(B.a, B.b, u), yb = B.y + Math.sin(u * Math.PI * .8) * B.arch + u * B.rise, th = B.th * (1 - Math.pow(Math.abs(u - .35), 2) * 1.5); const X0 = X(x * s, yb), Y0 = Yp(yb + (rnd() - .5) * th); c.strokeStyle = F.browcol; c.globalAlpha = .75; c.lineWidth = 2.1; c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X0 + s * (5 + u * 5), Y0 - 4 + u * 6); c.stroke(); } c.globalAlpha = 1; });
      // nose shadow, mouth
      both(s => { c.fillStyle = '#5b2c1d'; c.globalAlpha = .7; c.beginPath(); c.ellipse(X(.06 * s * F.nosewide, -.24), Yp(-.255), 5.5, 3, 0, 0, 7); c.fill(); c.globalAlpha = 1; line([[.115 * F.nosewide * s, -.15], [.155 * F.nosewide * s, -.2, .11 * F.nosewide * s, -.25]], 2.2, F.fold); if (F.smile) line([[.2 * s, -.27], [.27 * s, -.36, .275 * s, -.46]], 1.8, F.fold); });
      const m = F.mouth, my = -.435; c.fillStyle = m.col; c.beginPath(); c.moveTo(X(-m.w, my), Yp(my + m.curl)); c.quadraticCurveTo(X(-.09), Yp(my + m.top), X(0), Yp(my + m.top * .72)); c.quadraticCurveTo(X(.09), Yp(my + m.top), X(m.w, my), Yp(my + m.curl)); c.quadraticCurveTo(X(0), Yp(my - m.bot * 1.9), X(-m.w, my), Yp(my + m.curl)); c.fill(); line([[-m.w, my + m.curl], [0, my - m.curl * .9, m.w, my + m.curl]], 2.8, '#6b2c22');
    }, { sharp: 8 });
    const open = paint(false), closed = paint(true), mat = new T.MeshStandardMaterial({ map: open, roughness: .68 }), g = new T.Group(), add = (q, m) => { const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; g.add(o); return o; }; add(face, mat);
    const flesh = new T.MeshStandardMaterial({ color: F.skin, roughness: .7 }); for (const s of [1, -1]) { const e = new T.SphereGeometry(.17, 10, 8); e.scale(.42, 1.1, .72); e.rotateY(s * .35); e.translate(s * (F.wide + .01), .8, -.06); add(e, flesh); const i = new T.TorusGeometry(.1, .025, 6, 12); i.rotateY(Math.PI / 2 + s * .35); i.scale(1, 1.2, .9); i.translate(s * (F.wide + .07), .81, -.05); add(i, flesh); }
    // hair: starts at the hairline, thickens towards the crown, and takes the shape of the cut
    const line = f => { const a = Math.abs(f); return a < .95 ? F.line + F.peak * Math.cos(a * 3) * .05 - Math.pow(a / .95, 6) * .12 : a < 1.25 ? mix(F.line - .12, .24, step(.95, 1.25, a)) : a < 1.7 ? .24 + .06 * G(a - 1.55, .1) : mix(.24, -.36 - .1 * Math.cos(f), step(1.7, 2.2, a)); };
    const hr = rng(9), jag = Array.from({ length: 97 * 27 }, hr), hair = sheet(96, 26, (u, v) => {
      const f = turn(u), y0 = line(f) + (Math.sin(f * 37) + Math.sin(f * 61 + 1)) * (Math.abs(f) > 1.9 ? .02 : .006), y = Math.sin(mix(Math.asin(clamp(y0, -1, 1)), Math.PI / 2, v)), p = skin(f, y), k = step(0, .16, v), k2 = step(0, .5, v), fr = Math.max(0, Math.cos(f)), top = step(.45, .9, y), th = mix(F.side, F.top, top) * k, n = new T.Vector3(p[0] / F.wide ** 2, (p[1] - .85) / F.tall ** 2, p[2] / .7).normalize(), r = jag[(Math.round(v * 26) * 97 + Math.round((u % 1) * 96)) % jag.length] - .5;
      let [x, Y, z] = p; const w = Math.sin(f * 23 + v * 7) * .5 + Math.sin(f * 41) * .5; x += n.x * th * (1 + w * F.wave); Y += n.y * th * (1 + w * F.wave); z += n.z * th;
      if (F.quiff) { const q = Math.pow(fr, 1.2) * step(0, .12, v) * (1 - step(.35, 1, v) * .75); Y += q * F.quiff * (1 + w * .1); z += q * .1 * (1 - v); x += q * F.sweep * (1 - v * .5); }
      if (F.spike) { Y += Math.max(0, r) * F.spike * top * k; x += r * F.spike * .5 * top; z += fr * F.spike * .3 * k * (1 - v) * (r + .4); } return [x, Y, z];
    }, (u, v) => [u * 3, v]);
    const comb = tex(512, 256, c => { const r = rng(3); c.fillStyle = F.hair; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 900; i++) { const x = r() * 512; c.strokeStyle = [F.hairlight, F.hairdark, F.hair][r() * 3 | 0]; c.globalAlpha = .55; c.lineWidth = 1 + r() * 1.6; c.beginPath(); c.moveTo(x, 256); c.quadraticCurveTo(x + (r() - .5) * 14, 128, x + (r() - .3) * 24, 0); c.stroke(); } }, { repeat: [1, 1] }); comb.wrapS = T.RepeatWrapping; const hm = new T.MeshStandardMaterial({ map: comb, roughness: .62, side: T.DoubleSide }); add(hair, hm);
    if (F.phones) { const dk = new T.MeshStandardMaterial({ color: 0x1c1a1b, roughness: .45 }), rd = new T.MeshStandardMaterial({ color: 0x9a2b20, roughness: .5 }), b = new T.TorusGeometry(F.wide + .13, .055, 8, 28, Math.PI); b.scale(1, 1.44, 1); b.translate(0, .86, -.08); add(b, dk); for (const s of [1, -1]) { const q = new T.CylinderGeometry(.27, .29, .17, 18); q.rotateZ(Math.PI / 2); q.translate(s * (F.wide + .13), .8, -.06); add(q, dk); const o = new T.CylinderGeometry(.17, .17, .19, 16); o.rotateZ(Math.PI / 2); o.translate(s * (F.wide + .145), .8, -.06); add(o, rd); } }
    return { g, blink: v => { const m = v ? closed : open; if (mat.map !== m) mat.map = m; }, closed };
  }
  const FACES = {
    // broad face, strong jaw, light brown hair combed up, light stubble
    magnus: { wide: .71, tall: 1.08, jaw: .16, chin: .1, chinwide: .22, browbone: 1.5, nose: 1, nosewide: 1.2, skin: '#e9bd9b', blush: '#d98a6e', shade: '#b9805e', fold: '#b17a5b', lash: '#4a2f1f', eye: { w: .115, up: .062, low: .05, tilt: -.012, r: 14, iris: '#6f8894', ring: '#3c4d57', fold: .045 }, brow: { a: .12, b: .44, y: .2, arch: .03, rise: -.015, th: .07 }, browcol: '#7a5433', mouth: { w: .2, top: .062, bot: .05, curl: .012, col: '#c4786a' }, smile: 1, beard: .42, beardcol: '#8d6138', hair: '#8f673c', hairlight: '#b58a55', hairdark: '#684524', burn: .32, line: .6, peak: .6, side: .05, top: .13, wave: .12, quiff: .3, sweep: .13 },
    // rounder face, short black hair, straight dark brows, headphones
    hikaru: { wide: .7, tall: 1.03, jaw: .02, chin: .07, chinwide: .15, browbone: .7, nose: .88, nosewide: 1.12, skin: '#d9a67c', blush: '#c47f5c', shade: '#a87450', fold: '#9a6844', lash: '#1a100b', eye: { w: .12, up: .05, low: .034, tilt: .012, r: 14, iris: '#3a2113', ring: '#1a0e08', fold: .022 }, brow: { a: .11, b: .45, y: .2, arch: .025, rise: .005, th: .075 }, browcol: '#1a120d', mouth: { w: .2, top: .05, bot: .045, curl: .03, col: '#b36e5a' }, smile: 1, beard: .2, beardcol: '#2a1c14', hair: '#1d1613', hairlight: '#3a2e29', hairdark: '#0c0807', burn: .24, line: .62, peak: 0, side: .045, top: .12, wave: .05, spike: .2, phones: 1 }
  };
  /* ---------- a small carved figure with a moving head and arms ----------
     look: {skin, coat, shirt, hair, style: 'curly', brow, or face: a painted head from FACES} */
  function figure(look) {
    const T = THREE, mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72 }), M = p => { const m = new T.Mesh(merge(p), mat); m.castShadow = true; m.receiveShadow = true; return m; };
    const ball = (r, x, y, z, sx = 1, sy = 1, sz = 1, d = 14) => { const g = new T.SphereGeometry(r, d, Math.max(6, d * .7 | 0)); g.scale(sx, sy, sz); g.translate(x, y, z); return g; };
    const box = (w, h, d, x, y, z, rz = 0) => { const g = new T.BoxGeometry(w, h, d); g.rotateZ(rz); g.translate(x, y, z); return g; }, V2 = a => a.map(p => new T.Vector2(p[0], p[1]));
    const root = new T.Group(), body = new T.Group(), neck = new T.Group(); root.add(body); body.add(neck); neck.position.y = 2.95;
    const cut = [[.98, 0], [1, .6], [1.1, 1.5], [1.14, 2.1], [1, 2.5], [.55, 2.78], [.34, 2.95]], coat = new T.LatheGeometry(V2([[0, 0], ...cut]), 24); coat.scale(1, 1, .64);
    const front = new T.LatheGeometry(V2(cut.slice(2).map(p => [p[0] + .025, p[1]])), 6, -.24, .48); front.scale(1, 1, .64); const lap = s => { const g = new T.BoxGeometry(.2, 1.3, .07); g.rotateZ(s * .22); g.rotateX(-.05); g.rotateY(s * .35); g.translate(s * .4, 2.02, .645); return g; };
    const neckG = new T.CylinderGeometry(.27, .32, .5, 12); neckG.translate(0, 3, .02); const collar = new T.TorusGeometry(.34, .07, 6, 16); collar.rotateX(Math.PI / 2); collar.translate(0, 2.9, .03);
    const parts = [[coat, look.coat], [front, look.shirt], [lap(1), look.lapel], [lap(-1), look.lapel], [neckG, look.skin], [collar, look.shirt]]; if (look.tie) parts.push([box(.17, 1.1, .05, 0, 2.05, .78), look.tie]); body.add(M(parts));
    const h = [[ball(.8, 0, .85, 0, .96, 1.1, .98, 20), look.skin], [ball(.52, 0, .28, .16, 1.02, .72, .95), look.skin], [ball(.13, 0, .72, .76, .8, 1.15, 1), look.skin], [ball(.17, .77, .78, 0, .5, 1, .8, 8), look.skin], [ball(.17, -.77, .78, 0, .5, 1, .8, 8), look.skin]];
    for (const s of [1, -1]) { h.push([ball(.135, s * .28, .92, .64, 1.1, .9, .7, 10), '#f7f1e2'], [ball(.07, s * .275, .92, .715, 1, 1, .6, 8), look.eye || '#2a1a10'], [box(.33, .07, .12, s * .29, 1.14, .67, -s * (look.brow || .1)), look.hairDark || look.hair]); }
    h.push([box(.3, .045, .07, 0, .3, .625, 0), '#8a3f33']);
    if (look.style === 'curly') { const c = new T.SphereGeometry(.88, 18, 9, 0, 6.29, 0, 1.42); c.rotateX(-.46); c.translate(0, .93, -.06); h.push([c, look.hairDark]); for (let i = 0; i < 34; i++) { const u = (i + .5) / 34, a = i * 2.4, r = Math.sqrt(u) * .8, z = Math.cos(a) * r, x = Math.sin(a) * r; if (z > .62 && Math.abs(x) < .3) continue; h.push([ball(.2 + (i % 3) * .035, x, 1.82 - r * r * .72 + (i % 2) * .05, z - .02, 1.1, .85, 1.1, 8), i % 3 ? look.hair : look.hairDark]); } for (let i = 0; i < 5; i++) h.push([ball(.19, -.42 + i * .2, 1.5 + Math.sin(i * 1.3) * .07, .6 - Math.abs(i - 2) * .05, 1.1, .8, .9, 8), i % 2 ? look.hairDark : look.hair]); }
    const real = look.face && head(look.face); if (real) neck.add(real.g); else neck.add(M(h)); const lids = M([[ball(.15, .28, .93, .645, 1.1, .95, .75, 8), look.skin], [ball(.15, -.28, .93, .645, 1.1, .95, .75, 8), look.skin]]); lids.visible = false; if (!real) neck.add(lids);
    // legs: sitting, feet flat on the floor. They hang on the root, so they stay still when the body leans.
    if (look.legs) { const up = new T.Vector3(0, 1, 0), P = [[ball(.62, 0, .3, -.02, 1.45, .62, .95), look.legs]], tube = (p, q, r1, r2, c) => { const d = q.clone().sub(p), g = new T.CylinderGeometry(r2, r1, d.length(), 14); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, d.clone().normalize())); g.translate((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2); P.push([g, c]); };
      look.feet.forEach(([x, z], i) => { const s = i ? -1 : 1, hip = new T.Vector3(s * .46, .34, .05), knee = new T.Vector3(s * .56 + (x - s * .56) * .35, .37, 1.78), heel = new T.Vector3(x, -1.98, z); tube(hip, knee, .43, .335, look.legs); P.push([ball(.34, knee.x, knee.y, knee.z), look.legs]); tube(knee, heel, .325, .25, look.legs); tube(heel, new T.Vector3(x, -2.12, z), .19, .19, look.sock);
        const sole = ball(.3, x + s * .03, -2.13, z + .27, .82, .55, 1.95), p = sole.attributes.position; for (let k = 0; k < p.count; k++) if (p.getY(k) < -2.25) p.setY(k, -2.25); sole.computeVertexNormals(); P.push([sole, look.shoes]); const flat = new T.CylinderGeometry(.27, .27, .07, 18); flat.scale(.95, 1, 2.2); flat.translate(x + s * .03, -2.265, z + .27); P.push([flat, look.sole || '#17100b']); });
      root.add(M(P)); }
    // arms: two bones each, aimed at a point
    const A = 1.5, B = 1.5, down = new T.Vector3(0, -1, 0), limb = (len, r1, r2, c, extra) => { const g = new T.CylinderGeometry(r1, r2, len, 10); g.translate(0, -len / 2, 0); return M([[g, c], [ball(r1, 0, 0, 0, 1, 1, 1, 10), c], ...(extra || [])]); };
    const arms = [1, -1].map(s => { const hand = [[ball(.23, 0, -B - .14, .02, .8, 1, .5, 10), look.skin]]; for (let i = 0; i < 4; i++) { const f = new T.CylinderGeometry(.055, .045, .36, 6); f.rotateX(-.35); f.translate(-.13 + i * .087, -B - .44, .07); hand.push([f, look.skin]); } const th = new T.CylinderGeometry(.06, .05, .28, 6); th.rotateZ(-s * .7); th.translate(-s * .2, -B - .2, .1); hand.push([th, look.skin]); const cuff = new T.CylinderGeometry(.235, .245, .12, 10); cuff.translate(0, -B + .02, 0); hand.push([cuff, look.shirt]);
      const up = limb(A, .31, .25, look.coat), lo = limb(B - .06, .25, .22, look.coat, hand); body.add(up, lo); return { s, up, lo, at: new T.Vector3(s * 1.05, 2.35, 0), goal: new T.Vector3(s * .7, .9, 1.6), from: new T.Vector3(s * .7, .9, 1.6) }; });
    const a = new T.Vector3(), b = new T.Vector3(), e = new T.Vector3(), pole = new T.Vector3(); let blink = 2 + Math.random() * 3, gaze = new T.Vector3(0, 0, 4), now = new T.Vector2();
    function bend(m) { const L = A + B + .28; a.copy(m.from).sub(m.at); const d = clamp(a.length(), .6, L - .02); a.normalize(); const lo = B + .28, c = clamp((A * A + d * d - lo * lo) / (2 * A * d), -1, 1); pole.set(m.s * .75, -1, -.35).addScaledVector(a, -a.dot(pole)).normalize(); e.copy(m.at).addScaledVector(a, A * c).addScaledVector(pole, A * Math.sqrt(1 - c * c)); b.copy(e).sub(m.at).normalize(); m.up.position.copy(m.at); m.up.quaternion.setFromUnitVectors(down, b); b.copy(m.at).addScaledVector(a, d).sub(e).normalize(); m.lo.position.copy(e); m.lo.quaternion.setFromUnitVectors(down, b); }
    return { root, body, neck, arms, gaze, lean: 0, breath: Math.random() * 6,
      local(v) { body.updateWorldMatrix(true, false); return body.worldToLocal(v.clone()); }, reach() { return (A + B + .28) * root.scale.x; },
      update(dt) { this.breath += dt; const k = Math.sin(this.breath * 1.5); body.rotation.x = this.lean + k * .008; body.scale.y = 1 + k * .006; const g = neck.worldToLocal(gaze.clone()), yaw = clamp(Math.atan2(g.x, g.z), -1, 1), tip = clamp(-Math.atan2(g.y - .8, Math.hypot(g.x, g.z)), -.5, .75); void yaw; now.x += (clamp(neck.rotation.y + yaw, -1, 1) - now.x) * Math.min(1, dt * 5); now.y += (clamp(neck.rotation.x + tip, -.5, .8) - now.y) * Math.min(1, dt * 5); neck.rotation.set(now.y, now.x, Math.sin(this.breath * .7) * .02); blink -= dt; lids.visible = blink < 0; if (real) real.blink(blink < 0); if (blink < -.12) blink = 2 + Math.random() * 4; arms.forEach(bend); } };
  }
  const LOOKS = {
    magnus: { face: FACES.magnus, skin: '#e9bd9b', coat: '#39465a', lapel: '#2a3445', shirt: '#f4efe4', legs: '#333f52', sock: '#1c222c', shoes: '#4a2a17', feet: [[.62, 1.5], [-.58, 1.95]] },
    hikaru: { face: FACES.hikaru, skin: '#d9a67c', coat: '#262325', lapel: '#8f2a20', shirt: '#1d1a1b', legs: '#33415c', sock: '#ddd5c4', shoes: '#e6dfd0', sole: '#8f2a20', feet: [[.6, 1.9], [-.66, 1.45]] },
    reader: { skin: '#dca67c', coat: '#4c5a34', lapel: '#3d4a29', shirt: '#f1e4c6', hair: '#5a3318', hairDark: '#44240f', style: 'curly', eye: '#3a2412', brow: -.24 }
  };
  // Dust: soft grains that rise, drift and settle.
  function dust(n, colour = 0xe9d5a8) {
    const T = THREE, P = new Float32Array(n * 3), D = [], g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); P.fill(-99); const m = new T.PointsMaterial({ size: .07, transparent: true, opacity: .55, depthWrite: false, color: colour, map: tex(32, 32, x => { const q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, '#fff0'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); }) }), o = new T.Points(g, m); o.frustumCulled = false; let i = 0;
    return { mesh: o, puff(x, y, z, k, v, w = .5) { for (let j = 0; j < k; j++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random()), q = i++ % n; D[q] = { x: Math.cos(a) * s, y: v * Math.random() * .7, z: Math.sin(a) * s, t: 1.4 + Math.random() * 2.2 }; P[q * 3] = x + (Math.random() - .5) * w; P[q * 3 + 1] = y; P[q * 3 + 2] = z + (Math.random() - .5) * w; } },
      tick(dt) { let live = false; for (let q = 0; q < n; q++) { const d = D[q]; if (!d || d.t <= 0) continue; live = true; d.t -= dt; const f = Math.exp(-dt * 2.2); d.x *= f; d.z *= f; d.y = d.y * f - dt * .05; P[q * 3] += d.x * dt; P[q * 3 + 1] = Math.max(.01, P[q * 3 + 1] + d.y * dt); P[q * 3 + 2] += d.z * dt; if (d.t <= 0) P[q * 3 + 1] = -99; } if (live) g.attributes.position.needsUpdate = true; return live; } };
  }
  return { open, close, again, merge, tex, wood, streaks, rng, lamp, piece, figure, dust, LOOKS, still, ease, clamp, mix, get quality() { return quality; }, get opening() { return opening; } };
})();
