'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load, makeFetch, run, plain, ALLE } = require('./load');

const kort = l => (l.env.el('grid').innerHTML.match(/<a class="card"/g) || []).length;
const søk = (l, tekst) => { l.env.el('q').value = tekst; l.env.el('q').dispatch('input'); };

/* ---------- grunnfunksjoner (finnes fra før) ---------- */
test('Starter med alle sytten appene som kort, og telleren stemmer', () => {
  const l = load({ fetch: makeFetch({}) });
  assert.equal(kort(l), 17);
  assert.equal(l.env.el('count').textContent, '(17)');
  for (const n of ['Himmelur', 'Størrelsen teller', 'Lommespilleren', 'Kronekikk', 'Solblikk', 'Prutt-O-Teket', 'Vinyl Vault', 'Middags panikk™', 'Snuttefanger', 'Stedsnuser', 'Fridagsjakt', 'Utgifter', 'Fiskelykke', 'Gold Digger', 'Solsystemet']) assert.match(l.env.el('grid').innerHTML, new RegExp('<h2>' + n + '</h2>'));
});

test('Hvert kort lenker relativt til appen, så det følger med hvis brukernavnet endres', () => {
  const l = load({ fetch: makeFetch({}) });
  for (const a of l.api.APPS) { assert.match(a.url, /^\/[\w.-]+\/([\w.-]+\/)?$/, a.name); if (a.pkg) assert.match(a.pkg, /^\/[\w.-]+\/$/, a.name); assert.ok(l.env.el('grid').innerHTML.includes(`href="${a.url}"`)); assert.ok(l.api.ICONS[a.icon], `${a.name}: ukjent ikon`); }
});

test('Søk: ignorerer store/små bokstaver og aksenter, og søker i navn og tekst', () => {
  const l = load({ fetch: makeFetch({}) });
  søk(l, 'HIMMEL'); assert.equal(kort(l), 1); assert.equal(l.env.el('count').textContent, '(1)');
  søk(l, 'valutakurser'); assert.equal(kort(l), 1);
  søk(l, 'musikk'); assert.match(l.env.el('grid').innerHTML, /Lommespiller/);
  søk(l, ''); assert.equal(kort(l), 17);
});

test('Søk uten treff viser «ingen apper»-teksten, og skjuler den igjen', () => {
  const l = load({ fetch: makeFetch({}) });
  søk(l, 'finnes ikke'); assert.equal(kort(l), 0); assert.equal(l.env.el('empty').hidden, false);
  søk(l, 'kron'); assert.equal(l.env.el('empty').hidden, true);
});

test('esc gjør farlige tegn ufarlige', () => {
  const l = load({ fetch: makeFetch({}) });
  assert.equal(l.api.esc('<b>"x"&</b>'), '&lt;b&gt;&quot;x&quot;&amp;&lt;/b&gt;');
});

/* ---------- ny funksjon: versjon i hvert kort ---------- */
test('lesVersjon: godtar bare vanlige versjonsnummer (x.y.z) og gir ellers null', () => {
  const l = load({ fetch: makeFetch({}) });
  assert.equal(l.api.lesVersjon({ version: '1.7.0' }), '1.7.0');
  assert.equal(l.api.lesVersjon({ version: '12.0.31' }), '12.0.31');
  for (const d of [null, undefined, {}, { version: 1.7 }, { version: '' }, { version: '1.7' }, { version: 'v1.7.0' }, { version: '<img src=x>' }, { version: '1.7.0<script>' }, 'tekst', []])
    assert.equal(l.api.lesVersjon(d), null, JSON.stringify(d));
});

test('Versjon vises i hvert kort når den er hentet, med tilgjengelig tekst', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  await run(l.env);
  const h = l.env.el('grid').innerHTML;
  assert.equal((h.match(/class="ver"/g) || []).length, 17);
  for (const v of ['v1.7.0', 'v1.6.0', 'v1.5.0', 'v0.1.1', 'v2.0.0']) assert.ok(h.includes('>' + v + '<'), v);
  assert.match(h, /aria-label="Versjon 1\.7\.0"/);
});

