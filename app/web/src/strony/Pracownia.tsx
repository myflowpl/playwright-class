// Pracownia: tylko dla kierowniczki wyprawy; raport znalezisk do pobrania.
import { Navigate } from 'react-router';
import { useTytul } from '../App';
import { useSesja } from '../sesja';

export function Pracownia() {
  useTytul('Pracownia · Wyprawa');
  const { uzytkownik, gotowe } = useSesja();
  if (!gotowe) return <p aria-busy="true">Ładowanie…</p>;
  if (!uzytkownik) return <Navigate to="/logowanie?next=/pracownia" replace />;
  if (uzytkownik.rola !== 'kierowniczka') {
    return (
      <>
        <h1>Brak dostępu</h1>
        <p>Pracownia jest dostępna tylko dla kierowniczki wyprawy.</p>
      </>
    );
  }
  return (
    <>
      <h1>Pracownia</h1>
      <p>Ze znalezisk powstają repliki do sklepu. Raport zawiera wszystkie znaleziska z lokalizacją.</p>
      <p>
        <a className="button" href="/api/raport.csv" download>
          Pobierz raport CSV
        </a>
      </p>
    </>
  );
}
