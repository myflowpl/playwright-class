// Pracownia: tylko dla kierowniczki wyprawy; raport znalezisk do pobrania.
import { Navigate } from 'react-router';
import { useTytul } from '../App';
import { Ikona } from '../Ikona';
import { useSesja } from '../sesja';

export function Pracownia() {
  useTytul('Pracownia · Wyprawa');
  const { uzytkownik, gotowe } = useSesja();
  if (!gotowe) return <p aria-busy="true">Ładowanie…</p>;
  if (!uzytkownik) return <Navigate to="/logowanie?next=/pracownia" replace />;
  if (uzytkownik.rola !== 'kierowniczka') {
    return (
      <div className="naglowek-strony">
        <h1>Brak dostępu</h1>
        <p className="opis">Pracownia jest dostępna tylko dla kierowniczki wyprawy.</p>
      </div>
    );
  }
  return (
    <>
      <div className="naglowek-strony">
        <h1>Pracownia</h1>
        <p className="opis">Ze znalezisk powstają repliki do sklepu.</p>
      </div>
      <div className="panel" style={{ maxWidth: 560 }}>
        <h2>Raport znalezisk</h2>
        <p>Raport zawiera wszystkie znaleziska z lokalizacją.</p>
        <a className="button" href="/api/raport.csv" download>
          <Ikona nazwa="pobierz" />
          Pobierz raport CSV
        </a>
      </div>
    </>
  );
}
