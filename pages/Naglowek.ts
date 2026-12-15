// Wspólny nagłówek wszystkich stron Wyprawy (komponent).
import type { Locator, Page } from '@playwright/test';

export class Naglowek {
  readonly licznikKoszyka: Locator;
  readonly zalogowany: Locator;

  constructor(readonly page: Page) {
    this.licznikKoszyka = page.getByTestId('cart-count');
    this.zalogowany = page.getByTestId('user-name');
  }
}
