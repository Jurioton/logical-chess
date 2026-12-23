// Changing pages: a sheet of old paper covers the page and burns away from a random spot. One small shader, drawn at low resolution.
const Burn = (() => {
  let cv, gl, U, dead = false, busy = false;
  const FS = `precision mediump float;varying vec2 v;uniform float t;uniform vec2 o;uniform float a;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=vec2(v.x*a,v.y);float f=n(p*4.)*.5+n(p*9.)*.28+n(p*22.)*.16;float d=distance(p,vec2(o.x*a,o.y))*.62+f*.5;float e=d-t;
  vec3 paper=mix(vec3(.93,.85,.67),vec3(.80,.66,.42),n(p*3.+7.)*.6+.12*n(p*140.));vec3 c=mix(vec3(.10,.05,.02),paper,smoothstep(.02,.17,e));float g=smoothstep(.035,.0,abs(e-.018));c+=vec3(1.,.45,.10)*g*1.1;float k=smoothstep(-.004,.012,e);gl_FragColor=vec4(c*k,k);}`;
  function init() {
    cv = document.createElement('canvas'); cv.id = 'burn'; cv.setAttribute('aria-hidden', 'true'); gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) { dead = true; return; }
    const S = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); return x; }, P = gl.createProgram(); gl.attachShader(P, S(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}')); gl.attachShader(P, S(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { dead = true; return; } gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(P, 'p'), 2, gl.FLOAT, false, 0, 0); U = k => gl.getUniformLocation(P, k); cv.addEventListener('webglcontextlost', () => { dead = true; cv.remove(); });
  }
  const paint = t => { gl.uniform1f(U('t'), t); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  // swap() changes the page while the paper hides it.
  function run(swap) {
    if (!cv && !dead) init(); if (dead || busy || matchMedia('(prefers-reduced-motion:reduce)').matches) return swap(); busy = true; const s = .5, w = innerWidth, h = innerHeight; cv.width = Math.max(2, w * s | 0); cv.height = Math.max(2, h * s | 0); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U('o'), .25 + Math.random() * .5, .25 + Math.random() * .5); gl.uniform1f(U('a'), w / h); paint(-1); document.body.append(cv);
    const end = () => { cv.remove(); busy = false; }, D = 760; cv.animate([{ transform: 'translateY(-101%)' }, { transform: 'none' }], { duration: 230, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }).finished.catch(() => 0).then(() => { try { swap(); } finally { Sound.play('burn'); const ready = async () => { for (let i = 0; i < 30 && typeof Stage !== 'undefined' && Stage.opening; i++) await new Promise(r => setTimeout(r, 40)); }; ready().then(() => requestAnimationFrame(() => requestAnimationFrame(() => { let t0 = performance.now(), last = t0, u = 0; const f = now => { u += Math.min(40, now - last) / D; last = now; if (u >= 1 || dead) return end(); paint(-.02 + u * u * (a() + .62) + u * .05); requestAnimationFrame(f); }; requestAnimationFrame(f); }))); } }); const a = () => .62 * Math.hypot(w / h * .75, .75);
  }
  return { run, get busy() { return busy; } };
})();
