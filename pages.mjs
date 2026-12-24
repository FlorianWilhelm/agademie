#!/usr/bin/env node
// Erzeugt statische Seiten für Suchmaschinen: je Lektion grundlagen/<id>/index.html, die Übersicht grundlagen/index.html
// und sitemap.xml. Die App selbst bleibt index.html mit #-Adressen, die Suchmaschinen nicht als eigene Seiten lesen.
// Die Lektionstexte kommen aus LESSONS in index.html, dafür läuft deren Skript hier ohne Browser.
// Aufruf: node pages.mjs [YYYY-MM-DD]   Datum für neue oder geänderte Seiten in der Sitemap, Standard: heute.
// Die erzeugten Dateien nie von Hand ändern. release.sh ruft das Skript bei jedem Release auf.
import fs from 'node:fs';
import vm from 'node:vm';

const BASE = 'https://florianwilhelm.info/agademie/';
const date = process.argv[2] || new Date().toISOString().slice(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { console.error('Datum bitte als YYYY-MM-DD'); process.exit(1); }

const src = fs.readFileSync('index.html', 'utf8');
const script = src.match(/<script>([\s\S]*?)<\/script>/)[1];
const style = src.match(/<style>([\s\S]*?)<\/style>/)[1];
const updated = src.match(/UPDATED='([^']+)'/)[1];

// Skript der App ohne Browser ausführen: Alles, was die Seite anfasst, ist ein Platzhalter, der nichts tut
const stub = new Proxy(function () {}, {
  get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : stub,
  apply: () => stub, construct: () => stub, has: () => true, set: () => true,
});
const ctx = vm.createContext({
  document: stub, window: stub, navigator: stub, location: stub, history: stub, localStorage: stub, sessionStorage: stub,
  CSS: stub, matchMedia: stub, getComputedStyle: stub, requestAnimationFrame: stub, addEventListener: stub,
  innerHeight: 800, innerWidth: 400, scrollY: 0, setTimeout: () => 0, clearTimeout: () => {},
  URL, URLSearchParams, console,
});
try { vm.runInContext(script, ctx); } catch (e) { /* Fehler erst beim Aufbau der Oberfläche sind egal, LESSONS steht dann schon */ }
let lessons;
try {
  lessons = vm.runInContext('LESSONS.map(l=>({id:l.id,t:l.t,d:l.d,html:l.b()}))', ctx);
} catch (e) { console.error('Lektionen ließen sich nicht lesen:', e.message); process.exit(1); }
const reportHTML = vm.runInContext('reportHTML', ctx); // ohne Version, sonst änderte sich jede Seite bei jedem Release
const ids = new Set(lessons.map(l => l.id));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Links der App umschreiben: Lektionen auf die statischen Seiten, alles andere in die App
function links(html, up) {
  return html.replace(/href="#\/([^"]*)"/g, (m, h) => {
    const [mode, id] = h.split('/');
    if (mode === 'grundlagen' && ids.has(id) && h === 'grundlagen/' + id) return `href="${up}grundlagen/${id}/"`;
    return `href="${up}#/${h}"`;
  });
}

const extraCss = `
.brand{font:700 clamp(24px,6.5vw,30px)/1.05 var(--head);letter-spacing:.01em;color:var(--ink);text-decoration:none}
.lesson h1{font:700 30px/1.1 var(--head);margin:6px 0 14px}
a.btn{display:block;text-align:center;text-decoration:none;color:inherit}
a.btn.primary{color:var(--bg)}
.pager a.btn{text-align:inherit}
a.back{display:inline-block;text-decoration:none}
.lessons a{width:100%;display:flex;gap:14px;align-items:center;background:var(--surface);border:1.5px solid var(--line);border-radius:10px;padding:12px 14px;color:inherit;text-decoration:none}
.note{margin-top:28px}
nav.tabbar a{flex:1;padding:14px 2px;font:600 17px/1 var(--head);color:var(--muted);text-align:center;text-decoration:none}
nav.tabbar a[aria-current="page"]{color:var(--ink);box-shadow:inset 0 3px 0 var(--accent)}`;

