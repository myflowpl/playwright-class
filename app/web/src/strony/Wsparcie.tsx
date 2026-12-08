// Wsparcie wyprawy: zbiórka, wpłata przez bank osadzony w ramce (iframe, /bank), regulamin w nowej karcie.
import { useEffect, useState, type FormEvent } from 'react';
import { zl } from '../api';
import { useTytul } from '../App';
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
      <h1>Wsparcie wyprawy</h1>
      <p>Fundatorzy finansują sezon wykopalisk. Każda wpłata przybliża wyjazd.</p>
      {zbiorka && (
        <div className="zbiorka">
          <progress aria-label="Zbiórka" max={zbiorka.cel} value={zbiorka.zebrano} />
          <p data-testid="funding-total">
            Zebrano {zl(zbiorka.zebrano)} z {zl(zbiorka.cel)}
          </p>
        </div>
      )}

      <form className="filters" onSubmit={wplac}>
        <label>
          Kwota wpłaty <input name="kwota" type="number" min={1} defaultValue={50} />
        </label>
        <button type="submit">Wpłać</button>
      </form>
      <p>
        <a href="/regulamin" target="_blank" rel="noopener">
          Regulamin zbiórki
        </a>
      </p>

      {platnosc !== null && <iframe className="bank" title="Bank" src={`/bank?kwota=${platnosc}`} />}
      <p data-testid="payment-result" aria-live="polite">
        {wynik}
      </p>
    </>
  );
}

export function Regulamin() {
  useTytul('Regulamin zbiórki · Wyprawa');
  return (
    <>
      <h1>Regulamin zbiórki</h1>
      <ol>
        <li>Zbiórka finansuje sezon wykopalisk.</li>
        <li>Wpłaty przyjmujemy przez bank partnera.</li>
        <li>Fundatorzy dostają relacje z wyprawy.</li>
      </ol>
    </>
  );
}