test('Versjonen hører til riktig app', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  await run(l.env);
  const deler = l.env.el('grid').innerHTML.split('<a class="card"').slice(1);
  const v = n => deler.find(d => d.includes(`<h2>${n}</h2>`)).match(/class="ver"[^>]*>(v[\d.]+)</)[1];
  assert.equal(v('Himmelur'), 'v1.7.0'); assert.equal(v('Størrelsen teller'), 'v1.6.0');
  assert.equal(v('Lommespilleren'), 'v0.1.0'); assert.equal(v('Kronekikk'), 'v1.5.0');
  assert.equal(v('Solblikk'), 'v0.1.1');
  assert.equal(v('Prutt-O-Teket'), 'v2.0.0');
  assert.equal(v('Vinyl Vault'), 'v1.0.0');
  assert.equal(v('Fridagsjakt'), 'v1.0.0');
});

test('Henter package.json fra selve appens adresse (versjonen som faktisk ligger ute), uten gammel mellomlagring', async () => {
  const log = [];
  const l = load({ fetch: makeFetch(ALLE, log) });
  await run(l.env);
  assert.deepEqual(log.map(x => x.url).sort(), ['/Fiskelykke/package.json', '/Fridagsjakt.io/package.json', '/Globetrotter.io/package.json', '/Gold-Digger/package.json', '/Lommespilleren/package.json', '/Media-Vault/package.json', '/Middagspanikk.io/package.json', '/Prutto.io/package.json', '/Snuttefanger.io/package.json', '/Solsystemet/package.json', '/ToppSanker/package.json', '/Utgifter.io/package.json', '/Vinyl-Vault.io/package.json', '/himmelur.io/package.json', '/kronesjekk.io/package.json', '/solblikk.io/package.json', '/strteller.io/package.json']);
  assert.ok(log.every(x => x.init && x.init.cache === 'no-cache'));
});

test('Kortene vises med en gang, uten å vente på nettet', () => {
  const l = load({ fetch: () => new Promise(() => {}) });   // svarer aldri
  assert.equal(kort(l), 17);
  assert.ok(!l.env.el('grid').innerHTML.includes('class="ver"'));
});

test('Feil på én app (404, nettfeil, ødelagt svar, ugyldig versjon) skjuler bare den appens versjon', async () => {
  for (const feil of [{ ok: false, status: 404 }, new TypeError('offline'), { bad: true }, { json: { version: '<script>' } }, { json: {} }]) {
    const l = load({ fetch: makeFetch({ ...ALLE, 'strteller.io': feil }) });
    await run(l.env);
    const h = l.env.el('grid').innerHTML;
    assert.equal((h.match(/class="ver"/g) || []).length, 16, JSON.stringify(feil));
    assert.equal(kort(l), 17);
    assert.ok(!h.includes('<script>'));
  }
});

test('Uten nett i det hele tatt virker siden som før', async () => {
  const l = load({ fetch: makeFetch({ x: new TypeError('offline') }) });
  await run(l.env);
  assert.equal(kort(l), 17);
  assert.ok(!l.env.el('grid').innerHTML.includes('class="ver"'));
});

test('Tidsavbrudd: hengende forespørsel avbrytes etter 8 sekunder', async () => {
  let avbrutt = 0;
  const l = load({ fetch: (url, init) => new Promise((_, rej) => init.signal.addEventListener('abort', () => { avbrutt++; rej(Object.assign(new Error('avbrutt'), { name: 'AbortError' })); })) });
  await run(l.env, 7999); assert.equal(avbrutt, 0);
  await run(l.env, 2); assert.equal(avbrutt, 17);
  assert.equal(kort(l), 17);
});

test('Søk etter at versjonene er hentet beholder versjonene i kortene som er igjen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  await run(l.env);
  søk(l, 'himmel');
  assert.equal(kort(l), 1);
  assert.ok(l.env.el('grid').innerHTML.includes('>v1.7.0<'));
  søk(l, '');
  assert.equal((l.env.el('grid').innerHTML.match(/class="ver"/g) || []).length, 17);
});

test('Versjoner som kommer inn mens du søker, tegnes inn uten å endre søket', async () => {
  let slipp; const port = new Promise(r => { slipp = r; });
  const l = load({ fetch: async (url, init) => { await port; return makeFetch(ALLE)(url, init); } });
  søk(l, 'kron');
  assert.equal(kort(l), 1);
  slipp(); await run(l.env);
  assert.equal(kort(l), 1);
  assert.ok(l.env.el('grid').innerHTML.includes('>v1.5.0<'));
  assert.equal(l.env.el('count').textContent, '(1)');
});

