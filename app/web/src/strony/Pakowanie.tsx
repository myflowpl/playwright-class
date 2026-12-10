// Lista pakowania: rzeczy na wyprawę, dodawanie i odhaczanie spakowanych. Stan w localStorage (każdy test zaczyna od listy startowej).
import { useEffect, useState, type FormEvent } from 'react';
import { useTytul } from '../App';
import { Ikona } from '../Ikona';
import { usterka } from '../usterki';

interface Rzecz {
  nazwa: string;
  spakowana: boolean;
  dodana?: boolean;
}

const KLUCZ = 'pakowanie';
const START: Rzecz[] = [
  { nazwa: 'Laptop', spakowana: false },
  { nazwa: 'Kapelusz', spakowana: false },
  { nazwa: 'Pędzel', spakowana: false },
];

export function Pakowanie() {
  useTytul('Lista pakowania · Wyprawa');
  const [rzeczy, setRzeczy] = useState<Rzecz[]>(() => JSON.parse(localStorage.getItem(KLUCZ) ?? 'null') ?? START);
  const [nowa, setNowa] = useState('');
  const [blad, setBlad] = useState('');

  useEffect(() => localStorage.setItem(KLUCZ, JSON.stringify(rzeczy)), [rzeczy]);

  function dodaj(e: FormEvent) {
    e.preventDefault();
    const nazwa = nowa.trim();
    if (!nazwa) return setBlad('Wpisz, co chcesz spakować.');
    if (rzeczy.some((r) => r.nazwa.toLowerCase() === nazwa.toLowerCase())) return setBlad(`„${nazwa}” już jest na liście.`);
    setRzeczy([...rzeczy, { nazwa, spakowana: false, dodana: true }]);
    setNowa('');
    setBlad('');
  }

  const przelacz = (nazwa: string) =>
    setRzeczy(rzeczy.map((r) => (r.nazwa === nazwa ? { ...r, spakowana: !r.spakowana } : r)));

  // usterka „pakowanie”: licznik nie widzi rzeczy dodanych przez formularz
  const liczone = usterka('pakowanie') ? rzeczy.filter((r) => !r.dodana) : rzeczy;
  const spakowane = liczone.filter((r) => r.spakowana).length;

  return (
    <>
      <div className="naglowek-strony">
        <h1>Lista pakowania</h1>
        <p className="opis">Odhacz, co już jest w plecaku. Lista zostaje w tej przeglądarce.</p>
      </div>
      <div className="kolumna" style={{ maxWidth: 520 }}>
      <form className="filters" onSubmit={dodaj} style={{ margin: 0 }}>
        <label>
          Rzecz <input name="rzecz" value={nowa} onChange={(e) => setNowa(e.target.value)} />
        </label>
        <button type="submit">
          <Ikona nazwa="plus" />
          Dodaj
        </button>
      </form>
      {blad && (
        <p className="blad" role="alert">
          {blad}
        </p>
      )}
      <div>
        <p className="licznik" data-testid="packed-count">
          Spakowano {spakowane} z {liczone.length}
        </p>
        <progress aria-label="Postęp pakowania" max={liczone.length || 1} value={spakowane} />
      </div>
      <ul className="pakowanie" aria-label="Lista pakowania">
        {rzeczy.map((r) => (
          <li key={r.nazwa}>
            <label className="check">
              <input type="checkbox" checked={r.spakowana} onChange={() => przelacz(r.nazwa)} /> {r.nazwa}
            </label>
          </li>
        ))}
      </ul>
      </div>
    </>
  );
}
