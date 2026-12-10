// Sklep: wyszukiwarka i filtr w adresie (?q=…&kontynent=…), lista replik z API.
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { api, KONTYNENTY, zl, type Replika } from '../api';
import { useTytul } from '../App';
import { koszyk } from '../koszyk';
import { Ikona, Okladka } from '../Ikona';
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
      <div className="naglowek-strony">
        <h1>Sklep</h1>
        <p className="opis">Repliki znalezisk z wypraw. Dochód ze sprzedaży idzie na kolejny sezon wykopalisk.</p>
      </div>
      {/* key: po zmianie adresu (np. Wstecz) formularz pokazuje wartości z adresu */}
      <form className="filters" role="search" onSubmit={szukaj} key={params.toString()}>
        <label>
          Szukaj
          <span className="pole-ikona">
            <Ikona nazwa="szukaj" />
            <input type="search" name="q" placeholder="Nazwa repliki" defaultValue={params.get('q') ?? ''} />
          </span>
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

      <p className="licznik" data-testid="results-count" aria-live="polite">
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
              <Okladka slug={r.slug} nazwa={r.nazwa} kontynent={r.kontynent} etykieta />
              <div className="tresc">
                <h2>
                  <Link to={`/sklep/${r.slug}`}>{r.nazwa}</Link>
                </h2>
                <p className="miejsce">
                  <Ikona nazwa="pinezka" />
                  {r.miejsce}
                </p>
                <div className="stopka-karty">
                  <p className="cena">{zl(r.cena)}</p>
                  <button type="button" className="maly" onClick={() => dodaj(r)}>
                    <Ikona nazwa="plus" />
                    Do koszyka
                  </button>
                </div>
              </div>
            </li>
          ))}
      </ul>
    </>
  );
}
