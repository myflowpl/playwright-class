// Koszyk: ilość, wartość pozycji, suma, kod rabatowy (sprawdzany przez API), usuwanie z potwierdzeniem.
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { api, zl } from '../api';
import { useTytul } from '../App';
import { koszyk, usePozycje } from '../koszyk';
import { usterka } from '../usterki';

export function Koszyk() {
  useTytul('Koszyk · Wyprawa');
  const pozycje = usePozycje();
  const [kod, setKod] = useState('');
  const [rabat, setRabat] = useState<{ kod: string; procent: number } | null>(null);
  const [blad, setBlad] = useState('');

  // usterka „suma”: suma pomija ilość (liczy każdą pozycję raz)
  const wartosc = pozycje.reduce((s, p) => s + p.cena * (usterka('suma') ? 1 : p.ilosc), 0);
  const obnizka = rabat && !usterka('rabat') ? Math.round(wartosc * rabat.procent) / 100 : 0;

  async function zastosuj(e: FormEvent) {
    e.preventDefault();
    const wpisany = kod.trim().toUpperCase();
    if (!wpisany) return;
    try {
      setRabat(await api.rabat(wpisany));
      setBlad('');
    } catch {
      setRabat(null);
      setBlad(`Nieznany kod rabatowy: ${wpisany}`);
    }
  }

  function usun(slug: string, nazwa: string) {
    const potwierdzone = window.confirm(`Usunąć „${nazwa}” z koszyka?`);
    // usterka „usun”: usuwa także po „Anuluj”
    if (potwierdzone || usterka('usun')) koszyk.usun(slug);
  }

  if (pozycje.length === 0) {
    return (
      <>
        <h1>Koszyk</h1>
        <p>Koszyk jest pusty.</p>
        <p>
          <Link to="/sklep">Przejdź do sklepu</Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h1>Koszyk</h1>
      <ul className="koszyk" aria-label="Pozycje w koszyku">
        {pozycje.map((p) => (
          <li key={p.slug}>
            <h2>{p.nazwa}</h2>
            <span className="cena-szt">{zl(p.cena)}</span>
            <label>
              Ilość
              <input
                type="number"
                min={1}
                max={99}
                defaultValue={p.ilosc}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  if (Number.isInteger(n) && n >= 1 && n <= 99) koszyk.ustawIlosc(p.slug, n);
                }}
              />
            </label>
            <span className="wartosc">{zl(p.cena * p.ilosc)}</span>
            <button type="button" className="drugorzedny" onClick={() => usun(p.slug, p.nazwa)}>
              Usuń
            </button>
          </li>
        ))}
      </ul>

      <form className="filters" onSubmit={zastosuj}>
        <label>
          Kod rabatowy <input name="kod" value={kod} onChange={(e) => setKod(e.target.value)} />
        </label>
        <button type="submit">Zastosuj</button>
      </form>
      {blad && (
        <p className="blad" role="alert">
          {blad}
        </p>
      )}

      <div className="podsumowanie">
        {rabat && (
          <p data-testid="cart-discount">
            Rabat {rabat.kod} ({rabat.procent}%): −{zl(obnizka)}
          </p>
        )}
        <p className="suma" data-testid="cart-total">
          Suma: {zl(wartosc - obnizka)}
        </p>
      </div>
    </>
  );
}