function page({ up, url, title, desc, crumbs, body, report }) {
  const css = style.replace(/url\(fonts\//g, `url(${up}fonts/`) + extraCss;
  const ld = { '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
  const tab = (h, t, cur) => `<a href="${up}#/${h}"${cur ? ' aria-current="page"' : ''}>${t}</a>`;
  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#0f1c33">
<link rel="icon" href="${up}icons/favicon.ico" sizes="48x48">
<link rel="icon" href="${up}icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${up}icons/apple-touch-icon.png">
<link rel="manifest" href="${up}icons/site.webmanifest">
<meta property="og:type" content="article">
<meta property="og:site_name" content="AGAdemie">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${BASE}social/banner-1200x630.png?v=2">
<meta property="og:locale" content="de_DE">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${up}fonts/source-sans-3.woff2" as="font" type="font/woff2" crossorigin>
<script data-goatcounter="https://agademie.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${css}
</style>
</head>
<body>
<div class="app">
  <header class="top"><div style="flex:1"><a class="brand" href="${up}"><span class="aga">AGA</span>demie</a><p><span class="sr">Allgemeine Grundausbildung</span><strong aria-hidden="true"><span class="aga">A</span>llgemeine <span class="aga">G</span>rund<span class="aga">a</span>usbildung</strong> für Zivis: Bundeswehr-Grundwissen</p></div></header>
  <main id="view">${body}
  ${reportHTML(...report)}
  <p class="small note">AGAdemie ist ein privates Projekt und kein Angebot der Bundeswehr, des Bundesministeriums der Verteidigung oder einer anderen Dienststelle. Alle Inhalte beruhen auf öffentlich zugänglichen Quellen und können Fehler enthalten.</p>
  <p class="small"><a href="https://florianwilhelm.info/de/">Florian Wilhelm</a> · <a href="https://florianwilhelm.info/de/impressum/">Impressum</a> · <a href="https://florianwilhelm.info/de/privacy/">Datenschutz</a></p>
  </main>
</div>
<nav class="tabbar" aria-label="Bereich"><div>
  ${tab('grundlagen', 'Grundlagen', true)}
  ${tab('lernkarten', 'Lernkarten')}
  ${tab('quiz', 'Quiz')}
  ${tab('nachschlagen', 'Nachschlagen')}
</div></nav>
</body>
</html>
`;
}

const out = new Map(); // Pfad → HTML
const urls = [];       // [Adresse, Datei oder null]
const home = ['AGAdemie', BASE], basics = ['Grundlagen', BASE + 'grundlagen/'];

out.set('grundlagen/index.html', page({
  up: '../', url: BASE + 'grundlagen/', title: 'Alle Lektionen · AGAdemie',
  desc: `Die ${lessons.length} Lektionen der AGAdemie: Bundeswehr-Grundwissen für Zivilisten, von Dienstgraden und Gliederung bis zu Beschaffung und Digitalisierung.`,
  crumbs: [home, basics], report: ['Alle Lektionen', 'Seite: Alle Lektionen'],
  body: `<div class="lesson">
  <h1>Alle Lektionen</h1>
  <p class="intro">${lessons.length} kurze Lektionen vermitteln das Grundwissen über die Bundeswehr. Lernkarten und Quiz zu jeder Lektion gibt es in der App.</p>
  <ol class="lessons">${lessons.map((l, i) => `<li><a href="${l.id}/"><span class="num">${i + 1}</span>
   <span><span class="lt">${esc(l.t)}</span><span class="ld">${esc(l.d)}</span></span></a></li>`).join('')}</ol>
  <div class="actions"><a class="btn primary" href="../">App öffnen</a></div>
  </div>`,
}));

lessons.forEach((l, i) => {
  const pv = lessons[i - 1], nx = lessons[i + 1], url = BASE + 'grundlagen/' + l.id + '/';
  out.set(`grundlagen/${l.id}/index.html`, page({
    up: '../../', url, title: l.t + ' · AGAdemie', desc: l.d, crumbs: [home, basics, [l.t, url]],
    report: [l.t, 'Lektion: ' + l.t],
    body: `<div class="lesson"><a class="back" href="../">Alle Lektionen</a>
  <p class="small" style="margin:10px 0 0">Lektion ${i + 1} von ${lessons.length}</p><h1>${esc(l.t)}</h1>${links(l.html, '../../')}
  <div class="actions"><div class="duo"><a class="btn primary" href="../../#/lernkarten/${l.id}">Mit Lernkarten üben</a><a class="btn primary" href="../../#/quiz/${l.id}">Im Quiz prüfen</a></div>
  <div class="pager">${pv ? `<a class="btn ghost prev" href="../${pv.id}/"><small>Zurück</small>${esc(pv.t)}</a>` : ''}
  ${nx ? `<a class="btn ghost next" href="../${nx.id}/"><small>Weiter</small>${esc(nx.t)}</a>` : ''}</div></div></div>`,
  }));
});

// Sitemap: Neue oder geänderte Seiten bekommen das Datum, unveränderte behalten ihres, die App das ihrer Version
const old = new Map();
if (fs.existsSync('sitemap.xml'))
  for (const m of fs.readFileSync('sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) old.set(m[1], m[2]);
const entries = [[BASE, updated]];
let changed = 0;
for (const [file, html] of out) {
  const url = BASE + file.replace(/index\.html$/, '');
  const same = fs.existsSync(file) && fs.readFileSync(file, 'utf8') === html;
  if (!same) { fs.mkdirSync(file.replace(/[^/]+$/, ''), { recursive: true }); fs.writeFileSync(file, html); changed++; }
  entries.push([url, same && old.get(url) || date]);
}
// Seiten von Lektionen, die es nicht mehr gibt, entfernen
for (const d of fs.readdirSync('grundlagen', { withFileTypes: true }))
  if (d.isDirectory() && !ids.has(d.name)) { fs.rmSync('grundlagen/' + d.name, { recursive: true }); changed++; }

fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map(([u, d]) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${d}</lastmod>\n  </url>`).join('\n')}
</urlset>
`);
console.log(`${out.size} Seiten, davon ${changed} neu, geändert oder entfernt. Sitemap mit ${entries.length} Adressen.`);
