// Wyprawa: aplikacja do ćwiczeń ze szkolenia Playwright.
// Express: API JSON (/api/...) i zbudowany interfejs React (app/dist, budowany przy `npm install`).
// Uruchom: npm start   (port i usterki: npm start -- --port=3100 --usterki=szukaj,licznik; albo zmienne PORT i USTERKI)
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { randomUUID } from 'node:crypto';
import express from 'express';
import { USTERKI } from './usterki.mjs';

const ROOT = import.meta.dirname;
const DIST = join(ROOT, 'dist');
const { values: argumenty } = parseArgs({ options: { port: { type: 'string' }, usterki: { type: 'string' } }, strict: false });
const PORT = Number(argumenty.port ?? process.env.PORT ?? 3000);

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('Brak zbudowanego interfejsu (app/dist). Uruchom: npm run build');
  process.exit(1);
}
const INDEX = readFileSync(join(DIST, 'index.html'), 'utf8');

// ---------- dane ----------

const czytaj = (plik) => JSON.parse(readFileSync(join(ROOT, 'data', plik), 'utf8'));
const UZYTKOWNICY = czytaj('uzytkownicy.json');
const sesje = new Map(); // token → użytkownik; reset ich nie czyści (zalogowane testy nie tracą sesji)

let repliki, zgloszenia, nastepneZgloszenie, znaleziska, nastepneZnalezisko, zebrano;
function reset() {
  repliki = czytaj('repliki.json');
  zgloszenia = [];
  nastepneZgloszenie = 1001;
  znaleziska = czytaj('znaleziska.json');
  nastepneZnalezisko = 100;
  zebrano = 12400;
}
reset();

// ---------- usterki ----------
// Włączone dla całej aplikacji (zmienna USTERKI albo POST /api/usterki) albo dla jednej przeglądarki (ciasteczko „usterki”).
// Ciasteczko pozwala testom włączyć usterkę tylko u siebie, więc testy mogą działać równolegle.

let globalne = new Set(lista(argumenty.usterki ?? process.env.USTERKI ?? ''));

function lista(tekst = '') {
  return String(tekst).split(',').map((u) => u.trim()).filter((u) => USTERKI[u]);
}

function usterki(req) {
  const zCiasteczka = /(?:^|;\s*)usterki=([^;]*)/.exec(req.headers.cookie ?? '')?.[1];
  return new Set([...globalne, ...lista(decodeURIComponent(zCiasteczka ?? ''))]);
}

// ---------- aplikacja ----------

