import { Naglowek } from './Naglowek.js';

// Strona koszyka: suma i kod rabatowy
export class KoszykPage {
  constructor(page) {
    this.page = page;
    this.naglowek = new Naglowek(page);
    this.suma = page.getByTestId('cart-total');
    this.kodRabatowy = page.getByRole('textbox', { name: 'Kod rabatowy' });
    this.przyciskZastosuj = page.getByRole('button', { name: 'Zastosuj' });
  }

  async otworz() {
    await this.page.goto('/koszyk.html');
  }

  async zastosujKod(kod) {
    await this.kodRabatowy.fill(kod);
    await this.przyciskZastosuj.click();
  }
}
