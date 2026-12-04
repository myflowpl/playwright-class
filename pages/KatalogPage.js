import { Naglowek } from './Naglowek.js';

// Strona katalogu Księgarni: lokatory w jednym miejscu
export class KatalogPage {
  constructor(page) {
    this.page = page;
    this.naglowek = new Naglowek(page);
    this.wyszukiwarka = page.getByRole('searchbox', { name: 'Szukaj' });
    this.przyciskSzukaj = page.getByRole('button', { name: 'Szukaj' });
    this.licznikWynikow = page.getByTestId('results-count');
  }

  async otworz() {
    await this.page.goto('/');
  }

  async szukaj(fraza) {
    await this.wyszukiwarka.fill(fraza);
    await this.przyciskSzukaj.click();
  }

  async dodajDoKoszyka(tytul) {
    await this.page.getByRole('listitem').filter({ hasText: tytul }).getByRole('button', { name: 'Dodaj do koszyka' }).click();
  }
}
