// Kontrola lotu: sprawdza, czy Twoje testy działają i czy naprawdę coś wykrywają.
// 1) uruchamia testy na Księgarni bez usterek - mają przejść,
// 2) włącza po kolei usterki z lekcji - przy każdej przynajmniej jeden test ma się wywalić.
// Aplikacja musi działać (npm run app w drugim terminalu). Uruchom: npm run check:p1   (p1 ... p7)
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { BUGS } from './bugs.mjs';

/** Usterki, które mają wykryć testy po danej lekcji (łącznie z poprzednimi lekcjami modułu). */
const LESSONS = {
  p1: ['licznik'],
  p2: ['licznik', 'filtr', 'szukaj'],
  p3: ['licznik', 'filtr', 'szukaj', 'walidacja'],
  p4: ['licznik', 'filtr', 'szukaj', 'walidacja', 'suma'],
  p5: ['licznik', 'filtr', 'szukaj', 'walidacja', 'suma', 'platnosc', 'usun'],
  p6: ['licznik', 'filtr', 'szukaj', 'walidacja', 'suma', 'platnosc', 'usun'],
  p7: ['licznik', 'filtr', 'szukaj', 'walidacja', 'suma', 'platnosc', 'usun'],
};

const lesson = process.argv[2];
const base = process.env.APP_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;
if (!LESSONS[lesson]) {
  console.error(`Nieznana lekcja „${lesson ?? ''}”. Użyj np.: npm run check:p1`);
  process.exit(2);
}

// skrypt `npm test` dochodzi w module JavaScript (J1); kto zaczął od Playwrighta, dostaje go tutaj
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
if (!pkg.scripts?.test) {
  pkg.scripts = { ...pkg.scripts, test: 'playwright test' };
  writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
  console.log('ℹ dopisałem do package.json skrypt "test": "playwright test"');
}

let failed = 0;
function ok(name, condition, details = '') {
  console.log(`${condition ? '✓' : '✗'} ${name}${!condition && details ? `  -> ${details}` : ''}`);
  if (!condition) failed++;
}

async function setBugs(bugs) {
  // kilka prób: po długim przebiegu testów połączenie keep-alive bywa już zamknięte przez serwer
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${base}/api/bugs`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ bugs }) });
      if (res.ok) return;
    } catch { /* ponów */ }
    await new Promise((r) => setTimeout(r, 300));
  }
  console.error(`\nKsięgarnia nie odpowiada na ${base}. Uruchom ją w drugim terminalu: npm run app`);
  process.exit(2);
}

/** Uruchamia testy uczestnika (reporter JSON, bez ponowień) i zwraca liczby testów. */
function runTests() {
  const r = spawnSync('npx', ['playwright', 'test', '--reporter=json', '--retries=0', '--workers=2'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
    maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, PLAYWRIGHT_HTML_OPEN: 'never' },
  });
  try {
    const { stats } = JSON.parse(r.stdout);
    return { passed: stats.expected, failed: stats.unexpected + (stats.flaky ?? 0), total: stats.expected + stats.unexpected + (stats.flaky ?? 0) + stats.skipped };
  } catch {
    console.error('\nNie udało się uruchomić testów. Uruchom je sam (npx playwright test) i popraw błąd z terminala.');
    console.error((r.stderr || r.stdout || '').split('\n').slice(0, 15).join('\n'));
    return null;
  }
}

const restore = () => setBugs([]).catch(() => {});
process.on('SIGINT', async () => { await restore(); process.exit(130); });

// P7: konfiguracja projektu (baseURL, webServer, adresy względne w testach, druga przeglądarka)
if (lesson === 'p7') {
  const { default: cfg } = await import(`${pathToFileURL(resolve('playwright.config.js')).href}?t=${Date.now()}`);
  ok('konfiguracja ma baseURL', Boolean(cfg.use?.baseURL), 'dopisz use: { baseURL: ... } w playwright.config.js');
  ok('konfiguracja uruchamia Księgarnię (webServer)', Boolean(cfg.webServer), 'dopisz webServer w playwright.config.js');
  ok('testy działają w dwóch przeglądarkach', (cfg.projects?.length ?? 0) >= 2, 'dodaj drugi projekt (np. firefox) w projects');
  const full = readdirSync('tests').filter((f) => f.endsWith('.spec.js') && readFileSync(join('tests', f), 'utf8').includes('http://localhost:'));
  ok('testy używają adresów względnych', full.length === 0, `pełny adres został w: ${full.join(', ')}`);
}

try {
  await setBugs([]);
  const clean = runTests();
  if (!clean) process.exit(1);
  ok(`masz testy (${clean.total})`, clean.total > 0, 'w katalogu tests/ nie ma żadnego testu *.spec.js');
  if (clean.total > 0) ok('testy przechodzą na Księgarni bez usterek', clean.failed === 0, `nie przeszło: ${clean.failed} - uruchom npx playwright test i popraw testy`);

  if (clean.total > 0 && clean.failed === 0) {
    for (const bug of LESSONS[lesson]) {
      await setBugs([bug]);
      const res = runTests();
      ok(`testy wykrywają usterkę „${bug}” (${BUGS[bug]})`, res && res.failed > 0, 'wszystkie testy przeszły mimo usterki - której asercji brakuje?');
    }
  }
} finally {
  await restore();
}

console.log(failed ? `\nDo poprawy: ${failed}.` : '\nWszystko się zgadza.');
process.exit(failed ? 1 : 0);
