// Księgarnia: wspólny skrypt wszystkich stron. Strona wybiera swoją część atrybutem <body data-page="...">.
// window.BUGS (z /bugs.js) - włączone usterki do Kontroli lotu; zwykle pusty zbiór.
const BUGS = window.BUGS ?? new Set();
if (BUGS.has('wyglad')) document.documentElement.classList.add('bug-wyglad');
const $ = (sel, el = document) => el.querySelector(sel);
const zl = (n) => `${n.toFixed(2).replace('.', ',')} zł`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function api(path, options = {}) {
  const res = await fetch(path, { headers: { 'content-type': 'application/json' }, ...options });
  const data = res.headers.get('content-type')?.includes('json') ? await res.json() : await res.text();
  return { ok: res.ok, status: res.status, data };
}

// --- koszyk w localStorage: [{ id, qty }] ---
const cart = {
  items: () => JSON.parse(localStorage.getItem('koszyk') ?? '[]'),
  save: (items) => localStorage.setItem('koszyk', JSON.stringify(items)),
  count: () => cart.items().reduce((s, i) => s + i.qty, 0),
  add(id, qty = 1) {
    const items = cart.items();
    const found = items.find((i) => i.id === id);
    if (found) found.qty += qty; else items.push({ id, qty });
    cart.save(items);
  },
};

// --- nagłówek i komunikaty ---
function renderHeader() {
  const header = document.createElement('header');
  header.className = 'top';
  header.innerHTML = `
    <a class="logo" href="/">📚 Księgarnia</a>
    <nav aria-label="Menu główne">
      <a href="/">Katalog</a>
      <a href="/koszyk.html">Koszyk <span class="badge" data-testid="cart-count">${cart.count()}</span></a>
      <a href="/konto.html" id="account-link">Konto</a>
    </nav>`;
  document.body.prepend(header);
}
function refreshCount() {
  if (BUGS.has('licznik')) return;
  $('[data-testid="cart-count"]').textContent = cart.count();
}
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { el.hidden = true; }, 3000);
}

// --- Katalog ---
async function pageCatalog() {
  const form = $('#search-form');
  const list = $('#book-list');
  const status = $('#results');
  const spinner = $('#spinner');
  const categories = (await api('/api/categories')).data;
  $('#category').insertAdjacentHTML('beforeend', categories.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join(''));

  async function load() {
    const params = new URLSearchParams({ q: $('#q').value, category: $('#category').value, sort: $('#sort').value });
    spinner.hidden = false;
    list.innerHTML = '';
    status.textContent = '';
    const res = await api(`/api/books?${params}`);
    spinner.hidden = true;
    if (!res.ok) {
      status.innerHTML = '<span role="alert">Nie udało się pobrać książek. Spróbuj ponownie.</span>';
      return;
    }
    if (!res.data.length) {
      status.innerHTML = BUGS.has('api') ? '<span role="alert">Wystąpił błąd.</span>' : 'Brak książek spełniających kryteria.';
      return;
    }
    status.textContent = `Znaleziono: ${res.data.length}`;
    list.innerHTML = res.data.map((b) => `
      <li>
        <article class="book">
          <h2><a href="/produkt.html?id=${b.id}">${esc(b.title)}</a></h2>
          <p class="author">${esc(b.author)}</p>
          <p class="category">${esc(b.category)}</p>
          <p class="price">${zl(b.price)}</p>
          <button type="button" data-id="${b.id}">Dodaj do koszyka</button>
        </article>
      </li>`).join('');
  }

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-id]');
    if (!btn) return;
    cart.add(Number(btn.dataset.id));
    refreshCount();
    toast(`Dodano do koszyka: ${btn.closest('article').querySelector('h2').textContent}`);
  });
  form.addEventListener('submit', (e) => { e.preventDefault(); load(); });
  $('#category').addEventListener('change', load);
  $('#sort').addEventListener('change', load);
  load();
}

// --- Produkt ---
async function pageProduct() {
  const id = Number(new URLSearchParams(location.search).get('id'));
  const res = await api(`/api/books/${id}`);
  const box = $('#product');
  if (!res.ok) { box.innerHTML = '<h1>Nie ma takiej książki</h1><p><a href="/">Wróć do katalogu</a></p>'; return; }
  const b = res.data;
  document.title = `${b.title} | Księgarnia`;
  box.innerHTML = `
    <h1>${esc(b.title)}</h1>
    <p class="author">${esc(b.author)}</p>
    <p class="category">Kategoria: ${esc(b.category)}</p>
    <p>${esc(b.description)}</p>
    <p class="price">${zl(b.price)}</p>
    <form id="add-form" class="row">
      <label>Ilość <input type="number" id="qty" min="1" max="10" value="1"></label>
      <button type="submit">Dodaj do koszyka</button>
    </form>
    <p><a href="/">Wróć do katalogu</a></p>`;
  $('#add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const qty = Math.min(10, Math.max(1, Number($('#qty').value) || 1));
    cart.add(b.id, qty);
    refreshCount();
    toast(`Dodano do koszyka: ${b.title} (${qty} szt.)`);
  });
}

