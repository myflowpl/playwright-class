// Konta testowe Wyprawy i pliki z zapisaną sesją (projekt `setup`, tests/auth.setup.ts).
export const KONTA = {
  ekipa: {
    email: 'ekipa@wyprawa.example',
    haslo: 'ekipa123',
    imie: 'Ola Nowak',
  },
  kierowniczka: {
    email: 'kierowniczka@wyprawa.example',
    haslo: 'kierowniczka123',
    imie: 'Ewa Kowalska',
  },
};

export const SESJA = {
  ekipa: 'playwright/.auth/ekipa.json',
  kierowniczka: 'playwright/.auth/kierowniczka.json',
};
