// Wyprawa: aplikacja do ćwiczeń ze szkolenia Playwright.
// Serwer bez zależności: strony HTML z serwera (ładne adresy), API JSON, dane w pamięci (startowe z app/data).
// Uruchom: npm run app   (port: PORT, domyślnie 3000; usterki: USTERKI=szukaj,licznik npm run app)
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { USTERKI } from './usterki.mjs';

// fileURLToPath, nie .pathname: na Windows .pathname daje „/C:/...”, a spacje i polskie litery w ścieżce jako %20
const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC = join(ROOT, 'public');
const PORT = Number(process.env.PORT ?? 3000);

// ---------- dane ----------

let repliki;
function reset() {
  repliki = JSON.parse(readFileSync(join(ROOT, 'data', 'repliki.json'), 'utf8'));
}
reset();

const KONTYNENTY = ['Afryka', 'Ameryka', 'Azja', 'Europa'];

// ---------- usterki ----------
// Włączone dla całej aplikacji (zmienna USTERKI albo POST /api/usterki) albo dla jednej przeglądarki (ciasteczko „usterki”).
// Ciasteczko pozwala testom włączyć usterkę tylko u siebie, więc testy mogą działać równolegle.

let globalne = new Set(lista(process.env.USTERKI));

function lista(tekst = '') {
  return tekst.split(',').map((u) => u.trim()).filter((u) => USTERKI[u]);
}

function usterki(req) {
  const zCiasteczka = /(?:^|;\s*)usterki=([^;]*)/.exec(req.headers.cookie ?? '')?.[1];
  return new Set([...globalne, ...lista(decodeURIComponent(zCiasteczka ?? ''))]);
}

// ---------- odpowiedzi ----------

const TYPY = { '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' };

function json(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
}

function html(res, status, body) {
  res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
  res.end(body);
}

async function czytajJson(req) {
  const kawalki = [];
  for await (const k of req) kawalki.push(k);
  const tekst = Buffer.concat(kawalki).toString('utf8');
  return tekst ? JSON.parse(tekst) : {};
}

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const zl = (n) => `${n.toFixed(2).replace('.', ',')} zł`;

// ---------- strony ----------

function strona({ tytul, aktywna = '', tresc, u }) {
  const link = (href, tekst) => `<a href="${href}"${aktywna === href ? ' aria-current="page"' : ''}>${tekst}</a>`;
  return `<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(tytul)}</title>
  <link rel="stylesheet" href="/static/style.css">
  <script>window.USTERKI = ${JSON.stringify([...u])};</script>
  <script src="/static/app.js" defer></script>
</head>
<body>
  <header class="top">
    <a class="logo" href="/">Wyprawa</a>
    <nav aria-label="Menu główne">
      ${link('/sklep', 'Sklep')}
      <a href="/koszyk"${aktywna === '/koszyk' ? ' aria-current="page"' : ''}>Koszyk <span class="badge" data-testid="cart-count">0</span></a>
    </nav>
  </header>
  <main>
${tresc}
  </main>
  <div class="toast" role="status" aria-live="polite"></div>
</body>
</html>`;
}

function stronaStartowa(u) {
  return strona({
    u,
    tytul: u.has('tytul') ? 'Strona startowa' : 'Wyprawa',
    tresc: `
    <h1>Wyprawa</h1>
    <p>System wyprawy archeologicznej: sklep z replikami znalezisk, wsparcie fundatorów i praca w terenie.</p>
    <p><a class="button" href="/sklep">Przejdź do sklepu</a></p>`,
  });
}

function stronaSklepu(u, params) {
  const q = params.get('q') ?? '';
  const kontynent = params.get('kontynent') ?? '';
  const opcje = KONTYNENTY.map((k) => `<option${k === kontynent ? ' selected' : ''}>${k}</option>`).join('');
  return strona({
    u,
    tytul: 'Sklep · Wyprawa',
    aktywna: '/sklep',
    tresc: `
    <h1>Sklep</h1>
    <form class="filters" role="search" data-sklep>
      <label>Szukaj <input type="search" name="q" value="${esc(q)}"></label>
      <label>Kontynent
        <select name="kontynent"><option value="">Wszystkie</option>${opcje}</select>
      </label>
      <button type="submit">Szukaj</button>
    </form>
    <p data-testid="results-count" aria-live="polite"></p>
    <ul class="karty" aria-label="Repliki" aria-busy="true"></ul>`,
  });
}