// --- Koszyk ---
async function pageCart() {
  const books = (await api('/api/books?all=1')).data;
  const byId = new Map(books.map((b) => [b.id, b]));
  let discount = 0;

  function render() {
    const items = cart.items().filter((i) => byId.has(i.id));
    const box = $('#cart');
    if (!items.length) {
      box.innerHTML = '<p>Koszyk jest pusty.</p><p><a href="/">Przejdź do katalogu</a></p>';
      return;
    }
    const sum = items.reduce((s, i) => s + byId.get(i.id).price * (BUGS.has('suma') ? 1 : i.qty), 0);
    const total = sum * (1 - discount);
    box.innerHTML = `
      <table>
        <thead><tr><th>Tytuł</th><th>Cena</th><th>Ilość</th><th>Wartość</th><th></th></tr></thead>
        <tbody>${items.map((i) => {
          const b = byId.get(i.id);
          return `<tr data-id="${b.id}">
            <td>${esc(b.title)}</td>
            <td>${zl(b.price)}</td>
            <td><input type="number" min="1" max="10" value="${i.qty}" aria-label="Ilość: ${esc(b.title)}"></td>
            <td>${zl(b.price * i.qty)}</td>
            <td><button type="button" class="remove">Usuń</button></td>
          </tr>`;
        }).join('')}</tbody>
      </table>
      <form id="discount-form" class="row">
        <label>Kod rabatowy <input id="code" autocomplete="off"></label>
        <button type="submit">Zastosuj</button>
        <span id="discount-msg" role="status">${discount ? 'Rabat 10% naliczony.' : ''}</span>
      </form>
      <p class="total">Razem: <strong data-testid="cart-total">${zl(total)}</strong></p>
      <p><a class="button" href="/zamowienie.html">Przejdź do zamówienia</a></p>`;
  }

  $('#cart').addEventListener('change', (e) => {
    const row = e.target.closest('tr[data-id]');
    if (!row) return;
    const items = cart.items();
    items.find((i) => i.id === Number(row.dataset.id)).qty = Math.min(10, Math.max(1, Number(e.target.value) || 1));
    cart.save(items);
    refreshCount();
    render();
  });
  $('#cart').addEventListener('click', (e) => {
    if (!e.target.matches('button.remove')) return;
    const row = e.target.closest('tr');
    const title = row.cells[0].textContent;
    const confirmed = confirm(`Usunąć „${title}” z koszyka?`);
    if (!confirmed && !BUGS.has('usun')) return;
    cart.save(cart.items().filter((i) => i.id !== Number(row.dataset.id)));
    refreshCount();
    render();
  });
  $('#cart').addEventListener('submit', (e) => {
    if (e.target.id !== 'discount-form') return;
    e.preventDefault();
    const code = $('#code').value.trim().toUpperCase();
    if (code === 'CZYTAM10') {
      discount = BUGS.has('rabat') ? 0 : 0.1;
      localStorage.setItem('kod', code);
      render();
      $('#discount-msg').textContent = 'Rabat 10% naliczony.';
    } else {
      $('#discount-msg').textContent = 'Nieznany kod rabatowy.';
    }
  });
  if (localStorage.getItem('kod') === 'CZYTAM10' && !BUGS.has('rabat')) discount = 0.1;
  render();
}

