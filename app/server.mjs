// Księgarnia - aplikacja do ćwiczeń ze szkolenia Playwright.
// Serwer bez zależności: strony z app/public i API JSON. Dane w pamięci, startowe z app/data.
// Uruchom: npm run app   (port: PORT, domyślnie 3000; usterki: BUGS=suma,filtr npm run app)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// fileURLToPath, nie .pathname: na Windows .pathname daje „/C:/...” (ścieżka C:\C:\...), a spacje i polskie litery w ścieżce jako %20
const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC = join(ROOT, 'public');
const PORT = Number(process.env.PORT ?? 3000);
const DELAY = Number(process.env.DELAY ?? 500); // opóźnienie listy książek (ms): spinner i auto-czekanie

/** Usterki do Kontroli lotu. Opis każdej: scripts/bugs.mjs. Włączane zmienną BUGS albo przez POST /api/bugs. */
let bugs = new Set((process.env.BUGS ?? '').split(',').map((b) => b.trim()).filter(Boolean));

let books, orders, sessions, nextOrder;
const users = JSON.parse(readFileSync(join(ROOT, 'data', 'users.json'), 'utf8'));
// POST /api/reset przywraca katalog książek (np. po imporcie CSV); zamówienia i sesje zostają,
// żeby test w trakcie (pobieranie faktury, zalogowany klient) nie stracił danych przez reset z innego testu
function reset() {
  books = JSON.parse(readFileSync(join(ROOT, 'data', 'books.json'), 'utf8'));
}
reset();
orders = [];
sessions = new Map();
nextOrder = 1001;

const DELIVERY = { kurier: 15, paczkomat: 10, odbior: 0 };
const DISCOUNTS = { CZYTAM10: 0.1 };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const round = (n) => Math.round(n * 100) / 100;

function send(res, status, body, headers = {}) {
  const isText = typeof body === 'string';
  res.writeHead(status, { 'content-type': isText ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers });
  res.end(isText ? body : JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks).toString('utf8');
}

function currentUser(req) {
  const token = /(?:^|;\s*)sesja=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  return token ? sessions.get(token) : undefined;
}

function findBooks({ q = '', category = '', sort = '' }) {
  let list = [...books];
  if (q) {
    const match = bugs.has('szukaj') ? (t) => t.includes(q) : (t) => t.toLowerCase().includes(q.toLowerCase());
    list = list.filter((b) => match(b.title) || match(b.author));
  }
  if (category && !bugs.has('filtr')) list = list.filter((b) => b.category === category);
  if (sort === 'cena-rosnaco') list.sort((a, b) => a.price - b.price);
  if (sort === 'cena-malejaco') list.sort((a, b) => b.price - a.price);
  if (sort === 'tytul') list.sort((a, b) => a.title.localeCompare(b.title, 'pl'));
  return list;
}

function orderTotal(items, delivery, code) {
  const sum = items.reduce((s, i) => s + i.price * i.qty, 0);
  const discount = DISCOUNTS[code?.toUpperCase?.()] ?? 0;
  return round(sum * (1 - discount) + (DELIVERY[delivery] ?? 0));
}

function invoice(order) {
  if (bugs.has('faktura')) return '';
  const lines = order.items.map((i) => `${i.title} x ${i.qty} = ${(i.price * i.qty).toFixed(2)} zł`);
  return [`Faktura do zamówienia ${order.id}`, `Data: ${order.date}`, `Nabywca: ${order.customer.name}`, '', ...lines, '', `Dostawa: ${order.delivery}`, `Razem: ${order.total.toFixed(2)} zł`, ''].join('\n');
}

function parseCsv(text) {
  const rows = text.trim().split(/\r?\n/).slice(1).filter((l) => l.trim());
  if (bugs.has('import')) rows.pop();
  return rows.map((line) => {
    const [title, author, category, price] = line.split(',').map((c) => c.trim());
    return { title, author, category, price: Number(price), description: '' };
  });
}

