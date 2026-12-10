import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useTytul } from '../App';
import { Ikona } from '../Ikona';
import { usterka } from '../usterki';

// kwota bez groszy, z odstępem tysięcy: 12 400 zł
const kwota = (n: number) => `${n.toLocaleString('pl-PL', { maximumFractionDigits: 0 })} zł`;

export function Start() {
  useTytul(usterka('tytul') ? 'Strona startowa' : 'Wyprawa');
  const [zbiorka, setZbiorka] = useState<{ zebrano: number; cel: number } | null>(null);
  useEffect(() => {
    fetch('/api/zbiorka')
      .then((o) => o.json())
      .then(setZbiorka)
      .catch(() => {});
  }, []);

  return (
    <>
      <div className="start-hero">
        <div>
          <span className="etykieta">Sezon wykopalisk 2027</span>
          <h1>Wyprawa</h1>
          <p>System wyprawy archeologicznej: sklep z replikami znalezisk, wsparcie fundatorów i praca w terenie.</p>
          <div className="akcje">
            <Link className="button duzy" to="/sklep">
              Przejdź do sklepu
            </Link>
            <Link className="button duzy drugorzedny" to="/zgloszenie">
              Zgłoś się na wyprawę
            </Link>
          </div>
        </div>
        {zbiorka && (
          <div className="panel zbiorka">
            <p>Zbiórka na sezon</p>
            <div>
              <span className="kwota">{kwota(zbiorka.zebrano)}</span> <span className="z-celu">z {kwota(zbiorka.cel)}</span>
            </div>
            <progress aria-label="Zbiórka na sezon" max={zbiorka.cel} value={zbiorka.zebrano} />
            <Link to="/wsparcie">Wesprzyj wyprawę →</Link>
          </div>
        )}
      </div>
      <ul className="start-sekcje" aria-label="Części Wyprawy">
        <li>
          <Link to="/sklep">
            <span className="ikona">
              <Ikona nazwa="koszyk" />
            </span>
            <strong>Sklep z replikami</strong>
            <span className="opis">Repliki słynnych znalezisk z czterech kontynentów.</span>
          </Link>
        </li>
        <li>
          <Link to="/pakowanie">
            <span className="ikona oaza">
              <Ikona nazwa="plecak" />
            </span>
            <strong>Lista pakowania</strong>
            <span className="opis">Odhacz, co już jest w plecaku przed wyjazdem.</span>
          </Link>
        </li>
        <li>
          <Link to="/teren">
            <span className="ikona">
              <Ikona nazwa="pinezka" />
            </span>
            <strong>Teren</strong>
            <span className="opis">Dla ekipy: znaleziska ze zdjęciem i lokalizacją.</span>
          </Link>
        </li>
      </ul>
    </>
  );
}
