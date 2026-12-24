"""Packs the readable sources into a few small files.
usage: python3 build.py SOURCE OUT ESBUILD THREE_MODULE [FONT_DIR]
With FONT_DIR the fonts are copied in and a service worker is added (GitHub Pages). Without it, Google Fonts are used."""
import sys, os, re, subprocess, hashlib, shutil
src, out, esb, three = sys.argv[1:5]; fonts = sys.argv[5] if len(sys.argv) > 5 else None; here = os.path.dirname(os.path.abspath(__file__))
os.makedirs(out, exist_ok=True)
rd = lambda f: open(f'{src}/{f}', encoding='utf8').read()
def esbuild(text, loader): return subprocess.run([esb, f'--loader={loader}', '--minify', '--legal-comments=inline', '--target=es2020' if loader == 'js' else '--target=chrome100,safari15,firefox100', '--charset=utf8'], input=text, text=True, capture_output=True, check=True).stdout
def wr(f, t): open(f'{out}/{f}', 'w', encoding='utf8').write(t); return hashlib.sha256(t.encode()).hexdigest()[:8]
html = rd('index.html'); names = re.findall(r'<script src="([^"]+)"></script>\n?', html)
# three-entry.js lists the parts of three.js that go into the site: stop here if the sources use one that is not listed.
missing = {k for n in names for k in re.findall(r'\b(?:T|THREE)\.([A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*)', rd(n))} - set(re.findall(r'\w+', open(f'{here}/three-entry.js').read()))
if missing: sys.exit(f'three-entry.js lacks {sorted(missing)}')
subprocess.run([esb, f'{here}/three-entry.js', '--bundle', '--minify', '--format=iife', '--legal-comments=inline', f'--alias:three={three}', f'--outfile={out}/three.js', '--log-level=error', '--target=es2020'], check=True)
# Every file is asked for by its version, so a browser never mixes an old file with a new one.
tag = lambda f: f"{f}?v={hashlib.sha256(open(f'{out}/{f}', 'rb').read()).hexdigest()[:8]}"
wr('ideas.js', esbuild(rd('ideas.js'), 'js')); js = '\n;'.join(rd(n) for n in names)
for f in ['three.js', 'ideas.js']:
    if js.count(f"s.src = '{f}'") != 1: sys.exit(f'no single place loads {f}')
    js = js.replace(f"s.src = '{f}'", f"s.src = '{tag(f)}'")
V = {'site.js': wr('site.js', esbuild(js, 'js'))}
pics = sorted(f for f in os.listdir(src) if f.endswith('.webp'))  # still pictures for browsers without 3D
for f in ['stockfish.js', 'stockfish-license.txt'] + pics: shutil.copy(f'{src}/{f}', f'{out}/{f}')
css = rd('style.css')
gf = re.search(r'<link rel="stylesheet" href="https://fonts[^>]+>\n', html).group(0)
if fonts:
    faces = [('Cormorant', 'cormorant-garamond', w, s) for w in (600, 700) for s in ('normal', 'italic')] + [('EB Garamond', 'eb-garamond', w, s) for w, s in ((400, 'normal'), (400, 'italic'), (500, 'normal'), (600, 'normal'), (600, 'italic'), (700, 'normal'))]
    os.makedirs(f'{out}/fonts', exist_ok=True); ff = ''
    for fam, d, w, s in faces:
        n = f'{d}-latin-{w}-{s}.woff2'; shutil.copy(f'{fonts}/x-fontsource-{d}-5.3.1/package/files/{n}', f'{out}/fonts/{n}')
        ff += f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:{s};font-display:swap;src:url(fonts/{n}) format('woff2')}}\n"
    css = ff + css
    html = html.replace(gf, ''.join(f'<link rel="preload" as="font" type="font/woff2" crossorigin href="fonts/{n}">\n' for n in ('eb-garamond-latin-400-normal.woff2', 'cormorant-garamond-latin-700-normal.woff2')))
else:
    html = html.replace(gf, '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' + gf)
V['style.css'] = wr('style.css', esbuild(css, 'css'))
html = re.sub(r'(<script src="[^"]+"></script>\n?)+', '', html).replace('href="style.css"', f'href="style.css?v={V["style.css"]}"')
# The script is asked for early but runs after the page is read. The 3D part comes after it, so the words appear first.
html = html.replace('</head>', f'<script defer src="site.js?v={V["site.js"]}"></script>\n</head>')
if fonts:
    files = ['./', f'style.css?v={V["style.css"]}', f'site.js?v={V["site.js"]}', tag('three.js'), tag('ideas.js'), 'stockfish.js'] + [f for f in pics if f.startswith('players')] + sorted('fonts/' + f for f in os.listdir(f'{out}/fonts'))
    ver = hashlib.sha256(''.join(open(f'{out}/{f}', 'rb').read().hex() for f in ['style.css', 'site.js', 'three.js', 'ideas.js', 'stockfish.js']).encode()).hexdigest()[:10]
    wr('sw.js', '''// Keeps a copy of the site in the browser, so it opens at once and works without internet.
const NAME = 'logical-chess-%s', FILES = %r;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('logical-chess-') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // The page itself comes from the internet first, so updates arrive. Everything else comes from the copy first.
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.open(NAME).then(c => c.match('./'))));
  else e.respondWith(caches.open(NAME).then(c => c.match(e.request)).then(r => r || fetch(e.request)));
});
''' % (ver, files))
    html = html.replace('</body>', '<script>"serviceWorker" in navigator&&addEventListener("load",()=>setTimeout(()=>navigator.serviceWorker.register("sw.js").catch(()=>{}),2500))</script>\n</body>')
    html = html.replace('<meta name="claude:search"', '<meta name="description"').replace('</head>', '''<meta name="theme-color" content="#12281e">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='6' fill='%2312281e'/%3E%3Cpath transform='translate(10 0)' fill='%23f8efd6' d='M10 3a6.500 6.500 0 0 1 4.300 11.400L16 16v2h-2.700c.3 6 1.700 9 4.200 13.500L19 33v4H1v-4l1.500-1.500C5 27 6.400 24 6.700 18H4v-2l1.700-1.600A6.500 6.500 0 0 1 10 3z'/%3E%3C/svg%3E">
</head>''')
    open(f'{out}/.nojekyll', 'w').close()
wr('index.html', html)
for r, _, fs in os.walk(out):
    for f in sorted(fs): print(os.path.getsize(f'{r}/{f}') // 1024, 'KB', os.path.relpath(f'{r}/{f}', out))
