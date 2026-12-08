// Zalogowany użytkownik: pobierany z /api/ja przy starcie, dostępny w całej aplikacji.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export interface Uzytkownik {
  email: string;
  imie: string;
  rola: 'ekipa' | 'kierowniczka';
}

interface Sesja {
  uzytkownik: Uzytkownik | null;
  gotowe: boolean; // false, dopóki nie wiemy, czy ktoś jest zalogowany
  zaloguj: (email: string, haslo: string) => Promise<boolean>;
  wyloguj: () => Promise<void>;
}

const SesjaContext = createContext<Sesja>(null!);

export function SesjaProvider({ children }: { children: ReactNode }) {
  const [uzytkownik, setUzytkownik] = useState<Uzytkownik | null>(null);
  const [gotowe, setGotowe] = useState(false);

  useEffect(() => {
    fetch('/api/ja')
      .then((o) => (o.ok ? o.json() : null))
      .then(setUzytkownik)
      .catch(() => setUzytkownik(null))
      .finally(() => setGotowe(true));
  }, []);

  const zaloguj = useCallback(async (email: string, haslo: string) => {
    const odp = await fetch('/api/logowanie', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, haslo }),
    });
    if (!odp.ok) return false;
    setUzytkownik(await odp.json());
    return true;
  }, []);

  const wyloguj = useCallback(async () => {
    await fetch('/api/wylogowanie', { method: 'POST' });
    setUzytkownik(null);
  }, []);

  return <SesjaContext.Provider value={{ uzytkownik, gotowe, zaloguj, wyloguj }}>{children}</SesjaContext.Provider>;
}

export const useSesja = () => useContext(SesjaContext);
