// Ikony liniowe z design systemu (public/ds.html). Zawsze stoją obok tekstu, więc są ukryte przed czytnikami (aria-hidden).
import type { Kontynent } from './api';
import { ZDJECIA } from './zdjecia';

const KSZTALTY = {
  koszyk: (
    <>
      <path d="M5 7h14l-1.4 9.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8L5 7z" />
      <path d="M9 7V6a3 3 0 0 1 6 0v1" />
    </>
  ),
  szukaj: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  pinezka: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z" />
      <circle cx="12" cy="10" r="2.3" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  ok: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  pobierz: <path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />,
  plecak: (
    <>
      <path d="M7 8a5 5 0 0 1 10 0v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z" />
      <path d="M10 4.5V3h4v1.5M9.5 13h5v4h-5z" />
    </>
  ),
  serce: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20z" />,
  kosz: <path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  zdjecie: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="M20.5 16l-5-5-8 8" />
    </>
  ),
};

export type NazwaIkony = keyof typeof KSZTALTY;

export function Ikona({ nazwa }: { nazwa: NazwaIkony }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {KSZTALTY[nazwa]}
    </svg>
  );
}

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#c87420" />
      <path d="M8 23l6-12 4 7 2-3 4 8z" fill="#fdf7ee" />
      <circle cx="22" cy="10" r="2.4" fill="#fdf7ee" />
    </svg>
  );
}

const KLASY: Record<Kontynent, string> = { Afryka: 'o-afryka', Ameryka: 'o-ameryka', Azja: 'o-azja', Europa: 'o-europa' };

const KOLEJNE = Object.values(KLASY);

/**
 * Okładka repliki: zdjęcie z Wikimedia Commons (public/repliki/<slug>.jpg), a bez zdjęcia wzór w kolorze kontynentu z pierwszą literą.
 * Ozdoba: nazwa repliki stoi obok w nagłówku, więc zdjęcie ma pusty alt i nie zmienia lokatorów w testach.
 * Bez kontynentu (pozycja w koszyku) kolor wzoru wynika z nazwy, więc ta sama replika ma zawsze ten sam kolor.
 */
export function Okladka({ slug, nazwa, kontynent, etykieta = false }: { slug: string; nazwa: string; kontynent?: Kontynent; etykieta?: boolean }) {
  const zdjecie = ZDJECIA[slug];
  const klasa = kontynent ? KLASY[kontynent] : KOLEJNE[[...nazwa].reduce((s, z) => s + z.charCodeAt(0), 0) % KOLEJNE.length];
  return (
    <div className={`okladka ${klasa}${zdjecie ? ' ze-zdjeciem' : ''}${zdjecie?.caly ? ' biale-tlo' : ''}`} aria-hidden="true">
      {zdjecie ? <img src={`/repliki/${slug}.jpg`} alt="" loading="lazy" style={{ objectPosition: zdjecie.pozycja, objectFit: zdjecie.caly ? 'contain' : undefined }} /> : <span>{nazwa[0]}</span>}
      {etykieta && <span className="kontynent">{kontynent}</span>}
    </div>
  );
}

/** Podpis zdjęcia: autor, licencja i link do strony pliku w Wikimedia Commons (wymóg licencji CC BY i CC BY-SA). */
export function PodpisZdjecia({ slug }: { slug: string }) {
  const z = ZDJECIA[slug];
  if (!z) return null;
  return (
    <p className="podpis-zdjecia">
      Zdjęcie: {z.autor}, {z.licencja},{' '}
      <a href={z.zrodlo} target="_blank" rel="noopener">
        Wikimedia Commons
      </a>
    </p>
  );
}
