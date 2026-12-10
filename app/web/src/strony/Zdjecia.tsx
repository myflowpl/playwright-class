// Źródła zdjęć replik: autor, licencja i link do pliku w Wikimedia Commons dla każdego zdjęcia.
import { Link } from 'react-router';
import { useTytul } from '../App';
import { ZDJECIA } from '../zdjecia';

export function Zdjecia() {
  useTytul('Źródła zdjęć · Wyprawa');
  return (
    <>
      <div className="naglowek-strony">
        <h1>Źródła zdjęć</h1>
        <p className="opis">Zdjęcia replik pochodzą z Wikimedia Commons i są na wolnych licencjach. Dziękujemy autorom.</p>
      </div>
      <div className="tabela-ramka">
        <table className="tabela" aria-label="Źródła zdjęć">
          <thead>
            <tr>
              <th>Replika</th>
              <th>Autor</th>
              <th>Licencja</th>
              <th>Plik</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(ZDJECIA).map(([slug, z]) => (
              <tr key={slug}>
                <td>
                  <Link to={`/sklep/${slug}`}>{slug}</Link>
                </td>
                <td>{z.autor}</td>
                <td>{z.licencja}</td>
                <td>
                  <a href={z.zrodlo} target="_blank" rel="noopener">
                    Wikimedia Commons
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
