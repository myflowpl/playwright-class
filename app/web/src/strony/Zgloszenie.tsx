// Zgłoszenie na wyprawę: formularz z walidacją po stronie przeglądarki (komunikaty przy polach, aria-describedby)
// i zapis przez API (/api/zgloszenia), które nadaje numer.
import { useState, type FormEvent } from 'react';
import { useTytul } from '../App';
import { Ikona } from '../Ikona';
import { usterka } from '../usterki';

const ROLE = ['Archeolog', 'Fotograf', 'Wolontariusz'];
const STANOWISKA = ['Dolina Królów (Egipt)', 'Machu Picchu (Peru)', 'Biskupin (Polska)'];

type Pole = 'imie' | 'email' | 'rola' | 'stanowisko' | 'data' | 'zgoda';
type Bledy = Partial<Record<Pole, string>>;

function sprawdz(f: FormData): Bledy {
  const b: Bledy = {};
  const tekst = (k: string) => String(f.get(k) ?? '').trim();
  if (!tekst('imie')) b.imie = 'Podaj imię i nazwisko.';
  const email = tekst('email');
  // usterka „walidacja”: e-mail sprawdzany tylko na „niepusty”
  if (!email) b.email = 'Podaj adres e-mail.';
  else if (!usterka('walidacja') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) b.email = 'Podaj poprawny adres e-mail.';
  if (!tekst('rola')) b.rola = 'Wybierz rolę w wyprawie.';
  if (!tekst('stanowisko')) b.stanowisko = 'Wybierz stanowisko.';
  const data = tekst('data');
  if (!data) b.data = 'Podaj datę wyjazdu.';
  else if (data <= new Date().toISOString().slice(0, 10)) b.data = 'Data wyjazdu musi być w przyszłości.';
  if (!f.get('zgoda')) b.zgoda = 'Zgoda na regulamin jest wymagana.';
  return b;
}

export function Zgloszenie() {
  useTytul('Zgłoszenie na wyprawę · Wyprawa');
  const [bledy, setBledy] = useState<Bledy>({});
  const [numer, setNumer] = useState('');
  const [wysylanie, setWysylanie] = useState(false);
  const [bladSerwera, setBladSerwera] = useState('');

  async function wyslij(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const b = sprawdz(f);
    setBledy(b);
    if (Object.keys(b).length) return;
    setWysylanie(true);
    try {
      const odp = await fetch('/api/zgloszenia', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(f)),
      });
      if (!odp.ok) throw new Error(String(odp.status));
      setNumer((await odp.json()).numer);
    } catch {
      setBladSerwera('Nie udało się wysłać zgłoszenia. Spróbuj ponownie.');
    } finally {
      setWysylanie(false);
    }
  }

  if (numer) {
    return (
      <div className="panel potwierdzenie">
        <span className="znak">
          <Ikona nazwa="ok" />
        </span>
        <h1>Zgłoszenie przyjęte</h1>
        <p>
          Numer zgłoszenia: <strong className="numer" data-testid="application-number">{numer}</strong>
        </p>
        <p>Odezwiemy się mailowo przed wyjazdem.</p>
      </div>
    );
  }

  // pomocnik: atrybuty pola z błędem (aria-invalid i aria-describedby → komunikat jest opisem pola)
  const opis = (pole: Pole) => (bledy[pole] ? { 'aria-invalid': true, 'aria-describedby': `blad-${pole}` } : {});
  const blad = (pole: Pole) =>
    bledy[pole] ? (
      <span className="blad-pola" id={`blad-${pole}`}>
        {bledy[pole]}
      </span>
    ) : null;

  return (
    <>
      <div className="naglowek-strony">
        <h1>Zgłoszenie na wyprawę</h1>
        <p className="opis">Szukamy archeologów, fotografów i wolontariuszy na sezon 2027.</p>
      </div>
      <div className="panel" style={{ maxWidth: 560 }}>
      <form className="formularz" onSubmit={wyslij} noValidate>
        <label>
          Imię i nazwisko
          <input name="imie" autoComplete="name" {...opis('imie')} />
          {blad('imie')}
        </label>
        <label>
          E-mail
          <input name="email" type="email" autoComplete="email" {...opis('email')} />
          {blad('email')}
        </label>
        <fieldset {...opis('rola')}>
          <legend>Rola w wyprawie</legend>
          {ROLE.map((r) => (
            <label className="check" key={r}>
              <input type="radio" name="rola" value={r} /> {r}
            </label>
          ))}
          {blad('rola')}
        </fieldset>
        <label>
          Stanowisko
          <select name="stanowisko" defaultValue="" {...opis('stanowisko')}>
            <option value="">Wybierz…</option>
            {STANOWISKA.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {blad('stanowisko')}
        </label>
        <label>
          Data wyjazdu
          <input name="data" type="date" {...opis('data')} />
          {blad('data')}
        </label>
        <label className="check">
          <input type="checkbox" name="zgoda" {...opis('zgoda')} /> Akceptuję regulamin wyprawy
        </label>
        {blad('zgoda')}
        {bladSerwera && (
          <p className="blad" role="alert">
            {bladSerwera}
          </p>
        )}
        <p>
          <button type="submit" className="duzy" disabled={wysylanie}>
            Wyślij zgłoszenie
          </button>
        </p>
      </form>
      </div>
    </>
  );
}
