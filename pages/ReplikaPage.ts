// Karta jednej repliki: /sklep/<nazwa>.
import type { Locator, Page } from '@playwright/test';

export class ReplikaPage {
  readonly tytul: Locator;
  readonly przyciskDoKoszyka: Locator;

  constructor(readonly page: Page) {
    this.tytul = page.getByRole('heading', { level: 1 });
    this.przyciskDoKoszyka = page.getByRole('button', { name: 'Do koszyka' });
  }

  async dodajDoKoszyka() {
    await this.przyciskDoKoszyka.click();
  }
}
