// Kontrola lotu: czy Twoje testy z lekcji wykrywają usterki Wyprawy. Uruchom: npm run kontrola 2.3
// Używa działającej Wyprawy (adres z BASE_URL albo port ze skryptu start w package.json, domyślnie 3000),
// a gdy nie działa, sama ją uruchamia (npm start).
// Włącza w niej po kolei usterki lekcji, za każdym razem uruchamia testy z plików lekcji i na koniec wyłącza usterki.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { USTERKI } from './usterki.mjs';

// pliki testów lekcji (i projekt z playwright.config.ts, w którym je uruchamiamy)
// usterki: domyślnie te z app/usterki.mjs przypisane do lekcji; lekcja bez własnych sprawdza usterki poprzednich
const LEKCJE = {
  '2.2': { pliki: ['tests/start.spec.ts'] },
  '2.3': { pliki: ['tests/pakowanie.spec.ts'] },
  '3.1': { pliki: ['tests/sklep.spec.ts'] },
  '2.4': { pliki: ['tests/start.spec.ts', 'tests/pakowanie.spec.ts'], usterki: ['tytul', 'pakowanie'] },
  '3.2': { pliki: ['tests/sklep.spec.ts'], usterki: ['szukaj', 'licznik', 'filtr'] },
  '3.3': { pliki: ['tests/koszyk.spec.ts'] },
  '4.1': { pliki: ['tests/koszyk.spec.ts'] },
  '4.2': { pliki: ['tests/zgloszenie.spec.ts', 'tests/sklep.spec.ts', 'tests/koszyk.spec.ts'] },
  '4.3': { pliki: ['tests/logowanie.spec.ts', 'tests/teren.spec.ts', 'tests/pracownia.spec.ts'] },
  '4.4': { pliki: ['tests/wsparcie.spec.ts', 'tests/koszyk.spec.ts'] },
  '4.5': { pliki: ['tests/sklep.spec.ts'] },
  '4.6': { pliki: ['tests/teren.spec.ts', 'tests/pracownia.spec.ts'] },
  '5.1': { pliki: ['tests/koszyk.spec.ts'] },
  '5.2': { pliki: ['tests/naglowek.spec.ts'], projekt: 'telefon' },
  '5.3': { pliki: ['tests/zgloszenie.spec.ts'], usterki: ['walidacja'] },
  '5.4': { pliki: ['tests/sklep.spec.ts', 'tests/zgloszenie.spec.ts'] },
  '6.1': {
    pliki: ['start', 'pakowanie', 'sklep', 'koszyk', 'zgloszenie', 'logowanie', 'teren', 'pracownia', 'wsparcie'].map((p) => `tests/${p}.spec.ts`),
    usterki: [],
  },
};

const nr = process.argv[2];
const lekcja = LEKCJE[nr];
if (!lekcja) {
  console.log(`Podaj numer lekcji z Kontrolą lotu, np. npm run kontrola 2.3 (są: ${Object.keys(LEKCJE).join(', ')}).`);
  process.exit(1);
}
// port Wyprawy: gdy 3000 jest zajęty, kursant zmienia go w skrypcie start (lekcja 1.2), np. "node app/server.mjs --port=3001"
function portZeStartu() {
  try {
    const start = JSON.parse(readFileSync('package.json', 'utf8')).scripts?.start ?? '';
    return start.match(/--port[= ](\d+)/)?.[1] ?? '3000';
  } catch {
    return '3000';
  }
}
const ADRES = process.env.BASE_URL ?? `http://localhost:${portZeStartu()}`;
const projekt = lekcja.projekt ?? 'chromium';
const usterki = lekcja.usterki
  ? lekcja.usterki.map((id) => [id, USTERKI[id]])
  : Object.entries(USTERKI).filter(([, u]) => u.lekcja === nr);
let serwer; // Wyprawa uruchomiona przez kontrolę (gdy nie działała)

const ok = (tekst) => console.log(`✓ ${tekst}`);
function stop(tekst, rada) {
  console.log(`✗ ${tekst}`);
  if (rada) console.log(`\n${rada}`);
  process.exitCode = 1;
}

