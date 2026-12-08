// Wyprawa: aplikacja do ćwiczeń ze szkolenia Playwright.
// Express: API JSON (/api/...) i zbudowany interfejs React (app/dist, budowany przy `npm install`).
// Uruchom: npm start   (port: PORT, domyślnie 3000; usterki: USTERKI=szukaj,licznik npm start)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import { USTERKI } from './usterki.mjs';

const ROOT = import.meta.dirname;
const DIST = join(ROOT, 'dist');
const PORT = Number(process.env.PORT ?? 3000);

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('Brak zbudowanego interfejsu (app/dist). Uruchom: npm run build');
  process.exit(1);
}
const INDEX = readFileSync(join(DIST, 'index.html'), 'utf8');

// ---------- dane ----------

let repliki, zgloszenia, nastepneZgloszenie;
function reset() {
  repliki = JSON.parse(readFileSync(join(ROOT, 'data', 'repliki.json'), 'utf8'));
  zgloszenia = [];
  nastepneZgloszenie = 1001;
}
reset();

// ---------- usterki ----------
// Włączone dla całej aplikacji (zmienna USTERKI albo POST /api/usterki) albo dla jednej przeglądarki (ciasteczko „usterki”).
// Ciasteczko pozwala testom włączyć usterkę tylko u siebie, więc testy mogą działać równolegle.

let globalne = new Set(lista(process.env.USTERKI));

function lista(tekst = '') {
  return String(tekst).split(',').map((u) => u.trim()).filter((u) => USTERKI[u]);
}

function usterki(req) {
  const zCiasteczka = /(?:^|;\s*)usterki=([^;]*)/.exec(req.headers.cookie ?? '')?.[1];
  return new Set([...globalne, ...lista(decodeURIComponent(zCiasteczka ?? ''))]);
}

// ---------- aplikacja ----------

const app = express();
app.use(express.json());
app.use((req, res, next) => {
  req.usterki = usterki(req);
  res.set('cache-control', 'no-store');
  next();
});

// API
app.get('/api/repliki', (req, res) => {
  const { q = '', kontynent = '' } = req.query;
  const u = req.usterki;
  let wynik = [...repliki];
  if (q && !u.has('szukaj')) wynik = wynik.filter((r) => r.nazwa.toLowerCase().includes(String(q).toLowerCase()));
  if (kontynent && !u.has('filtr')) wynik = wynik.filter((r) => r.kontynent === kontynent);
  res.json({ liczba: wynik.length, repliki: wynik });
});

app.get('/api/repliki/:slug', (req, res) => {
  const r = repliki.find((x) => x.slug === req.params.slug);
  if (!r) return res.status(404).json({ blad: 'Nie ma takiej repliki' });
  res.json(r);
});

const RABATY = { ODKRYWCA10: 10 };

app.get('/api/rabaty/:kod', (req, res) => {
  const kod = req.params.kod.toUpperCase();
  if (!RABATY[kod]) return res.status(404).json({ blad: 'Nieznany kod rabatowy' });
  res.json({ kod, procent: RABATY[kod] });
});

app.post('/api/zgloszenia', (req, res) => {
  const { imie, email, rola, stanowisko, data, zgoda } = req.body ?? {};
  if (!imie || !email || !rola || !stanowisko || !data || !zgoda) {
    return res.status(400).json({ blad: 'Brakuje wymaganych pól' });
  }
  const zgloszenie = { numer: `ZG-${nastepneZgloszenie++}`, imie, email, rola, stanowisko, data };
  zgloszenia.push(zgloszenie);
  res.status(201).json(zgloszenie);
});

// narzędzia szkoleniowe
app.post('/api/reset', (req, res) => {
  reset();
  res.json({ ok: true });
});

app.get('/api/usterki', (req, res) => {
  res.json({ wlaczone: [...req.usterki], wszystkie: USTERKI });
});

app.post('/api/usterki', (req, res) => {
  globalne = new Set(lista((req.body?.usterki ?? []).join(',')));
  res.json({ wlaczone: [...globalne] });
});

app.use('/api', (req, res) => res.status(404).json({ blad: 'Nie ma takiego adresu API' }));

// interfejs: pliki z app/dist, a każdy inny adres (np. /sklep/maska) dostaje index.html z listą usterek
app.use(express.static(DIST, { index: false }));
app.get('/{*sciezka}', (req, res) => {
  res.type('html').send(INDEX.replace('<!--usterki-->', `<script>window.USTERKI = ${JSON.stringify([...req.usterki])};</script>`));
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ blad: 'Błąd serwera' });
});

app.listen(PORT, () => {
  console.log(`Wyprawa: http://localhost:${PORT}`);
  if (globalne.size) console.log(`Usterki: ${[...globalne].join(', ')}`);
});