test('Versjonsvisningen gir ikke feil for ukjent app lagt til senere', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  l.api.APPS.push({ name: 'Ny', text: 'x', url: '/ny.io/', icon: 'stjerne' });
  await l.api.loadVersions(); l.api.render();
  assert.equal(kort(l), 18);
});

/* ---------- 1.4.0: Solblikk ---------- */
test('Solblikk har eget kort med kamera-og-sol-ikon og lenker til /solblikk.io/', () => {
  const l = load({ fetch: makeFetch({}) });
  const app = l.api.APPS.find(a => a.name === 'Solblikk');
  assert.ok(app, 'Solblikk mangler');
  assert.equal(app.url, '/solblikk.io/');
  assert.equal(app.icon, 'kamera');
  assert.match(l.api.ICONS.kamera, /<svg[\s\S]*<\/svg>/);
  søk(l, 'solbane'); assert.equal(kort(l), 1); assert.match(l.env.el('grid').innerHTML, /Solblikk/);
});

/* ---------- 1.5.0: Prutt-O-Teket ---------- */
test('Prutt-O-Teket har eget kort med fisesky-ikon og lenker til /Prutto.io/', () => {
  const l = load({ fetch: makeFetch({}) });
  const app = l.api.APPS.find(a => a.name === 'Prutt-O-Teket');
  assert.ok(app, 'Prutt-O-Teket mangler');
  assert.equal(app.url, '/Prutto.io/');
  assert.equal(app.icon, 'fisesky');
  assert.match(l.api.ICONS.fisesky, /^\s*<svg[\s\S]*<\/svg>\s*$/);
  for (const ord of ['fise', 'prompe', 'PRUTT']) { søk(l, ord); assert.equal(kort(l), 1, ord); assert.match(l.env.el('grid').innerHTML, /Prutt-O-Teket/); }
});

test('Prutt-O-Teket-kortet viser versjonen fra appen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  await run(l.env);
  søk(l, 'prutt');
  assert.ok(l.env.el('grid').innerHTML.includes('>v2.0.0<'));
});

/* ---------- 1.5.1: Prutt-O-Teket har ekte lyder ---------- */
test('Prutt-O-Teket-kortet forteller at lydene er ekte opptak', () => {
  const l = load({ fetch: makeFetch({}) });
  const app = l.api.APPS.find(a => a.name === 'Prutt-O-Teket');
  assert.match(app.text, /ekte/i);
  assert.doesNotMatch(app.text, /lages live/i);
  søk(l, 'opptak'); assert.match(l.env.el('grid').innerHTML, /Prutt-O-Teket/);
});

/* ---------- 1.5.2: store/små bokstaver i adressen ---------- */
test('Lenken til Prutt-O-Teket har stor P, som repoet (GitHub Pages skiller på store/små bokstaver)', () => {
  const l = load({ fetch: makeFetch({}) });
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Prutto.io/"'));
  assert.ok(!l.env.el('grid').innerHTML.includes('href="/prutto.io/"'));
});

/* ---------- 1.7.0: Middags panikk ---------- */
test('Middags panikk™ har eget kort med middagstallerken-ikon og lenker til /Middagspanikk.io/ (stor M, som repoet)', () => {
  const l = load({ fetch: makeFetch({}) });
  const app = l.api.APPS.find(a => a.name === 'Middags panikk™');
  assert.ok(app, 'Middags panikk™ mangler');
  assert.equal(app.url, '/Middagspanikk.io/');
  assert.equal(app.icon, 'tallerken');
  assert.match(l.api.ICONS.tallerken, /^\s*<svg[\s\S]*<\/svg>\s*$/);
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Middagspanikk.io/"'));
  for (const ord of ['middag', 'PANIKK', 'handleliste']) { søk(l, ord); assert.equal(kort(l), 1, ord); assert.match(l.env.el('grid').innerHTML, /Middags panikk™/); }
});

test('Middags panikk™-kortet viser versjonen fra appen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  await run(l.env);
  søk(l, 'panikk');
  assert.ok(l.env.el('grid').innerHTML.includes('>v1.0.0<'));
});

