// Krótki komunikat po akcji (np. „Dodano do koszyka”), znika po 2,5 s.
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

const ToastContext = createContext<(tekst: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [tekst, setTekst] = useState('');
  const timer = useRef<number>(undefined);
  const pokaz = useCallback((t: string) => {
    setTekst(t);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTekst(''), 2500);
  }, []);
  return (
    <ToastContext.Provider value={pokaz}>
      {children}
      <div className={`toast${tekst ? ' widoczny' : ''}`} role="status" aria-live="polite">
        {tekst}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
