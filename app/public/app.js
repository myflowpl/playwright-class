// Wyprawa: skrypt przeglądarki. Koszyk w localStorage (każdy test zaczyna z pustym), sklep pobiera repliki z API.
const usterka = (nazwa) => (window.USTERKI ?? []).includes(nazwa);
const zl = (n) => `${n.toFixed(2).replace('.', ',')} zł`;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------- koszyk ----------

const koszyk = {
  czytaj: () => JSON.parse(localStorage.getItem('koszyk') ?? '[]'),
  zapisz: (pozycje) => localStorage.setItem('koszyk', JSON.stringify(pozycje)),
  dodaj({ slug, nazwa, cena }) {
    const pozycje = koszyk.czytaj();
    const p = pozycje.find((x) => x.slug === slug);
    if (p) p.ilosc += 1;
    else pozycje.push({ slug, nazwa, cena, ilosc: 1 });
    koszyk.zapisz(pozycje);
  },
  liczba: () => koszyk.czytaj().reduce((s, p) => s + p.ilosc, 0),
};

function pokazLicznik() {
  document.querySelector('[data-testid="cart-count"]').textContent = String(koszyk.liczba());
}

let toastTimer;
function toast(tekst) {
  const el = document.querySelector('.toast');
  el.textContent = tekst;
  el.classList.add('widoczny');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('widoczny');
    el.textContent = '';
  }, 2500);
}

document.addEventListener('click', (e) => {
  const przycisk = e.target.closest('[data-dodaj]');
  if (!przycisk) return;
  const { dodaj: slug, nazwa, cena } = przycisk.dataset;
  koszyk.dodaj({ slug, nazwa, cena: Number(cena) });
  if (!usterka('licznik')) pokazLicznik();
  toast(`Dodano do koszyka: ${nazwa}`);
});

// ---------- sklep ----------

let zapytanie = 0; // odpowiedź na starsze zapytanie nie nadpisuje nowszej

async function pokazRepliki(form) {
  const moje = ++zapytanie;
  const lista = document.querySelector('.karty');
  const licznik = document.querySelector('[data-testid="results-count"]');
  const params = new URLSearchParams(new FormData(form));
  for (const [k, v] of [...params]) if (!v) params.delete(k);
  history.replaceState(null, '', params.size ? `?${params}` : location.pathname);

  lista.setAttribute('aria-busy', 'true');
  try {
    const odp = await fetch(`/api/repliki?${params}`);
    if (!odp.ok) throw new Error(String(odp.status));
    const { liczba, repliki } = await odp.json();
    if (moje !== zapytanie) return;
    licznik.textContent = `Znaleziono: ${liczba}`;
    lista.innerHTML = repliki.length
      ? repliki.map((r) => `
        <li class="karta">
          <h2><a href="/sklep/${r.slug}">${esc(r.nazwa)}</a></h2>
          <p class="miejsce">${esc(r.miejsce)}</p>
          <p class="cena">${zl(r.cena)}</p>
          <button type="button" data-dodaj="${r.slug}" data-nazwa="${esc(r.nazwa)}" data-cena="${r.cena}">Do koszyka</button>
        </li>`).join('')
      : '<li class="pusto">Brak replik dla tych warunków.</li>';
  } catch {
    if (moje !== zapytanie) return;
    licznik.textContent = '';
    lista.innerHTML = '<li class="blad" role="alert">Nie udało się pobrać replik. Spróbuj ponownie.</li>';
  } finally {
    lista.setAttribute('aria-busy', 'false');
  }
}

function sklep() {
  const form = document.querySelector('[data-sklep]');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    pokazRepliki(form);
  });
  pokazRepliki(form);
}

// ---------- koszyk (strona) ----------

function stronaKoszyka() {
  const el = document.querySelector('[data-koszyk]');
  if (!el) return;
  const pozycje = koszyk.czytaj();
  if (!pozycje.length) {
    el.innerHTML = '<p>Koszyk jest pusty.</p>';
    return;
  }
  el.innerHTML = `<ul aria-label="Pozycje w koszyku">${pozycje
    .map((p) => `<li>${esc(p.nazwa)} × ${p.ilosc} · ${zl(p.cena * p.ilosc)}</li>`)
    .join('')}</ul>`;
}

pokazLicznik();
sklep();
stronaKoszyka();
