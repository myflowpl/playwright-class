// Teren (po zalogowaniu): lista znalezisk, nowe znalezisko ze zdjęciem i lokalizacją z przeglądarki, import z CSV.
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Navigate } from 'react-router';
import { useTytul } from '../App';
import { Ikona } from '../Ikona';
import { useSesja } from '../sesja';
import { useToast } from '../Toast';
import { usterka } from '../usterki';

export const STANOWISKA = ['Dolina Królów (Egipt)', 'Machu Picchu (Peru)', 'Biskupin (Polska)'];

interface Znalezisko {
  id: number;
  nazwa: string;
  stanowisko: string;
  opis: string;
  szerokosc: number | null;
  dlugosc: number | null;
  zdjecie: string | null;
  autor: string;
}

const wspolrzedne = (sz: number | null, dl: number | null) => (sz == null || dl == null ? '–' : `${sz.toFixed(4)}, ${dl.toFixed(4)}`);

function odmiana(n: number) {
  if (n === 1) return 'znalezisko';
  const r10 = n % 10, r100 = n % 100;
  return r10 >= 2 && r10 <= 4 && (r100 < 12 || r100 > 14) ? 'znaleziska' : 'znalezisk';
}

const czytajPlik = (plik: File, jako: 'dataURL' | 'tekst') =>
  new Promise<string>((gotowe, blad) => {
    const r = new FileReader();
    r.onload = () => gotowe(String(r.result));
    r.onerror = blad;
    if (jako === 'dataURL') r.readAsDataURL(plik);
    else r.readAsText(plik);
  });

