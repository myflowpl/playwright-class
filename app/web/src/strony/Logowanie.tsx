import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useTytul } from '../App';
import { useSesja } from '../sesja';

export function Logowanie() {
  useTytul('Logowanie · Wyprawa');
  const { zaloguj } = useSesja();
  const [params] = useSearchParams();
  const idz = useNavigate();
  const [blad, setBlad] = useState('');
  const [wysylanie, setWysylanie] = useState(false);

  async function wyslij(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setWysylanie(true);
    const ok = await zaloguj(String(f.get('email')), String(f.get('haslo')));
    setWysylanie(false);
    if (!ok) return setBlad('Nieprawidłowy e-mail lub hasło.');
    idz(params.get('next') ?? '/teren');
  }

  return (
    <>
      <h1>Logowanie</h1>
      <p>Teren i Pracownia są dostępne dla ekipy wyprawy po zalogowaniu.</p>
      <form className="formularz" onSubmit={wyslij}>
        <label>
          E-mail <input name="email" type="email" autoComplete="username" required />
        </label>
        <label>
          Hasło <input name="haslo" type="password" autoComplete="current-password" required />
        </label>
        {blad && (
          <p className="blad" role="alert">
            {blad}
          </p>
        )}
        <p>
          <button type="submit" disabled={wysylanie}>
            Zaloguj się
          </button>
        </p>
      </form>
    </>
  );
}
