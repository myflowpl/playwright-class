// Fixtures: Page Objecty podawane do testu tak samo jak `page`. (Kurs: lekcja 3.2 Fixtures)
import { test as base, expect } from '@playwright/test';
import { Naglowek } from './pages/Naglowek';
import { ReplikaPage } from './pages/ReplikaPage';
import { SklepPage } from './pages/SklepPage';
import { KoszykPage } from './pages/KoszykPage';
import { ZgloszeniePage } from './pages/ZgloszeniePage';

type Strony = {
  naglowek: Naglowek;
  sklep: SklepPage;
  replika: ReplikaPage;
  koszyk: KoszykPage;
  zgloszenie: ZgloszeniePage;
};

export const test = base.extend<Strony>({
  naglowek: async ({ page }, use) => {
    await use(new Naglowek(page));
  },
  sklep: async ({ page }, use) => {
    // init
    await use(new SklepPage(page));
    // clean
    
  },
  replika: async ({ page }, use) => {
    await use(new ReplikaPage(page));
  },
  koszyk: async ({ page }, use) => {
    await use(new KoszykPage(page));
  },
  zgloszenie: async ({ page }, use) => {
    await use(new ZgloszeniePage(page));
  },
});

export { expect };
