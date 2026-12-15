// Teren (po zalogowaniu): lista znalezisk, nowe znalezisko z lokalizacją.
import type { Locator, Page } from '@playwright/test';

export interface NoweZnalezisko {
  nazwa: string;
  stanowisko: string;
  opis?: string;
  lokalizacja?: boolean; // „Użyj mojej lokalizacji”
}

export class TerenPage {
  readonly tytul: Locator;
  readonly wiersze: Locator;
  readonly nazwa: Locator;
  readonly stanowisko: Locator;
  readonly opis: Locator;
  readonly przyciskLokalizacja: Locator;
  readonly lokalizacja: Locator;
  readonly przyciskZapisz: Locator;

  constructor(readonly page: Page) {
    this.tytul = page.getByRole('heading', { name: 'Teren', level: 1 });
    this.wiersze = page.getByRole('table', { name: 'Znaleziska' }).getByRole('row');
    this.nazwa = page.getByRole('textbox', { name: 'Nazwa' });
    this.stanowisko = page.getByRole('combobox', { name: 'Stanowisko' });
    this.opis = page.getByRole('textbox', { name: 'Opis' });
    this.przyciskLokalizacja = page.getByRole('button', { name: 'Użyj mojej lokalizacji' });
    this.lokalizacja = page.getByTestId('find-location');
    this.przyciskZapisz = page.getByRole('button', { name: 'Zapisz znalezisko' });
  }

  async otworz() {
    await this.page.goto('/teren');
  }

  wiersz(nazwa: string) {
    return this.wiersze.filter({ has: this.page.getByRole('cell', { name: nazwa, exact: true }) });
  }

  async wypelnij(z: NoweZnalezisko) {
    await this.nazwa.fill(z.nazwa);
    await this.stanowisko.selectOption({ label: z.stanowisko });
    if (z.opis) await this.opis.fill(z.opis);
    if (z.lokalizacja) await this.przyciskLokalizacja.click();
  }

  async zapisz() {
    await this.przyciskZapisz.click();
  }
}
