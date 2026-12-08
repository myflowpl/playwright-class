import { Link } from 'react-router';
import { useTytul } from '../App';
import { usterka } from '../usterki';

export function Start() {
  useTytul(usterka('tytul') ? 'Strona startowa' : 'Wyprawa');
  return (
    <>
      <h1>Wyprawa</h1>
      <p>System wyprawy archeologicznej: sklep z replikami znalezisk, wsparcie fundatorów i praca w terenie.</p>
      <p>
        <Link className="button" to="/sklep">
          Przejdź do sklepu
        </Link>
      </p>
    </>
  );
}
