// Wsparcie wyprawy: zbiórka, wpłata przez bank osadzony w ramce (iframe, /bank), regulamin w nowej karcie.
import { useEffect, useState, type FormEvent } from 'react';
import { zl } from '../api';
import { useTytul } from '../App';
import { Ikona } from '../Ikona';
import { usterka } from '../usterki';

interface Zbiorka {
  zebrano: number;
  cel: number;
}

export function Wsparcie() {
  useTytul('Wsparcie wyprawy · Wyprawa');
  const [zbiorka, setZbiorka] = useState<Zbiorka | null>(null);
  const [platnosc, setPlatnosc] = useState<number | null>(null); // kwota w banku
  const [wynik, setWynik] = useState('');

  const odswiez = () => fetch('/api/zbiorka').then((o) => o.json()).then(setZbiorka);
  useEffect(() => {
    odswiez();
  }, []);

  // bank w ramce odpowiada wiadomością (postMessage) z wynikiem płatności
  useEffect(() => {
    async function odBanku(e: MessageEvent) {
      if (e.origin !== location.origin || e.data?.typ !== 'bank') return;
      const { status, kwota } = e.data as { status: 'ok' | 'anulowana'; kwota: number };
      setPlatnosc(null);
      // usterka „bank”: anulowana płatność też kończy się podziękowaniem
      if (status === 'ok' || usterka('bank')) {
        await fetch('/api/wplaty', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kwota }) });
        setWynik(`Dziękujemy! Wpłata ${zl(kwota)} przyjęta.`);
        odswiez();
      } else {
        setWynik('Wpłata anulowana.');
      }
    }
    window.addEventListener('message', odBanku);
    return () => window.removeEventListener('message', odBanku);
  }, []);

  function wplac(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const kwota = Number(new FormData(e.currentTarget).get('kwota'));
    if (!(kwota >= 1)) return setWynik('Podaj kwotę co najmniej 1 zł.');
    setWynik('');
    setPlatnosc(kwota);
  }

  return (
    <>
      <div className="naglowek-strony">
        <h1>Wsparcie wyprawy</h1>
        <p className="opis">Fundatorzy finansują sezon wykopalisk. Każda wpłata przybliża wyjazd.</p>
      </div>
      <div className="uklad-dwa" style={{ gridTemplateColumns: 'minmax(0, 480px) minmax(0, 440px)' }}>
        <div className="panel zbiorka">
          <span className="etykieta oaza" style={{ justifySelf: 'start' }}>
            Sezon 2027
          </span>
          {zbiorka && (
            <>
              <progress aria-label="Zbiórka" max={zbiorka.cel} value={zbiorka.zebrano} />
              <p className="licznik" data-testid="funding-total" style={{ margin: 0 }}>
                Zebrano {zl(zbiorka.zebrano)} z {zl(zbiorka.cel)}
              </p>
            </>
          )}
          <form className="filters w-panelu" onSubmit={wplac}>
            <label>
              Kwota wpłaty <input name="kwota" type="number" min={1} defaultValue={50} />
            </label>
            <button type="submit">
              <Ikona nazwa="serce" />
              Wpłać
            </button>
          </form>
          <p style={{ margin: 0, fontSize: 'var(--t-sm)' }}>
            <a href="/regulamin" target="_blank" rel="noopener">
              Regulamin zbiórki
            </a>
          </p>
        </div>
        <div>
          {platnosc !== null && <iframe className="bank" title="Bank" src={`/bank?kwota=${platnosc}`} />}
          <p className="wynik" data-testid="payment-result" aria-live="polite">
            {wynik}
          </p>
        </div>
      </div>
    </>
  );
}

export function Regulamin() {
  useTytul('Regulamin zbiórki · Wyprawa');
  return (
    <>
      <div className="naglowek-strony">
        <h1>Regulamin zbiórki</h1>
      </div>
      <ol className="panel" style={{ maxWidth: 560, paddingLeft: '2.5rem' }}>
        <li>Zbiórka finansuje sezon wykopalisk.</li>
        <li>Wpłaty przyjmujemy przez bank partnera.</li>
        <li>Fundatorzy dostają relacje z wyprawy.</li>
      </ol>
    </>
  );
}
