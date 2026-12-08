// Koszyk w localStorage: każdy test (nowy kontekst przeglądarki) zaczyna z pustym.
import { useSyncExternalStore } from 'react';
import { usterka } from './usterki';

export interface Pozycja {
  slug: string;
  nazwa: string;
  cena: number;
  ilosc: number;
}

const KLUCZ = 'koszyk';
const sluchacze = new Set<() => void>();
let pozycje: Pozycja[] = JSON.parse(localStorage.getItem(KLUCZ) ?? '[]');

function zapisz(nowe: Pozycja[]) {
  pozycje = nowe;
  localStorage.setItem(KLUCZ, JSON.stringify(nowe));
  sluchacze.forEach((s) => s());
}

export const koszyk = {
  dodaj(p: Omit<Pozycja, 'ilosc'>) {
    const dodajDo = (lista: Pozycja[]) => {
      const jest = lista.find((x) => x.slug === p.slug);
      return jest ? lista.map((x) => (x === jest ? { ...x, ilosc: x.ilosc + 1 } : x)) : [...lista, { ...p, ilosc: 1 }];
    };
    if (usterka('wyscig')) {
      // usterka „wyścig”: zapis z opóźnieniem na podstawie starego stanu; dwa szybkie kliknięcia gubią pierwszą replikę
      const stary = pozycje;
      setTimeout(() => zapisz(dodajDo(stary)), 300);
      return;
    }
    zapisz(dodajDo(pozycje));
  },
  ustawIlosc(slug: string, ilosc: number) {
    zapisz(pozycje.map((x) => (x.slug === slug ? { ...x, ilosc } : x)));
  },
  usun(slug: string) {
    zapisz(pozycje.filter((x) => x.slug !== slug));
  },
};

const subskrybuj = (s: () => void) => {
  sluchacze.add(s);
  return () => sluchacze.delete(s);
};

export function usePozycje() {
  return useSyncExternalStore(subskrybuj, () => pozycje);
}

/** Liczba sztuk do licznika w nagłówku. Usterka „licznik”: licznik nie słucha zmian (pokazuje stan z wejścia na stronę). */
export function useLiczbaSztuk() {
  const biezace = useSyncExternalStore(usterka('licznik') ? () => () => {} : subskrybuj, () => pozycje);
  return biezace.reduce((s, p) => s + p.ilosc, 0);
}