/* ---------- 1.8.0: Snuttefanger ---------- */
test('Snuttefanger har eget kort med filmstripe-, kassett- og saks-ikon og lenker til /Snuttefanger.io/ (stor S, som repoet)', () => {
  const l = load({ fetch: makeFetch({}) });
  const app = l.api.APPS.find(a => a.name === 'Snuttefanger');
  assert.ok(app, 'Snuttefanger mangler');
  assert.equal(app.url, '/Snuttefanger.io/');
  assert.equal(app.icon, 'snutt');
  assert.match(l.api.ICONS.snutt, /^\s*<svg[\s\S]*<\/svg>\s*$/);
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Snuttefanger.io/"'));
  for (const ord of ['snutt', 'KLIPP', 'last ned video']) { søk(l, ord); assert.equal(kort(l), 1, ord); assert.match(l.env.el('grid').innerHTML, /Snuttefanger/); }
});

test('Snuttefanger-ikonet holder seg innenfor ikonflaten', () => {
  const l = load({ fetch: makeFetch({}) });
  for (const m of l.api.ICONS.snutt.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) {
    const [x, y, r] = m.slice(1).map(Number);
    assert.ok(x - r >= 0 && x + r <= 32 && y - r >= 0 && y + r <= 32, m[0]);
  }
});

test('Snuttefanger-kortet viser versjonen fra appen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  await run(l.env);
  søk(l, 'snutt');
  assert.ok(l.env.el('grid').innerHTML.includes('>v0.2.0<'));
});

/* ---------- 1.9.0: Globetrotter ---------- */
test('Stedsnuser har eget kort med globus-ikon og lenker til /Globetrotter.io/ (repoet har beholdt navnet, stor G)', () => {
  const l = load({ fetch: makeFetch({}) });
  const app = l.api.APPS.find(a => a.name === 'Stedsnuser');
  assert.ok(app, 'Stedsnuser mangler');
  assert.equal(app.url, '/Globetrotter.io/');
  assert.equal(app.icon, 'globus');
  assert.match(l.api.ICONS.globus, /^\s*<svg[\s\S]*<\/svg>\s*$/);
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Globetrotter.io/"'));
  for (const ord of ['snuse', 'STEDSNUSER', 'WIKIPEDIA', 'google maps', 'globus', 'pin']) { søk(l, ord); assert.match(l.env.el('grid').innerHTML, /Stedsnuser/, ord); }
  assert.ok(!l.api.APPS.some(a => a.name === 'Globetrotter'), 'gammelt navn skal være borte');
});

test('Globus-ikonet holder seg innenfor ikonflaten', () => {
  const l = load({ fetch: makeFetch({}) });
  for (const m of l.api.ICONS.globus.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) {
    const [x, y, r] = m.slice(1).map(Number);
    assert.ok(x - r >= 0 && x + r <= 32 && y - r >= 0 && y + r <= 32, m[0]);
  }
});

test('Stedsnuser-kortet viser versjonen fra appen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  await run(l.env);
  søk(l, 'stedsnuser');
  assert.equal(kort(l), 1);
  assert.ok(l.env.el('grid').innerHTML.includes('>v2.0.0<'));
});

test('Lommespiller (nettapp) er byttet ut med Lommespilleren (Android-app) (1.15.0)', () => {
  const html = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /name:\s+"Lommespilleren"/);
  assert.match(html, /url:\s+"\/Lommespilleren\/"/);
  assert.doesNotMatch(html, /Runlikehell\.io/);
});

/* ---------- 1.10.0: Fridagsjakt ---------- */
test('Fridagsjakt har eget kort med kalender-ikon, lenker til /Fridagsjakt.io/ og viser versjonen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  const a = l.api.APPS.find(x => x.name === 'Fridagsjakt');
  assert.ok(a); assert.equal(a.url, '/Fridagsjakt.io/'); assert.equal(a.icon, 'kalender');
  assert.match(l.api.ICONS.kalender, /^<svg viewBox="0 0 32 32"/);
  await run(l.env);
  søk(l, 'fridag');
  assert.equal(kort(l), 1);
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Fridagsjakt.io/"'));
  assert.ok(l.env.el('grid').innerHTML.includes('>v1.0.0<'));
});

/* ---------- 1.10.1: ny tekst for Fridagsjakt ---------- */
test('Fridagsjakt-kortet nevner Feriesmart, tiårsoversikt og temaer', () => {
  const l = load({ fetch: makeFetch(ALLE) });
  const a = l.api.APPS.find(x => x.name === 'Fridagsjakt');
  assert.match(a.text, /Feriesmart/); assert.match(a.text, /tiårsoversikt/); assert.match(a.text, /temaer/);
});

