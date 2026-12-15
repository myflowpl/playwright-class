// Logowanie: /logowanie.
import type { Locator, Page } from '@playwright/test';

export class LogowaniePage {
  readonly tytul: Locator;
  readonly email: Locator;
  readonly haslo: Locator;
  readonly przyciskZaloguj: Locator;
  readonly blad: Locator;

  constructor(readonly page: Page) {
    this.tytul = page.getByRole('heading', { name: 'Logowanie' });
    this.email = page.getByRole('textbox', { name: 'E-mail' });
    this.haslo = page.getByLabel('Hasło'); // pole hasła nie ma roli textbox
    this.przyciskZaloguj = page.getByRole('button', { name: 'Zaloguj się' });
    this.blad = page.getByRole('alert');
  }

  async otworz() {
    await this.page.goto('/logowanie');
  }

  async zaloguj(email: string, haslo: string) {
    await this.email.fill(email);
    await this.haslo.fill(haslo);
    await this.przyciskZaloguj.click();
  }
}
