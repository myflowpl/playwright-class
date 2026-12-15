// Kształt danych z API Wyprawy i sprawdzenie odpowiedzi (type guard). (Kurs: lekcja 4.5 Mockowanie API)
export interface Replika {
  slug: string;
  nazwa: string;
  kontynent: string;
  cena: number;
}

export interface ListaReplik {
  liczba: number;
  repliki: Replika[];
}

/** Type guard: po `if (czyListaReplik(dane))` TypeScript wie, że `dane` to ListaReplik. */
export function czyListaReplik(dane: unknown): dane is ListaReplik {
  if (typeof dane !== 'object' || dane === null) return false;
  const { liczba, repliki } = dane as Record<string, unknown>;
  return (
    typeof liczba === 'number' &&
    Array.isArray(repliki) &&
    repliki.every((r) => typeof r?.nazwa === 'string' && typeof r?.cena === 'number')
  );
}