// --- Zamówienie ---
function pageOrder() {
  const form = $('#order-form');
  let paid = false;
  window.addEventListener('message', (e) => {
    if (e.data?.type !== 'platnosc') return;
    paid = true;
    $('[data-testid="payment-status"]').textContent = 'Płatność: potwierdzona';
  });
  if (!cart.items().length) {
    form.hidden = true;
    $('#empty').hidden = false;
    return;
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const val = (id) => $(`#${id}`).value.trim();
    const errors = {};
    if (!val('name')) errors.name = 'Podaj imię i nazwisko.';
    if (!/^\S+@\S+\.\S+$/.test(val('email'))) errors.email = 'Podaj poprawny adres e-mail.';
    if (!val('street')) errors.street = 'Podaj ulicę i numer.';
    if (!BUGS.has('walidacja') && !/^\d{2}-\d{3}$/.test(val('postcode'))) errors.postcode = 'Kod pocztowy ma format 00-000.';
    if (!val('city')) errors.city = 'Podaj miasto.';
    if (!$('#terms').checked) errors.terms = 'Zaakceptuj regulamin.';
    if (!paid) errors.payment = 'Opłać zamówienie w okienku płatności.';
    for (const el of form.querySelectorAll('.error')) { el.textContent = ''; }
    for (const [field, msg] of Object.entries(errors)) $(`#err-${field}`).textContent = msg;
    if (Object.keys(errors).length) return;

    const postcode = BUGS.has('walidacja') && !/^\d{2}-\d{3}$/.test(val('postcode')) ? '00-000' : val('postcode');
    const res = await api('/api/orders', {
      method: 'POST',
      body: JSON.stringify({
        customer: { name: val('name'), email: val('email'), street: val('street'), postcode, city: val('city') },
        delivery: form.querySelector('input[name="delivery"]:checked').value,
        code: localStorage.getItem('kod') ?? '',
        items: cart.items(),
      }),
    });
    if (!res.ok) { $('#err-payment').textContent = res.data.errors?.join(' ') ?? 'Nie udało się złożyć zamówienia.'; return; }
    cart.save([]);
    localStorage.removeItem('kod');
    refreshCount();
    form.hidden = true;
    const done = $('#done');
    done.hidden = false;
    done.innerHTML = `
      <h2>Dziękujemy za zamówienie!</h2>
      <p>Numer zamówienia: <strong data-testid="order-number">${res.data.id}</strong></p>
      <p>Do zapłaty: ${zl(res.data.total)}</p>
      <p><a href="/api/orders/${res.data.id}/faktura" download>Pobierz fakturę</a></p>`;
  });
}

// --- Płatność (strona w ramce iframe) ---
function pagePayment() {
  $('#pay-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const msg = $('#pay-msg');
    const card = $('#card').value.replace(/\s/g, '');
    if (!/^\d{16}$/.test(card)) { msg.textContent = 'Numer karty ma 16 cyfr.'; return; }
    msg.textContent = 'Przetwarzanie…';
    if (BUGS.has('platnosc')) return;
    setTimeout(() => {
      msg.textContent = 'Płatność przyjęta.';
      parent.postMessage({ type: 'platnosc', ok: true }, '*');
    }, 400);
  });
}

// --- Logowanie, konto, panel ---
function pageLogin() {
  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const res = await api('/api/login', { method: 'POST', body: JSON.stringify({ email: $('#email').value, password: $('#password').value }) });
    if (!res.ok) { $('#login-error').textContent = 'Nieprawidłowy e-mail lub hasło.'; return; }
    location.href = res.data.role === 'admin' ? '/admin.html' : '/konto.html';
  });
}

async function pageAccount() {
  const me = await api('/api/me');
  if (!me.ok) { location.href = '/logowanie.html'; return; }
  $('#who').textContent = `Zalogowano jako: ${me.data.name}`;
  const orders = (await api('/api/my-orders')).data;
  $('#orders').innerHTML = orders.length
    ? `<table><thead><tr><th>Numer</th><th>Data</th><th>Razem</th></tr></thead><tbody>${orders.map((o) => `<tr><td>${o.id}</td><td>${o.date}</td><td>${zl(o.total)}</td></tr>`).join('')}</tbody></table>`
    : '<p>Nie masz jeszcze zamówień.</p>';
  $('#logout').addEventListener('click', async () => { await api('/api/logout', { method: 'POST' }); location.href = '/'; });
}

async function pageAdmin() {
  const me = await api('/api/me');
  if (me.data?.role !== 'admin') { location.href = '/logowanie.html'; return; }
  $('#import-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = $('#csv').files[0];
    if (!file) { $('#import-msg').textContent = 'Wybierz plik CSV.'; return; }
    const res = await fetch('/api/admin/import', { method: 'POST', headers: { 'content-type': 'text/csv' }, body: await file.text() });
    const data = await res.json();
    $('#import-msg').textContent = res.ok ? `Zaimportowano książek: ${data.imported}` : data.message;
  });
}

const PAGES = { katalog: pageCatalog, produkt: pageProduct, koszyk: pageCart, zamowienie: pageOrder, platnosc: pagePayment, logowanie: pageLogin, konto: pageAccount, admin: pageAdmin };
const page = document.body.dataset.page;
if (page !== 'platnosc' && page !== 'regulamin') renderHeader();
PAGES[page]?.();
