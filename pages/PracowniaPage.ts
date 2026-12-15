// Pracownia (tylko kierowniczka).
import type { Locator, Page } from '@playwright/test';

export class PracowniaPage {
  readonly tytul: Locator;
  readonly brakDostepu: Locator;
  readonly linkRaport: Locator;

  constructor(readonly page: Page) {
    this.tytul = page.getByRole('heading', { name: 'Pracownia' });
    this.brakDostepu = page.getByRole('heading', { name: 'Brak dostępu' });
    this.linkRaport = page.getByRole('link', { name: 'Pobierz raport CSV' });
  }

  async otworz() {
    await this.page.goto('/pracownia');
  }
}