async function api(req, res, url) {
  const path = url.pathname;
  const user = currentUser(req);
  const json = async () => JSON.parse((await readBody(req)) || '{}');

  if (req.method === 'GET' && path === '/api/categories') return send(res, 200, [...new Set(books.map((b) => b.category))]);
  if (req.method === 'GET' && path === '/api/books') {
    await sleep(DELAY);
    return send(res, 200, findBooks(Object.fromEntries(url.searchParams)));
  }
  const bookId = /^\/api\/books\/(\d+)$/.exec(path)?.[1];
  if (req.method === 'GET' && bookId) {
    const book = books.find((b) => b.id === Number(bookId));
    return book ? send(res, 200, book) : send(res, 404, { message: 'Nie ma takiej książki' });
  }

  if (req.method === 'POST' && path === '/api/orders') {
    const body = await json();
    const errors = [];
    if (!body.customer?.name) errors.push('Podaj imię i nazwisko');
    if (!/^\S+@\S+\.\S+$/.test(body.customer?.email ?? '')) errors.push('Podaj poprawny e-mail');
    if (!/^\d{2}-\d{3}$/.test(body.customer?.postcode ?? '')) errors.push('Kod pocztowy ma format 00-000');
    if (!(body.delivery in DELIVERY)) errors.push('Wybierz dostawę');
    if (!body.items?.length) errors.push('Koszyk jest pusty');
    if (errors.length) return send(res, 400, { message: 'Błędne dane zamówienia', errors });
    const items = body.items.map(({ id, qty }) => {
      const b = books.find((x) => x.id === id);
      return { id, title: b?.title ?? '?', price: b?.price ?? 0, qty: Number(qty) || 1 };
    });
    const order = { id: `ZAM-${nextOrder++}`, date: new Date().toISOString().slice(0, 10), customer: body.customer, items, delivery: body.delivery, code: body.code ?? '', email: user?.email ?? null };
    order.total = orderTotal(items, order.delivery, order.code);
    orders.push(order);
    return send(res, 201, { id: order.id, total: order.total });
  }
  const invoiceId = /^\/api\/orders\/(ZAM-\d+)\/faktura$/.exec(path)?.[1];
  if (req.method === 'GET' && invoiceId) {
    const order = orders.find((o) => o.id === invoiceId);
    if (!order) return send(res, 404, 'Nie ma takiego zamówienia');
    return send(res, 200, invoice(order), { 'content-disposition': `attachment; filename="faktura-${order.id}.txt"` });
  }

  if (req.method === 'POST' && path === '/api/login') {
    const { email, password } = await json();
    const found = users.find((u) => u.email === email && u.password === password);
    if (!found) return send(res, 401, { message: 'Nieprawidłowy e-mail lub hasło' });
    const token = randomUUID();
    const { password: _, ...publicUser } = found;
    sessions.set(token, publicUser);
    return send(res, 200, publicUser, { 'set-cookie': `sesja=${token}; Path=/; HttpOnly; SameSite=Lax` });
  }
  if (req.method === 'POST' && path === '/api/logout') return send(res, 200, { ok: true }, { 'set-cookie': 'sesja=; Path=/; Max-Age=0' });
  if (req.method === 'GET' && path === '/api/me') {
    if (user) return send(res, 200, user);
    return bugs.has('sesja') ? send(res, 200, { email: null, name: 'Gość', role: 'gosc' }) : send(res, 401, { message: 'Zaloguj się' });
  }
  if (req.method === 'GET' && path === '/api/my-orders') {
    if (!user && !bugs.has('sesja')) return send(res, 401, { message: 'Zaloguj się' });
    return send(res, 200, orders.filter((o) => o.email && o.email === user?.email));
  }

  if (path.startsWith('/api/admin/')) {
    if (user?.role !== 'admin') return send(res, 403, { message: 'Tylko dla administratora' });
    if (req.method === 'POST' && path === '/api/admin/import') {
      const rows = parseCsv(await readBody(req));
      let id = Math.max(...books.map((b) => b.id));
      for (const r of rows) books.push({ id: ++id, ...r });
      return send(res, 200, { imported: rows.length });
    }
    if (req.method === 'GET' && path === '/api/admin/export') {
      const csv = ['id,data,klient,email,razem', ...orders.map((o) => [o.id, o.date, o.customer.name, o.customer.email, o.total.toFixed(2)].join(','))].join('\n') + '\n';
      return send(res, 200, csv, { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': 'attachment; filename="zamowienia.csv"' });
    }
  }

  // narzędzia do testów
  if (req.method === 'POST' && path === '/api/reset') { reset(); return send(res, 200, { ok: true }); }
  if (req.method === 'GET' && path === '/api/bugs') return send(res, 200, [...bugs]);
  if (req.method === 'POST' && path === '/api/bugs') {
    const body = await json();
    bugs = new Set(body.bugs ?? []);
    return send(res, 200, [...bugs]);
  }
  return send(res, 404, { message: 'Nie ma takiego adresu API' });
}

async function staticFile(res, pathname) {
  if (pathname === '/bugs.js') {
    res.writeHead(200, { 'content-type': TYPES['.js'], 'cache-control': 'no-store' });
    return res.end(`window.BUGS = new Set(${JSON.stringify([...bugs])});\n`);
  }
  const rel = normalize(pathname === '/' ? '/index.html' : pathname).replace(/^(\.\.[/\\])+/, '');
  const file = join(PUBLIC, rel);
  if (!file.startsWith(PUBLIC)) return send(res, 403, 'Brak dostępu');
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch {
    send(res, 404, 'Nie ma takiej strony');
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  try {
    if (url.pathname.startsWith('/api/')) await api(req, res, url);
    else await staticFile(res, url.pathname);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, 500, { message: 'Błąd serwera' });
  }
});

server.listen(PORT, () => {
  console.log(`Księgarnia działa: http://localhost:${PORT}`);
  if (bugs.size) console.log(`Włączone usterki: ${[...bugs].join(', ')}`);
});
