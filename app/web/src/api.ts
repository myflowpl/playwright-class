export type Kontynent = 'Afryka' | 'Ameryka' | 'Azja' | 'Europa';
export const KONTYNENTY: Kontynent[] = ['Afryka', 'Ameryka', 'Azja', 'Europa'];

export interface Replika {
  slug: string;
  nazwa: string;
  kontynent: Kontynent;
  miejsce: string;
  cena: number;
  opis: string;
}

async function pobierz<T>(url: string, signal?: AbortSignal): Promise<T> {
  const odp = await fetch(url, { signal });
  if (!odp.ok) throw new Error(`${odp.status} ${url}`);
  return odp.json() as Promise<T>;
}

export const api = {
  repliki: (params: URLSearchParams, signal?: AbortSignal) =>
    pobierz<{ liczba: number; repliki: Replika[] }>(`/api/repliki?${params}`, signal),
  rabat: (kod: string) => pobierz<{ kod: string; procent: number }>(`/api/rabaty/${encodeURIComponent(kod)}`),
  replika: (slug: string, signal?: AbortSignal) => pobierz<Replika>(`/api/repliki/${encodeURIComponent(slug)}`, signal),
};

export const zl = (n: number) => `${n.toFixed(2).replace('.', ',')} zł`;
