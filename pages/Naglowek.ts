// Wspólny nagłówek wszystkich stron Wyprawy (komponent).
import type { Locator, Page } from '@playwright/test';

export class Naglowek {
  readonly licznikKoszyka: Locator;

  constructor(readonly page: Page) {
    this.licznikKoszyka = page.getByTestId('cart-count');
  }
}