/* ---------- 1.11.0: Utgifter ---------- */
test('Utgifter har eget kort med regninger-ikon, lenker til /Utgifter.io/ (stor U, som repoet) og viser versjonen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  const a = l.api.APPS.find(x => x.name === 'Utgifter');
  assert.ok(a); assert.equal(a.url, '/Utgifter.io/'); assert.equal(a.icon, 'regninger');
  assert.match(l.api.ICONS.regninger, /^<svg viewBox="0 0 32 32"[\s\S]*<\/svg>$/);
  await run(l.env);
  for (const ord of ['utgift', 'PRISHISTORIKK', 'inntekt']) { søk(l, ord); assert.equal(kort(l), 1, ord); }
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Utgifter.io/"'));
  assert.ok(l.env.el('grid').innerHTML.includes('>v1.2.1<'));
});

test('Regninger-ikonet holder seg innenfor ikonflaten', () => {
  const l = load({ fetch: makeFetch({}) });
  for (const m of l.api.ICONS.regninger.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)"/g)) {
    const [x, y, r] = m.slice(1).map(Number);
    assert.ok(x - r >= 0 && x + r <= 32 && y - r >= 0 && y + r <= 32, m[0]);
  }
});

/* ---------- 1.12.0: Fiskelykke ---------- */
test('Fiskelykke har eget kort med fiskeikon, lenker til /Fiskelykke/ og viser versjonen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  const a = l.api.APPS.find(x => x.name === 'Fiskelykke');
  assert.ok(a); assert.equal(a.url, '/Fiskelykke/'); assert.equal(a.icon, 'fisk');
  assert.match(l.api.ICONS.fisk, /^<svg viewBox="0 0 32 32"[\s\S]*<\/svg>$/);
  await run(l.env);
  for (const ord of ['fiskevann', 'INATUR']) { søk(l, ord); assert.equal(kort(l), 1, ord); }
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Fiskelykke/"'));
  assert.ok(l.env.el('grid').innerHTML.includes('>v0.1.0<'));
});

/* ---------- 1.13.0: Gold Digger ---------- */
test('Gold Digger har eget kort med hakke-ikon, lenker til /Gold-Digger/ og viser versjonen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  const a = l.api.APPS.find(x => x.name === 'Gold Digger');
  assert.ok(a); assert.equal(a.url, '/Gold-Digger/'); assert.equal(a.icon, 'hakke');
  assert.match(l.api.ICONS.hakke, /^<svg viewBox="0 0 32 32"[\s\S]*<\/svg>$/);
  await run(l.env);
  for (const ord of ['gull', 'BOULDER']) { søk(l, ord); assert.equal(kort(l), 1, ord); }
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Gold-Digger/"'));
  assert.ok(l.env.el('grid').innerHTML.includes('>v0.1.0<'));
});

/* ---------- 1.14.0: Media Vault ---------- */
test('Media Vault har eget kort med mappe-ikon, lenker til /Media-Vault/ og viser versjonen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  const a = l.api.APPS.find(x => x.name === 'Media Vault');
  assert.ok(a); assert.equal(a.url, '/Media-Vault/'); assert.equal(a.icon, 'mappe');
  assert.match(l.api.ICONS.mappe, /^<svg viewBox="0 0 32 32"[\s\S]*<\/svg>$/);
  await run(l.env);
  for (const ord of ['skjermbilder', 'DUPLIKAT']) { søk(l, ord); assert.equal(kort(l), 1, ord); }
  assert.ok(l.env.el('grid').innerHTML.includes('href="/Media-Vault/"'));
  assert.ok(l.env.el('grid').innerHTML.includes('>v0.1.1<'));
});

/* ---------- 1.16.0: ToppSanker ---------- */
test('ToppSanker har eget kort med fjelltopp-ikon, lenker til /ToppSanker/ og viser versjonen', async () => {
  const l = load({ fetch: makeFetch(ALLE) });
  const a = l.api.APPS.find(x => x.name === 'ToppSanker');
  assert.ok(a); assert.equal(a.url, '/ToppSanker/'); assert.equal(a.icon, 'topp');
  assert.match(l.api.ICONS.topp, /^<svg viewBox="0 0 32 32"[\s\S]*<\/svg>$/);
  await run(l.env);
  for (const ord of ['toppsanker', 'UTSIKTSPUNKT']) { søk(l, ord); assert.equal(kort(l), 1, ord); }
  assert.ok(l.env.el('grid').innerHTML.includes('href="/ToppSanker/"'));
  assert.ok(l.env.el('grid').innerHTML.includes('>v1.0.0<'));
});
