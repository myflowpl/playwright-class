// Sklep: wyszukiwarka i filtr w adresie (?q=…&kontynent=…), lista replik z API.
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api, KONTYNENTY, zl, type Replika } from '../api';
import { useTytul } from '../App';
import { koszyk } from '../koszyk';
import { useToast } from '../Toast';
import { usterka } from '../usterki';

type Stan = { typ: 'ladowanie' } | { typ: 'gotowe'; liczba: number; repliki: Replika[] } | { typ: 'blad' };

export function Sklep() {
  useTytul('Sklep · Wyprawa');
  const [params, setParams] = useSearchParams();
  const [stan, setStan] = useState<Stan>({ typ: 'ladowanie' });
  const toast = useToast();

  useEffect(() => {
    const przerwij = new AbortController();
    setStan({ typ: 'ladowanie' });
    api
      .repliki(params, przerwij.signal)
      .then(({ liczba, repliki }) => setStan({ typ: 'gotowe', liczba, repliki }))
      .catch(() => !przerwij.signal.aborted && setStan({ typ: 'blad' }));
    return () => przerwij.abort();
  }, [params]);

  function szukaj(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nowe = new URLSearchParams();
    for (const [k, v] of new FormData(e.currentTarget)) if (v) nowe.set(k, String(v));
    setParams(nowe);
  }

  function dodaj(r: Replika) {
    koszyk.dodaj({ slug: r.slug, nazwa: r.nazwa, cena: r.cena });
    toast(`Dodano do koszyka: ${r.nazwa}`);
  }

  return (
    <>
      <h1>Sklep</h1>
      {/* key: po zmianie adresu (np. Wstecz) formularz pokazuje wartości z adresu */}
      <form className="filters" role="search" onSubmit={szukaj} key={params.toString()}>
        <label>
          Szukaj <input type="search" name="q" defaultValue={params.get('q') ?? ''} />
        </label>
        <label>
          Kontynent
          <select name="kontynent" defaultValue={params.get('kontynent') ?? ''}>
            <option value="">Wszystkie</option>
            {KONTYNENTY.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <button type="submit">Szukaj</button>
      </form>

      <p data-testid="results-count" aria-live="polite">
        {stan.typ === 'gotowe' ? `Znaleziono: ${stan.liczba}` : ''}
      </p>

      {stan.typ === 'blad' && (
        <p className="blad" role="alert">
          Nie udało się pobrać replik. Spróbuj ponownie.
        </p>
      )}
      {/* usterka „api”: pusta odpowiedź bez komunikatu */}
      {stan.typ === 'gotowe' && stan.repliki.length === 0 && !usterka('api') && <p className="pusto">Brak replik dla tych warunków.</p>}

      <ul className="karty" aria-label="Repliki" aria-busy={stan.typ === 'ladowanie'}>
        {stan.typ === 'gotowe' &&
          stan.repliki.map((r) => (
            <li className="karta" key={r.slug}>
              <h2>
                <Link to={`/sklep/${r.slug}`}>{r.nazwa}</Link>
              </h2>
              <p className="miejsce">{r.miejsce}</p>
              <p className="cena">{zl(r.cena)}</p>
              <button type="button" onClick={() => dodaj(r)}>
                Do koszyka
              </button>
            </li>
          ))}
      </ul>
    </>
  );
}