export function Teren() {
  useTytul('Teren · Wyprawa');
  const { uzytkownik, gotowe } = useSesja();
  const toast = useToast();
  const [lista, setLista] = useState<Znalezisko[] | null>(null);
  const [wersja, setWersja] = useState(0);
  const [zdjecie, setZdjecie] = useState<{ nazwa: string; dane: string } | null>(null);
  const [pozycja, setPozycja] = useState<{ sz: number; dl: number } | null>(null);
  const [bladPozycji, setBladPozycji] = useState('');
  const [bladFormularza, setBladFormularza] = useState('');
  const [wynikImportu, setWynikImportu] = useState('');
  const [formularz, setFormularz] = useState(0); // klucz: czyści formularz po zapisie

  const wpuszcza = uzytkownik || usterka('sesja');

  useEffect(() => {
    if (!wpuszcza) return;
    fetch('/api/znaleziska')
      .then((o) => (o.ok ? o.json() : []))
      .then(setLista);
  }, [wpuszcza, wersja]);

  if (!gotowe) return <p aria-busy="true">Ładowanie…</p>;
  if (!wpuszcza) return <Navigate to="/logowanie?next=/teren" replace />;

  async function wybierzZdjecie(e: ChangeEvent<HTMLInputElement>) {
    const plik = e.target.files?.[0];
    setZdjecie(plik ? { nazwa: plik.name, dane: await czytajPlik(plik, 'dataURL') } : null);
  }

  function uzyjLokalizacji() {
    setBladPozycji('');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        // usterka „lokalizacja”: zamienione współrzędne
        setPozycja(usterka('lokalizacja') ? { sz: coords.longitude, dl: coords.latitude } : { sz: coords.latitude, dl: coords.longitude }),
      () => setBladPozycji('Brak dostępu do lokalizacji. Zezwól przeglądarce na jej użycie.'),
    );
  }

  async function zapisz(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const nazwa = String(f.get('nazwa')).trim();
    const stanowisko = String(f.get('stanowisko'));
    if (!nazwa || !stanowisko) return setBladFormularza('Podaj nazwę i stanowisko.');
    const odp = await fetch('/api/znaleziska', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ nazwa, stanowisko, opis: f.get('opis'), szerokosc: pozycja?.sz ?? null, dlugosc: pozycja?.dl ?? null, zdjecie: zdjecie?.dane ?? null }),
    });
    if (!odp.ok) return setBladFormularza('Nie udało się zapisać znaleziska.');
    toast(`Zapisano: ${nazwa}`);
    setBladFormularza('');
    setZdjecie(null);
    setPozycja(null);
    setFormularz((k) => k + 1);
    setWersja((w) => w + 1);
  }

  async function importuj(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const plik = (new FormData(e.currentTarget).get('csv') as File | null) ?? null;
    if (!plik?.size) return setWynikImportu('Wybierz plik CSV.');
    const odp = await fetch('/api/znaleziska/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ csv: await czytajPlik(plik, 'tekst') }),
    });
    const wynik = await odp.json();
    setWynikImportu(odp.ok ? `Zaimportowano ${wynik.zaimportowano} ${odmiana(wynik.zaimportowano)}.` : wynik.blad);
    setWersja((w) => w + 1);
  }

  return (
    <>
      <div className="naglowek-strony">
        <h1>Teren</h1>
        <p className="opis">Znaleziska ekipy z lokalizacją i zdjęciem.</p>
      </div>

      <div className="uklad-dwa">
      <div className="kolumna">
      <section>
        <h2>Znaleziska</h2>
        <div className="tabela-ramka">
        <table className="tabela" aria-label="Znaleziska" aria-busy={!lista}>
          <thead>
            <tr>
              <th>Nazwa</th>
              <th>Stanowisko</th>
              <th>Lokalizacja</th>
              <th>Zdjęcie</th>
              <th>Autor</th>
            </tr>
          </thead>
          <tbody>
            {lista?.map((z) => (
              <tr key={z.id}>
                <td>{z.nazwa}</td>
                <td>{z.stanowisko}</td>
                <td className="mono">{wspolrzedne(z.szerokosc, z.dlugosc)}</td>
                <td>
                  {z.zdjecie ? (
                    <img className="miniatura" src={z.zdjecie} alt={`Zdjęcie: ${z.nazwa}`} />
                  ) : (
                    <span className="brak-zdjecia" title="Brak zdjęcia">
                      <Ikona nazwa="zdjecie" />
                    </span>
                  )}
                </td>
                <td>{z.autor}</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>

      <section className="panel">
        <h2>Import z pliku CSV</h2>
        <p className="miejsce">Pierwszy wiersz: nagłówek <code>nazwa;stanowisko;opis</code>, potem jedno znalezisko w wierszu.</p>
        <form className="filters w-panelu" onSubmit={importuj}>
          <label>
            Plik CSV <input name="csv" type="file" accept=".csv,text/csv" />
          </label>
          <button type="submit" className="drugorzedny">
            Importuj
          </button>
        </form>
        <p className="wynik" data-testid="import-result" aria-live="polite">
          {wynikImportu}
        </p>
      </section>
      </div>

      <section className="panel">
        <h2>Nowe znalezisko</h2>
        <form className="formularz" onSubmit={zapisz} key={formularz}>
          <label>
            Nazwa <input name="nazwa" />
          </label>
          <label>
            Stanowisko
            <select name="stanowisko" defaultValue="">
              <option value="">Wybierz…</option>
              {STANOWISKA.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label>
            Opis <textarea name="opis" rows={2} />
          </label>
          <label>
            Zdjęcie <input name="zdjecie" type="file" accept="image/*" onChange={wybierzZdjecie} />
          </label>
          {zdjecie && (
            <p className="podglad">
              <img src={zdjecie.dane} alt="Podgląd zdjęcia" /> {zdjecie.nazwa}
            </p>
          )}
          <p className="lokalizacja">
            <button type="button" className="drugorzedny" onClick={uzyjLokalizacji}>
              <Ikona nazwa="pinezka" />
              Użyj mojej lokalizacji
            </button>{' '}
            <span data-testid="find-location">{pozycja ? `Lokalizacja: ${wspolrzedne(pozycja.sz, pozycja.dl)}` : 'Lokalizacja: brak'}</span>
          </p>
          {bladPozycji && (
            <p className="blad" role="alert">
              {bladPozycji}
            </p>
          )}
          {bladFormularza && (
            <p className="blad" role="alert">
              {bladFormularza}
            </p>
          )}
          <p>
            <button type="submit">Zapisz znalezisko</button>
          </p>
        </form>
      </section>
      </div>
    </>
  );
}