const app = express();
app.use(express.json({ limit: '5mb' })); // zdjęcia znalezisk przychodzą jako data URL
app.use((req, res, next) => {
  req.usterki = usterki(req);
  const token = /(?:^|;\s*)sesja=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  req.uzytkownik = token ? sesje.get(token) : undefined;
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

// ---------- wsparcie i bank ----------

app.get('/api/zbiorka', (req, res) => res.json({ zebrano, cel: 20000 }));

app.post('/api/wplaty', (req, res) => {
  const kwota = Number(req.body?.kwota);
  if (!(kwota >= 1)) return res.status(400).json({ blad: 'Nieprawidłowa kwota' });
  zebrano += kwota;
  res.status(201).json({ zebrano });
});

// „zewnętrzny” bank: osobna, zwykła strona HTML (bez Reacta), osadzana w ramce na stronie wsparcia
app.get('/bank', (req, res) => {
  const kwota = Math.max(0, Number(req.query.kwota) || 0);
  const kwotaTekst = `${kwota.toFixed(2).replace('.', ',')} zł`;
  res.type('html').send(`<!doctype html>
<html lang="pl"><head><meta charset="utf-8"><title>Bank Piasek</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:0;padding:1rem 1.25rem;color:#1f2937;background:#f8fafc}
h1{font-size:1.1rem;margin:0 0 .5rem;color:#0f4c81}button{font:inherit;padding:.4rem .9rem;border-radius:.4rem;border:0;cursor:pointer;margin-right:.5rem}
.zaplac{background:#0f4c81;color:#fff}.anuluj{background:#e5e7eb}</style></head>
<body>
  <h1>Bank Piasek · płatność</h1>
  <p>Odbiorca: Wyprawa, zbiórka na sezon</p>
  <p><strong>Do zapłaty: ${kwotaTekst}</strong></p>
  <button class="zaplac" type="button" data-status="ok">Zapłać</button>
  <button class="anuluj" type="button" data-status="anulowana">Anuluj</button>
  <script>
    document.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
      parent.postMessage({ typ: 'bank', status: b.dataset.status, kwota: ${kwota} }, location.origin);
    }));
  </script>
</body></html>`);
});

// ---------- logowanie ----------

const publiczny = ({ email, imie, rola }) => ({ email, imie, rola });

app.post('/api/logowanie', (req, res) => {
  const { email = '', haslo = '' } = req.body ?? {};
  const u = UZYTKOWNICY.find((x) => x.email === String(email).trim().toLowerCase() && x.haslo === haslo);
  if (!u) return res.status(401).json({ blad: 'Nieprawidłowy e-mail lub hasło.' });
  const token = randomUUID();
  sesje.set(token, u);
  res.cookie('sesja', token, { httpOnly: true, sameSite: 'lax', path: '/' });
  res.json(publiczny(u));
});

app.post('/api/wylogowanie', (req, res) => {
  const token = /(?:^|;\s*)sesja=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  if (token) sesje.delete(token);
  res.clearCookie('sesja', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/ja', (req, res) => {
  if (!req.uzytkownik) return res.status(401).json({ blad: 'Niezalogowany' });
  res.json(publiczny(req.uzytkownik));
});

/** Wymaga zalogowania (usterka „sesja”: wpuszcza każdego) i opcjonalnie roli. */
const wymaga = (rola) => (req, res, next) => {
  if (!req.uzytkownik && !req.usterki.has('sesja')) return res.status(401).json({ blad: 'Zaloguj się' });
  if (rola && req.uzytkownik?.rola !== rola) return res.status(403).json({ blad: 'Brak dostępu' });
  next();
};

// ---------- teren: znaleziska ----------

app.get('/api/znaleziska', wymaga(), (req, res) => res.json(znaleziska));

app.post('/api/znaleziska', wymaga(), (req, res) => {
  const { nazwa, stanowisko, opis = '', szerokosc = null, dlugosc = null, zdjecie = null } = req.body ?? {};
  if (!nazwa || !stanowisko) return res.status(400).json({ blad: 'Nazwa i stanowisko są wymagane' });
  const z = { id: nastepneZnalezisko++, nazwa, stanowisko, opis, szerokosc, dlugosc, zdjecie, autor: req.uzytkownik?.imie ?? '?' };
  znaleziska.push(z);
  res.status(201).json(z);
});

// import CSV: pierwszy wiersz to nagłówek „nazwa;stanowisko;opis” (usterka „import”: pomija też pierwsze znalezisko)
app.post('/api/znaleziska/import', wymaga(), (req, res) => {
  const wiersze = String(req.body?.csv ?? '').split(/\r?\n/).map((w) => w.trim()).filter(Boolean);
  if (wiersze[0]?.toLowerCase() !== 'nazwa;stanowisko;opis') {
    return res.status(400).json({ blad: 'Pierwszy wiersz pliku musi mieć nagłówek: nazwa;stanowisko;opis' });
  }
  const nowe = wiersze.slice(req.usterki.has('import') ? 2 : 1).map((w) => {
    const [nazwa, stanowisko, opis = ''] = w.split(';');
    return { id: nastepneZnalezisko++, nazwa, stanowisko, opis, szerokosc: null, dlugosc: null, zdjecie: null, autor: req.uzytkownik?.imie ?? '?' };
  });
  znaleziska.push(...nowe);
  res.status(201).json({ zaimportowano: nowe.length });
});

// raport do pobrania (usterka „raport”: bez wiersza nagłówka)
app.get('/api/raport.csv', wymaga('kierowniczka'), (req, res) => {
  const wiersze = znaleziska.map((z) => [z.nazwa, z.stanowisko, z.szerokosc ?? '', z.dlugosc ?? ''].join(';'));
  if (!req.usterki.has('raport')) wiersze.unshift('nazwa;stanowisko;szerokosc;dlugosc');
  res.attachment('raport-znalezisk.csv').type('text/csv; charset=utf-8').send(wiersze.join('\n') + '\n');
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

app.listen(PORT, (blad) => {
  if (blad?.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} jest zajęty przez inny program (albo Wyprawa już działa w innym terminalu).`);
    console.error('Zamknij ten program albo uruchom Wyprawę na innym porcie: lekcja 1.2, ramka „Port 3000 zajęty?”.');
    process.exit(1);
  }
  if (blad) throw blad;
  console.log(`Wyprawa: http://localhost:${PORT}`);
  if (globalne.size) console.log(`Usterki: ${[...globalne].join(', ')}`);
});
