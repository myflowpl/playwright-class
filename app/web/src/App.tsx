import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { useLiczbaSztuk } from './koszyk';
import { SesjaProvider, useSesja } from './sesja';
import { Ikona, Logo } from './Ikona';
import { ToastProvider } from './Toast';
import { usterka } from './usterki';
import { Koszyk } from './strony/Koszyk';
import { Logowanie } from './strony/Logowanie';
import { Pakowanie } from './strony/Pakowanie';
import { Pracownia } from './strony/Pracownia';
import { Replika } from './strony/Replika';
import { Sklep } from './strony/Sklep';
import { Start } from './strony/Start';
import { Teren } from './strony/Teren';
import { Regulamin, Wsparcie } from './strony/Wsparcie';
import { Zdjecia } from './strony/Zdjecia';
import { Zgloszenie } from './strony/Zgloszenie';

/** Ustawia tytuł karty przeglądarki dla strony. */
export function useTytul(tytul: string) {
  useEffect(() => {
    document.title = tytul;
  }, [tytul]);
}

function Naglowek() {
  const liczba = useLiczbaSztuk();
  const { uzytkownik, wyloguj } = useSesja();
  const [menu, setMenu] = useState(false); // menu na wąskim ekranie
  const { pathname } = useLocation();
  useEffect(() => setMenu(false), [pathname]);
  return (
    <header className="top">
      <Link className="logo" to="/">
        <Logo />
        Wyprawa
      </Link>
      <nav aria-label="Menu główne" id="menu-glowne" className={menu ? 'otwarte' : ''}>
        <NavLink to="/pakowanie">Pakowanie</NavLink>
        <NavLink to="/sklep">Sklep</NavLink>
        <NavLink to="/zgloszenie">Zgłoszenie</NavLink>
        <NavLink to="/wsparcie">Wsparcie</NavLink>
        {uzytkownik && <NavLink to="/teren">Teren</NavLink>}
        {uzytkownik?.rola === 'kierowniczka' && <NavLink to="/pracownia">Pracownia</NavLink>}
        {uzytkownik ? (
          <span className="konto">
            <span className="awatar" aria-hidden="true">
              {uzytkownik.imie[0]}
            </span>
            <span data-testid="user-name">{uzytkownik.imie}</span>
            <button type="button" className="link" onClick={wyloguj}>
              Wyloguj
            </button>
          </span>
        ) : (
          <NavLink to="/logowanie" className="zaloguj">
            Zaloguj
          </NavLink>
        )}
      </nav>
      <div className="narzedzia">
        <NavLink className="koszyk-link" to="/koszyk">
          <Ikona nazwa="koszyk" />
          <span className="napis">Koszyk</span>{' '}
          <span className="badge" data-testid="cart-count">
            {liczba}
          </span>
        </NavLink>
        <button
          type="button"
          className="przycisk-menu"
          aria-expanded={menu}
          aria-controls="menu-glowne"
          // usterka „mobile”: przycisk nie otwiera menu
          onClick={() => !usterka('mobile') && setMenu((m) => !m)}
        >
          <Ikona nazwa="menu" />
          Menu
        </button>
      </div>
    </header>
  );
}

function NieZnaleziono() {
  useTytul('Nie ma takiej strony · Wyprawa');
  return (
    <>
      <div className="naglowek-strony">
        <h1>Nie ma takiej strony</h1>
        <p className="opis">Ten adres nie prowadzi do żadnej części Wyprawy.</p>
      </div>
      <p>
        <Link className="button" to="/">
          Strona główna
        </Link>
      </p>
    </>
  );
}

export function App() {
  return (
    <SesjaProvider>
      <ToastProvider>
        <Naglowek />
        <main>
          <Routes>
            <Route path="/" element={<Start />} />
            <Route path="/pakowanie" element={<Pakowanie />} />
            <Route path="/sklep" element={<Sklep />} />
            <Route path="/sklep/:slug" element={<Replika />} />
            <Route path="/zgloszenie" element={<Zgloszenie />} />
            <Route path="/wsparcie" element={<Wsparcie />} />
            <Route path="/regulamin" element={<Regulamin />} />
            <Route path="/logowanie" element={<Logowanie />} />
            <Route path="/teren" element={<Teren />} />
            <Route path="/pracownia" element={<Pracownia />} />
            <Route path="/koszyk" element={<Koszyk />} />
            <Route path="/zdjecia" element={<Zdjecia />} />
            <Route path="*" element={<NieZnaleziono />} />
          </Routes>
        </main>
        <footer className="stopka">
          <div>
            <span>Wyprawa · aplikacja do ćwiczeń ze szkolenia Playwright</span>
            <Link to="/zdjecia">Źródła zdjęć</Link>
          </div>
        </footer>
      </ToastProvider>
    </SesjaProvider>
  );
}
