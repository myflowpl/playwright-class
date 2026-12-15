// Karta jednej repliki: /sklep/<nazwa>.
import type { Locator, Page } from '@playwright/test';

export class ReplikaPage {
  readonly tytul: Locator;
  readonly karta: Locator;
  readonly przyciskDoKoszyka: Locator;

  constructor(readonly page: Page) {
    this.tytul = page.getByRole('heading', { level: 1 });
    this.karta = page.getByRole('article');
    this.przyciskDoKoszyka = page.getByRole('button', { name: 'Do koszyka' });
  }

  async otworz(slug: string) {
    await this.page.goto(`/sklep/${slug}`);
  }

  async dodajDoKoszyka() {
    await this.przyciskDoKoszyka.click();
  }
}
