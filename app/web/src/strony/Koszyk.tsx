// Koszyk (szkic): lista pozycji. Ilość, suma, kod rabatowy i usuwanie dojdą w lekcji „Asercje w praktyce”.
import { zl } from '../api';
import { useTytul } from '../App';
import { usePozycje } from '../koszyk';

export function Koszyk() {
  useTytul('Koszyk · Wyprawa');
  const pozycje = usePozycje();
  return (
    <>
      <h1>Koszyk</h1>
      {pozycje.length === 0 ? (
        <p>Koszyk jest pusty.</p>
      ) : (
        <ul aria-label="Pozycje w koszyku">
          {pozycje.map((p) => (
            <li key={p.slug}>
              {p.nazwa} × {p.ilosc} · {zl(p.cena * p.ilosc)}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
