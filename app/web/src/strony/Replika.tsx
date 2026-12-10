// Karta jednej repliki: /sklep/<nazwa>.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { api, zl, type Replika as TReplika } from '../api';
import { useTytul } from '../App';
import { koszyk } from '../koszyk';
import { Ikona, Okladka, PodpisZdjecia } from '../Ikona';
import { useToast } from '../Toast';

export function Replika() {
  const { slug = '' } = useParams();
  const [replika, setReplika] = useState<TReplika | null | 'brak'>(null);
  const toast = useToast();
  useTytul(replika && replika !== 'brak' ? `${replika.nazwa} · Sklep · Wyprawa` : 'Sklep · Wyprawa');

  useEffect(() => {
    const przerwij = new AbortController();
    setReplika(null);
    api
      .replika(slug, przerwij.signal)
      .then(setReplika)
      .catch(() => !przerwij.signal.aborted && setReplika('brak'));
    return () => przerwij.abort();
  }, [slug]);

  return (
    <>
      <p className="wstecz">
        <Link to="/sklep">← Sklep</Link>
      </p>
      {replika === 'brak' && <h1>Nie ma takiej repliki</h1>}
      {replika && replika !== 'brak' && (
        <article className="replika panel">
          <div>
            <Okladka slug={replika.slug} nazwa={replika.nazwa} kontynent={replika.kontynent} />
            <PodpisZdjecia slug={replika.slug} />
          </div>
          <div>
          <p className="miejsce">
            <Ikona nazwa="pinezka" />
            {replika.miejsce} · {replika.kontynent}
          </p>
          <h1>{replika.nazwa}</h1>
          <p className="cena">{zl(replika.cena)}</p>
          <p className="opis">{replika.opis}</p>
          <button
            type="button"
            className="duzy"
            onClick={() => {
              koszyk.dodaj({ slug: replika.slug, nazwa: replika.nazwa, cena: replika.cena });
              toast(`Dodano do koszyka: ${replika.nazwa}`);
            }}
          >
            <Ikona nazwa="koszyk" />
            Do koszyka
          </button>
          </div>
        </article>
      )}
    </>
  );
}