function stronaRepliki(u, r) {
  return strona({
    u,
    tytul: `${r.nazwa} · Sklep · Wyprawa`,
    aktywna: '/sklep',
    tresc: `
    <p><a href="/sklep">← Sklep</a></p>
    <article class="replika">
      <h1>${esc(r.nazwa)}</h1>
      <p class="miejsce">${esc(r.miejsce)} · ${esc(r.kontynent)}</p>
      <p class="cena">${zl(r.cena)}</p>
      <p>${esc(r.opis)}</p>
      <button type="button" data-dodaj="${r.slug}" data-nazwa="${esc(r.nazwa)}" data-cena="${r.cena}">Do koszyka</button>
    </article>`,
  });
}

function stronaKoszyka(u) {
  return strona({
    u,
    tytul: 'Koszyk · Wyprawa',
    aktywna: '/koszyk',
    tresc: `
    <h1>Koszyk</h1>
    <div data-koszyk></div>`,
  });
}

function nieZnaleziono(u) {
  return strona({ u, tytul: 'Nie ma takiej strony · Wyprawa', tresc: '<h1>Nie ma takiej strony</h1><p><a href="/">Strona główna</a></p>' });
}

// ---------- API ----------

function szukajReplik({ q = '', kontynent = '' }, u) {
  let wynik = [...repliki];
  if (q && !u.has('szukaj')) wynik = wynik.filter((r) => r.nazwa.toLowerCase().includes(q.toLowerCase()));
  if (kontynent && !u.has('filtr')) wynik = wynik.filter((r) => r.kontynent === kontynent);
  return wynik;
}

// ---------- serwer ----------

const serwer = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const sciezka = decodeURIComponent(url.pathname).replace(/\/+$/, '') || '/';
  const u = usterki(req);

  try {
    // API
    if (sciezka === '/api/repliki' && req.method === 'GET') {
      const lista = szukajReplik(Object.fromEntries(url.searchParams), u);
      return json(res, 200, { liczba: lista.length, repliki: lista });
    }
    if (sciezka.startsWith('/api/repliki/') && req.method === 'GET') {
      const r = repliki.find((x) => x.slug === sciezka.split('/')[3]);
      return r ? json(res, 200, r) : json(res, 404, { blad: 'Nie ma takiej repliki' });
    }

    // narzędzia szkoleniowe
    if (sciezka === '/api/reset' && req.method === 'POST') {
      reset();
      return json(res, 200, { ok: true });
    }
    if (sciezka === '/api/usterki' && req.method === 'GET') {
      return json(res, 200, { wlaczone: [...u], wszystkie: USTERKI });
    }
    if (sciezka === '/api/usterki' && req.method === 'POST') {
      globalne = new Set(lista(((await czytajJson(req)).usterki ?? []).join(',')));
      return json(res, 200, { wlaczone: [...globalne] });
    }

    // pliki statyczne
    if (sciezka.startsWith('/static/')) {
      const plik = normalize(join(PUBLIC, sciezka.slice('/static/'.length)));
      if (!plik.startsWith(PUBLIC)) return html(res, 404, nieZnaleziono(u));
      const tresc = await readFile(plik).catch(() => null);
      if (!tresc) return html(res, 404, nieZnaleziono(u));
      res.writeHead(200, { 'content-type': TYPY[extname(plik)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
      return res.end(tresc);
    }

    // strony
    if (sciezka === '/') return html(res, 200, stronaStartowa(u));
    if (sciezka === '/sklep') return html(res, 200, stronaSklepu(u, url.searchParams));
    if (sciezka.startsWith('/sklep/')) {
      const r = repliki.find((x) => x.slug === sciezka.split('/')[2]);
      if (r) return html(res, 200, stronaRepliki(u, r));
    }
    if (sciezka === '/koszyk') return html(res, 200, stronaKoszyka(u));

    return html(res, 404, nieZnaleziono(u));
  } catch (e) {
    console.error(e);
    return json(res, 500, { blad: 'Błąd serwera' });
  }
});

serwer.listen(PORT, () => {
  console.log(`Wyprawa: http://localhost:${PORT}`);
  if (globalne.size) console.log(`Usterki: ${[...globalne].join(', ')}`);
});