/** Uruchamia testy lekcji; zwraca { kod, wyjscie }. */
function playwright(...argumenty) {
  const wynik = spawnSync('npx', ['playwright', 'test', ...lekcja.pliki, `--project=${projekt}`, '--retries=0', ...argumenty], {
    encoding: 'utf8',
    env: { ...process.env, BASE_URL: ADRES },
    shell: process.platform === 'win32',
  });
  return { kod: wynik.status, wyjscie: `${wynik.stdout}${wynik.stderr}` };
}

async function dziala() {
  try {
    return (await fetch(`${ADRES}/api/usterki`)).ok;
  } catch {
    return false;
  }
}

async function ustawUsterki(lista, proba = 1) {
  try {
    const odp = await fetch(`${ADRES}/api/usterki`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usterki: lista }),
    });
    if (!odp.ok) throw new Error(`POST /api/usterki: ${odp.status}`);
  } catch (blad) {
    // serwer zamyka bezczynne połączenie, gdy testy trwają dłużej: jedno ponowienie na nowym połączeniu
    if (proba > 1) throw blad;
    await ustawUsterki(lista, proba + 1);
  }
}

async function kontrola() {
  const brak = lekcja.pliki.filter((p) => !existsSync(p));
  if (brak.length) return stop(`nie ma pliku ${brak.join(', ')}`, 'Utwórz plik według kroków lekcji i uruchom kontrolę ponownie.');

  if (!(await dziala())) {
    if (process.env.BASE_URL) return stop(`Wyprawa nie odpowiada pod ${ADRES}`, 'Uruchom ją albo popraw BASE_URL.');
    serwer = spawn('npm', ['start'], { stdio: 'ignore', shell: process.platform === 'win32' });
    for (let i = 0; i < 60 && !(await dziala()); i++) await new Promise((r) => setTimeout(r, 250));
    if (!(await dziala())) return stop('nie udało się uruchomić Wyprawy (npm start)', 'Uruchom ją sama w drugim terminalu: npm start');
  }

  const lista = playwright('--list');
  // liczymy tylko testy z plików lekcji (bez np. logowania z projektu setup)
  const nazwy = lekcja.pliki.map((p) => p.split('/').pop());
  const liczba = lista.wyjscie.split('\n').filter((l) => nazwy.some((n) => l.includes(`› ${n}:`))).length;
  if (!liczba) return stop(`brak testów w ${lekcja.pliki.join(', ')}`, lista.wyjscie.trim());
  ok(`masz testy (${liczba})`);

  await ustawUsterki([]);
  const czyste = playwright('--reporter=line');
  if (czyste.kod !== 0 && czyste.wyjscie.includes("snapshot doesn't exist"))
    return stop('brak wzorca zrzutu (pierwsze uruchomienie testu wizualnego)', `Utwórz wzorce: npx playwright test ${lekcja.pliki.join(' ')} --project=${projekt} --update-snapshots`);
  if (czyste.kod !== 0) return stop('testy nie przechodzą na Wyprawie bez usterek', `${czyste.wyjscie.trim()}\n\nNapraw testy, zanim sprawdzisz usterki.`);
  ok('testy przechodzą na Wyprawie bez usterek');

  for (const [id, u] of usterki) {
    await ustawUsterki([id]);
    const wynik = playwright('--reporter=line');
    if (wynik.kod === 0) {
      stop(
        `testy nie wykrywają usterki „${id}” (${u.opis})`,
        'Z tą usterką wszystkie testy są zielone: dopisz asercję, która sprawdza to, co psuje usterka.',
      );
      return;
    }
    ok(`testy wykrywają usterkę „${id}” (${u.opis})`);
  }
  console.log('\nWszystko się zgadza.');
}

async function sprzatnij() {
  await ustawUsterki([]).catch(() => {});
  serwer?.kill();
}
process.on('SIGINT', async () => {
  await sprzatnij();
  process.exit(130);
});
try {
  await kontrola();
} finally {
  await sprzatnij();
}
