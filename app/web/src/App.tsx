import { useEffect } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router';
import { useLiczbaSztuk } from './koszyk';
import { ToastProvider } from './Toast';
import { Koszyk } from './strony/Koszyk';
import { Pakowanie } from './strony/Pakowanie';
import { Replika } from './strony/Replika';
import { Sklep } from './strony/Sklep';
import { Start } from './strony/Start';
import { Zgloszenie } from './strony/Zgloszenie';

/** Ustawia tytuł karty przeglądarki dla strony. */
export function useTytul(tytul: string) {
  useEffect(() => {
    document.title = tytul;
  }, [tytul]);
}

function Naglowek() {
  const liczba = useLiczbaSztuk();
  return (
    <header className="top">
      <Link className="logo" to="/">
        Wyprawa
      </Link>
      <nav aria-label="Menu główne">
        <NavLink to="/pakowanie">Pakowanie</NavLink>
        <NavLink to="/sklep">Sklep</NavLink>
        <NavLink to="/zgloszenie">Zgłoszenie</NavLink>
        <NavLink to="/koszyk">
          Koszyk <span className="badge" data-testid="cart-count">{liczba}</span>
        </NavLink>
      </nav>
    </header>
  );
}

function NieZnaleziono() {
  useTytul('Nie ma takiej strony · Wyprawa');
  return (
    <>
      <h1>Nie ma takiej strony</h1>
      <p>
        <Link to="/">Strona główna</Link>
      </p>
    </>
  );
}

export function App() {
  return (
    <ToastProvider>
      <Naglowek />
      <main>
        <Routes>
          <Route path="/" element={<Start />} />
          <Route path="/pakowanie" element={<Pakowanie />} />
          <Route path="/sklep" element={<Sklep />} />
          <Route path="/sklep/:slug" element={<Replika />} />
          <Route path="/zgloszenie" element={<Zgloszenie />} />
          <Route path="/koszyk" element={<Koszyk />} />
          <Route path="*" element={<NieZnaleziono />} />
        </Routes>
      </main>
    </ToastProvider>
  );
}
